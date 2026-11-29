// Searching companies by ticker or name, from the company catalog (S8.5). The Time
// Machine's ticker picker and the filing timeline's company picker (S9.4) both use it.

import type { Settled } from "@/lib/api/errors";
import type { CatalogCompany, V1Response } from "@/lib/api/types";

/** Letters and digits, with "." or "-" for a share class (BRK.B, BF-B). */
export const TICKER_PATTERN = /^[A-Z0-9][A-Z0-9.-]{0,9}$/;

export type CompanyOption = { ticker: string; name: string };

/** A picker's suggestions: the universe's members at one moment. */
export type CompanyOptions = {
  /** The `as_of` these answer for, such as `2020-06-05T09:30`. */
  asOf: string;
  /** Sorted by ticker. */
  options: CompanyOption[];
  /** Why there are no suggestions, as a sentence to show, or null. */
  note: string | null;
};

/**
 * Suggestions from `GET /v1/catalog/companies`. Members without a ticker at that moment
 * can't be asked for by ticker, so they're left out; the rest are sorted by ticker
 * (the API lists them by internal id).
 */
export function toCompanyOptions(
  asOf: string,
  result: Settled<V1Response<CatalogCompany[]>>,
): CompanyOptions {
  if (!result.ok) {
    return {
      asOf,
      options: [],
      note: "Couldn't load the companies in the universe. You can still type a ticker.",
    };
  }

  const byTicker = new Map<string, CompanyOption>();
  for (const company of result.value.data) {
    if (company.ticker && !byTicker.has(company.ticker)) {
      byTicker.set(company.ticker, { ticker: company.ticker, name: company.name });
    }
  }
  const options = [...byTicker.values()].sort((a, b) =>
    a.ticker < b.ticker ? -1 : a.ticker > b.ticker ? 1 : 0,
  );
  return { asOf, options, note: options.length === 0 ? result.value.reason : null };
}

/**
 * How well a suggestion matches the search, for cmdk (0 hides it). Stricter than cmdk's
 * fuzzy default, which matched "spy" to "Wells Fargo & Company": a ticker matches from
 * its start, and a name from the start of one of its words.
 */
export function matchCompany(value: string, search: string, keywords?: string[]): number {
  const query = search.trim().toLowerCase();
  if (!query) return 1;
  const ticker = value.toLowerCase();
  if (ticker === query) return 1;
  if (ticker.startsWith(query)) return 0.9;
  const words = (keywords ?? [])
    .join(" ")
    .toLowerCase()
    .split(/[^a-z0-9&.]+/);
  if (words.some((word) => word.startsWith(query))) return 0.7;
  return (keywords ?? []).join(" ").toLowerCase().includes(query) ? 0.4 : 0;
}
