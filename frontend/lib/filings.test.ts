import { describe, expect, it } from "vitest";

import type { Filing } from "@/lib/api/types";
import { edgarLink, filingLabel, filingsHref } from "@/lib/filings";

const filing = (form: string, period: string | null) =>
  ({ form, period_of_report: period }) satisfies Pick<Filing, "form" | "period_of_report">;

describe("filingLabel", () => {
  it("names a filing by its family and period", () => {
    expect(filingLabel("10-Q", filing("10-Q", "2020-03-28"))).toBe(
      "10-Q for the quarter ended Mar 28, 2020",
    );
    expect(filingLabel("10-K", filing("10-K405", "2001-09-29"))).toBe(
      "10-K405 for the fiscal year ended Sep 29, 2001",
    );
    expect(filingLabel("8-K", filing("8-K", "2020-04-30"))).toBe(
      "8-K current report, event of Apr 30, 2020",
    );
  });

  it("keeps an amendment's form, and does without a period", () => {
    expect(filingLabel("10-Q", filing("10-Q/A", "2020-03-28"))).toBe(
      "10-Q/A for the quarter ended Mar 28, 2020",
    );
    expect(filingLabel("10-K", filing("10-K", null))).toBe("10-K annual report");
  });
});

describe("edgarLink", () => {
  it("links the main document, or the index page when there's none", () => {
    const base = {
      accession_number: "0000320193-20-000052",
      index_url: "https://www.sec.gov/index.htm",
    };
    expect(edgarLink({ ...base, document_url: "https://www.sec.gov/doc.htm" })).toEqual({
      href: "https://www.sec.gov/doc.htm",
      label: "EDGAR 0000320193-20-000052",
    });
    expect(edgarLink({ ...base, document_url: null }).href).toBe("https://www.sec.gov/index.htm");
  });
});

describe("filingsHref", () => {
  it("leaves out what's default, and keeps colons readable", () => {
    expect(filingsHref({ ticker: "AAPL" })).toBe("/filings?ticker=AAPL");
    expect(
      filingsHref({
        ticker: "AAPL",
        moment: { year: 2021, month: 12, day: 31, hour: 9, minute: 30 },
        until: { year: 2019, month: 12, day: 31 },
      }),
    ).toBe("/filings?ticker=AAPL&as_of=2021-12-31T09:30&until=2019-12-31");
    expect(filingsHref({ ticker: "BRK.B" })).toBe("/filings?ticker=BRK.B");
  });
});
