import { connection } from "next/server";

import { PageGuide } from "@/components/feedback/page-guide";
import { PageHeader } from "@/components/layout/page-header";
import { routeMetadata, routes } from "@/config/navigation";
import { FilingsEmpty } from "@/features/filings/filings-empty";
import { FilingsFailure } from "@/features/filings/filings-failure";
import { FilingsForm } from "@/features/filings/filings-form";
import { FilingsResults } from "@/features/filings/filings-results";
import {
  currentNow,
  dateOf,
  fieldErrorsFromFailure,
  parseFilingsUrl,
  valuesKey,
  type FilingsUrl,
} from "@/features/filings/params";
import {
  FAMILIES,
  buildFilingTimeline,
  selectWindow,
  type FilingTimeline,
} from "@/features/filings/timeline";
import { catalogAsOf, getCatalogCompanies } from "@/lib/api/catalog";
import { apiUrl } from "@/lib/api/client";
import { settle, type ApiFailure, type Settled } from "@/lib/api/errors";
import { FILINGS_LIMIT, filingsPath, getFilings, type FilingsParams } from "@/lib/api/filings";
import type { FormFamily, GetResponse } from "@/lib/api/types";
import { toCompanyOptions } from "@/lib/companies";
import { filingsHref } from "@/lib/filings";
import { epochDay, formatEtDateTime, toAsOfParam } from "@/lib/time";

export const metadata = routeMetadata(routes.filings);

/** The page's example: Apple's filings as of the §2.3 moment, June 5, 2020, 09:30 ET. */
const EXAMPLE_HREF = filingsHref({
  ticker: "AAPL",
  moment: { year: 2020, month: 6, day: 5, hour: 9, minute: 30 },
});

/**
 * The company filing timeline (S9.4). The URL holds the view (`ticker`, `as_of`, `until`);
 * the page reads it, asks the API for the company's 10-Ks and 10-Qs known at T on the
 * server, one call per family, and draws two years of them, each period end against its
 * acceptance time. Without `as_of`, T is now. API failures render in place, so the form
 * stays usable.
 */
export default async function FilingsPage(props: PageProps<"/filings">) {
  await connection(); // "Now" is read per request, never at build time.
  const now = currentNow();
  const url = parseFilingsUrl(await props.searchParams, now.moment);
  const query = url.query;
  const moment = query?.moment ?? null;
  const asOf = moment ? toAsOfParam(moment) : now.asOf;
  // The picker lists the universe on T's date.
  const catalogAt = catalogAsOf(moment ?? now.moment);
  const requests = FAMILIES.map(
    (form: FormFamily): FilingsParams | null =>
      query && {
        ticker: query.ticker,
        asOf,
        form,
        includeAmendments: true,
        limit: FILINGS_LIMIT,
      },
  );

  const [companies, tenKs, tenQs] = await Promise.all([
    settle(getCatalogCompanies(catalogAt)),
    requests[0] ? settle(getFilings(requests[0])) : null,
    requests[1] ? settle(getFilings(requests[1])) : null,
  ]);

  const failure = firstFailure(tenKs, tenQs);
  const apiFieldErrors = failure ? fieldErrorsFromFailure(failure) : {};
  const timeline =
    tenKs?.ok && tenQs?.ok
      ? buildFilingTimeline({ "10-K": tenKs.value, "10-Q": tenQs.value })
      : null;

  let results: React.ReactNode;
  if (query && failure) {
    results = <FilingsFailure failure={failure} onField={Object.keys(apiFieldErrors).length > 0} />;
  } else if (query && timeline && timeline.rows.length === 0) {
    results = (
      <FilingsEmpty
        kind="nothing-filed"
        reasons={FAMILIES.flatMap((family) => timeline.reasons[family] ?? [])}
      />
    );
  } else if (query && timeline) {
    // T's date is the default window's last day; a later `until` is the same window.
    const tDate = dateOf(timeline.knowledgeTime);
    const until = query.until && epochDay(query.until) < epochDay(tDate) ? query.until : tDate;
    results = (
      <FilingsResults
        timeline={timeline}
        window={selectWindow(timeline, until, tDate)}
        ticker={query.ticker}
        moment={moment}
        tDate={tDate}
        untilIssue={url.untilIssue}
        requestUrls={requests.flatMap((request) => (request ? [apiUrl(filingsPath(request))] : []))}
      />
    );
  } else if (url.state === "invalid") {
    results = <FilingsEmpty kind="invalid" />;
  } else {
    results = <FilingsEmpty kind="blank" />;
  }

  // A ticker unknown now is most often a company that stopped trading.
  const tickerHint =
    !moment && failure?.kind === "response" && failure.code === "unknown_ticker"
      ? "A company that has stopped trading, such as one that was acquired, isn't known now: choose a Known at date from before then."
      : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={routes.filings.title} description={routes.filings.description} />
      <PageGuide
        whatItDoes="A quarter ends weeks before its report becomes public. See each 10-K (annual report) and 10-Q (quarterly report), and how long it took to become public."
        steps={[
          "Choose a company.",
          "Optional: choose a Known at date. Without one, the page shows what is known now.",
          "Read the timeline: a hollow square is the period end, a filled mark is when EDGAR accepted the filing.",
        ]}
        example={{ label: "Apple, as of June 5, 2020", href: EXAMPLE_HREF }}
      />

      {/* While the form or the window's links load the next view, they carry data-pending,
          which dims the results. */}
      <div className="group/filings flex flex-col gap-6">
        <FilingsForm
          urlKey={valuesKey(url.values)}
          initialValues={url.values}
          serverErrors={{ ...url.issues, ...apiFieldErrors }}
          companies={toCompanyOptions(catalogAt, companies)}
          status={statusLine(url, timeline, failure !== null, moment === null)}
          tickerHint={tickerHint}
        />
        <div className="flex flex-col gap-6 transition-opacity group-has-data-pending/filings:opacity-60">
          {results}
        </div>
      </div>
    </div>
  );
}

type FilingsResult = Settled<GetResponse<"/v1/filings/{ticker}">> | null;

/** The failure to show: a refusal (4xx) first, since it can sit next to a field. */
function firstFailure(...results: FilingsResult[]): ApiFailure | null {
  const failures = results.flatMap((result) => (result && !result.ok ? [result.failure] : []));
  return (
    failures.find((failure) => failure.kind === "response" && failure.status < 500) ??
    failures[0] ??
    null
  );
}

/** What the form's status line says once the page has loaded. */
function statusLine(
  url: FilingsUrl,
  timeline: FilingTimeline | null,
  failed: boolean,
  isNow: boolean,
): string {
  if (timeline && timeline.rows.length > 0) {
    const name = timeline.company?.name ?? "the company";
    const when = formatEtDateTime(timeline.knowledgeTime);
    return `Showing ${name}'s 10-Ks and 10-Qs known at ${when}${isNow ? ", now" : ""}.`;
  }
  if (failed) return "No filings to show: see the message below.";
  if (timeline) return "No 10-K or 10-Q by T: see below.";
  if (url.state === "invalid") return "This link has a problem: see the highlighted fields.";
  return "Choose a company. T is now unless you pick a date.";
}
