// Turns a company's 10-Ks and 10-Qs (GET /v1/filings/{ticker}, one call per family) into
// the filing timeline's rows (S9.4): each filing's period end against EDGAR's acceptance
// time, and the reporting lag between them. Pure, so timeline.test.ts can check it.
//
// A filing is public from its acceptance time, never its period end (time-model rule 5).
// Each record's own `available_at` is checked against the knowledge time T: one accepted
// after T is left out and counted in `hidden`, so a future filing can never show, even if
// the API sent one.

import { FILINGS_LIMIT } from "@/lib/api/filings";
import type { Filing, V1Response } from "@/lib/api/types";
import { edgarLink, filingLabel, type SourceLink } from "@/lib/filings";
import { formatDays } from "@/lib/format";
import {
  addDays,
  addYears,
  dataVersionInstant,
  daysBetween,
  epochDay,
  etDateTimeOf,
  formatEtMonth,
  formatEtShortDate,
  formatEtTime,
  instantOf,
  parseIsoDate,
  timeCaveat,
  toEtDateTime,
  type EtDate,
  type EtDateTime,
} from "@/lib/time";

/** The two families the timeline draws. 8-Ks report events, not fiscal periods. */
export type Family = "10-K" | "10-Q";

export const FAMILIES: readonly Family[] = ["10-K", "10-Q"];

/** Another filing, named from a row. */
export type FilingRef = { key: string; form: string; text: string };

export type FilingRow = {
  /** The accession number, unique per filing. */
  key: string;
  family: Family;
  /** As filed, such as 10-Q, 10-K405, or 10-Q/A. */
  form: string;
  isAmendment: boolean;
  /** "10-Q for the quarter ended Mar 28, 2020". */
  title: string;
  periodEnd: EtDate | null;
  /** EDGAR's acceptance time, New York time: when the filing became public. */
  accepted: EtDateTime;
  /** "Apr 30, 2020, 6:03 PM ET", or "Dec 21, 2001 · end of day, assumed". */
  acceptedText: string;
  /** Calendar days from the period end to the acceptance date, or null when unknown. */
  lagDays: number | null;
  /** Why the lag is unknown, or null. */
  lagNote: string | null;
  /** "Published 33 days after the quarter ended", or null when the lag is unknown. */
  sentence: string | null;
  /** The day the row is drawn on: its period end, or its acceptance date without a lag. */
  placedOn: EtDate;
  /** A caveat about an assumed acceptance time, or null. */
  caveat: string | null;
  /** When EDGAR's filing date isn't the acceptance date, what that means. */
  filedNote: string | null;
  /** The filing an amendment changes, when it's in the list. */
  amends: FilingRef | null;
  /** About an amendment whose original isn't in the list, or null. */
  amendsNote: string | null;
  /** Amendments of this filing, oldest first. */
  amendedBy: FilingRef[];
  link: SourceLink;
  /** For sorting and comparing: milliseconds since the epoch. */
  instant: number;
};

export type FilingTimeline = {
  knowledgeTime: EtDateTime;
  dataVersion: string | null;
  /** When the data version was cut, New York time, if its name says. */
  dataCut: EtDateTime | null;
  /** T is after the data version's cut, so a filing accepted since isn't here yet. */
  afterDataCut: boolean;
  /** The company as known at T, or null when nothing was filed by then. */
  company: { name: string; ticker: string; ciks: number[] } | null;
  /** Newest first: by where each is drawn, then by acceptance. */
  rows: FilingRow[];
  /** Filings left out: accepted after T, or with a time that can't be read. Should be 0. */
  hidden: number;
  /** A family filled a whole page, so older filings may be missing. */
  truncated: boolean;
  /** Each family that came back empty, with the API's sentence. */
  reasons: Partial<Record<Family, string>>;
};

/**
 * Builds the timeline from the two families' responses. T is the earlier of the two
 * responses' knowledge times, which are equal when the page asks both at one moment.
 */
export function buildFilingTimeline(
  responses: Record<Family, V1Response<Filing[]>>,
  limit: number = FILINGS_LIMIT,
): FilingTimeline {
  const knowledgeTimes = FAMILIES.map((family) => responses[family].knowledge_time);
  const instants = knowledgeTimes.map(instantOf);
  const earliest = instants[0] <= instants[1] ? 0 : 1;
  const t = instants[earliest];
  const knowledgeTime = etDateTimeOf(knowledgeTimes[earliest]);
  if (!knowledgeTime || Number.isNaN(t)) {
    throw new Error(`Unexpected knowledge_time from the API: ${knowledgeTimes[earliest]}`);
  }

  let hidden = 0;
  const seen = new Set<string>();
  const filings: { family: Family; filing: Filing; row: FilingRow }[] = [];
  const reasons: Partial<Record<Family, string>> = {};
  for (const family of FAMILIES) {
    const response = responses[family];
    if (response.data.length === 0 && response.reason) reasons[family] = response.reason;
    for (const filing of response.data) {
      if (seen.has(filing.accession_number)) continue;
      const row = rowOf(family, filing);
      if (!row || row.instant > t) {
        hidden += 1;
        continue;
      }
      seen.add(filing.accession_number);
      filings.push({ family, filing, row });
    }
  }

  // Link each amendment and its original, both ways.
  const byKey = new Map(filings.map(({ row }) => [row.key, row]));
  for (const { filing, row } of filings) {
    if (!row.isAmendment) continue;
    const original = filing.amends ? byKey.get(filing.amends) : undefined;
    if (original) {
      row.amends = {
        key: original.key,
        form: original.form,
        text: `Amends the ${original.form} accepted ${original.acceptedText}`,
      };
      original.amendedBy.push({
        key: row.key,
        form: row.form,
        text: `Amended ${row.acceptedText} (${row.form})`,
      });
    } else {
      row.amendsNote = filing.amends
        ? `Amends ${filing.amends}, which isn't among the 10-Ks and 10-Qs known at T.`
        : "EDGAR doesn't say which filing it amends.";
    }
  }
  for (const { row } of filings) {
    row.amendedBy.sort((a, b) => byKey.get(a.key)!.instant - byKey.get(b.key)!.instant);
  }

  const rows = filings
    .map(({ row }) => row)
    .sort(
      (a, b) =>
        epochDay(b.placedOn) - epochDay(a.placedOn) ||
        b.instant - a.instant ||
        (a.key < b.key ? 1 : a.key > b.key ? -1 : 0),
    );

  const firstFiling = filings[0]?.filing;
  const dataVersion = responses["10-K"].data_version ?? responses["10-Q"].data_version;
  const cut = dataVersionInstant(dataVersion);
  return {
    knowledgeTime,
    dataVersion,
    dataCut: cut === null ? null : toEtDateTime(new Date(cut)),
    afterDataCut: cut !== null && t > cut,
    company: firstFiling
      ? {
          name: firstFiling.company_name,
          ticker: firstFiling.ticker,
          ciks: [...new Set(filings.map(({ filing }) => filing.cik))].sort((a, b) => a - b),
        }
      : null,
    rows,
    hidden,
    truncated: FAMILIES.some((family) => responses[family].data.length >= limit),
    reasons,
  };
}

/** A window of two years of period ends, ending on `until`, and the ways out of it. */
export type TimelineWindow = {
  /** The window's first day: the day after `until` two years earlier. */
  first: EtDate;
  until: EtDate;
  /** The rows drawn on a day in the window, newest first. */
  rows: FilingRow[];
  /** The `until` of the nearest earlier window with a filing, or null. */
  earlier: EtDate | null;
  /** The `until` of the nearest later window with a filing, up to T's date, or null. */
  later: EtDate | null;
  /** The day the newest filing is drawn on, for a link out of an empty window. */
  newest: EtDate | null;
};

const MAX_STEPS = 500;

/** The window ending on `until`, which is at most T's date (`tDate`). */
export function selectWindow(
  timeline: FilingTimeline,
  until: EtDate,
  tDate: EtDate,
): TimelineWindow {
  const placed = timeline.rows.map((row) => ({ row, day: epochDay(row.placedOn) }));
  const firstOf = (end: EtDate) => addDays(addYears(end, -2), 1);
  const has = (end: EtDate) => {
    const [from, to] = [epochDay(firstOf(end)), epochDay(end)];
    return placed.some(({ day }) => day >= from && day <= to);
  };

  const first = firstOf(until);
  const [from, to] = [epochDay(first), epochDay(until)];
  const rows = placed.filter(({ day }) => day >= from && day <= to).map(({ row }) => row);

  // Step two years at a time, past windows with nothing in them. EDGAR's filings start
  // in 1993, so a few hundred steps is more than enough; the bound only guards the loop.
  let earlier: EtDate | null = null;
  if (placed.some(({ day }) => day < from)) {
    for (let step = 1; !earlier && step <= MAX_STEPS; step += 1) {
      const end = addYears(until, -2 * step);
      if (has(end)) earlier = end;
    }
  }

  let later: EtDate | null = null;
  if (placed.some(({ day }) => day > to) && epochDay(until) < epochDay(tDate)) {
    for (let step = 1; !later && step <= MAX_STEPS; step += 1) {
      const end = addYears(until, 2 * step);
      if (epochDay(end) >= epochDay(tDate)) later = tDate;
      else if (has(end)) later = end;
    }
  }

  return { first, until, rows, earlier, later, newest: timeline.rows[0]?.placedOn ?? null };
}

/** One row of the chart: a span of days on the time axis, with what to say about it. */
export type ChartRow = {
  key: string;
  form: string;
  amendment: boolean;
  /** Days since the epoch: from the period end (or the acceptance) to the acceptance. */
  span: [number, number];
  /** False when the lag is unknown: only the acceptance is drawn. */
  hasPeriod: boolean;
  /** "33 days", or null when the lag is unknown. */
  lagText: string | null;
  tooltip: { title: string; lines: string[] };
};

export type ChartLayout = {
  rows: ChartRow[];
  /** The time axis, in days since the epoch. */
  domain: [number, number];
  /** The first day of each quarter on the axis. */
  ticks: { value: number; label: string }[];
  /** Where T is on the axis, or null when it's outside the window. */
  t: number | null;
  /** The chart's height in pixels, by its number of rows. */
  height: number;
};

const ROW_HEIGHT = 28;
const AXIS_HEIGHT = 48;
const MIN_HEIGHT = 120;

/**
 * Where everything in a window goes on the chart's time axis. The axis runs from the
 * window's first day to the later of the end of `until` and the latest acceptance, since
 * in a window before T a filing can be accepted after `until`.
 */
export function chartLayout(window: TimelineWindow, knowledgeTime: EtDateTime): ChartLayout {
  const rows = window.rows.map((row): ChartRow => {
    const accepted = dayNumber(row.accepted);
    const hasPeriod = row.lagDays !== null && row.periodEnd !== null;
    const lines = [
      row.periodEnd ? `Period ended ${formatEtShortDate(row.periodEnd)}` : "No period of report",
      `Accepted ${row.acceptedText}`,
      row.sentence ?? row.lagNote ?? "",
      row.caveat ?? "",
    ].filter(Boolean);
    return {
      key: row.key,
      form: row.form,
      amendment: row.isAmendment,
      span: hasPeriod ? [epochDay(row.periodEnd!), accepted] : [accepted, accepted],
      hasPeriod,
      lagText: row.lagDays === null ? null : formatDays(row.lagDays),
      tooltip: { title: row.title, lines },
    };
  });

  const left = epochDay(window.first);
  const right = Math.max(epochDay(window.until) + 1, ...rows.map((row) => row.span[1]));
  const ticks: ChartLayout["ticks"] = [];
  for (
    let month: EtDate = { year: window.first.year, month: window.first.month, day: 1 };
    epochDay(month) < right;
    month = nextMonth(month)
  ) {
    if ((month.month - 1) % 3 === 0 && epochDay(month) >= left) {
      ticks.push({ value: epochDay(month), label: formatEtMonth(month) });
    }
  }

  const t = dayNumber(knowledgeTime);
  return {
    rows,
    domain: [left, right],
    ticks,
    t: t >= left && t <= right ? t : null,
    height: Math.max(rows.length * ROW_HEIGHT + AXIS_HEIGHT, MIN_HEIGHT),
  };
}

/** A moment on the chart's axis: its day, plus the time of day as a fraction of it. */
function dayNumber(moment: EtDateTime): number {
  return epochDay(moment) + (moment.hour * 60 + moment.minute) / 1440;
}

function nextMonth(date: EtDate): EtDate {
  return date.month === 12
    ? { year: date.year + 1, month: 1, day: 1 }
    : { year: date.year, month: date.month + 1, day: 1 };
}

/** What the period a family's filing covers is called. */
function periodKind(family: Family, form: string): string {
  if (/^10-[KQ]T/.test(form)) return "transition period";
  return family === "10-K" ? "fiscal year" : "quarter";
}

function rowOf(family: Family, filing: Filing): FilingRow | null {
  const accepted = etDateTimeOf(filing.available_at);
  const instant = instantOf(filing.available_at);
  if (!accepted || Number.isNaN(instant)) return null;
  const acceptedDate: EtDate = { year: accepted.year, month: accepted.month, day: accepted.day };
  const periodEnd = filing.period_of_report ? parseIsoDate(filing.period_of_report) : null;
  const { timeNote, caveat } = timeCaveat(filing);
  const acceptedText = timeNote
    ? `${formatEtShortDate(accepted)} · ${timeNote}`
    : `${formatEtShortDate(accepted)}, ${formatEtTime(accepted)}`;

  const days = periodEnd ? daysBetween(periodEnd, acceptedDate) : null;
  const lagDays = days !== null && days > 0 ? days : null;
  const lagNote =
    days === null
      ? "EDGAR gives no period of report for this filing, so its lag can't be measured."
      : days === 0
        ? "EDGAR gives the day it was accepted as its period of report, so its lag can't be measured."
        : days < 0
          ? "EDGAR gives a period of report after the day it was accepted, so its lag can't be measured."
          : null;
  const kind = periodKind(family, filing.form);
  const sentence =
    lagDays === null
      ? null
      : `${filing.is_amendment ? "Amendment published" : "Published"} ${formatDays(lagDays)} after the ${kind} ended`;

  const filed = parseIsoDate(filing.filing_date);
  const filedNote =
    filed && daysBetween(acceptedDate, filed) > 0
      ? `EDGAR's filing date is ${formatEtShortDate(filed)}, a later day; it counts from its acceptance.`
      : null;

  return {
    key: filing.accession_number,
    family,
    form: filing.form,
    isAmendment: filing.is_amendment,
    title: filingLabel(family, filing),
    periodEnd,
    accepted,
    acceptedText,
    lagDays,
    lagNote,
    sentence,
    placedOn: lagDays !== null && periodEnd ? periodEnd : acceptedDate,
    caveat: caveat ?? null,
    filedNote,
    amends: null,
    amendsNote: null,
    amendedBy: [],
    link: edgarLink(filing),
    instant,
  };
}
