import { CodeIcon, DatabaseIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { KnowledgeTimeLabel } from "@/components/knowledge/knowledge-time-label";
import { LagSummary } from "@/features/filings/lag-summary";
import { FAMILIES, type FilingTimeline, type TimelineWindow } from "@/features/filings/timeline";
import { TimelineCard } from "@/features/filings/timeline-card";
import { formatEtDateTime, type EtDate, type EtDateTime } from "@/lib/time";

type FilingsResultsProps = {
  timeline: FilingTimeline;
  window: TimelineWindow;
  ticker: string;
  /** The URL's knowledge time, or null for now. */
  moment: EtDateTime | null;
  tDate: EtDate;
  /** Why the URL's `until` was set aside, or null. */
  untilIssue: string | null;
  /** The two API requests behind the view, for readers who want the evidence. */
  requestUrls: string[];
};

/**
 * A company's filing timeline at T (S9.4): who and when, the notes that qualify it, how
 * long its filings took to become public, and two years of them on the timeline.
 */
export function FilingsResults({
  timeline,
  window,
  ticker,
  moment,
  tDate,
  untilIssue,
  requestUrls,
}: FilingsResultsProps) {
  const company = timeline.company;
  const name = company?.name ?? ticker;
  const emptyFamilies = FAMILIES.flatMap((family) => timeline.reasons[family] ?? []);

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="filings-heading" className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id="filings-heading" className="text-base font-semibold text-pretty">
              {name}&apos;s 10-Ks and 10-Qs known at T
            </h2>
            <p className="text-xs text-muted-foreground">
              <span className="font-mono">{company?.ticker ?? ticker}</span>
              {company ? ` · CIK ${company.ciks.join(", ")}` : null} · {timeline.rows.length}{" "}
              {timeline.rows.length === 1 ? "filing" : "filings"} · data version{" "}
              <span className="font-mono tabular-nums">{timeline.dataVersion ?? "none yet"}</span>
            </p>
          </div>
          <KnowledgeTimeLabel moment={timeline.knowledgeTime} className="self-start" />
        </div>

        <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
          A filing becomes public when EDGAR accepts it, weeks after the period it reports on ended.
          Each row runs from that{" "}
          <strong className="font-medium text-foreground">period end</strong> to the{" "}
          <strong className="font-medium text-foreground">acceptance</strong>. 8-Ks are left out:
          they report events, not fiscal periods, and the Time Machine lists them.
        </p>

        {timeline.afterDataCut && timeline.dataCut ? (
          <Alert variant="info" role="note">
            <DatabaseIcon />
            <AlertTitle>T is after our data was last updated</AlertTitle>
            <AlertDescription>
              Data version {timeline.dataVersion} was cut at {formatEtDateTime(timeline.dataCut)},
              so a filing EDGAR accepted after that isn&apos;t here yet.
            </AlertDescription>
          </Alert>
        ) : null}

        {timeline.hidden > 0 ? (
          <Alert variant="warning" role="note">
            <TriangleAlertIcon />
            <AlertTitle>
              {timeline.hidden} {timeline.hidden === 1 ? "filing" : "filings"} left out
            </AlertTitle>
            <AlertDescription>
              The API sent {timeline.hidden === 1 ? "a filing" : "filings"} accepted after T, or
              with a time that can&apos;t be read. Rather than risk showing a later filing as known,
              the page leaves {timeline.hidden === 1 ? "it" : "them"} out. Please report it.
            </AlertDescription>
          </Alert>
        ) : null}

        {timeline.truncated ? (
          <Alert variant="info" role="note">
            <InfoIcon />
            <AlertTitle>Older filings may be missing</AlertTitle>
            <AlertDescription>
              One form filled a whole page of the API&apos;s answer, 1,000 filings, so the oldest
              may not be here.
            </AlertDescription>
          </Alert>
        ) : null}

        {[untilIssue, ...emptyFamilies].filter(Boolean).map((note) => (
          <Alert key={note} variant="info" role="note">
            <InfoIcon />
            <AlertDescription>{note}</AlertDescription>
          </Alert>
        ))}

        <details className="text-xs text-muted-foreground">
          <summary className="flex w-fit cursor-pointer items-center gap-1.5 rounded-sm font-medium outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
            <CodeIcon aria-hidden className="size-3.5" />
            The API requests behind this view
          </summary>
          <p className="mt-2 text-pretty">
            Everything here comes from two calls to the research API (
            <code className="font-mono">GET /v1/filings/{"{ticker}"}</code>), one for 10-Ks and one
            for 10-Qs, each with its amendments. Open one to see the JSON:
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {requestUrls.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-sm font-mono break-all text-brand-ink underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {url}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <LagSummary timeline={timeline} />
      <TimelineCard
        timeline={timeline}
        window={window}
        ticker={ticker}
        moment={moment}
        tDate={tDate}
      />
    </div>
  );
}
