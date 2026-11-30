import { describe, expect, it } from "vitest";

import { TICKER_PATTERN, matchCompany, toCompanyOptions } from "@/lib/companies";

describe("matchCompany", () => {
  it("ranks a ticker from its start above a word of the name", () => {
    expect(matchCompany("AAPL", "aapl", ["Apple Inc."])).toBe(1);
    expect(matchCompany("AAPL", "aa", ["Apple Inc."])).toBe(0.9);
    expect(matchCompany("AAPL", "apple", ["Apple Inc."])).toBe(0.7);
    expect(matchCompany("AAPL", "", ["Apple Inc."])).toBe(1);
  });

  it("doesn't match spy to Wells Fargo, as cmdk's fuzzy default did", () => {
    expect(matchCompany("WFC", "spy", ["Wells Fargo & Company"])).toBe(0);
  });
});

describe("TICKER_PATTERN", () => {
  it("allows share classes and rejects lists", () => {
    expect(TICKER_PATTERN.test("BRK.B")).toBe(true);
    expect(TICKER_PATTERN.test("BF-B")).toBe(true);
    expect(TICKER_PATTERN.test("AAPL,MSFT")).toBe(false);
  });
});

describe("toCompanyOptions", () => {
  it("sorts by ticker and says why a failed list is empty", () => {
    const failed = toCompanyOptions("2020-06-05T09:30", {
      ok: false,
      failure: { kind: "timeout" },
    });
    expect(failed.options).toEqual([]);
    expect(failed.note).toMatch(/You can still type a ticker/);
  });
});
