// How the app names, links, and addresses SEC filings. The Time Machine's horizon and the
// filing timeline (S9.4) both show them, so the rules live here (GUIDELINES.md §9).

import type { Filing, FormFamily } from "@/lib/api/types";
import {
  formatEtShortDate,
  parseIsoDate,
  toAsOfParam,
  toIsoDate,
  type EtDate,
  type EtDateTime,
} from "@/lib/time";

/** Where to read a record's source, such as a filing on EDGAR. */
export type SourceLink = { href: string; label: string };

/**
 * A filing in words, from its family and period: "10-Q for the quarter ended Mar 28,
 * 2020", "10-K405 for the fiscal year ended Sep 29, 2001", "8-K current report, event of
 * Apr 30, 2020". The form is as filed, so an amendment reads "10-Q/A for the quarter…".
 */
export function filingLabel(
  family: FormFamily,
  filing: Pick<Filing, "form" | "period_of_report">,
): string {
  const period = filing.period_of_report ? parseIsoDate(filing.period_of_report) : null;
  const periodText = period ? formatEtShortDate(period) : null;
  if (family === "10-K") {
    return periodText
      ? `${filing.form} for the fiscal year ended ${periodText}`
      : `${filing.form} annual report`;
  }
  if (family === "10-Q") {
    return periodText
      ? `${filing.form} for the quarter ended ${periodText}`
      : `${filing.form} quarterly report`;
  }
  return periodText
    ? `${filing.form} current report, event of ${periodText}`
    : `${filing.form} current report`;
}

/** The filing on EDGAR: its main document, or its index page when there's none. */
export function edgarLink(
  filing: Pick<Filing, "document_url" | "index_url" | "accession_number">,
): SourceLink {
  return {
    href: filing.document_url ?? filing.index_url,
    label: `EDGAR ${filing.accession_number}`,
  };
}

/**
 * The filing timeline's address for a company (S9.4), such as
 * `/filings?ticker=AAPL&as_of=2020-06-05T09:30&until=2019-12-31`, with colons left
 * readable. Without a moment it shows what's known now; without `until`, the two years
 * before the knowledge time.
 */
export function filingsHref({
  ticker,
  moment = null,
  until = null,
}: {
  ticker: string;
  moment?: EtDateTime | null;
  until?: EtDate | null;
}): `/filings?${string}` {
  const params = new URLSearchParams({ ticker });
  if (moment) params.set("as_of", toAsOfParam(moment));
  if (until) params.set("until", toIsoDate(until));
  return `/filings?${params.toString().replaceAll("%3A", ":")}`;
}
