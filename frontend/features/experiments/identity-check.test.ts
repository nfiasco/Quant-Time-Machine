import { describe, expect, it } from "vitest";

import { classifyIdentityFailure } from "@/features/experiments/identity-check";
import type { ApiFailure } from "@/lib/api/errors";

const response = (
  status: number,
  code: Extract<ApiFailure, { kind: "response" }>["code"],
): ApiFailure => ({ kind: "response", status, code, message: "x", details: [] });

describe("classifyIdentityFailure", () => {
  it("treats a server without account checks as unavailable (the deployed 503)", () => {
    expect(classifyIdentityFailure(response(503, "auth_unavailable"))).toBe("unavailable");
    expect(classifyIdentityFailure(response(503, null))).toBe("unavailable");
  });

  it("treats an API that can't be reached as unavailable", () => {
    expect(classifyIdentityFailure({ kind: "timeout" })).toBe("unavailable");
    expect(classifyIdentityFailure({ kind: "unreachable" })).toBe("unavailable");
  });

  it("keeps a rejected token or an identity mismatch as an error", () => {
    expect(classifyIdentityFailure(response(401, "unauthorized"))).toBe("unverified");
    expect(classifyIdentityFailure(response(401, null))).toBe("unverified");
    expect(classifyIdentityFailure(response(403, null))).toBe("unverified");
  });

  it("keeps any other failure as an error", () => {
    expect(classifyIdentityFailure(response(500, "internal_error"))).toBe("failed");
    expect(classifyIdentityFailure(response(502, null))).toBe("failed");
  });
});
