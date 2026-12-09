// The words the app uses, in plain language. One source for every definition: the
// Methodology page lists them all, and the `Term` tooltip reads them by key. Keep each one
// short (one or two sentences) and true to doc/reference/time-model.md, signals.md, and
// metrics.md. Never phrase a definition as advice.

export type GlossaryEntry = {
  /** The word or phrase as the app shows it. */
  term: string;
  /** One or two plain sentences. */
  definition: string;
  /** True when the term is an identifier the app shows in code style, such as `available_at`. */
  code?: boolean;
};

export const glossary = {
  knowledgeTime: {
    term: "Knowledge time (T)",
    definition: "The moment you look back from. Only facts public at or before T count.",
  },
  asOf: {
    term: "As of",
    definition:
      "At a given knowledge time. “As of June 5, 2020” means using only what was public then.",
  },
  availableAt: {
    term: "available_at",
    code: true,
    definition:
      "When the world could first know a fact, such as EDGAR's acceptance time for a 10-Q.",
  },
  known: {
    term: "Known",
    definition: "Public at or before the knowledge time T.",
  },
  notYetKnown: {
    term: "Not yet known",
    definition: "Published only after the knowledge time T, so a decision at T could not use it.",
  },
  vintage: {
    term: "Vintage",
    definition: "One published version of an economic number. Later vintages can revise it.",
  },
  revision: {
    term: "Revision",
    definition: "A later vintage that changes a number that was already published.",
  },
  dataVersion: {
    term: "Data version",
    definition:
      "A frozen copy of the data store. The same spec on the same data version gives the same result.",
  },
  spec: {
    term: "Spec",
    definition:
      "The full description of a backtest: universe, period, schedule, signals, filters, portfolio, benchmark, and costs.",
  },
  preset: {
    term: "Preset",
    definition:
      "A ready-made spec that the builder fills in for you, such as the canonical example.",
  },
  decision: {
    term: "Decision",
    definition:
      "The moment a backtest chooses what to hold. By default, 09:30 ET on the first trading day of each month.",
  },
  rebalance: {
    term: "Rebalance",
    definition: "One monthly decision and the trades that bring the portfolio to its new holdings.",
  },
  fill: {
    term: "Fill",
    definition:
      "The price at which a decision's trades happen. Always after the decision; by default, that day's close.",
  },
  bps: {
    term: "bps",
    definition: "Basis points. 10 bps is 0.1% of each trade's value.",
  },
  universe: {
    term: "Universe",
    definition:
      "The list of companies a backtest can choose from at each decision, with each company's dates of membership.",
  },
  benchmark: {
    term: "Benchmark (SPY)",
    definition:
      "What the results are compared with. SPY is a fund that follows the S&P 500, with dividends reinvested.",
  },
  momentum: {
    term: "Momentum 12-1",
    definition:
      "The stock's total return over the last 12 months, leaving out the most recent month.",
  },
  revenueAcceleration: {
    term: "Revenue growth acceleration",
    definition:
      "This quarter's year-over-year revenue growth minus last quarter's. Above 0 means growth sped up.",
  },
  cagr: {
    term: "CAGR",
    definition: "Compound annual growth rate: the average yearly growth rate over the whole run.",
  },
  sharpe: {
    term: "Sharpe ratio",
    definition:
      "Return above the risk-free rate for each unit of risk (variation), per year. Higher means more return for the risk.",
  },
  maxDrawdown: {
    term: "Max drawdown",
    definition: "The largest fall from a peak to a later low.",
  },
  excessReturn: {
    term: "Excess return",
    definition: "The strategy's CAGR minus the benchmark's.",
  },
  survivorshipBias: {
    term: "Survivorship bias",
    definition:
      "An error that comes from testing only companies that still exist today, which leaves out the failures.",
  },
  lookAheadBias: {
    term: "Look-ahead bias",
    definition:
      "An error that comes from using a fact before it was public. This app is built to prevent it.",
  },
} as const satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;

/** Every entry, in the order above, for the Methodology page's glossary. */
export const glossaryEntries: readonly (GlossaryEntry & { key: GlossaryKey })[] = (
  Object.keys(glossary) as GlossaryKey[]
).map((key) => ({ key, ...glossary[key] }));

/** The entry for a key. */
export function glossaryEntry(key: GlossaryKey): GlossaryEntry {
  return glossary[key];
}
