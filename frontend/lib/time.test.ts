import { describe, expect, it } from "vitest";

import {
  addDays,
  addYears,
  dataVersionInstant,
  daysBetween,
  epochDay,
  etDateOf,
  etDateTimeOf,
  formatEtDateTime,
  formatEtMonth,
  formatPeriod,
  instantOf,
  parseAsOf,
  parseIsoDate,
  timeCaveat,
  toAsOfParam,
  toIsoDate,
} from "@/lib/time";

describe("parseAsOf", () => {
  it("reads a bare date as 09:30 ET (roadmap §2.2)", () => {
    expect(parseAsOf("2020-06-05")).toEqual({ year: 2020, month: 6, day: 5, hour: 9, minute: 30 });
  });

  it("reads a New York time and drops seconds", () => {
    expect(parseAsOf("2020-06-05T08:30:59")).toEqual({
      year: 2020,
      month: 6,
      day: 5,
      hour: 8,
      minute: 30,
    });
  });

  it("rejects offsets and dates that don't exist", () => {
    expect(parseAsOf("2020-06-05T13:30Z")).toBeNull();
    expect(parseAsOf("2020-02-30")).toBeNull();
    expect(parseAsOf("banana")).toBeNull();
  });

  it("round-trips through toAsOfParam", () => {
    expect(toAsOfParam(parseAsOf("2020-06-05")!)).toBe("2020-06-05T09:30");
  });
});

describe("etDateTimeOf", () => {
  it("reads the ET wall-clock time of an API timestamp", () => {
    expect(etDateTimeOf("2020-06-05T08:30:00-04:00")).toEqual({
      year: 2020,
      month: 6,
      day: 5,
      hour: 8,
      minute: 30,
    });
    expect(formatEtDateTime(etDateTimeOf("2020-04-30T18:03:10-04:00")!)).toBe(
      "April 30, 2020, 6:03 PM ET",
    );
  });

  it("handles fractions of a second", () => {
    expect(etDateTimeOf("2001-03-30T23:59:59.999999-05:00")).toMatchObject({
      hour: 23,
      minute: 59,
    });
  });
});

describe("instantOf", () => {
  it("is the absolute instant", () => {
    expect(instantOf("2020-06-05T09:30:00-04:00")).toBe(Date.UTC(2020, 5, 5, 13, 30));
  });

  it("orders times across the end of daylight saving time", () => {
    // 1:30 AM EDT happens before 1:15 AM EST on November 1, 2020.
    expect(instantOf("2020-11-01T01:30:00-04:00")).toBeLessThan(
      instantOf("2020-11-01T01:15:00-05:00"),
    );
  });

  it("keeps microseconds, so an assumed end of day stays before the next day", () => {
    const endOfDay = instantOf("2001-03-30T23:59:59.999999-05:00");
    expect(endOfDay).toBeGreaterThan(instantOf("2001-03-30T23:59:59.999-05:00"));
    expect(endOfDay).toBeLessThan(instantOf("2001-03-31T00:00:00-05:00"));
  });

  it("is NaN for a malformed value", () => {
    expect(instantOf("not a time")).toBeNaN();
  });
});

describe("parseIsoDate", () => {
  it("reads a calendar date and rejects anything else", () => {
    expect(parseIsoDate("2020-06-04")).toEqual({ year: 2020, month: 6, day: 4 });
    expect(parseIsoDate("2020-06-04T16:00")).toBeNull();
    expect(parseIsoDate("2021-02-29")).toBeNull();
  });
});

describe("formatPeriod", () => {
  it("names a period the way people say it", () => {
    expect(formatPeriod("2020-05-01", "Monthly")).toBe("May 2020");
    expect(formatPeriod("2020-04-01", "Quarterly")).toBe("Q2 2020");
    expect(formatPeriod("2020-01-01", "Annual")).toBe("2020");
    expect(formatPeriod("2020-06-04", "Daily")).toBe("Jun 4, 2020");
  });

  it("returns a malformed period unchanged", () => {
    expect(formatPeriod("2020-05", "Monthly")).toBe("2020-05");
  });
});

describe("formatEtMonth", () => {
  it("names a month in three letters, for an axis", () => {
    expect(formatEtMonth({ year: 2020, month: 6, day: 1 })).toBe("Jun 2020");
    expect(formatEtMonth({ year: 2010, month: 1, day: 4 })).toBe("Jan 2010");
  });
});

const date = (value: string) => {
  const parsed = parseIsoDate(value);
  if (!parsed) throw new Error(`not a date: ${value}`);
  return parsed;
};

describe("daysBetween", () => {
  it("counts calendar days, as a filing's lag (time-model rule 5)", () => {
    // Apple's fiscal Q2 2020 ended March 28; its 10-Q was accepted on April 30.
    expect(daysBetween(date("2020-03-28"), date("2020-04-30"))).toBe(33);
    expect(daysBetween(date("2019-12-28"), date("2020-01-28"))).toBe(31);
  });

  it("isn't shifted by daylight saving time or leap days", () => {
    expect(daysBetween(date("2020-03-07"), date("2020-03-09"))).toBe(2);
    expect(daysBetween(date("2020-10-31"), date("2020-11-02"))).toBe(2);
    expect(daysBetween(date("2020-02-28"), date("2020-03-01"))).toBe(2);
  });

  it("is negative when the second date comes first", () => {
    expect(daysBetween(date("2020-04-30"), date("2020-03-28"))).toBe(-33);
  });
});

describe("epochDay", () => {
  it("counts days from January 1, 1970", () => {
    expect(epochDay(date("1970-01-01"))).toBe(0);
    expect(epochDay(date("1970-01-02"))).toBe(1);
    expect(epochDay(date("1969-12-31"))).toBe(-1);
  });
});

describe("addDays and addYears", () => {
  it("move across months and years", () => {
    expect(addDays(date("2019-12-31"), 1)).toEqual(date("2020-01-01"));
    expect(addDays(date("2020-03-01"), -1)).toEqual(date("2020-02-29"));
    expect(addYears(date("2021-12-31"), -2)).toEqual(date("2019-12-31"));
  });

  it("turn February 29 into February 28 in a common year", () => {
    expect(addYears(date("2024-02-29"), -2)).toEqual(date("2022-02-28"));
    expect(addYears(date("2022-02-28"), 2)).toEqual(date("2024-02-28"));
    expect(addYears(date("2020-02-29"), 4)).toEqual(date("2024-02-29"));
  });
});

describe("toIsoDate", () => {
  it("writes a date the way the API does", () => {
    expect(toIsoDate({ year: 2001, month: 9, day: 29 })).toBe("2001-09-29");
  });
});

describe("etDateOf", () => {
  it("is the ET date of an API timestamp, even an assumed end of day", () => {
    expect(etDateOf("2020-04-30T18:03:10-04:00")).toEqual(date("2020-04-30"));
    expect(etDateOf("2001-12-21T23:59:59.999999-05:00")).toEqual(date("2001-12-21"));
    expect(etDateOf("yesterday")).toBeNull();
  });
});

describe("timeCaveat", () => {
  it("says an assumed end of day counts from the end of that day", () => {
    expect(
      timeCaveat({ available_at: "2001-12-21T23:59:59.999999-05:00", time_assumed: true }),
    ).toEqual({
      timeNote: "end of day, assumed",
      caveat: "Our source gives no time of day, so this counts from the end of that day.",
    });
  });

  it("calls another assumed time a conservative estimate, and a known time nothing", () => {
    expect(timeCaveat({ available_at: "2004-07-02T11:05:24-04:00", time_assumed: true })).toEqual({
      caveat: "Our source gives no exact time, so this time is a conservative estimate.",
    });
    expect(timeCaveat({ available_at: "2020-04-30T18:03:10-04:00", time_assumed: false })).toEqual(
      {},
    );
  });
});

describe("dataVersionInstant", () => {
  it("reads the instant a data version was cut from its name", () => {
    expect(dataVersionInstant("20261111T030742Z")).toBe(Date.UTC(2026, 10, 11, 3, 7, 42));
    expect(dataVersionInstant("bogus")).toBeNull();
    expect(dataVersionInstant(null)).toBeNull();
  });
});
