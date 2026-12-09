import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { revisionsHref } from "@/lib/revisions-link";
import { parseAsOf } from "@/lib/time";

// The golden case in doc/roadmap.md (S3): January 1990 UNRATE was 5.3% from 1990-02-02,
// and 5.4% from 1996-03-08 on. A test in 1995 could know only 5.3%.
const revisionExample = revisionsHref({
  series: "UNRATE",
  period: "1990-01-01",
  asOf: parseAsOf("1995-06-01T09:30") ?? undefined,
});

/** One revised number, side by side, to show why look-ahead bias matters. */
export function WhyItMattersCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Why this matters</CardTitle>
        <CardDescription className="text-pretty">
          Data changes after it is published. A backtest that uses today&apos;s numbers knows things
          that nobody knew at the time. This is called look-ahead bias, and it makes results look
          better than they could have been.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm font-medium">U.S. unemployment rate for January 1990</p>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1 rounded-lg border border-known/40 bg-known/10 p-4">
            <dt className="text-xs text-muted-foreground">Known in 1995 (first reported)</dt>
            <dd className="font-mono text-3xl font-semibold text-known tabular-nums">5.3%</dd>
            <dd className="text-xs text-muted-foreground">
              First reported in February 1990. This site uses it for every date before the revision.
            </dd>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border border-future/40 bg-future/10 p-4">
            <dt className="text-xs text-muted-foreground">In today&apos;s database (revised)</dt>
            <dd className="font-mono text-3xl font-semibold text-future tabular-nums">5.4%</dd>
            <dd className="text-xs text-muted-foreground">
              Revised on March 8, 1996. A typical backtest uses this number for 1990 too.
            </dd>
          </div>
        </dl>
        <Link
          href={revisionExample}
          className="inline-flex items-center gap-1 self-start text-sm font-medium underline underline-offset-4 hover:text-brand-ink"
        >
          See every published value
          <ArrowRightIcon className="size-4" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}
