import { describe, expect, it } from "vitest";

import { appleTenKs, appleTenQs } from "@/features/filings/fixtures/apple-filings-2021";
import {
  caveatLines,
  familyLine,
  lessonSentence,
  median,
  summarizeLags,
  windowSentence,
} from "@/features/filings/lags";
import { buildFilingTimeline, selectWindow } from "@/features/filings/timeline";

const timeline = buildFilingTimeline({ "10-K": appleTenKs, "10-Q": appleTenQs });
const tDate = { year: 2021, month: 12, day: 31 };

describe("median", () => {
  it("is the middle value, or the mean of the two middle ones", () => {
    expect(median([33, 31, 32])).toBe(32);
    expect(median([31, 32, 33, 33])).toBe(32.5);
    expect(median([])).toBeNull();
  });
});

describe("summarizeLags", () => {
  it("keeps originals by family and amendments apart", () => {
    expect(summarizeLags(timeline.rows)).toEqual({
      tenQ: { count: 5, known: [31, 31, 32, 33, 33], median: 32, min: 31, max: 33 },
      tenK: { count: 3, known: [33, 33, 83], median: 33, min: 33, max: 83 },
      amendments: { count: 2, known: [74, 81], median: 77.5, min: 74, max: 81 },
      assumedTimes: 1,
      unknownLags: 0,
    });
  });
});

describe("familyLine", () => {
  it("gives the median and the range of each family, and the amendments' range", () => {
    const summary = summarizeLags(timeline.rows);
    expect(familyLine("10-Q", summary.tenQ)).toBe(
      "5, published a median of 32 days after their quarters ended (31 to 33 days)",
    );
    expect(familyLine("10-K", summary.tenK)).toBe(
      "3, published a median of 33 days after their fiscal years ended (33 to 83 days)",
    );
    expect(familyLine("amendments", summary.amendments)).toBe(
      "2, published 74 to 81 days after their periods ended",
    );
  });

  it("handles one filing, equal lags, unknown lags, and none", () => {
    const lags = (known: number[], count = known.length) => ({
      count,
      known,
      median: median(known),
      min: known[0] ?? null,
      max: known.at(-1) ?? null,
    });
    expect(familyLine("10-Q", lags([31]))).toBe("1, published 31 days after its quarter ended");
    expect(familyLine("10-Q", lags([34, 34, 34]))).toBe(
      "3, each published 34 days after its quarter ended",
    );
    expect(familyLine("10-K", lags([30, 40], 3))).toBe(
      "3, published a median of 35 days after their fiscal years ended (30 to 40 days); 1 without a lag that can be measured",
    );
    expect(familyLine("10-Q", lags([], 2))).toBe("2, none with a lag that can be measured");
    expect(familyLine("10-Q", lags([]))).toBeNull();
  });
});

describe("lessonSentence", () => {
  it("says how early a period end would have dated each filing", () => {
    expect(lessonSentence(summarizeLags(timeline.rows))).toBe(
      "Dating each 10-Q by its quarter's end would have used it about 32 days before anyone could read it; each 10-K, about 33 days before.",
    );
  });

  it("rounds a half-day median up", () => {
    const summary = summarizeLags(
      timeline.rows.filter((row) => row.key !== "0000320193-20-000010"),
    );
    expect(summary.tenQ.median).toBe(32.5);
    expect(lessonSentence(summary)).toMatch(
      /^Dating each 10-Q by its quarter's end would have used it about 33 days/,
    );
  });
});

describe("caveatLines", () => {
  it("counts assumed times", () => {
    expect(caveatLines(summarizeLags(timeline.rows))).toEqual([
      "1 filing's acceptance time is assumed: our source gives no exact time, so its lag counts from a conservative default.",
    ]);
  });
});

describe("windowSentence", () => {
  it("sums up a window's lags by group", () => {
    expect(windowSentence(selectWindow(timeline, tDate, tDate).rows)).toBe(
      "In these two years, 10-Qs came 31 to 33 days after their quarters ended, 10-Ks 33 days after their fiscal years ended, and amendments 74 to 81 days after their periods ended.",
    );
  });

  it("names a lone filing, and says nothing for an empty window", () => {
    const window = selectWindow(timeline, { year: 2019, month: 12, day: 31 }, tDate);
    expect(windowSentence(window.rows)).toBe(
      "In these two years, the 10-Q came 31 days after its quarter ended.",
    );
    expect(windowSentence([])).toBeNull();
  });
});
