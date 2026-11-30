import { apiFetch } from "@/lib/api/client";
import type { FormFamily, GetResponse } from "@/lib/api/types";

/** The most filings one request can list (doc/reference/api-v1.md). */
export const FILINGS_LIMIT = 1000;

export type FilingsParams = {
  /** A ticker as used at the knowledge time. */
  ticker: string;
  /** The knowledge time, in a form the API's `as_of` accepts, such as `2020-06-05T09:30`. */
  asOf: string;
  /** One form family: "10-K" also covers 10-K405 and 10-KT, and "10-Q" covers 10-QT. */
  form: FormFamily;
  /** Also list amendments, such as a 10-Q/A. */
  includeAmendments?: boolean;
  limit?: number;
};

/**
 * The path for `GET /v1/filings/{ticker}`, with the ticker encoded and colons left
 * readable. Flags are sent only when set, so the default request stays short.
 */
export function filingsPath({
  ticker,
  asOf,
  form,
  includeAmendments = false,
  limit,
}: FilingsParams): `/v1/filings/${string}` {
  const query = new URLSearchParams({ as_of: asOf, form });
  if (includeAmendments) query.set("include_amendments", "true");
  if (limit !== undefined) query.set("limit", String(limit));
  const readable = query.toString().replaceAll("%3A", ":");
  return `/v1/filings/${encodeURIComponent(ticker)}?${readable}`;
}

/**
 * The filings of one form family EDGAR had accepted by the knowledge time, newest first
 * by acceptance (S8.2). Call it from a Server Component, like every v1 endpoint, and wrap
 * it in `settle` (lib/api/errors.ts) to render a failure. Like the snapshot, it skips
 * Next's data cache: the API keeps each as-of answer for its data version (api-v1.md,
 * "Caching").
 */
export function getFilings(params: FilingsParams): Promise<GetResponse<"/v1/filings/{ticker}">> {
  return apiFetch<GetResponse<"/v1/filings/{ticker}">>(filingsPath(params), {
    cache: "no-store",
  });
}
