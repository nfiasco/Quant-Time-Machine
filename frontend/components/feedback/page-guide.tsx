import Link from "next/link";
import type { Route } from "next";
import { ArrowRightIcon, CompassIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type PageGuideProps = {
  /** One sentence: the question this page answers. */
  whatItDoes: React.ReactNode;
  /** Up to three short steps. */
  steps: readonly React.ReactNode[];
  /** A working example to open first. */
  example?: { label: string; href: Route };
  /** Extra notes under the steps, such as how long a run takes. */
  note?: React.ReactNode;
};

/** "How to use this page": what the page answers, the steps, and an example to try first. */
export function PageGuide({ whatItDoes, steps, example, note }: PageGuideProps) {
  return (
    <Alert variant="info" role="note">
      <CompassIcon />
      <AlertTitle>How to use this page</AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <div className="text-foreground">{whatItDoes}</div>
        {steps.length > 0 ? (
          <ol className="flex list-decimal flex-col gap-1 pl-5 marker:text-muted-foreground">
            {steps.slice(0, 3).map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        ) : null}
        {note ? <div>{note}</div> : null}
        {example ? (
          <div>
            <Link
              href={example.href}
              className="inline-flex items-center gap-1 font-medium text-foreground"
            >
              Try the example: {example.label}
              <ArrowRightIcon className="size-3.5" aria-hidden />
            </Link>
          </div>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
