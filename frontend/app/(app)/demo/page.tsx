import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRightIcon, ClockIcon } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { routeMetadata, routes } from "@/config/navigation";
import { canonicalPreset } from "@/features/backtests/presets";
import { CANONICAL_RUN_ID } from "@/features/dashboard/start-here-card";
import { demoQuery, explorerHref } from "@/features/time-machine/params";
import { revisionsHref } from "@/lib/revisions-link";
import { parseAsOf } from "@/lib/time";

// A page for the presenter, not for visitors: it is not in the sidebar, and search
// engines don't index it. The numbers and lines come from doc/research/canonical-backtest.md
// ("In the demo") and the golden cases in doc/roadmap.md.
export const metadata: Metadata = {
  ...routeMetadata(routes.demo),
  robots: { index: false, follow: false },
};

type DemoStep = {
  title: string;
  time: string;
  href: Route;
  linkLabel: string;
  show: readonly string[];
  say: string;
};

const runHref = `/backtests/${CANONICAL_RUN_ID}` as Route;

const steps: readonly DemoStep[] = [
  {
    title: "Ask the question",
    time: "30 s",
    href: routes.dashboard.href,
    linkLabel: "Open the dashboard",
    show: ["The “Why this matters” box: 5.3% first reported, 5.4% after the revision."],
    say: "Data changes after it is published. A normal backtest uses today’s numbers, so it knows things nobody knew at the time. Our tool uses only what was public on each date.",
  },
  {
    title: "Go back to June 5, 2020, at 9:30 AM ET",
    time: "60 s",
    href: explorerHref(demoQuery),
    linkLabel: "Open the Time Machine",
    show: [
      "Unemployment: 13.3%, published at 8:30 that morning.",
      "The Not yet known column: facts that came out later.",
    ],
    say: "This is exactly what an investor could see that morning. Everything on the right was still in the future.",
  },
  {
    title: "Show a revision",
    time: "40 s",
    href: revisionsHref({
      series: "UNRATE",
      period: "1990-01-01",
      asOf: parseAsOf("1995-06-01T09:30") ?? undefined,
    }),
    linkLabel: "Open Revisions",
    show: ["January 1990: 5.3% when first reported, 5.4% from March 8, 1996."],
    say: "In 1995, the right answer was 5.3%. A test that uses 5.4% uses a number from the future.",
  },
  {
    title: "Show the strategy",
    time: "30 s",
    href: `/backtests/new?preset=${canonicalPreset.id}` as Route,
    linkLabel: "Open the builder",
    show: [
      "The universe, the 9:30 AM decision time, the two signals, and the 10 bps cost.",
      "Do not click Run: a new run takes a few minutes. Open the saved result instead.",
    ],
    say: "Would buying companies with improving revenue growth and rising shares have beaten the market? Each month, the test may use only what was known that morning.",
  },
  {
    title: "Show the result, then take it apart",
    time: "90 s",
    href: runHref,
    linkLabel: "Open the saved result",
    show: [
      "Trading the strategy grew a $10,000 account to $150,438. Buying and holding SPY grew it to $80,263.",
      "18.5% a year against SPY’s 13.9%. Sharpe 1.06. Worst fall −22%.",
      "The warnings: missing data, and what the run assumed instead.",
    ],
    say: "Before anyone gets excited: holding every company in our list, with no signals, returns 17.6%. The signals add less than a point, and our 50 companies were picked with hindsight. The tool makes that visible instead of hiding it.",
  },
  {
    title: "Open one decision",
    time: "40 s",
    href: `${runHref}?decision=2020-06-01` as Route,
    linkLabel: "Open June 1, 2020",
    show: [
      "Ten holdings on June 1, 2020.",
      "Apple is out: its revenue growth had fallen. Open its audit trail.",
    ],
    say: "Which filing said so? Apple’s 10-Q, accepted at 6:03 PM ET on April 30, is the newest one this decision could see.",
  },
];

const backups: readonly string[] = [
  "If a page is slow, the backend may be waking up. Wait 10 seconds and reload.",
  "If the live site fails, use the backup slides (doc/showcase/cisc498-backup-slides.pdf).",
  "Do not run a new backtest live. Use the saved result.",
  "Close with the next steps: saved experiments, an AI research assistant, and a with-bias versus without-bias comparison.",
];

export default function DemoPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Presenter guide"
        description="The showcase demo in six steps, about five minutes. Each button opens the page with the example ready."
      />

      <ol className="flex flex-col gap-4">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">Step {index + 1}</Badge>
                  <Badge variant="outline" className="gap-1">
                    <ClockIcon aria-hidden />
                    {step.time}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{step.title}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Point at
                  </p>
                  <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-pretty">
                    {step.show.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Say
                  </p>
                  <blockquote className="border-l-2 pl-3 text-sm text-pretty italic">
                    {step.say}
                  </blockquote>
                </div>
                <Link
                  href={step.href}
                  target="_blank"
                  className="inline-flex items-center gap-1 self-start text-sm font-medium underline underline-offset-4 hover:text-brand-ink md:col-span-2"
                >
                  {step.linkLabel}
                  <ArrowRightIcon className="size-4" aria-hidden />
                </Link>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>

      <Card>
        <CardHeader>
          <CardTitle>If something goes wrong</CardTitle>
          <CardDescription>Read these before you start.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-pretty">
            {backups.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
