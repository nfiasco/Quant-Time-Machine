import Link from "next/link";
import { CalendarSearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { FilingsTable } from "@/features/filings/filings-table";
import { windowSentence } from "@/features/filings/lags";
import { chartLayout, type FilingTimeline, type TimelineWindow } from "@/features/filings/timeline";
import { TimelineChart } from "@/features/filings/timeline-chart";
import { TimelineLegend } from "@/features/filings/timeline-marks";
import { WindowNav } from "@/features/filings/window-nav";
import { filingsHref } from "@/lib/filings";
import {
  addDays,
  addYears,
  epochDay,
  formatEtDateTime,
  formatEtShortDate,
  type EtDate,
  type EtDateTime,
} from "@/lib/time";

type TimelineCardProps = {
  timeline: FilingTimeline;
  window: TimelineWindow;
  ticker: string;
  /** The URL's knowledge time, or null for now: the window's links keep it. */
  moment: EtDateTime | null;
  /** T's date, the default window's last day. */
  tDate: EtDate;
};

/**
 * Two years of a company's filings on the timeline (S9.4): the chart, its legend, and the
 * table of the same rows, with links to the windows before and after.
 */
export function TimelineCard({ timeline, window, ticker, moment, tDate }: TimelineCardProps) {
  const layout = chartLayout(window, timeline.knowledgeTime);
  const hrefFor = (until: EtDate) =>
    filingsHref({
      ticker,
      moment,
      until: epochDay(until) >= epochDay(tDate) ? null : until,
    });
  const range = (until: EtDate) =>
    `period ends from ${formatEtShortDate(addDays(addYears(until, -2), 1))} through ${formatEtShortDate(until)}`;

  return (
    <Card id="timeline" className="scroll-mt-20">
      <CardHeader>
        <CardTitle>
          <h2>
            Period ends from {formatEtShortDate(window.first)} through{" "}
            {formatEtShortDate(window.until)}
          </h2>
        </CardTitle>
        <CardDescription className="text-pretty">
          {windowSentence(window.rows) ??
            "No 10-K or 10-Q reports on a period that ended in these two years."}
        </CardDescription>
        <CardAction>
          <WindowNav
            earlier={
              window.earlier
                ? { href: hrefFor(window.earlier), label: range(window.earlier) }
                : null
            }
            later={
              window.later ? { href: hrefFor(window.later), label: range(window.later) } : null
            }
          />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {window.rows.length > 0 ? (
          <>
            <TimelineLegend showT={layout.t !== null} />
            <TimelineChart layout={layout} />
            {layout.t === null ? (
              <p className="text-xs text-pretty text-muted-foreground">
                T, {formatEtDateTime(timeline.knowledgeTime)}, is after these two years.
              </p>
            ) : null}
            <FilingsTable rows={window.rows} />
          </>
        ) : (
          <Empty className="border border-solid bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarSearchIcon />
              </EmptyMedia>
              <EmptyTitle>Nothing in these two years</EmptyTitle>
              <EmptyDescription>
                No 10-K or 10-Q known at T reports on a period that ended in them.
              </EmptyDescription>
            </EmptyHeader>
            {window.newest ? (
              <EmptyContent>
                <Button asChild variant="outline">
                  <Link href={hrefFor(window.newest)} scroll={false}>
                    Show the newest filings
                  </Link>
                </Button>
              </EmptyContent>
            ) : null}
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}
