"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { glossary, type GlossaryKey } from "@/lib/glossary";

type TermProps = {
  /** The glossary entry to define. Only a string crosses the server/client boundary. */
  k: GlossaryKey;
  /** The words to show; the entry's own term by default. */
  children?: React.ReactNode;
};

/**
 * A word with its glossary definition in a tooltip, on hover and on keyboard focus.
 * Supplementary only (GUIDELINES.md §5): every definition is also visible on the
 * Methodology page's glossary.
 */
export function Term({ k, children }: TermProps) {
  const entry = glossary[k];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className="cursor-help rounded-sm underline decoration-muted-foreground decoration-dotted underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {children ?? entry.term}
        </span>
      </TooltipTrigger>
      <TooltipContent className="text-pretty">{entry.definition}</TooltipContent>
    </Tooltip>
  );
}
