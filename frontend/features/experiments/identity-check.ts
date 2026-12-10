import type { ApiFailure } from "@/lib/api/errors";

/**
 * What the Experiments page does when the API couldn't confirm the signed-in account.
 *
 * - "unavailable": the API has no account checks set up (503, `auth_unavailable`), or it
 *   couldn't be reached in time. Supabase has already verified the user, and nothing on the
 *   page is private yet, so the page renders with a calm notice.
 * - "unverified": a 401 or 403, which includes a different user ID. That is a real
 *   security signal, so the page shows an error and asks the user to sign in again.
 * - "failed": any other error from the API. The page shows the error with a retry.
 */
export type IdentityCheck = "unavailable" | "unverified" | "failed";

export function classifyIdentityFailure(failure: ApiFailure): IdentityCheck {
  if (failure.kind === "timeout" || failure.kind === "unreachable") return "unavailable";
  if (failure.status === 401 || failure.status === 403) return "unverified";
  if (failure.status === 503 || failure.code === "auth_unavailable") return "unavailable";
  return "failed";
}
