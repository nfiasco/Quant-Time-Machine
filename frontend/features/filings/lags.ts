// How long a company's filings took to become public, in words (S9.4): the median and the
// range of the reporting lag per family, and what dating a filing by its period end would
// have done. Pure, so lags.test.ts can check it.

import type { Family, FilingRow } from "@/features/filings/timeline";
import { formatDays } from "@/lib/format";

/** One group's lags. Unknown lags are counted but left out of the numbers. */
export type FamilyLags = {
  count: number;
  /** The measurable lags, in days, smallest first. */
  known: number[];
  median: number | null;
  min: number | null;
  max: number | null;
};

export type LagSummary = {
  /** Original 10-Qs: amendments are kept apart, since they come so much later. */
  tenQ: FamilyLags;
  tenK: FamilyLags;
  amendments: FamilyLags;
  /** Filings whose acceptance time is a conservative default. */
  assumedTimes: number;
  /** Filings whose period of report can't give a lag. */
  unknownLags: number;
};

/** The middle value, or the mean of the two middle values; null for none. */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Sums up every row: originals by family, and amendments together. */
export function summarizeLags(rows: readonly FilingRow[]): LagSummary {
  const group = (keep: (row: FilingRow) => boolean): FamilyLags => {
    const chosen = rows.filter(keep);
    const known = chosen
      .map((row) => row.lagDays)
      .filter((lag): lag is number => lag !== null)
      .sort((a, b) => a - b);
    return {
      count: chosen.length,
      known,
      median: median(known),
      min: known[0] ?? null,
      max: known.at(-1) ?? null,
    };
  };
  return {
    tenQ: group((row) => row.family === "10-Q" && !row.isAmendment),
    tenK: group((row) => row.family === "10-K" && !row.isAmendment),
    amendments: group((row) => row.isAmendment),
    assumedTimes: rows.filter((row) => row.caveat !== null).length,
    unknownLags: rows.filter((row) => row.lagDays === null).length,
  };
}

const PERIOD: Record<Family | "amendments", { one: string; many: string }> = {
  "10-Q": { one: "its quarter", many: "their quarters" },
  "10-K": { one: "its fiscal year", many: "their fiscal years" },
  amendments: { one: "its period", many: "their periods" },
};

/**
 * One group in words, after its name: "5, published a median of 32 days after their
 * quarters ended (31 to 33 days)". Null when the group is empty.
 */
export function familyLine(kind: Family | "amendments", lags: FamilyLags): string | null {
  if (lags.count === 0) return null;
  const period = PERIOD[kind];
  const known = lags.known.length;
  if (known === 0) return `${lags.count}, none with a lag that can be measured`;

  const unknown = lags.count - known;
  const tail = unknown === 0 ? "" : `; ${unknown} without a lag that can be measured`;
  if (known === 1) {
    const which = lags.count === 1 ? "" : "one ";
    return `${lags.count}, ${which}published ${formatDays(lags.known[0])} after ${period.one} ended${tail}`;
  }
  if (lags.min === lags.max) {
    return `${lags.count}, each published ${formatDays(lags.min!)} after ${period.one} ended${tail}`;
  }
  if (kind === "amendments") {
    return `${lags.count}, published ${rangeText(lags)} after ${period.many} ended${tail}`;
  }
  return `${lags.count}, published a median of ${formatDays(lags.median!)} after ${period.many} ended (${rangeText(lags)})${tail}`;
}

/**
 * What dating a filing by its period end would have done: "Dating each 10-Q by its
 * quarter's end would have used it about 32 days before anyone could read it; each 10-K,
 * about 33 days before." Null without a measurable lag.
 */
export function lessonSentence(summary: LagSummary): string | null {
  const q = summary.tenQ.median;
  const k = summary.tenK.median;
  if (q !== null && k !== null) {
    return `Dating each 10-Q by its quarter's end would have used it about ${formatDays(q)} before anyone could read it; each 10-K, about ${formatDays(k)} before.`;
  }
  if (q !== null) {
    return `Dating each 10-Q by its quarter's end would have used it about ${formatDays(q)} before anyone could read it.`;
  }
  if (k !== null) {
    return `Dating each 10-K by its fiscal year's end would have used it about ${formatDays(k)} before anyone could read it.`;
  }
  return null;
}

/** The summary's caveats, as sentences. */
export function caveatLines(summary: LagSummary): string[] {
  const lines: string[] = [];
  const assumed = summary.assumedTimes;
  if (assumed > 0) {
    lines.push(
      assumed === 1
        ? "1 filing's acceptance time is assumed: our source gives no exact time, so its lag counts from a conservative default."
        : `${assumed} filings' acceptance times are assumed: our source gives no exact time, so their lags count from a conservative default.`,
    );
  }
  const unknown = summary.unknownLags;
  if (unknown > 0) {
    lines.push(
      unknown === 1
        ? "1 filing has no usable period of report in EDGAR, so its lag isn't counted."
        : `${unknown} filings have no usable period of report in EDGAR, so their lags aren't counted.`,
    );
  }
  return lines;
}

/**
 * The lags in one window, in a sentence: "In these two years, 10-Qs came 31 to 33 days
 * after their quarters ended, 10-Ks 33 days after their fiscal years ended, and
 * amendments 74 to 81 days after their periods ended." Null for an empty window.
 */
export function windowSentence(rows: readonly FilingRow[]): string | null {
  if (rows.length === 0) return null;
  const summary = summarizeLags(rows);
  const groups: [Family | "amendments", FamilyLags, string, string][] = [
    ["10-Q", summary.tenQ, "the 10-Q", "10-Qs"],
    ["10-K", summary.tenK, "the 10-K", "10-Ks"],
    ["amendments", summary.amendments, "the amendment", "amendments"],
  ];
  const parts = groups
    .filter(([, lags]) => lags.known.length > 0)
    .map(([kind, lags, one, many]) => {
      const single = lags.known.length === 1;
      const days = lags.min === lags.max ? formatDays(lags.min!) : rangeText(lags);
      const period = single ? PERIOD[kind].one : PERIOD[kind].many;
      return { subject: single ? one : many, rest: `${days} after ${period} ended` };
    });
  if (parts.length === 0) return "No filing in these two years has a lag that can be measured.";

  // The verb goes with the first group only: "10-Qs came 31 to 33 days …, 10-Ks 33 days …".
  const phrases = parts.map(({ subject, rest }, index) =>
    index === 0 ? `${subject} came ${rest}` : `${subject} ${rest}`,
  );
  const joined =
    phrases.length === 1
      ? phrases[0]
      : `${phrases.slice(0, -1).join(", ")}${phrases.length > 2 ? "," : ""} and ${phrases.at(-1)}`;
  return `In these two years, ${joined}.`;
}

function rangeText(lags: FamilyLags): string {
  return `${lags.min} to ${formatDays(lags.max!)}`;
}
