import { ExternalLinkIcon, TriangleAlertIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { FilingRow } from "@/features/filings/timeline";
import { formatNumber } from "@/lib/format";
import { formatEtShortDate } from "@/lib/time";

/**
 * The filings the timeline draws, in the same order, with each one's period end,
 * acceptance time, and lag (S9.4): the chart's numbers for anyone who can't see it, and
 * the source of each one step away (GUIDELINES.md §8).
 */
export function FilingsTable({ rows }: { rows: FilingRow[] }) {
  return (
    <Table className="min-w-[46rem]">
      <TableCaption className="text-left text-xs text-pretty">
        A lag counts calendar days from the end of the period a filing reports on to the day EDGAR
        accepted it, in New York time: when it became public.
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Filing</TableHead>
          <TableHead scope="col">Period ended</TableHead>
          <TableHead scope="col">Accepted (ET)</TableHead>
          <TableHead scope="col" className="text-right">
            Lag (days)
          </TableHead>
          <TableHead scope="col">Notes</TableHead>
          <TableHead scope="col">Source</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>
            <TableHead scope="row" className="align-top">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono">{row.form}</span>
                {row.isAmendment ? <Badge variant="outline">Amendment</Badge> : null}
              </span>
            </TableHead>
            <TableCell className="align-top font-mono tabular-nums">
              {row.periodEnd ? formatEtShortDate(row.periodEnd) : "—"}
            </TableCell>
            <TableCell className="align-top">
              <span className="font-mono tabular-nums">{row.acceptedText}</span>
              {row.caveat ? (
                <span className="mt-1 flex max-w-56 items-start gap-1 text-xs whitespace-normal text-muted-foreground">
                  <TriangleAlertIcon
                    aria-hidden
                    className="mt-px size-3.5 shrink-0 text-brand-ink"
                  />
                  {row.caveat}
                </span>
              ) : null}
            </TableCell>
            <TableCell className="text-right align-top font-mono tabular-nums">
              {row.lagDays === null ? (
                <>
                  <span aria-hidden>—</span>
                  <span className="sr-only">Unknown</span>
                </>
              ) : (
                formatNumber(row.lagDays)
              )}
            </TableCell>
            <TableCell className="min-w-64 align-top text-xs whitespace-normal">
              <Notes row={row} />
            </TableCell>
            <TableCell className="align-top">
              {row.link.href.startsWith("https://") ? (
                <a
                  href={row.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-fit items-center gap-1 rounded-sm font-mono text-xs font-medium text-brand-ink underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {row.key}
                  <ExternalLinkIcon aria-hidden className="size-3" />
                  <span className="sr-only"> on EDGAR (opens in a new tab)</span>
                </a>
              ) : (
                <span className="font-mono text-xs">{row.key}</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function Notes({ row }: { row: FilingRow }) {
  const lines = [
    row.sentence,
    row.amends?.text,
    ...row.amendedBy.map((amendment) => amendment.text),
    row.amendsNote,
    row.lagNote,
    row.filedNote,
  ].filter((line): line is string => Boolean(line));
  return (
    <ul className="flex flex-col gap-0.5">
      {lines.map((line, index) => (
        <li key={line} className={index === 0 && row.sentence ? "" : "text-muted-foreground"}>
          {line}
        </li>
      ))}
    </ul>
  );
}
