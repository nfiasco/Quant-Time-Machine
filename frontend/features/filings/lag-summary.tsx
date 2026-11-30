import { LightbulbIcon, TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { caveatLines, familyLine, lessonSentence, summarizeLags } from "@/features/filings/lags";
import type { FilingTimeline } from "@/features/filings/timeline";

/**
 * How long a company's filings took to become public, over every 10-K and 10-Q known at T
 * (S9.4): the median and range per family, and what dating each by its period end would
 * have done.
 */
export function LagSummary({ timeline }: { timeline: FilingTimeline }) {
  const summary = summarizeLags(timeline.rows);
  const lesson = lessonSentence(summary);
  const caveats = caveatLines(summary);
  const since = timeline.rows.at(-1)?.placedOn.year;
  const groups = [
    { name: "10-Qs", line: familyLine("10-Q", summary.tenQ) },
    { name: "10-Ks", line: familyLine("10-K", summary.tenK) },
    { name: "Amendments", line: familyLine("amendments", summary.amendments) },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>How long publication took</h2>
        </CardTitle>
        <CardDescription className="text-pretty">
          Every 10-K and 10-Q {timeline.company?.name ?? "the company"} had filed by T
          {since ? `, from ${since} on` : ""}. A lag counts calendar days from the end of the period
          a filing reports on to the day EDGAR accepted it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[max-content_minmax(0,1fr)]">
          {groups.map(({ name, line }) => (
            <div key={name} className="contents">
              <dt className="font-medium">{name}</dt>
              <dd className="text-pretty text-muted-foreground">{line ?? "None by T."}</dd>
            </div>
          ))}
        </dl>

        {lesson ? (
          <Alert variant="info" role="note">
            <LightbulbIcon />
            <AlertTitle>Why a period end isn&apos;t a publication date</AlertTitle>
            <AlertDescription className="text-pretty">
              <p>
                {lesson} A backtest may use a filing only from the moment EDGAR accepted it
                (time-model rule 5).
              </p>
            </AlertDescription>
          </Alert>
        ) : null}

        {caveats.length > 0 ? (
          <ul className="flex flex-col gap-1">
            {caveats.map((line) => (
              <li
                key={line}
                className="flex items-start gap-1 text-xs text-pretty text-muted-foreground"
              >
                <TriangleAlertIcon aria-hidden className="mt-px size-3.5 shrink-0 text-brand-ink" />
                {line}
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}
