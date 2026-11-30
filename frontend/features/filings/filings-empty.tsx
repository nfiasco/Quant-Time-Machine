import Link from "next/link";
import { FileSearchIcon, FileTextIcon, TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { filingsHref } from "@/lib/filings";

type FilingsEmptyProps =
  { kind: "blank" } | { kind: "invalid" } | { kind: "nothing-filed"; reasons: string[] };

// Solid, not dashed: in this app a dashed border means "not yet known".
const EMPTY_CLASS = "border border-solid bg-card";

/** Examples worth a look: Apple's filings now, and two moments with amendments. */
const EXAMPLES = [
  { label: "Apple now", href: filingsHref({ ticker: "AAPL" }) },
  {
    label: "Apple in February 2010",
    href: filingsHref({
      ticker: "AAPL",
      moment: { year: 2010, month: 2, day: 1, hour: 9, minute: 30 },
    }),
  },
  {
    label: "NVIDIA in January 2007",
    href: filingsHref({
      ticker: "NVDA",
      moment: { year: 2007, month: 1, day: 1, hour: 9, minute: 30 },
    }),
  },
] as const;

/** What the results area shows before there are filings to show, with a next step. */
export function FilingsEmpty(props: FilingsEmptyProps) {
  if (props.kind === "invalid") {
    return (
      <Empty className={EMPTY_CLASS}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlertIcon />
          </EmptyMedia>
          <EmptyTitle>This link has a problem</EmptyTitle>
          <EmptyDescription>
            Fix the highlighted fields above and show the filings, or start over with Apple.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={filingsHref({ ticker: "AAPL" })} scroll={false}>
              Start over with Apple
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (props.kind === "nothing-filed") {
    return (
      <Empty className={EMPTY_CLASS}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileSearchIcon />
          </EmptyMedia>
          <EmptyTitle>No 10-K or 10-Q by T</EmptyTitle>
          {props.reasons.map((reason) => (
            <EmptyDescription key={reason}>{reason}</EmptyDescription>
          ))}
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Empty className={EMPTY_CLASS}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileTextIcon />
        </EmptyMedia>
        <EmptyTitle>Pick a company</EmptyTitle>
        <EmptyDescription>
          See when each of its 10-Ks and 10-Qs became public, against the end of the period it
          reports on.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <ul className="flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((example) => (
            <li key={example.href}>
              <Button asChild variant="outline" size="sm">
                <Link href={example.href} scroll={false}>
                  {example.label}
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      </EmptyContent>
    </Empty>
  );
}
