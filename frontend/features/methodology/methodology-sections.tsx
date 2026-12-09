import { ArrowUpRightIcon, CheckIcon, CircleDashedIcon } from "lucide-react";

import { KnowledgeTimeLabel } from "@/components/knowledge/knowledge-time-label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { siteConfig } from "@/config/site";
import { glossaryEntries } from "@/lib/glossary";
import { formatEtDate, formatEtDateTime, type EtDateTime } from "@/lib/time";

// Every fact here comes from doc/reference/time-model.md, doc/reference/metrics.md, and
// doc/research/canonical-backtest.md. Change them together.

/** Apple's fiscal Q2 2020: the period end, the 10-Q's EDGAR acceptance, and the decision. */
const APPLE_PERIOD_END = { year: 2020, month: 3, day: 28 } as const;
const APPLE_10Q_ACCEPTED: EtDateTime = { year: 2020, month: 4, day: 30, hour: 18, minute: 3 };
const DECISION: EtDateTime = { year: 2020, month: 6, day: 5, hour: 9, minute: 30 };

/** The sections, in page order, for the "On this page" links. */
export const methodologySections = [
  { id: "core-rule", title: "The one rule" },
  { id: "timing-rules", title: "When each kind of data counts as known" },
  { id: "reproducible", title: "Why results can be reproduced" },
  { id: "limitations", title: "What the results do and don't prove" },
  { id: "glossary", title: "Glossary" },
] as const;

function SectionCard({
  id,
  description,
  children,
}: {
  id: (typeof methodologySections)[number]["id"];
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  const title = methodologySections.find((section) => section.id === id)?.title;
  return (
    <Card id={id} className="scroll-mt-20">
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm text-pretty">{children}</CardContent>
    </Card>
  );
}

/** Links to each section. */
export function MethodologyContents() {
  return (
    <nav aria-label="On this page" className="flex flex-col gap-2">
      <h2 className="text-xs font-medium text-muted-foreground">On this page</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
        {methodologySections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} className="underline-offset-4 hover:underline">
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function CoreRuleSection() {
  return (
    <SectionCard
      id="core-rule"
      description={
        <>
          A decision at time T may use only facts whose{" "}
          <code className="font-mono text-xs">available_at</code> is at or before T.
        </>
      }
    >
      <p>
        Every fact has two dates: what it describes, and when the world could first know it, called{" "}
        <code className="font-mono text-xs">available_at</code>. The app always uses the second one.
        A fact with <code className="font-mono text-xs">available_at</code> equal to T counts as
        known at T.
      </p>
      <p>Example: Apple&apos;s quarterly report for its fiscal second quarter of 2020.</p>
      <ol className="grid gap-3 sm:grid-cols-3">
        <li className="flex flex-col gap-2 rounded-lg border border-dashed border-future/50 bg-hatch-future p-3">
          <Badge variant="future">
            <CircleDashedIcon data-icon="inline-start" />
            Not public yet
          </Badge>
          <span className="font-medium">The quarter ends</span>
          <span className="text-muted-foreground">
            {formatEtDate(APPLE_PERIOD_END)}. The numbers exist, but nobody outside Apple knows
            them.
          </span>
        </li>
        <li className="flex flex-col gap-2 rounded-lg border p-3">
          <Badge variant="known">
            <CheckIcon data-icon="inline-start" />
            Known from here
          </Badge>
          <span className="font-medium">EDGAR accepts the 10-Q</span>
          <span className="text-muted-foreground">
            <span className="font-mono tabular-nums">{formatEtDateTime(APPLE_10Q_ACCEPTED)}</span>.
            This is its <code className="font-mono text-xs">available_at</code>.
          </span>
        </li>
        <li className="flex flex-col items-start gap-2 rounded-lg border p-3">
          <KnowledgeTimeLabel moment={DECISION} />
          <span className="text-muted-foreground">
            A decision at this moment can use the 10-Q, because it became public before T.
          </span>
        </li>
      </ol>
    </SectionCard>
  );
}

const TIMING_RULES: readonly { source: string; rule: React.ReactNode }[] = [
  {
    source: "Daily price",
    rule: "Known at that day's close: 4:00 PM ET, or 1:00 PM ET on early-close days.",
  },
  {
    source: "SEC filing (10-K, 10-Q, 8-K)",
    rule: "Known at its EDGAR acceptance time. Not the end of the quarter, and not the filing date.",
  },
  {
    source: "Number in a filing (XBRL fact)",
    rule: "Known when the filing that reported it was accepted. A restated value is a new version, known from the later filing's time.",
  },
  {
    source: "Economic number (macro)",
    rule: "Known on its vintage date at the release's scheduled time, such as 8:30 AM ET for the jobs report. If the time is not known, the end of that day.",
  },
  {
    source: "Universe membership",
    rule: "A company joins or leaves the list on its effective date, never earlier.",
  },
  {
    source: "Decision",
    rule: "By default, 9:30 AM ET on the first trading day of each month.",
  },
  {
    source: "Fill",
    rule: "Always after the decision. By default, the close of the decision's day.",
  },
  {
    source: "Unclear timestamp",
    rule: "Use the later possible time, and flag it.",
  },
];

export function TimingRulesSection() {
  return (
    <SectionCard
      id="timing-rules"
      description="All times are New York time (ET), on the NYSE calendar."
    >
      <Table className="min-w-lg">
        <TableCaption>When each kind of data counts as known, from the time model.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Kind of data</TableHead>
            <TableHead scope="col">When it counts as known</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TIMING_RULES.map((row) => (
            <TableRow key={row.source}>
              <TableHead scope="row" className="align-top font-medium">
                {row.source}
              </TableHead>
              <TableCell className="align-top whitespace-normal">{row.rule}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  );
}

export function ReproducibleSection() {
  return (
    <SectionCard id="reproducible">
      <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-border">
        <li>
          <span className="font-medium">The data store only adds rows.</span> A revision or a
          restatement is a new row with its own{" "}
          <code className="font-mono text-xs">available_at</code>. Old rows never change.
        </li>
        <li>
          <span className="font-medium">A run pins a data version.</span> A data version is a frozen
          copy of the store. Data added later never changes an old result.
        </li>
        <li>
          <span className="font-medium">
            The same spec on the same data version is the same run.
          </span>{" "}
          It gets the same run ID. That is why a test that already ran opens at once.
        </li>
        <li>
          <span className="font-medium">Every input is recorded.</span> A run&apos;s results page
          shows, for each rebalance, each stock&apos;s inputs and the filing they came from.
        </li>
      </ul>
    </SectionCard>
  );
}

export function LimitationsSection() {
  return (
    <SectionCard
      id="limitations"
      description="A backtest shows what a rule would have done with the data we have. It does not show what will happen next."
    >
      <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-border">
        <li>
          <span className="font-medium">Survivorship bias is reduced, not removed.</span> The
          universe, <code className="font-mono text-xs">starter_large_caps</code>, is a list of 50
          large companies picked in 2026. Each counts only while it was in the S&amp;P 500, and 13
          companies that later left are included. Companies that were never on the list are not
          tested.
        </li>
        <li>
          <span className="font-medium">Company numbers start in 2009–2011.</span> Some companies
          have gaps. For example, the example run has no revenue value for ExxonMobil until
          September 2018, so it never considered ExxonMobil before then. Each run lists its gaps as
          warnings.
        </li>
        <li>
          <span className="font-medium">Dates are conservative.</span> Company numbers count from
          the 10-Q or 10-K, not from the earlier earnings press release (an 8-K). Apple&apos;s 8-K
          for its fiscal second quarter of 2020 came at 4:30 PM ET on April 30, 2020, and the 10-Q
          at 6:03 PM ET. So numbers become usable a little later than in reality.
        </li>
        <li>
          <span className="font-medium">Release times use today&apos;s schedules.</span> The
          economic data archive (ALFRED) gives only a date, so the time of day comes from each
          release&apos;s current schedule.
        </li>
        <li>
          <span className="font-medium">Ticker history is curated.</span> The SEC lists only current
          tickers, so older tickers come from a file the team maintains.
        </li>
        <li>
          <span className="font-medium">Past results are not predictions.</span>{" "}
          {siteConfig.disclaimer}
        </li>
      </ul>
    </SectionCard>
  );
}

export function GlossarySection() {
  return (
    <SectionCard id="glossary" description="The words this app uses, in plain language.">
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {glossaryEntries.map((entry) => (
          <div key={entry.key} id={`term-${entry.key}`} className="flex flex-col gap-0.5">
            <dt className="font-medium">
              {entry.code ? <code className="font-mono text-xs">{entry.term}</code> : entry.term}
            </dt>
            <dd className="text-muted-foreground">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}

export function MethodologySources() {
  const links = [
    { label: "The full time model", href: siteConfig.timeModelUrl },
    { label: "How each metric is computed", href: siteConfig.metricsDocUrl },
    { label: "The example backtest, written up", href: siteConfig.canonicalBacktestUrl },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-sm underline-offset-4 hover:text-brand-ink hover:underline"
          >
            {link.label}
            <ArrowUpRightIcon className="size-3.5" aria-hidden />
            <span className="sr-only">(opens on GitHub)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
