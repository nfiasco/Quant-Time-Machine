// What the Time Machine's series picker offers, built from the series catalog (S8.5).
// Plain data, so the page can hand it to the client form. The company search's rules are
// in lib/companies.ts, which the filing timeline shares.

import type { Settled } from "@/lib/api/errors";
import type { CatalogSeries, V1Response } from "@/lib/api/types";

export type SeriesOption = {
  id: string;
  title: string;
  /** Frequency, units, and release, for example "Monthly · Percent · Employment Situation". */
  detail: string;
};

/** The series picker's choices, in the catalog's order. */
export type SeriesOptions = {
  options: SeriesOption[];
  /** False when the catalog couldn't be loaded. */
  loaded: boolean;
};

/** The series picker's choices from `GET /v1/catalog/series`. */
export function toSeriesOptions(result: Settled<V1Response<CatalogSeries[]>>): SeriesOptions {
  if (!result.ok) return { options: [], loaded: false };
  return {
    options: result.value.data.map((series) => ({
      id: series.series_id,
      title: series.title,
      detail: [series.frequency, series.units, series.release].filter(Boolean).join(" · "),
    })),
    loaded: true,
  };
}
