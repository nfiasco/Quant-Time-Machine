import { describe, expect, it } from "vitest";

import { catalogAsOf } from "@/lib/api/catalog";
import type { EtDateTime } from "@/lib/time";

describe("catalogAsOf", () => {
  it("reads the catalog at 09:30 on the date, even for a time in the DST gap", () => {
    const inTheGap: EtDateTime = { year: 2020, month: 3, day: 8, hour: 2, minute: 30 };
    expect(catalogAsOf(inTheGap)).toBe("2020-03-08T09:30");
  });
});
