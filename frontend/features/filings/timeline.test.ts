import { describe, expect, it } from "vitest";

import { appleTenKs, appleTenQs } from "@/features/filings/fixtures/apple-filings-2021";
import {
  buildFilingTimeline,
  chartLayout,
  selectWindow,
  type FilingTimeline,
} from "@/features/filings/timeline";
import type { Filing, V1Response } from "@/lib/api/types";
import { epochDay, type EtDate } from "@/lib/time";

type FilingList = V1Response<Filing[]>;

// T in the fixtures: December 31, 2021, at 9:30 AM ET.
const tDate: EtDate = { year: 2021, month: 12, day: 31 };
const day = (year: number, month: number, date: number) => epochDay({ year, month, day: date });

function build(tenKs: FilingList = appleTenKs, tenQs: FilingList = appleTenQs, limit?: number) {
  return buildFilingTimeline({ "10-K": tenKs, "10-Q": tenQs }, limit);
}

/** A copy of a fixture with one filing changed. */
function changed(list: FilingList, accession: string, change: Partial<Filing>): FilingList {
  const copy = structuredClone(list);
  const filing = copy.data.find((item) => item.accession_number === accession);
  if (!filing) throw new Error(`no filing ${accession}`);
  Object.assign(filing, change);
  return copy;
}

function row(timeline: FilingTimeline, accession: string) {
  const found = timeline.rows.find((item) => item.key === accession);
  if (!found) throw new Error(`no row ${accession}`);
  return found;
}

describe("buildFilingTimeline", () => {
  it("lists both families newest first, each amendment just above its original", () => {
    const timeline = build();
    expect(timeline.rows.map((item) => [item.key, item.lagDays])).toEqual([
      ["0000320193-21-900001", 81],
      ["0000320193-21-000105", 33],
      ["0000320193-21-000065", 31],
      ["0000320193-21-000056", 32],
      ["0000320193-20-000096", 33],
      ["0000320193-20-000062", 33],
      ["0000320193-20-900001", 74],
      ["0000320193-20-000052", 33],
      ["0000320193-20-000010", 31],
      ["0000912057-01-544436", 83],
    ]);
    expect(timeline.knowledgeTime).toEqual({ year: 2021, month: 12, day: 31, hour: 9, minute: 30 });
    expect(timeline.company).toEqual({ name: "Apple Inc.", ticker: "AAPL", ciks: [320193] });
    expect([timeline.hidden, timeline.truncated, timeline.reasons]).toEqual([0, false, {}]);
  });

  it("measures the lag from the period end to the day EDGAR accepted the filing", () => {
    // Time-model rule 5: Apple's fiscal Q2 2020 ended March 28; EDGAR accepted its 10-Q
    // at 6:03 PM ET on April 30, and dated it May 1.
    const q2 = row(build(), "0000320193-20-000052");
    expect(q2).toMatchObject({
      title: "10-Q for the quarter ended Mar 28, 2020",
      acceptedText: "Apr 30, 2020, 6:03 PM ET",
      lagDays: 33,
      sentence: "Published 33 days after the quarter ended",
      filedNote: "EDGAR's filing date is May 1, 2020, a later day; it counts from its acceptance.",
      placedOn: { year: 2020, month: 3, day: 28 },
    });
  });

  it("counts a 10-K405 as a 10-K, with its assumed time", () => {
    expect(row(build(), "0000912057-01-544436")).toMatchObject({
      family: "10-K",
      acceptedText: "Dec 21, 2001 · end of day, assumed",
      caveat: "Our source gives no time of day, so this counts from the end of that day.",
      sentence: "Published 83 days after the fiscal year ended",
    });
  });

  it("links each amendment and its original, both ways", () => {
    const timeline = build();
    expect(row(timeline, "0000320193-20-900001")).toMatchObject({
      isAmendment: true,
      sentence: "Amendment published 74 days after the quarter ended",
      amends: {
        key: "0000320193-20-000052",
        text: "Amends the 10-Q accepted Apr 30, 2020, 6:03 PM ET",
      },
      amendsNote: null,
    });
    expect(row(timeline, "0000320193-20-000052").amendedBy).toEqual([
      {
        key: "0000320193-20-900001",
        form: "10-Q/A",
        text: "Amended Jun 10, 2020, 4:00 PM ET (10-Q/A)",
      },
    ]);
    expect(row(timeline, "0000320193-21-000105").amendedBy.map((item) => item.form)).toEqual([
      "10-K/A",
    ]);
  });

  it("says when an amendment's original is unknown or isn't in the list", () => {
    const unknown = build(
      appleTenKs,
      changed(appleTenQs, "0000320193-20-900001", { amends: null }),
    );
    expect(row(unknown, "0000320193-20-900001").amendsNote).toBe(
      "EDGAR doesn't say which filing it amends.",
    );
    expect(row(unknown, "0000320193-20-000052").amendedBy).toEqual([]);

    const elsewhere = build(
      appleTenKs,
      changed(appleTenQs, "0000320193-20-900001", { amends: "0000320193-20-000050" }),
    );
    expect(row(elsewhere, "0000320193-20-900001").amendsNote).toBe(
      "Amends 0000320193-20-000050, which isn't among the 10-Ks and 10-Qs known at T.",
    );
  });

  it("can't measure a lag when EDGAR's period of report is the day it was accepted", () => {
    const same = build(
      appleTenKs,
      changed(appleTenQs, "0000320193-21-000065", { period_of_report: "2021-07-27" }),
    );
    expect(row(same, "0000320193-21-000065")).toMatchObject({
      lagDays: null,
      sentence: null,
      lagNote:
        "EDGAR gives the day it was accepted as its period of report, so its lag can't be measured.",
      placedOn: { year: 2021, month: 7, day: 27 },
    });

    const none = build(
      appleTenKs,
      changed(appleTenQs, "0000320193-21-000065", { period_of_report: null }),
    );
    expect(row(none, "0000320193-21-000065").lagNote).toMatch(/no period of report/);
  });

  it("says when T is after the data version was cut", () => {
    // The fixtures' data version, 20261019T120000Z, was cut at 8:00 AM ET on October 19, 2026.
    const cut = { year: 2026, month: 10, day: 19, hour: 8, minute: 0 };
    expect(build()).toMatchObject({ dataCut: cut, afterDataCut: false });
    const later = (list: FilingList) => ({ ...list, knowledge_time: "2026-11-02T09:30:00-05:00" });
    expect(build(later(appleTenKs), later(appleTenQs))).toMatchObject({
      dataCut: cut,
      afterDataCut: true,
    });
  });

  it("notes a family that filled a whole page, and one that came back empty", () => {
    expect(build(appleTenKs, appleTenQs, 4).truncated).toBe(true);
    const reason =
      "No 10-K filings from Apple Inc. had been accepted by EDGAR by December 31, 2021, 9:30 AM ET.";
    const empty = build({ ...appleTenKs, data: [], reason }, appleTenQs);
    expect(empty.reasons).toEqual({ "10-K": reason });
    expect(empty.rows.every((item) => item.family === "10-Q")).toBe(true);
  });
});

// GUIDELINES.md §13: a record dated after the knowledge time can't show as known.
describe("nothing after T", () => {
  it("leaves out and counts a filing accepted after T, and keeps one accepted at T", () => {
    const late = build(
      changed(appleTenKs, "0000320193-21-900001", {
        available_at: "2021-12-31T09:31:00-05:00",
      }),
    );
    expect(late.hidden).toBe(1);
    expect(late.rows.map((item) => item.key)).not.toContain("0000320193-21-900001");
    expect(row(late, "0000320193-21-000105").amendedBy).toEqual([]);

    const atT = build(
      changed(appleTenKs, "0000320193-21-900001", {
        available_at: "2021-12-31T09:30:00-05:00",
      }),
    );
    expect(atT.hidden).toBe(0);
    expect(atT.rows.map((item) => item.key)).toContain("0000320193-21-900001");
  });

  it("takes the earlier knowledge time when the two answers disagree", () => {
    const timeline = build(appleTenKs, {
      ...appleTenQs,
      knowledge_time: "2020-12-01T09:30:00-05:00",
    });
    expect(timeline.knowledgeTime).toEqual({ year: 2020, month: 12, day: 1, hour: 9, minute: 30 });
    // Both 2021 10-Ks and both 2021 10-Qs were accepted after December 1, 2020.
    expect(timeline.hidden).toBe(4);
  });
});

describe("selectWindow", () => {
  it("draws the two years before T, with a way to earlier filings", () => {
    const window = selectWindow(build(), tDate, tDate);
    expect(window.first).toEqual({ year: 2020, month: 1, day: 1 });
    expect(window.rows).toHaveLength(8);
    expect(window.rows.at(-1)?.key).toBe("0000320193-20-000052");
    expect(window.earlier).toEqual({ year: 2019, month: 12, day: 31 });
    expect(window.later).toBeNull();
    expect(window.newest).toEqual({ year: 2021, month: 9, day: 25 });
  });

  it("skips windows with no filing, both ways", () => {
    const timeline = build();
    const before = selectWindow(timeline, { year: 2019, month: 12, day: 31 }, tDate);
    expect(before.rows.map((item) => item.key)).toEqual(["0000320193-20-000010"]);
    expect(before.earlier).toEqual({ year: 2001, month: 12, day: 31 });
    expect(before.later).toEqual(tDate);

    const oldest = selectWindow(timeline, { year: 2001, month: 12, day: 31 }, tDate);
    expect(oldest.rows.map((item) => item.form)).toEqual(["10-K405"]);
    expect(oldest.earlier).toBeNull();
    expect(oldest.later).toEqual({ year: 2019, month: 12, day: 31 });
  });
});

describe("chartLayout", () => {
  it("puts each filing between its period end and its acceptance, with T inside", () => {
    const timeline = build();
    const layout = chartLayout(selectWindow(timeline, tDate, tDate), timeline.knowledgeTime);
    expect(layout.domain).toEqual([day(2020, 1, 1), day(2022, 1, 1)]);
    expect(layout.ticks.map((tick) => tick.label)).toEqual([
      "Jan 2020",
      "Apr 2020",
      "Jul 2020",
      "Oct 2020",
      "Jan 2021",
      "Apr 2021",
      "Jul 2021",
      "Oct 2021",
    ]);
    expect(layout.t).toBe(day(2021, 12, 31) + 570 / 1440);
    expect(layout.height).toBe(8 * 28 + 48);
    expect(layout.rows[0]).toMatchObject({
      key: "0000320193-21-900001",
      form: "10-K/A",
      amendment: true,
      hasPeriod: true,
      span: [day(2021, 9, 25), day(2021, 12, 15) + (16 * 60 + 30) / 1440],
      lagText: "81 days",
      tooltip: {
        title: "10-K/A for the fiscal year ended Sep 25, 2021",
        lines: [
          "Period ended Sep 25, 2021",
          "Accepted Dec 15, 2021, 4:30 PM ET",
          "Amendment published 81 days after the fiscal year ended",
        ],
      },
    });
  });

  it("stretches the axis to a later acceptance, and leaves T out of an earlier window", () => {
    const timeline = build();
    const window = selectWindow(timeline, { year: 2019, month: 12, day: 31 }, tDate);
    const layout = chartLayout(window, timeline.knowledgeTime);
    expect(layout.domain).toEqual([day(2018, 1, 1), day(2020, 1, 28) + (18 * 60 + 2) / 1440]);
    expect(layout.ticks).toHaveLength(9);
    expect(layout.t).toBeNull();
    expect(layout.height).toBe(120);
  });

  it("draws only the acceptance when the lag is unknown", () => {
    const timeline = build(
      appleTenKs,
      changed(appleTenQs, "0000320193-21-000065", { period_of_report: "2021-07-27" }),
    );
    const layout = chartLayout(selectWindow(timeline, tDate, tDate), timeline.knowledgeTime);
    const unknown = layout.rows.find((item) => item.key === "0000320193-21-000065");
    expect(unknown).toMatchObject({ hasPeriod: false, lagText: null });
    expect(unknown?.span[0]).toBe(unknown?.span[1]);
  });
});
