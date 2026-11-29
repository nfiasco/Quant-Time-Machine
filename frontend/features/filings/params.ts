// The filing timeline's URL and form rules (S9.4), in one place. The URL holds the view:
// `ticker` (the API's own name for it), `as_of` for the knowledge time T, and `until`, the
// last day of the two years of period ends drawn. Pure functions: the page parses the URL
// with them, the form validates with them, and params.test.ts checks them.

import type { ApiFailure } from "@/lib/api/errors";
import { TICKER_PATTERN } from "@/lib/companies";
import {
  DEFAULT_DECISION_TIME,
  epochDay,
  parseAsOf,
  parseIsoDate,
  toAsOfParam,
  toEtDateTime,
  type EtDate,
  type EtDateTime,
} from "@/lib/time";

const pad = (n: number) => String(n).padStart(2, "0");

/** What a blank time field means when there's a date: 09:30, the market open. */
export const DEFAULT_TIME = `${pad(DEFAULT_DECISION_TIME.hour)}:${pad(DEFAULT_DECISION_TIME.minute)}`;

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const OFFSET_PATTERN = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/i;

/** The first year `until` may name: `Date.UTC` reads years 0–99 as the 1900s. */
const FIRST_YEAR = 1900;

/** The form's fields, which are also the API's names for them in a 404 or 422. */
export type ParamName = "ticker" | "as_of";

/** A message per field, shown under it. */
export type FieldErrors = Partial<Record<ParamName, string>>;

/** What the form holds. */
export type FilingsValues = {
  ticker: string;
  /** `YYYY-MM-DD`, or "" for now. */
  date: string;
  /** `HH:mm`; "" means 09:30 ET. Ignored without a date. */
  time: string;
};

/** A valid request. */
export type FilingsQuery = {
  ticker: string;
  /** The knowledge time T, or null for now. */
  moment: EtDateTime | null;
  /** The window's last day, or null for T's date: the two years before T. */
  until: EtDate | null;
};

export type FilingsUrlState =
  | "blank" // no company yet
  | "ready" // a valid query
  | "invalid"; // something in the URL can't be used: see `issues`

export type FilingsUrl = {
  /** What the form starts from. */
  values: FilingsValues;
  /** Problems with the URL, by field. */
  issues: FieldErrors;
  /** Why `until` was set aside, as a sentence to show, or null. */
  untilIssue: string | null;
  /** Set only when the state is "ready". */
  query: FilingsQuery | null;
  state: FilingsUrlState;
};

/** "Now" as a knowledge time, fixed for one request. */
export type Now = {
  /** The API's `as_of` in UTC, to the minute, such as `2026-11-29T15:04Z`. */
  asOf: string;
  /** The same minute on the New York wall clock. */
  moment: EtDateTime;
};

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * The knowledge time "now" stands for, to the minute. It goes to the API in UTC, because a
 * New York time without an offset can fall in the hour the clocks go back, which the API
 * refuses; to the minute, so the API's cache answers a minute's requests once.
 */
export function nowAsOf(instant: number): Now {
  const minute = new Date(Math.floor(instant / 60_000) * 60_000);
  return { asOf: `${minute.toISOString().slice(0, 16)}Z`, moment: toEtDateTime(minute) };
}

/**
 * Now, read once per request by the page after `await connection()`. It's here, not in
 * the page, because a Server Component's body must not read the clock directly.
 */
export function currentNow(): Now {
  return nowAsOf(Date.now());
}

/** The calendar date of a moment. */
export function dateOf(moment: EtDateTime): EtDate {
  return { year: moment.year, month: moment.month, day: moment.day };
}

/** Parses the page's search params into form values, problems, and a query to run. */
export function parseFilingsUrl(searchParams: SearchParams, now: EtDateTime): FilingsUrl {
  const ticker = first(searchParams.ticker).toUpperCase();
  const rawAsOf = first(searchParams.as_of);
  const rawUntil = first(searchParams.until);
  const moment = rawAsOf ? parseAsOf(rawAsOf) : null;
  const values: FilingsValues = {
    ticker,
    date: moment ? toAsOfParam(moment).slice(0, 10) : "",
    time: moment ? toAsOfParam(moment).slice(11) : "",
  };

  const issues: FieldErrors = {};
  if (rawAsOf && !moment) issues.as_of = asOfIssue(rawAsOf);
  else if (moment && isAfter(moment, now)) issues.as_of = futureIssue(toAsOfParam(moment));
  if (ticker && !TICKER_PATTERN.test(ticker)) issues.ticker = tickerIssue(ticker);

  if (Object.keys(issues).length > 0) {
    return { values, issues, untilIssue: null, query: null, state: "invalid" };
  }
  if (!ticker) return { values, issues, untilIssue: null, query: null, state: "blank" };

  // An unreadable `until` falls back to the two years before T, and says so. One at or
  // after T's date is the same window, so the link stays as short as it can be.
  let until = rawUntil ? parseIsoDate(rawUntil) : null;
  let untilIssue: string | null = null;
  if (rawUntil && (!until || until.year < FIRST_YEAR)) {
    untilIssue = `“${rawUntil}” isn't a date such as 2019-12-31, so this shows the two years before T.`;
    until = null;
  }
  if (until && epochDay(until) >= epochDay(dateOf(moment ?? now))) until = null;

  return { values, issues, untilIssue, query: { ticker, moment, until }, state: "ready" };
}

/** Checks the form's values before they go into the URL. `now` is read when it's sent. */
export function validateValues(
  values: FilingsValues,
  now: EtDateTime,
): { errors: FieldErrors; query: FilingsQuery | null } {
  const errors: FieldErrors = {};
  const ticker = values.ticker.trim().toUpperCase();
  if (!ticker) errors.ticker = "Choose a company.";
  else if (!TICKER_PATTERN.test(ticker)) errors.ticker = tickerIssue(ticker);

  let moment: EtDateTime | null = null;
  if (values.date) {
    const time = values.time.trim() || DEFAULT_TIME;
    moment = TIME_PATTERN.test(time) ? parseAsOf(`${values.date}T${time.slice(0, 5)}`) : null;
    if (!TIME_PATTERN.test(time)) errors.as_of = "Use a time such as 09:30.";
    else if (!moment) errors.as_of = "That date doesn't exist.";
    else if (isAfter(moment, now))
      errors.as_of = "Pick a moment that has passed, or leave the date blank for now.";
  }

  if (Object.keys(errors).length > 0) return { errors, query: null };
  return { errors, query: { ticker, moment, until: null } };
}

/**
 * A string that's equal for equal values, so the form can tell when the URL now holds
 * something else (after back or forward) and reset itself.
 */
export function valuesKey(values: FilingsValues): string {
  const time = values.date ? (values.time.trim() || DEFAULT_TIME).slice(0, 5) : "";
  return `${values.ticker.trim().toUpperCase()}|${values.date}T${time}`;
}

/**
 * Maps an API failure onto form fields: an unknown ticker to the company, and a 422's
 * details by field. Other failures belong to no field.
 */
export function fieldErrorsFromFailure(failure: ApiFailure): FieldErrors {
  if (failure.kind !== "response") return {};
  if (failure.code === "unknown_ticker") return { ticker: failure.message };
  if (failure.code !== "invalid_request") return {};

  const errors: FieldErrors = {};
  for (const { field, message } of failure.details) {
    if ((field === "ticker" || field === "as_of") && !errors[field]) errors[field] = message;
  }
  return errors;
}

/** Whether a moment comes after another. */
export function isAfter(a: EtDateTime, b: EtDateTime): boolean {
  return toAsOfParam(a) > toAsOfParam(b);
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function asOfIssue(raw: string): string {
  if (OFFSET_PATTERN.test(raw)) {
    return `“${raw}” has a time zone. The filing timeline uses New York time without an offset, such as 2020-06-05T09:30.`;
  }
  return `“${raw}” isn't a knowledge time. Use a date such as 2020-06-05 (09:30 ET that day) or a New York time such as 2020-06-05T09:30.`;
}

function futureIssue(asOf: string): string {
  return `“${asOf}” is after now. The filing timeline shows what was known at a moment that has passed.`;
}

function tickerIssue(ticker: string): string {
  return `“${ticker}” isn't a ticker: use one company's ticker, in letters and digits, with “.” or “-” for a share class, such as BRK.B.`;
}
