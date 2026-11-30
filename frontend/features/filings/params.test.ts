import { describe, expect, it } from "vitest";

import {
  fieldErrorsFromFailure,
  nowAsOf,
  parseFilingsUrl,
  validateValues,
  valuesKey,
} from "@/features/filings/params";
import { filingsHref } from "@/lib/filings";

// 10:04 AM ET on November 29, 2026.
const now = { year: 2026, month: 11, day: 29, hour: 10, minute: 4 };

describe("parseFilingsUrl", () => {
  it("is blank without a company, keeping a valid moment for the form", () => {
    expect(parseFilingsUrl({}, now)).toEqual({
      values: { ticker: "", date: "", time: "" },
      issues: {},
      untilIssue: null,
      query: null,
      state: "blank",
    });
    expect(parseFilingsUrl({ as_of: "2020-06-05" }, now)).toMatchObject({
      values: { ticker: "", date: "2020-06-05", time: "09:30" },
      state: "blank",
    });
  });

  it("reads a company in any case, with T now when there's no as_of", () => {
    expect(parseFilingsUrl({ ticker: "aapl" }, now)).toMatchObject({
      state: "ready",
      query: { ticker: "AAPL", moment: null, until: null },
    });
  });

  it("reads a bare date as 09:30 ET", () => {
    expect(parseFilingsUrl({ ticker: "AAPL", as_of: "2020-06-05" }, now).query?.moment).toEqual({
      year: 2020,
      month: 6,
      day: 5,
      hour: 9,
      minute: 30,
    });
  });

  it("refuses a moment after now, a time zone, a bad date, and a list of tickers", () => {
    const issue = (params: Record<string, string>) => parseFilingsUrl(params, now).issues;
    expect(issue({ ticker: "AAPL", as_of: "2030-01-01" }).as_of).toMatch(/is after now/);
    expect(issue({ ticker: "AAPL", as_of: "2020-06-05T13:30Z" }).as_of).toMatch(/time zone/);
    expect(issue({ ticker: "AAPL", as_of: "yesterday" }).as_of).toMatch(/isn't a knowledge time/);
    expect(issue({ ticker: "AAPL,MSFT" }).ticker).toMatch(/isn't a ticker/);
    expect(parseFilingsUrl({ ticker: "AAPL,MSFT" }, now).state).toBe("invalid");
  });

  it("reads until, and sets an unreadable one aside with a note", () => {
    const ready = parseFilingsUrl(
      { ticker: "AAPL", as_of: "2021-12-31", until: "2019-12-31" },
      now,
    );
    expect(ready.query?.until).toEqual({ year: 2019, month: 12, day: 31 });
    expect(ready.untilIssue).toBeNull();

    for (const until of ["2019-13-01", "1850-01-01", "soon"]) {
      const set = parseFilingsUrl({ ticker: "AAPL", until }, now);
      expect(set.query?.until).toBeNull();
      expect(set.untilIssue).toMatch(/two years before T/);
    }
  });

  it("treats until on or after T's date as the two years before T", () => {
    for (const until of ["2021-12-31", "2030-01-01"]) {
      const parsed = parseFilingsUrl({ ticker: "AAPL", as_of: "2021-12-31", until }, now);
      expect(parsed.query?.until).toBeNull();
      expect(parsed.untilIssue).toBeNull();
    }
  });

  it("round-trips through filingsHref", () => {
    const query = {
      ticker: "AAPL",
      moment: { year: 2021, month: 12, day: 31, hour: 9, minute: 30 },
      until: { year: 2019, month: 12, day: 31 },
    };
    const href = filingsHref(query);
    const params = Object.fromEntries(new URLSearchParams(href.split("?")[1]));
    expect(parseFilingsUrl(params, now).query).toEqual(query);
  });
});

describe("nowAsOf", () => {
  it("sends now to the API in UTC, to the minute, and shows it in New York time", () => {
    expect(nowAsOf(Date.UTC(2026, 10, 29, 15, 4, 37))).toEqual({
      asOf: "2026-11-29T15:04Z",
      moment: now,
    });
    // Daylight saving time: New York is four hours behind UTC.
    expect(nowAsOf(Date.UTC(2026, 6, 1, 15, 4)).moment).toEqual({
      year: 2026,
      month: 7,
      day: 1,
      hour: 11,
      minute: 4,
    });
  });
});

describe("validateValues", () => {
  const values = (ticker: string, date = "", time = "") => ({ ticker, date, time });

  it("needs a company, and leaves T now without a date", () => {
    expect(validateValues(values(""), now).errors.ticker).toBe("Choose a company.");
    expect(validateValues(values("msft"), now).query).toEqual({
      ticker: "MSFT",
      moment: null,
      until: null,
    });
  });

  it("reads a date and time, 09:30 when the time is blank", () => {
    expect(validateValues(values("AAPL", "2020-06-05"), now).query?.moment).toMatchObject({
      hour: 9,
      minute: 30,
    });
    expect(validateValues(values("AAPL", "2020-06-05", "25:00"), now).errors.as_of).toBe(
      "Use a time such as 09:30.",
    );
    expect(validateValues(values("AAPL", "2030-01-01"), now).errors.as_of).toMatch(
      /moment that has passed/,
    );
  });
});

describe("valuesKey", () => {
  it("ignores case, and the time without a date", () => {
    expect(valuesKey({ ticker: "aapl", date: "", time: "09:30" })).toBe(
      valuesKey({ ticker: "AAPL", date: "", time: "" }),
    );
    expect(valuesKey({ ticker: "AAPL", date: "2020-06-05", time: "" })).toBe(
      valuesKey({ ticker: "AAPL", date: "2020-06-05", time: "09:30" }),
    );
  });
});

describe("fieldErrorsFromFailure", () => {
  it("puts an unknown ticker on the company and a 422's details on their fields", () => {
    expect(
      fieldErrorsFromFailure({
        kind: "response",
        status: 404,
        code: "unknown_ticker",
        message: "No security in our data used the ticker CELG as of now.",
        details: [],
      }),
    ).toEqual({ ticker: "No security in our data used the ticker CELG as of now." });
    expect(
      fieldErrorsFromFailure({
        kind: "response",
        status: 422,
        code: "invalid_request",
        message: "x",
        details: [{ field: "as_of", message: "That time happened twice." }],
      }),
    ).toEqual({ as_of: "That time happened twice." });
    expect(fieldErrorsFromFailure({ kind: "timeout" })).toEqual({});
  });
});
