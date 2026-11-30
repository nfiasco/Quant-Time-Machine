import { describe, expect, it } from "vitest";

import { FILINGS_LIMIT, filingsPath } from "@/lib/api/filings";

describe("filingsPath", () => {
  it("is the documented request for a family with its amendments", () => {
    expect(
      filingsPath({ ticker: "AAPL", asOf: "2021-12-31", form: "10-K", includeAmendments: true }),
    ).toBe("/v1/filings/AAPL?as_of=2021-12-31&form=10-K&include_amendments=true");
  });

  it("keeps a time's colon readable, encodes the ticker, and sends a limit when set", () => {
    expect(
      filingsPath({
        ticker: "BRK/B",
        asOf: "2020-06-05T09:30",
        form: "10-Q",
        limit: FILINGS_LIMIT,
      }),
    ).toBe("/v1/filings/BRK%2FB?as_of=2020-06-05T09:30&form=10-Q&limit=1000");
  });
});
