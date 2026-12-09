import Link from "next/link";
import type { Route } from "next";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarClockIcon,
  FlaskConicalIcon,
  LayersIcon,
  ListChecksIcon,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { canonicalPreset } from "@/features/backtests/presets";
import { demoQuery, explorerHref } from "@/features/time-machine/params";
import { revisionsHref } from "@/lib/revisions-link";
import { parseAsOf } from "@/lib/time";

/**
 * The saved run of the canonical example on the deployed API (doc/research/
 * canonical-backtest.md). Step 3 reaches the same run from the builder, so this link is a
 * shortcut, not the only path: a local API may not have it.
 */
export const CANONICAL_RUN_ID = "40365a9a819b04a02bfb31d1e915ff4127fa1ac830959b4b62eaf6f45a0afed2";

type Step = {
  icon: LucideIcon;
  title: string;
  hint: string;
  link: { label: string; href: Route };
};

const steps: readonly Step[] = [
  {
    icon: CalendarClockIcon,
    title: "See what was known on June 5, 2020, at 9:30 AM ET.",
    hint: "Unemployment was 13.3%, published at 8:30 that morning.",
    link: { label: "Open the Time Machine", href: explorerHref(demoQuery) },
  },
  {
    icon: LayersIcon,
    title: "See how an economic number was revised later.",
    hint: "January 1990 unemployment was first reported as 5.3%, later revised to 5.4%.",
    link: {
      label: "Open Revisions",
      href: revisionsHref({
        series: "UNRATE",
        period: "1990-01-01",
        asOf: parseAsOf("1995-06-01T09:30") ?? undefined,
      }),
    },
  },
  {
    icon: FlaskConicalIcon,
    title: "Open the example backtest in the builder and run it.",
    hint: "If this exact test already ran on the newest data, the results open at once. A new run takes a few minutes.",
    link: { label: "Open the builder", href: `/backtests/new?preset=${canonicalPreset.id}` },
  },
  {
    icon: ListChecksIcon,
    title:
      "On the results page, pick the June 1, 2020 rebalance. See why each stock was in or out.",
    hint: "Opens after step 3. The link here opens the saved example run, if the server has it.",
    link: {
      label: "Open the June 1, 2020 rebalance",
      // typedRoutes checks a dynamic route with a hash only by cast.
      href: `/backtests/${CANONICAL_RUN_ID}?decision=2020-06-01#rebalance` as Route,
    },
  },
  {
    icon: BookOpenIcon,
    title: "Read what the results do and don't prove.",
    hint: "The timing rules, the known gaps in the data, and a glossary.",
    link: { label: "Open the methodology", href: "/methodology#limitations" },
  },
];

/** The five-step guided tour for a first visit: every link opens a live page, filled in. */
export function StartHereCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Start here: a 5-minute tour</h2>
        </CardTitle>
        <CardDescription>
          Follow these five steps. Each one opens a page with the example already filled in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="flex flex-col gap-2 rounded-lg border p-3">
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex size-6 items-center justify-center rounded-md bg-primary/15 text-brand-ink">
                    <Icon className="size-3.5" aria-hidden />
                  </span>
                  Step {index + 1}
                </span>
                <p className="text-sm font-medium text-pretty">{step.title}</p>
                <p className="flex-1 text-xs text-pretty text-muted-foreground">{step.hint}</p>
                <Link
                  href={step.link.href}
                  className="flex w-fit items-center gap-1 rounded-sm text-sm font-medium underline-offset-4 hover:underline"
                >
                  {step.link.label}
                  <ArrowRightIcon className="size-3.5" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
