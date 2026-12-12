# Quant Time Machine: Roadmap and Product Backlog

> **Updated December 6, 2026.** [PR #222](https://github.com/nfiasco/Quant-Time-Machine/pull/222) added the CISC 498 showcase deliverables and closed S15.4. The December 5 reconciliation marked S6.7, S7.3–S7.8, S8.4, S8.6, S9.3–S9.6, and S16.4 Done. Milestones M1–M3 were reconciled on November 16: the team's decisions are recorded (WRDS access denied, interviews removed from scope, the time model ratified, S1.3's confirmations, one required approval on `main`), S1.1, S2.2, and S2.4 are delivered, and S9.1 and S9.2 are Done after [PR #196](https://github.com/nfiasco/Quant-Time-Machine/pull/196). Stories outside M1–M5 still reflect the November 10 update. The November 8 progress audit used committed `main` at [`0c32c57`](https://github.com/nfiasco/Quant-Time-Machine/commit/0c32c573b10e802fb1b933eaf7ba4fbd624ce265). [S9.8](#s98-public-landing-page) was added after that audit using merged PR evidence. Uncommitted, staged, and untracked work is excluded. This remains a planning document for CISC 498 (Fall 2026) and CISC 499 (Spring 2027); future scope and unconfirmed course dates may change.
>
> **Team workspace:** [Project](https://github.com/users/nfiasco/projects/2) · [Issues](https://github.com/nfiasco/Quant-Time-Machine/issues) · [Milestones](https://github.com/nfiasco/Quant-Time-Machine/milestones). Issues hold the acceptance criteria, checklists, owners, and discussion. Project views organize those same issues. This roadmap connects the product plan, evidence, and milestone progress; refresh it at each milestone and when scope changes.

## At a glance

- **What we're building:** a research environment that reconstructs what was knowable at any past moment (prices, SEC filings, fundamentals from those filings, and economic data as first published) and runs deterministic, reproducible backtests using only that information.
- **CISC 498 (Fall 2026)** covers the point-in-time data layer, deterministic backtester, research API, and web interface. The team chose the poster for the December 10 showcase. The backup demo opens the Time Machine at June 5, 2020, 9:30 AM ET and runs the revenue-growth-plus-momentum backtest from the browser.
- **CISC 499 (Spring 2027):** MCP tools and an AI research assistant that turns questions into structured experiments, plus look-ahead-bias detection, experiment tracking, strategy comparison, and robustness testing.
- **Ground rule:** the AI translates; deterministic code calculates. Every number comes from tested code, and every input carries the time it became public.
- **Size:** 16 epics and 104 stories; 69 are P0 for their semester demo. S2.1 (interviews) was removed from scope on November 16. Sprints are two weeks long; Sprint 1 began Monday, September 28, 2026.
- **Progress** totals 58 Done, 3 In progress, 1 In review (S15.2), and 42 Backlog.
- **Next delivery work** includes the methodology page (S9.7) and the first usability test (S15.3). The performance baseline (S15.2) is in review. Sign-in (S16.1, S16.3) waits for verification against the hosted Supabase project, and the rest of the accounts work (E16) waits for the team's decision ([planning record](project/planning.md)).
- **Public demo constraint:** raw Tiingo prices remain disabled on the deployed API pending display rights. The [landing-page example](#s98-public-landing-page) is static; it is not the live explorer.

## Contents

1. [Product overview](#1-product-overview)
2. [How point-in-time works](#2-how-point-in-time-works)
3. [Proposed architecture](#3-proposed-architecture)
4. [Requirements](#4-requirements)
5. [Roadmap](#5-roadmap)
6. [Running the project board](#6-running-the-project-board)
7. [Backlog overview](#7-backlog-overview)
8. [Epics, stories, and tasks](#8-epics-stories-and-tasks)
9. [Risks](#9-risks)
10. [Decision log](#10-decision-log)
11. [Glossary](#11-glossary)
12. [References](#12-references)

## 1. Product overview

### 1.1 Problem and vision

Backtests often "see the future" by accident. They use a quarter's revenue before the 10-Q was filed, economic data that was revised months later, or today's index membership for past years. This **look-ahead bias** makes strategies look better than they really were.

Quant Time Machine answers one question for any past moment: *what could a trader actually have known at that time?* It then lets a researcher test ideas using only that information, for example:

> "Using only information available at the beginning of each month, test whether companies with improving revenue growth and positive momentum outperformed the market from 2010 to 2025."

The goal is not an AI that predicts stocks. It is a research environment where results are honest, auditable, and reproducible.

### 1.2 Goals

| Semester | Goal | Demo that proves it |
| --- | --- | --- |
| CISC 498, Fall 2026 | Point-in-time data layer, deterministic backtester, research API, web interface | Open the time machine at June 5, 2020, 9:30 AM ET and see what was and wasn't known. Run the revenue-growth-plus-momentum backtest from the browser and drill into the exact inputs behind any rebalance. |
| CISC 499, Spring 2027 | AI research assistant over MCP tools, look-ahead-bias detection, experiment tracking, strategy comparison, robustness testing | Type a hypothesis in plain English, approve the generated experiment, run it, and read a bias report and a robustness report built from the engine's numbers. |

### 1.3 Non-goals

- Predicting prices, recommending trades, or giving investment advice.
- Live or paper trading, brokerage connections, or order execution.
- Intraday data (daily bars only), options, futures, crypto, FX, or non-US markets.
- Letting the AI, or users, run arbitrary code inside the engine.
- A mobile app. A desktop app is a "maybe later."

### 1.4 Users

From the team's Problem Exploration:

| Persona | Who | What they need |
| --- | --- | --- |
| Student researcher (primary) | University students learning quantitative research | Test an idea honestly without building a data pipeline, and understand why the test is valid |
| Independent researcher or small team (primary) | People combining datasets without data-engineering support | Point-in-time data in one place, reproducible runs, and evidence they can show others |
| Reviewer | Instructors, collaborators, and decision-makers who rely on findings | Confirm that a result used only information available at the time, and re-run it |
| Developer | Our team | Clear contracts, fast tests, and guardrails that make look-ahead impossible by construction |

### 1.5 Success measures

Set on November 16, 2026 (S2.4). The [evaluation plan](research/evaluation-plan.md) has the research-effort baseline and the usability-test protocol.

| Measure | Target | How we check |
| --- | --- | --- |
| Point-in-time correctness | All golden cases pass; zero audit violations in every run | Golden tests in CI (S3.6), the audit every run saves (S7.7), and the audit invariant check (S12.1) |
| Deliberate look-ahead is caught | Every case in the biased-strategy suite is flagged | Suite in CI (S12.5) |
| Reproducibility | Re-running a saved run gives the same run ID and byte-identical files | Determinism test (S7.7), re-run and verify (S13.2) |
| Less research effort | A first-time user runs the canonical example from the UI in under 5 minutes, and answers a point-in-time question in the explorer in under 3, each for at least 4 of 5 participants, unaided | Usability sessions (S15.3, S15.8) against the [S2.2 baseline](research/existing-tools.md): a careful notebook needs about 300 lines, and the obvious one overstates the canonical return by 6.6 points a year without a warning |
| Results can be checked | At least 3 of 5 participants find, unaided, the filing behind one decision of a run | Usability task T5 (S15.3) |
| AI translation quality | Set after a baseline, for example at least 85% of eval questions produce the correct spec | Eval suite (S11.7) |

### 1.6 Where we are today (November 8, 2026)

| Area | Committed state | Remaining work |
| --- | --- | --- |
| Foundation and CI | Next.js/React frontend, FastAPI backend, locked dependencies, templates, license, READMEs, backend lint/format/tests, frontend lint/format/tests/build, and container build/start checks | None. *Nov 16:* Prettier's format check and Vitest run in CI (S1.1); one required approval on `main` (S1.4) and S1.3's confirmations are done |
| Point-in-time core | Append-only Parquet/DuckDB store; knowledge-time enforcement; provenance, raw cache, NYSE calendar, access logs, golden fixtures, and pinned data versions | None. *Nov 16:* the team ratified the time model (S3.1) |
| Data | Six macro series with vintages and release times; filing histories and identities; XBRL metrics, quarter derivation/restatements; raw-price ingestion, corporate actions, total returns, and 50-company universe v1 | Optional catalog, bulk-data, and universe expansion later. *Nov 17:* the configurable delisting rule and the coverage reports (S6.7) are in review |
| API | `/v1` prices, macro/revisions, filings/latest, fundamentals, snapshot, and catalog routes, with OpenAPI examples and tests | None. *Nov 16:* run submission, background runs, and the results and audit endpoints (S8.4) are in review. *Nov 19:* generated TypeScript types and the cache of as-of answers (S8.6) are in review. *Dec 5:* both are Done |
| Backtester | Experiment spec v1, JSON Schema, decision/fill schedule, and total-return utilities | Simulation loop, signal calculations, portfolios/costs, performance metrics, run records, audit, and canonical end-to-end run (S7.3–S7.8). *Dec 5:* all six are Done, and the canonical example runs end to end with an audit |
| Web | [Public landing page](#s98-public-landing-page), app shell, dashboard health check, initial builder form/preset/validation, and sign-in/sign-up UI | Methodology and real accounts. Most planned routes still render placeholders. *Nov 10:* the live Time Machine explorer (S9.2) is merged. *Nov 19:* the catalog-backed builder, which runs what it builds and shows the run's progress on its own page (S9.5), is in review. *Nov 24:* the results page (S9.6), with the equity curve, metrics, assumptions, warnings, and a drill-down into each rebalance's members and audit, is in review. *Nov 29:* the company filing timeline (S9.4), each 10-K and 10-Q's period end against its acceptance time, with its lag and amendments beside it, is in review. *Dec 5:* S9.4, S9.5, and S9.6 are Done, and so is the macro revision viewer (S9.3). |
| Accounts | Supabase CLI configuration and auth forms exist | Hosted setup record, migrations, RLS, token verification, real sessions, saved experiments, privacy/account deletion (E16). *Dec 5:* the API verifies Supabase tokens (S16.4, Done). Sign-up, sign-in, and sessions are built (S16.1, S16.3) and wait for verification against the hosted project |
| Deployment | Railway API and persisted universe-v1 store; Vercel production points to it; upload script and post-deploy smoke workflow are committed | Background-run recovery and resource sizing wait for S8.4; raw-price display remains restricted. *Nov 29:* S8.4's part is done: the deployed API takes runs and saves them on its volume, a restart marks a run it stopped as failed, and its limits are 4 vCPU and 2 GB, set from a run on the host |
| Validation | 713 backend tests pass in an isolated export of the audited commit; 52 network/local-data cases are excluded. Committed CI and deployment smoke runs are green. | This does not establish a completed backtester, frontend automated test suite, usability evidence, or account security. |

**Completion rule:** implemented scaffolding does not complete a feature. A merged schema does not implement its signal calculator; a form does not establish authentication or backtest execution. Human actions without committed confirmation (team ratification, key revocation, course approvals) remain unchecked. The team's confirmations of November 16 are recorded in the [planning record](project/planning.md).

## 2. How point-in-time works

Everything in this plan depends on one idea, so it is worth agreeing on early. The team ratified it on November 16, 2026 (S3.1).

### 2.1 Two clocks on every record

Every stored fact has:

- **What it describes:** a date or period, such as the June 4 close, Apple's fiscal Q2 2020 revenue, or the May 2020 unemployment rate.
- **`available_at`:** when the world could first know it, such as 4:00 PM ET for a close, the EDGAR acceptance time for a 10-Q, or 8:30 AM ET for the jobs report.
- **`ingested_at`:** when *our* database stored it.

A decision at time *T* may use only rows with `available_at ≤ T`. A saved run also pins a data version (rows with `ingested_at` up to a snapshot), so adding data later never changes an old result. The store is **append-only**: a revision or restatement is a new row, never an overwrite.

```text
    period end                   available_at                 decision time T
    Mar 28, 2020                 around May 1, 2020           Jun 5, 2020, 09:30 ET
    (Apple's fiscal Q2 ends)     (10-Q accepted by EDGAR)
────┼────────────────────────────┼────────────────────────────┼─────▶ time
    │  not public yet: unusable  │    public: usable (≤ T)    │
```

### 2.2 Conventions

| Topic | Rule |
| --- | --- |
| Storage | Timestamps are timezone-aware and stored in UTC |
| Market clock | `America/New_York` and the NYSE calendar, including holidays, early closes, and unscheduled closures |
| Knowledge-time input | A bare date means 09:30 ET on that date, and a time without an offset is New York time (D12); every response echoes the exact timestamp it used |
| Daily price bar | Known at that session's close (16:00 ET, or 13:00 ET on early-close days) |
| SEC filing | Known at its EDGAR acceptance time, not the period end and not the filing date |
| XBRL fact | Known at the acceptance time of the filing that reported it; a value re-reported or restated later is a new version from that later filing's time |
| Macro observation | Known at its ALFRED vintage date plus the release's scheduled time (for example, the Employment Situation at 08:30 ET). If the time is unknown, assume end of day, so it's first usable the next trading day. |
| Universe membership | A change applies from its effective date, never earlier |
| Decisions | Default: first trading day of each month at 09:30 ET |
| Fills | Always strictly after the decision. Default: the decision day's close. |
| Missing or unclear timestamps | Use the later plausible time (conservative) and flag it |

### 2.3 Example: June 5, 2020, at 9:30 AM ET

This table is the acceptance test for the snapshot endpoint (S8.3) and the Time Machine explorer (S9.2).

| Item | Known? | Why |
| --- | --- | --- |
| AAPL daily prices through the June 4 close | ✓ | Each bar is known at 4:00 PM on its own day |
| The June 5 closing price | ✗ | Not known until 4:00 PM on June 5 |
| May 2020 unemployment rate, first print 13.3% | ✓ | The Employment Situation came out at 8:30 AM on June 5 |
| Later revisions to May 2020 labor data | ✗ | Published in later releases and annual revisions |
| Apple's 10-Q for the quarter ended March 28, 2020 | ✓ | Accepted by EDGAR around May 1, 2020 |
| Apple's 10-Q for the quarter ended June 27, 2020 | ✗ | Not filed until late July 2020 |
| Any 10-Q/A or 10-K/A filed after June 5 | ✗ | An amendment counts only from its own acceptance time |
| Fed and other economic data as published by that morning | ✓ | The latest ALFRED vintage on or before that time |
| Universe changes after June 5 | ✗ | Membership applies from its effective date |

### 2.4 Where look-ahead bias creeps in

| Pitfall | Example | Our rule |
| --- | --- | --- |
| Period date used as publication date | Q1 revenue used in April, although the 10-Q came out in May | Fundamentals become usable at the filing's acceptance time |
| Revised data | January 1990 unemployment was first reported as 5.3%, later revised to 5.4% | Use the ALFRED vintage that existed at decision time |
| Restatements and amendments | A 10-K/A changes last year's revenue | A restated value applies only from the amendment's acceptance time |
| Same-day prices | A 9:30 AM decision that uses that day's close | A bar is known only after its session closes |
| Back-adjusted prices | A split-adjusted 2012 AAPL price already reflects the 2014 (7-for-1) and 2020 (4-for-1) splits | Store raw prices plus splits and dividends, compute returns from them, and never use adjusted price levels in signals |
| Survivorship and today's constituents | Testing 2010 with today's S&P 500 list | Point-in-time universe membership; keep delisted companies when data exists; report coverage gaps |
| "Latest value" APIs | SEC's XBRL frames API returns the most recently filed value for each period | Never use latest-value endpoints in backtests |
| AI hindsight | A language model "knows" which companies did well after 2010 | The AI translates the user's hypothesis instead of picking stocks, tools are time-locked, and every variant is logged |
| Data snooping | Trying 50 variants and reporting the best one | Experiment tracking counts variants; robustness tests; multiple-testing-adjusted metrics as a stretch goal |

## 3. Proposed architecture

### 3.1 Overview

```mermaid
flowchart TB
    subgraph sources["Public data sources"]
        alfred["ALFRED / FRED<br/>macro vintages"]
        edgar["SEC EDGAR<br/>filings and XBRL facts"]
        prices["Daily prices<br/>Tiingo (D2)"]
    end

    subgraph supabase["Supabase (E16): accounts and user data"]
        auth["Supabase Auth<br/>sign-in"]
        runs[("Saved experiments and runs<br/>per user, row-level security (D10)")]
    end

    subgraph backend["backend/ (Python, FastAPI)"]
        ingest["Ingestion jobs<br/>raw cache + normalizers"]
        store[("Point-in-time store<br/>Parquet + DuckDB (D1), available_at on every row")]
        pit["PointInTimeView<br/>the only way to read data"]
        engine["Deterministic backtest engine"]
        api["Research API /v1"]
        mcp["MCP server (499)"]
        ingest --> store --> pit
        pit --> engine
        pit --> api
        engine --> api
        pit --> mcp
        engine --> mcp
    end

    alfred --> ingest
    edgar --> ingest
    prices --> ingest
    api -->|"save runs by user and data version"| runs
    web["frontend/ (Next.js)<br/>time machine, builder, results, chat"] --> api
    web -->|"sign in"| auth
    web --> assistant["AI research assistant (499)<br/>turns questions into specs"]
    assistant -->|"tool calls"| mcp
```

### 3.2 Components

Folder names are suggestions. Keep the existing rule that API handlers stay thin and call into `app.data` and `app.backtest`.

| Component | Where | Semester | Epics |
| --- | --- | --- | --- |
| Ingestion and raw cache | `backend/app/data/sources/` | 498 | E3–E6 |
| Point-in-time store and `PointInTimeView` | `backend/app/data/` | 498 | E3 |
| Trading calendar | `backend/app/data/calendar.py` | 498 | E3 |
| Backtest engine: spec, schedule, signals, portfolio, metrics, audit | `backend/app/backtest/` | 498 | E7 |
| Research API | `backend/app/api/` | 498 | E8 |
| Web app | `frontend/app/` | 498–499 | E9, E11–E14 |
| MCP server | `backend/app/mcp/` | 499 | E10 |
| AI assistant: agent loop, prompts, evals | `backend/app/assistant/` | 499 | E11 |
| Bias checks | `backend/app/backtest/checks/` | 499 | E12 |
| Run registry | `backend/app/runs/`, with per-user records in Supabase (D10) | Files at first; Supabase once accounts exist (E16) | E7, E13, E16 |
| Accounts and user data | Supabase (migrations in `supabase/`), sign-in pages in `frontend/app/`, token check in `backend/app/api/` | 498 | E16 |

### 3.3 Data sources

| Data | Source | Point-in-time field | Access | Watch out for |
| --- | --- | --- | --- | --- |
| Economic series and their revisions | ALFRED / FRED API | `realtime_start` and `realtime_end` of each vintage (dates only) | Free API key | Real-time parameters default to *today*, which returns revised data; release time of day isn't in the API; vintage history for some series starts later than the data; some series carry third-party copyright |
| Filing history | SEC EDGAR submissions API (`data.sec.gov/submissions/`) | `acceptanceDateTime`, interpreted per company file: preserve true UTC; correct older shifted caches only when supported by the timing checks (S5.3, PR #79) | Free, no key; send a User-Agent with contact details and stay under 10 requests per second | Older filings are paginated; never use `filingDate` or `reportDate` as the availability time |
| Reported financials | SEC XBRL company facts API (`data.sec.gov/api/xbrl/companyfacts/`) | `filed` date and accession number, joined to the filing's acceptance time | Same as above | XBRL starts in 2009–2011 depending on filer size; tags vary by company and year; the frames API returns last-filed values, so it isn't point-in-time |
| Bulk backfill (optional) | SEC nightly bulk archives or Financial Statement Data Sets | Acceptance time of each submission | Free downloads | Large files; only needed beyond the starter universe |
| Daily prices, splits, dividends | Tiingo end-of-day API (D2; see [`doc/reference/data-sources.md`](reference/data-sources.md#daily-prices-decision-d2)). WRDS (CRSP) was the planned survivorship-free check, but the UD library denied access (2026-11-16) | Bar date and session close | Free key: 50 requests per hour, 1,000 per day, 500 symbols per month | Free and Power plans are internal use only, so displaying prices needs permission or a license; delisted coverage is partial (recent delistings yes, few before 2010) |
| Universe membership | A curated list, `starter_large_caps` (D3; see [`doc/reference/data-sources.md`](reference/data-sources.md#universe-v1-starter_large_caps-decision-d3)), dated by S&P's public announcements | Effective date of each change | Free | Official index membership is proprietary, so we cite announcements for our members only; choosing the members still uses hindsight |
| Trading calendar | `exchange_calendars` (or `pandas_market_calendars`) | Not applicable | Open-source library | Early closes and unscheduled closures |

### 3.4 The experiment spec: where the AI stops and code starts

Every backtest, whether built in the web form (498) or by the AI assistant (499), is a validated JSON document. The assistant's only job is to write and explain this document. The engine validates it, runs it, and produces every number. Here is the canonical question as a spec:

```json
{
  "spec_version": 1,
  "name": "Improving revenue growth + positive momentum",
  "universe": { "type": "point_in_time_list", "id": "starter_large_caps" },
  "period": { "start": "2010-01-01", "end": "2025-12-31" },
  "schedule": {
    "rebalance": "monthly",
    "decision": "first_trading_day 09:30 America/New_York",
    "fill": "same_day_close"
  },
  "signals": {
    "rev_accel": { "type": "revenue_growth_acceleration", "basis": "yoy_quarterly" },
    "mom_12_1": { "type": "momentum", "lookback_months": 12, "skip_months": 1 }
  },
  "filters": [
    { "signal": "rev_accel", "op": ">", "value": 0 },
    { "signal": "mom_12_1", "op": ">", "value": 0 }
  ],
  "portfolio": { "weighting": "equal", "long_only": true },
  "benchmark": "SPY",
  "costs": { "bps_per_trade": 10 }
}
```

The model is [`app/backtest/spec.py`](../backend/app/backtest/spec.py), and its JSON Schema is [`experiment-spec-v1.schema.json`](reference/experiment-spec-v1.schema.json) (S7.1). Signals come from a fixed, [documented library](reference/signals.md), not free-form code. A portfolio can also hold only the top or bottom quantile of a ranking, long only or long-short, with an optional `portfolio.rank` ([portfolio construction](reference/portfolio.md), S7.5). Each run saves a [record](reference/runs.md) of what it used and produced, under an ID that hashes the spec, the data version, and the engine version (S7.7). When a spec asks for data outside our coverage, for example fundamentals before XBRL existed, the engine rejects it or warns, and says why.

## 4. Requirements

**Priority:** *Must* is needed for that semester's demo, *Should* is planned but can slip, and *Could* is a stretch goal. The Stories column lists the stories that deliver each requirement.

### 4.1 Functional requirements

#### Point-in-time data (FR-D)

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-D1 | Every stored record carries the date or period it describes, when it became public (`available_at`), when we ingested it, and its source reference (URL, accession number, or vintage) | Must | S3.4, S4.2, S5.3, S5.5, S6.2 |
| FR-D2 | All reads go through as-of queries bound to a knowledge time; no code path can return a record with `available_at` later than that time | Must | S3.3 |
| FR-D3 | Macro series return values as published at the knowledge time (ALFRED vintages), including past periods that were later revised | Must | S4.1, S4.2, S4.3, S4.4, S4.6 |
| FR-D4 | For a company and knowledge time, list the filings accepted by then and return the latest filing of a given form (10-K, 10-Q, 8-K) with its acceptance time and link | Must | S5.1, S5.3, S5.4 |
| FR-D5 | For a company, metric, and knowledge time, return fundamentals as known then (original, or restated by filings accepted before then), deriving quarterly values where needed (Q4 = full year − first nine months) | Must | S5.1, S5.5, S5.6, S5.7 |
| FR-D6 | Daily raw prices, where an as-of query returns the latest bar whose close was already known | Must | S6.1, S6.2, S6.3 |
| FR-D7 | Splits and dividends stored with ex-dates, and total returns computed without back-adjusted price levels | Must | S6.2, S6.4 |
| FR-D8 | Point-in-time universe membership that keeps companies that later left or were delisted, when data allows | Must | S6.5, S6.6 |
| FR-D9 | A knowledge snapshot for a moment: what was known and what wasn't yet known, for chosen companies and series | Must | S8.3, S9.2 |
| FR-D10 | Repeatable ingestion that caches raw responses, records provenance, and respects each source's rate limits | Must | S3.4, S3.7, S5.8, S15.5 |
| FR-D11 | Coverage reports showing which companies, periods, and series have data, and where the gaps are | Should | S5.6, S6.7 |
| FR-D12 | Resolve a ticker to a company as of a date, using a permanent internal ID (CIK plus security ID) | Must | S5.2 |
| FR-D13 | Revision history for any macro observation: every published value and when it was published | Should | S4.5 |

#### Backtesting (FR-B)

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-B1 | Accept a structured, versioned experiment spec (universe, period, schedule, signals, filters, weighting, benchmark, costs) and return clear validation errors | Must | S7.1, S7.8 |
| FR-B2 | At each decision time, the engine reads data only through a point-in-time view bound to that time | Must | S7.3 |
| FR-B3 | Deterministic results: the same spec, data version, and engine version always produce identical output | Must | S7.7 |
| FR-B4 | A documented signal library: price momentum, revenue growth and its acceleration, and macro conditions | Must | S7.4 |
| FR-B5 | Portfolio construction: filters, quantile ranking, equal weights, and transaction costs in basis points (value weights and long-short are optional) | Must | S7.5 |
| FR-B6 | Outputs: returns, equity curve against the benchmark, holdings, trades, and standard metrics (CAGR, volatility, Sharpe, max drawdown, turnover, excess return, t-statistic) | Must | S7.6, S7.8 |
| FR-B7 | A data-access audit listing every input used at every decision, with its `available_at` | Must | S3.3, S7.7 |
| FR-B8 | Coverage warnings when companies or periods drop out because of missing data | Should | S6.7, S7.3 |
| FR-B9 | Configurable decision and fill timing, with fills always strictly after decisions | Must | S3.1, S3.5, S7.2 |

#### Research API (FR-A)

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-A1 | JSON endpoints for as-of prices, macro values, filings, and fundamentals | Must | S8.2 |
| FR-A2 | A knowledge-snapshot endpoint | Must | S8.3 |
| FR-A3 | Endpoints to submit a backtest, check its status, and fetch its results and audit | Must | S8.4 |
| FR-A4 | Catalog endpoints listing available series, companies, and signals with their parameters | Must | S8.5 |
| FR-A5 | OpenAPI docs, versioned routes, consistent errors, and every response echoing the knowledge time and data version it used | Must | S8.1 |

#### Web interface (FR-W)

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-W1 | Time Machine explorer: pick a moment plus companies and series, and see what was known and what wasn't yet known | Must | S9.1, S9.2 |
| FR-W2 | Macro revision viewer | Should | S9.3 |
| FR-W3 | Company filing timeline showing period ends, acceptance times, and amendments | Could | S9.4 |
| FR-W4 | Backtest builder form with presets, usable without the AI | Must | S9.5 |
| FR-W5 | Results page with charts, metrics, holdings, assumptions, warnings, and an audit drill-down | Must | S9.6 |
| FR-W6 | Methodology page explaining timing rules and known limitations | Should | S9.7 |
| FR-W7 | Public landing page with a static point-in-time example and an entry to the workspace | Should | S9.8 |

#### AI assistant and MCP (FR-AI), CISC 499

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-AI1 | An MCP server exposing point-in-time data tools, where every call is bound to a knowledge time and can't return later data | Must | S10.1, S10.2 |
| FR-AI2 | MCP tools to validate and run experiments and fetch their results | Must | S10.4 |
| FR-AI3 | Translate a plain-English hypothesis into a schema-valid spec, asking clarifying questions when terms are ambiguous or the period exceeds data coverage | Must | S11.1, S11.2 |
| FR-AI4 | The user reviews, edits, and confirms the spec before anything runs | Must | S11.3 |
| FR-AI5 | Every number shown comes from the engine; the assistant cites run IDs and never computes returns itself | Must | S11.4 |
| FR-AI6 | Guardrails: no arbitrary code or web access, library signals only, no investment advice, and spend limits | Must | S11.6 |
| FR-AI7 | A chat interface with the spec card, run status, and results together | Must | S11.5 |
| FR-AI8 | An evaluation suite that measures translation accuracy | Must | S11.7 |
| FR-AI9 | Every tool call logged with its inputs, knowledge time, and outcome | Must | S10.5 |
| FR-AI10 | Time-locked sessions that cap the knowledge time a conversation's tools can use | Should | S10.3 |
| FR-AI11 | Mitigations for AI hindsight, such as flagging tickers or dates the assistant introduced and optionally anonymizing companies | Should | S2.5, S11.8 |

#### Look-ahead-bias detection (FR-L), CISC 499

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-L1 | Check every run's audit: all inputs have `available_at` ≤ decision time, and fills come after decisions | Must | S12.1 |
| FR-L2 | Future-perturbation test: changing data after time *T* must not change any decision before *T* | Should | S12.2 |
| FR-L3 | "Bias delta" report: rerun in a clearly labeled naive mode (revised data, period-end dating, today's universe, adjusted prices) and show how much the results change | Must | S12.3 |
| FR-L4 | Spec lint rules that flag risky constructs and suggest fixes | Should | S12.4 |
| FR-L5 | A suite of deliberately biased experiments that the detectors must flag | Must | S12.5 |
| FR-L6 | A bias report in the results UI | Should | S12.6 |

#### Experiment tracking (FR-X), CISC 499

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-X1 | Persist every run: spec, spec hash, data version, code version, results, metrics, and warnings | Must | S13.1 |
| FR-X2 | Re-run any saved run and confirm identical results, or show what differs | Must | S13.2 |
| FR-X3 | Browse, search, tag, and annotate runs, and count the variants tried for each research question | Must | S13.3 |
| FR-X4 | Export a run (JSON and CSV) and share a read-only link | Should | S13.4 |

#### Comparison and robustness (FR-R), CISC 499

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-R1 | Compare two to four runs side by side: metrics, curves, and spec differences | Must | S14.1 |
| FR-R2 | Parameter sensitivity sweeps shown as a heatmap | Must | S14.2 |
| FR-R3 | Sensitivity to subperiod, rebalance timing, and transaction costs | Should | S14.3 |
| FR-R4 | Statistical robustness: bootstrap confidence intervals, placebo tests, and a deflated Sharpe ratio | Could | S14.4 |
| FR-R5 | A one-click robustness report, also available through the assistant | Should | S14.5 |

#### Accounts and user data (FR-U)

| ID | Requirement | Priority | Stories |
| --- | --- | --- | --- |
| FR-U1 | Users can sign up, sign in, and sign out, and the backend verifies who is calling | Should | S16.1, S16.3, S16.4 |
| FR-U2 | Saved experiments and runs belong to one user and are private by default (row-level security). They point to market data by data version instead of copying it. | Should | S16.2, S16.5, S13.1 |
| FR-U3 | A privacy page explains what is stored, and users can delete their account and data | Should | S16.6 |

### 4.2 Non-functional requirements

| ID | Quality | Requirement | Priority | Stories |
| --- | --- | --- | --- | --- |
| NFR-1 | No look-ahead by construction | Enforced in the data-access layer, not by convention, and covered by invariant, canary, and golden tests | Must | S3.3, S3.6, S12.1 |
| NFR-2 | Reproducibility | Deterministic engine, pinned dependencies (`uv.lock`, `package-lock.json`), and a pinned data version per run | Must | S1.1, S3.7, S7.7, S13.2 |
| NFR-3 | Transparency | Every result shows its sources, timing assumptions, coverage gaps, and known limitations | Must | S9.6, S9.7 |
| NFR-4 | Time correctness | Timezone-aware UTC storage, the NYSE calendar, and the bare-date rule applied everywhere | Must | S3.1, S3.5, S4.3, S8.1 |
| NFR-5 | Performance | Targets to validate: a single as-of API lookup under 300 ms, and the canonical 2010–2025 monthly backtest on the starter universe under 60 s | Should | S3.2, S8.6, S15.2 |
| NFR-6 | Cost | Runs on free tiers or the course budget; AI spend is capped per session and per day | Must | S1.6, S2.3, S11.1, S11.6, S15.1, S15.6 |
| NFR-7 | Data terms | Follow SEC fair-access rules, FRED terms, and the price source's terms; never commit raw datasets; don't redistribute restricted data | Must | S1.3, S2.3, S3.4, S6.1, S9.8 |
| NFR-8 | Security | Secrets live only in environment variables, never in the repo or the browser bundle; AI endpoints are protected before public launch | Must | S1.3, S1.5, S11.6, S15.1, S15.6, S15.7 |
| NFR-9 | Maintainability | CI lint, format, test, and build on every PR; review before merge; docs for each module | Must | S1.1, S1.2, S1.4, S15.5, S15.9 |
| NFR-10 | Usability | A first-time user runs the canonical example from the UI within 5 minutes, without reading code | Should | S2.4, S15.3, S15.8 |
| NFR-11 | Onboarding | A new teammate can set up and run the tests in under 30 minutes, using the READMEs and fixture data (no API keys needed) | Should | S1.5, S3.6, S15.9 |
| NFR-12 | Accessibility | Keyboard-usable forms, sufficient contrast, and a layout that works at tablet width | Could | S9.8, S15.3 |

## 5. Roadmap

### 5.1 Timeline

```mermaid
gantt
    title Quant Time Machine planning targets (not completion status)
    dateFormat YYYY-MM-DD
    axisFormat %b
    section CISC 498
    M0 Foundation                   :m0, 2026-09-21, 2026-09-28
    M1 Decisions                    :m1, 2026-09-28, 2026-10-12
    M2 Walking skeleton             :m2, 2026-10-12, 2026-10-26
    M3 Data v1                      :m3, 2026-10-26, 2026-11-09
    M4 Backtester v1                :m4, 2026-11-09, 2026-11-23
    M5 498 demo                     :m5, 2026-11-23, 2026-12-19
    section Break
    Optional work                   :w1, 2026-12-19, 2027-02-08
    section CISC 499
    M6 AI groundwork                :m6, 2027-02-08, 2027-02-22
    M7 Assistant alpha              :m7, 2027-02-22, 2027-03-22
    M8 Bias and tracking            :m8, 2027-03-22, 2027-04-19
    M9 Robustness                   :m9, 2027-04-19, 2027-05-03
    M10 Release                     :m10, 2027-05-03, 2027-05-17
```

Spring dates are placeholders until the Spring 2027 calendar is confirmed. Move course deadlines (presentations, reports) onto the milestones as soon as they're announced.

### 5.2 Milestones

Targets are retained from the committed plan. A passed target does not close incomplete work. M5 and the spring course deadlines are unconfirmed, so their GitHub due dates are unset; spring dates below are provisional planning targets. Counts cover roadmap stories only, excluding epics, historical trackers, separately tracked bugs, and PRs. PRs now carry their primary milestone for navigation; GitHub milestone totals include both issues and PRs and therefore differ from these story counts.

| ID | Milestone | Planning target | Stories done | Status and remaining gate |
| --- | --- | --- | --- | --- |
| [M0](https://github.com/nfiasco/Quant-Time-Machine/milestone/13) | Foundation | Sep 27, 2026 | 1/1 | **Done.** CI checks lint, formatting, tests, and the build for both apps; the frontend's format check (Prettier) was added on November 16 (S1.1). |
| [M1](https://github.com/nfiasco/Quant-Time-Machine/milestone/14) | Decisions and discovery | Oct 11, 2026 | 10/10 | **Done.** The team settled M1's open decisions on November 16: WRDS access was denied (S2.3), the time model was ratified (S3.1), S1.3's key and license confirmations were recorded, one required approval was adopted (S1.4), and the planning record was committed (S1.2). |
| [M2](https://github.com/nfiasco/Quant-Time-Machine/milestone/4) | Walking skeleton | Oct 25, 2026 | 17/18 | **In progress.** Only S16.1, the Supabase spike, remains; accounts wait for the team's decision. The live June 5 page (S9.1, through S9.2), the tool comparison (S2.2), and the evaluation plan (S2.4) are done. |
| [M3](https://github.com/nfiasco/Quant-Time-Machine/milestone/5) | Point-in-time data v1 | Nov 8, 2026 | 14/15 | **In progress.** Only S16.2, the account schema, remains, with the rest of E16. The live explorer (S9.2) is merged. Interviews (S2.1) were removed from scope on November 16. |
| [M4](https://github.com/nfiasco/Quant-Time-Machine/milestone/15) | Backtester v1 | Nov 22, 2026 | 10/11 | **In progress.** *Dec 5:* the canonical example runs end to end and deterministically, with an audit, and the backtest API, the coverage report, the revision viewer, and token verification are Done. Only sign-in (S16.3) remains. |
| [M5](https://github.com/nfiasco/Quant-Time-Machine/milestone/6) | Web UI and CISC 498 demo | Dec 2026, per the course calendar | 6/11 | **In progress.** As of December 6, the deployment, typed client, filing timeline, builder, results page, and showcase deliverables (S15.4) are Done. The methodology page (S9.7), performance baseline (S15.2), usability test (S15.3), saved experiments (S16.5), and privacy page (S16.6) remain. *Dec 11:* the performance baseline is in review. |
| [M6](https://github.com/nfiasco/Quant-Time-Machine/milestone/16) | Hardening and AI groundwork | Feb 21, 2027 | 0/7 | **In progress.** Only reusable share-count groundwork exists for universe v2; spring scope remains planned. |
| [M7](https://github.com/nfiasco/Quant-Time-Machine/milestone/17) | AI research assistant alpha | Mar 21, 2027 | 0/11 | **Planned.** MCP, assistant execution, persistent runs, and public access control are not implemented. |
| [M8](https://github.com/nfiasco/Quant-Time-Machine/milestone/18) | Bias detection and experiment tracking | Apr 18, 2027 | 0/11 | **Planned.** Full-run bias detection, evaluation, replay/history, and export remain planned. |
| [M9](https://github.com/nfiasco/Quant-Time-Machine/milestone/19) | Comparison and robustness | May 2, 2027 | 0/7 | **Planned.** Comparison, sweeps, robustness, review, and usability remain planned. |
| [M10](https://github.com/nfiasco/Quant-Time-Machine/milestone/20) | Final release and CISC 499 showcase | May 16, 2027, per the course calendar | 0/2 | **Planned.** Final documentation validation, release, report, and showcase remain planned. |

**Exit criteria**

| Milestone | Required outcome |
| --- | --- |
| M0 | Monorepo, CI, and starter apps in place |
| M1 | Board live; repo public with a LICENSE; time model ratified; storage and price source chosen; data-sources memo written |
| M2 | UNRATE vintages, Apple's filings, and a few tickers' prices ingested; as-of functions and `/v1` endpoints return the right answers for June 5, 2020; a bare web page shows them; backend hosting decided |
| M3 | Revenue as known at any time for the starter universe (restatements, Q4); total returns; universe v1; snapshot endpoint and Time Machine explorer; experiment spec v1 |
| M4 | The canonical example runs end to end and deterministically, with an audit and with metrics checked against a hand-computed case; backtest API works |
| M5 | Working builder and results pages on the deployed backend, a methodology page, the first usability test, a team rehearsal for the poster showcase, and delivery of the final report |
| M6 | 498 feedback addressed; MCP and model spikes decided; hindsight memo written; optional data expansion done |
| M7 | In chat, ask the canonical question, confirm the generated spec, run it, and get a grounded explanation; MCP tools work from an MCP client; runs are saved; AI endpoints are protected |
| M8 | Every run has an audit check and a bias report; the biased-strategy suite passes; saved runs are searchable and re-runnable; the eval suite has a baseline and a target |
| M9 | Comparison, parameter sweeps, and stress tests work from the UI and the assistant; security review and second usability test done |
| M10 | `v1.0` tagged; docs complete; showcase and final report delivered |

### 5.3 Sprint plan

These are the original planning allocations, not evidence of work starting or finishing. The Project shows the reconciled status and iteration; overdue stories remain visible until their criteria are met. Confirm carry-over and ownership at planning.

Stories that span several sprints appear in each one. **Load** is the sum of size midpoints (S ≈ 3 h, M ≈ 6 h, L ≈ 12 h), split evenly across a story's sprints. Five people at 8–10 hours a week give roughly 80–100 hours per sprint, so Sprints 2 and 3 are full: protect them from new work. Accounts (E16) have a dedicated owner, the database lead, so their hours come from that person, not from the other workstreams. Spring sprints are deliberately lighter, because carry-over, bug fixes, and learning the AI stack will take real time.

| Sprint | Dates | Milestone | Focus | Stories | Load |
| --- | --- | --- | --- | --- | --- |
| 0 | Sep 21–27, 2026 | M0 | Repository scaffold delivered; frontend CI gates remain | S1.1 | ~6 h |
| 1 | Sep 28 – Oct 11 | M1 | Board, public repo, configuration, data spikes, time model, storage decision | S1.2, S1.3, S1.4, S1.5, S2.2, S2.3, S3.1, S3.2, S4.1, S5.1, S6.1 | ~36 h |
| 2 | Oct 12 – Oct 25 | M2 | Walking skeleton: point-in-time core, calendar, first ingestion of macro, filings, and prices; as-of functions; API conventions; app shell | S1.6, S2.2, S2.4, S3.3, S3.4, S3.5, S3.6, S4.2, S4.3, S4.4, S5.2, S5.3, S5.4, S6.2, S6.3, S6.5, S8.1, S8.2, S9.1, S16.1 | ~81 h |
| 3 | Oct 26 – Nov 8 | M3 | Fundamentals (XBRL, tags, Q4, restatements), total returns, universe v1, spec v1, snapshot and explorer | S3.6, S3.7, S4.5, S5.5, S5.6, S5.7, S6.4, S6.5, S7.1, S7.2, S8.2, S8.3, S8.5, S9.2, S16.2 | ~81 h |
| 4 | Nov 9 – Nov 22 | M4 | Engine loop, signals, portfolio, metrics, audit, canonical run, backtest API | S6.7, S7.3, S7.4, S7.5, S7.6, S7.7, S7.8, S8.4, S9.3, S16.3, S16.4 | ~66 h |
| 5 | Nov 23 – Dec 6 | M5 | Builder, results, methodology, backend deploy. Thanksgiving is Nov 26, so plan for about 60% capacity. | S8.6, S9.4, S9.5, S9.6, S9.7, S15.1, S15.2, S16.5, S16.6 | ~54 h |
| 6 | Dec 7 – end of term | M5 | First usability test, demo, report, retro, winter plan | S15.3, S15.4 | ~12 h |
| Winter | Dec 19 – Feb 7 | — | Optional: bug fixes, data expansion, universe v2 | Volunteer basis | — |
| 7 | Feb 8 – Feb 21, 2027 | M6 | 498 feedback, data expansion, MCP and model spikes, hindsight research | S2.5, S4.6, S5.8, S6.6, S10.1, S10.2, S11.1, S15.5 | ~45 h |
| 8 | Feb 22 – Mar 7 | M7 | MCP tools, question → spec, chat UI, access control | S10.2, S10.3, S10.4, S10.5, S11.2, S11.5, S15.6 | ~42 h |
| 9 | Mar 8 – Mar 21 | M7 | Spec confirmation, grounded answers, guardrails, run registry | S11.3, S11.4, S11.5, S11.6, S11.7, S13.1 | ~33 h |
| 10 | Mar 22 – Apr 4 | M8 | Audit check, perturbation test, biased-strategy suite, re-run, history, evals | S11.7, S11.8, S12.1, S12.2, S12.5, S13.2, S13.3 | ~30 h |
| 11 | Apr 5 – Apr 18 | M8 | Bias delta, lint rules, bias UI, export, sweeps | S12.3, S12.4, S12.5, S12.6, S13.4, S14.2 | ~24 h |
| 12 | Apr 19 – May 2 | M9 | Comparison, sweeps, stress tests, robustness report, security review, second usability test | S14.1, S14.2, S14.3, S14.4, S14.5, S15.7, S15.8 | ~42 h |
| 13 | May 3 – May 16 | M10 | Docs, release, showcase | S15.9, S15.10 | ~12 h |

S2.1 (interviews) was removed from scope on November 16, 2026, so Sprints 1 to 3 no longer count its 12 hours. [S9.8](#s98-public-landing-page) was outside the original sprint allocations. It shipped in Sprint 3 under M2, the milestone used by its implementation PRs.

Spring break will fall somewhere in Sprints 9–11; shift the dates once the calendar is out.

**Suggested workstreams.** One lead per workstream, pairing on L-sized stories. Assign people at Sprint 1 planning, and rotate reviewers so nobody is the only person who understands a module.

| Semester | Workstream | Epics |
| --- | --- | --- |
| Fall | Point-in-time core and macro data | E3, E4 |
| Fall | SEC filings and fundamentals (largest data epic; pair up in Sprint 3) | E5 |
| Fall | Prices, returns, and universe | E6 |
| Fall | Backtest engine | E7 |
| Fall | API and web | E8, E9 |
| Fall | Accounts and user data: the database lead, working on it exclusively | E16 |
| Spring | MCP and assistant (two people) | E10, E11 |
| Spring | Bias detection | E12 |
| Spring | Experiment tracking and robustness | E13, E14 |
| Spring | Web follow-ups and delivery | E9, E15 |

Foundation (E1) and discovery (E2) are shared.

### 5.4 Epic dependencies

```mermaid
flowchart TB
    E1["E1 Foundation"] --> E3["E3 Point-in-time core"]
    E2["E2 Discovery"] -.-> E3
    E3 --> E4["E4 Macro vintages"]
    E3 --> E5["E5 SEC filings and fundamentals"]
    E3 --> E6["E6 Prices and universe"]
    E4 --> E7["E7 Backtest engine"]
    E5 --> E7
    E6 --> E7
    E4 --> E8["E8 Research API"]
    E5 --> E8
    E6 --> E8
    E7 --> E8
    E8 --> E9["E9 Web interface"]
    E7 --> E10["E10 MCP server"]
    E8 --> E10
    E10 --> E11["E11 AI assistant"]
    E7 --> E12["E12 Bias detection"]
    E7 --> E13["E13 Experiment tracking"]
    E13 --> E14["E14 Comparison and robustness"]
    E9 --> E15["E15 Deployment and delivery"]
    E11 --> E15
    E1 --> E16["E16 Accounts and user data"]
    E8 --> E16
    E9 --> E16
    E16 --> E13
    E16 --> E15
```

### 5.5 If we fall behind

Cut scope in this order:

1. P2 stories.
2. P1 stories that aren't on the demo path, such as the filing timeline, revision viewer, or typed client.
3. Scope inside P0 stories: fewer companies, fewer series, or shorter periods, before dropping a P0 story entirely.

Never cut point-in-time enforcement (S3.3), the golden tests (S3.6), or determinism and the audit (S7.7). They are the product.

## 6. Running the project board

### 6.1 Structure

Use the existing [Quant Time Machine project](https://github.com/users/nfiasco/projects/2) for both semesters. Multiple views give the team different perspectives without duplicating work across boards.

- **Epic:** one `epic` issue with its goal, exit criteria, and story roll-up. Each of the 16 epics stays open until all its stories, including optional later work, are complete.
- **Story or spike:** one issue per stable roadmap ID (`S3.7`, for example), with acceptance criteria, tasks, evidence, a parent epic, and one milestone. All 104 stories are represented; S2.1's issue, removed from scope, is closed as not planned.
- **Task:** a checklist item inside its story. Split a partly finished task into completed groundwork and the actual remaining work; do not check off the whole feature.
- **Bug:** a `bug` issue linked to the affected story. Keep it on the same project.
- **History:** earlier completed or overlapping trackers retain their discussion and point to the canonical issue. The `historical` label and archived project items keep them out of delivery views.

Issues and Projects are complementary: the issue is the work record; the project is the board, table, and timeline over those records. Use links to merged pull requests as completion evidence.

### 6.2 Fields

| Field | Use |
| --- | --- |
| Status | Backlog → Ready → In progress → In review → Done |
| Priority | P0 required for the semester demo; P1 planned; P2 optional/stretch. Match the issue's `priority: P0/P1/P2` label. |
| Size | XS, S, M, L, XL; split work larger than L before starting. |
| Iteration | Sprint 0 and the two-week fall/spring sprint calendar from §5.3; spring remains provisional. Multi-sprint stories use their planned finishing sprint. |
| Semester | Fall 2026, Spring 2027, or Both for spanning epics. |
| Start date / Target date | Planning windows for roadmap display, not proof of delivery. Unconfirmed end-of-term dates remain unset. |
| Assignees / Milestone / Parent issue | Native issue fields. Completed-story assignees follow verified authored contributions; future ownership is a planning decision. PRs use the primary milestone of their work. |

**Status meanings:** Backlog has no completed implementation for its remaining deliverable; Ready has implemented prerequisites and an existing owner; In progress means committed partial delivery with outstanding criteria, not proof someone is actively coding today; In review requires an open review/merge step; Done requires all story acceptance criteria. In the separate Pull requests view, Done means the PR lifecycle ended; the native merge icon and `not merged` label distinguish delivered changes from abandoned proposals.

### 6.3 Labels

| Labels | Use |
| --- | --- |
| `epic`, `story`, `spike`, `bug` | Work type; choose one for the primary item. |
| `area: data`, `area: engine`, `area: api`, `area: web`, `area: ai`, `area: infra`, `area: research` | The primary system area. |
| `priority: P0`, `priority: P1`, `priority: P2` | Priority visible in both Issues and Projects. Choose exactly one on a story. |
| `blocked` | Fall delivery work with a concrete unresolved prerequisite; inspect the linked dependency. |
| `documentation`, `testing`, `good first issue` | Useful supplemental context. |
| `historical` | Earlier tracker retained for context; follow its canonical issue. |
| `not merged` | PR closed without merging; does not establish delivered work. |

### 6.4 Views

| View | Layout | Purpose |
| --- | --- | --- |
| [Story backlog](https://github.com/users/nfiasco/projects/2/views/1) | Board | Open story/spike issues, excluding bugs and epic duplicates. |
| [Delivery board](https://github.com/users/nfiasco/projects/2/views/2) | Board | Open story/spike and bug issues organized by Status. |
| [Current sprint](https://github.com/users/nfiasco/projects/2/views/3) | Board | Open work in `iteration:@current`. Use Backlog for carry-over outside that iteration. |
| [Roadmap](https://github.com/users/nfiasco/projects/2/views/4) | Roadmap | Epic planning windows, status, and child progress. |
| [My work](https://github.com/users/nfiasco/projects/2/views/5) | Table | Open work assigned to the signed-in teammate. |
| [Completed](https://github.com/users/nfiasco/projects/2/views/6) | Table | Closed canonical issue work and bugs; PRs are excluded. |
| [Needs attention](https://github.com/users/nfiasco/projects/2/views/7) | Table | Open work labeled `blocked`. |
| [Fall delivery](https://github.com/users/nfiasco/projects/2/views/8) | Table | Open Fall 2026 stories and bugs. |
| [Bug tracker](https://github.com/users/nfiasco/projects/2/views/9) | Table | Bugs with status, priority, assignee, milestone, linked PRs, and created/closed dates. |
| [Pull requests](https://github.com/users/nfiasco/projects/2/views/10) | Table | PR history and current reviews, with authorship-based assignees, reviewers, labels, and milestones. |

### 6.5 Working agreement

- Keep one issue per story. Add each story as a sub-issue of its epic and record dependencies with issue links; native blocked-by links represent missing implementation prerequisites.
- Use one focused branch per story, following existing conventions such as `feature/s4-4-macro-as-of`. A PR closes the issue only when it satisfies the whole story; partial PRs say `Refs #<issue>`.
- Update the task checklist with each merged PR. Move to Done only after the remaining acceptance criteria are verified.
- Keep Priority and Size current, select the planned finishing iteration, and keep one milestone per story. Epics span milestones and do not duplicate milestone progress.
- Keep at most two active stories per person. Completed-story assignees follow [verified contributions](project/contribution-history.md); future assignments need the team's planning decision. A merger is not automatically the implementer.
- Built-in project workflows add repository issues, PRs, and sub-issues, excluding historical trackers. New and reopened items enter Backlog; closed issues move to Done. Set In review when the remaining scope is ready for review. The unconditional PR-linked status workflow is disabled because adding historical links moved completed issues backwards. Move an issue to Done only after its acceptance criteria are met, because the existing auto-close workflow closes issues in Done.

### 6.6 Definition of Ready and Done

**Ready:** clear acceptance criteria, size/priority, an owner, and usable prerequisites. A prerequisite's already merged component may be usable while its separate review or integration follow-up remains open; explain that distinction in the issue.

**Done:** the story's acceptance criteria are met in committed, merged work; applicable checks pass; docs and tests demonstrate the behavior; any explicitly required human validation has recorded evidence. Placeholder pages, disabled buttons, schemas without execution, and unverified external actions remain incomplete.

### 6.7 Team rhythm

| When | Action |
| --- | --- |
| Sprint planning | Pick owners, confirm capacity and dependencies, move selected work into the iteration, and review overdue milestones. |
| During the sprint | Keep the issue checklist and project status current; link each PR and blocker. |
| Sprint review | Demonstrate completed acceptance criteria and record decisions or remaining work. |
| Each milestone | Reconcile this roadmap with merged Git history; refresh story/epic counts and review risks and deadlines. |

### 6.8 Maintaining this structure

Use the repository's story, spike, and bug templates. Add a stable ID, parent epic, area and priority labels, milestone, project fields, and a concise task checklist. Keep acceptance criteria in the issue and roadmap aligned when scope changes. Preserve completed work and evidence rather than deleting useful history. Assign each PR its primary delivery milestone and retain related-issue links. Keep historical trackers and spanning epics unmilestoned. Use story-only counts for roadmap progress because GitHub milestone totals also include PRs.

The [team workflow](project/github-workflow.md) defines PR requirements, small-maintenance exceptions, issue forms, and automation. GitHub can enforce metadata before merge; the PR template cannot make fields mandatory before initial creation.

The November 8 reconciliation retained the repository's existing project and matching issue numbers, created missing stories/epics, and consolidated overlapping trackers. Empty account-level projects with no repository link were outside this repository cleanup.

## 7. Backlog overview

Every story in one table. Verified contributors are listed for completed stories; use the linked issue for current planning ownership on open work. Select its ID for the detailed checklist or its GitHub link for the canonical issue. Status uses the evidence-based definitions in §6.2.

| ID | Story | Epic | Priority | Size | Sprint | Milestone | Status | GitHub | Verified contributors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [S1.1](#s11-monorepo-scaffold-with-ci) | Monorepo scaffold with CI | E1 | P0 | M | 0 | M0 | ✅ Done | [#1](https://github.com/nfiasco/Quant-Time-Machine/issues/1) | [nfiasco](https://github.com/nfiasco) |
| [S1.2](#s12-set-up-the-github-project-board) | Set up the GitHub Project board | E1 | P0 | S | 1 | M1 | ✅ Done | [#109](https://github.com/nfiasco/Quant-Time-Machine/issues/109) | [nfiasco](https://github.com/nfiasco) |
| [S1.3](#s13-make-the-repository-public-safely) | Make the repository public safely | E1 | P0 | S | 1 | M1 | ✅ Done | [#110](https://github.com/nfiasco/Quant-Time-Machine/issues/110) | [nfiasco](https://github.com/nfiasco) |
| [S1.4](#s14-contribution-templates-and-branch-protection) | Contribution templates and branch protection | E1 | P1 | S | 1 | M1 | ✅ Done | [#111](https://github.com/nfiasco/Quant-Time-Machine/issues/111) | [nfiasco](https://github.com/nfiasco) |
| [S1.5](#s15-configuration-and-secrets) | Configuration and secrets | E1 | P0 | S | 1 | M1 | ✅ Done | [#112](https://github.com/nfiasco/Quant-Time-Machine/issues/112) | [nfiasco](https://github.com/nfiasco) |
| [S1.6](#s16-spike-choose-backend-and-data-hosting) | Spike: choose backend and data hosting | E1 | P0 | S | 2 | M2 | ✅ Done | [#113](https://github.com/nfiasco/Quant-Time-Machine/issues/113) | [nfiasco](https://github.com/nfiasco) |
| [S2.2](#s22-compare-existing-tools) | Compare existing tools | E2 | P1 | M | 1–2 | M2 | ✅ Done | [#115](https://github.com/nfiasco/Quant-Time-Machine/issues/115) | [nfiasco](https://github.com/nfiasco) |
| [S2.3](#s23-data-sources-and-terms-memo) | Data sources and terms memo | E2 | P0 | M | 1 | M1 | ✅ Done | [#116](https://github.com/nfiasco/Quant-Time-Machine/issues/116) | [nfiasco](https://github.com/nfiasco) |
| [S2.4](#s24-success-measures-and-evaluation-plan) | Success measures and evaluation plan | E2 | P1 | S | 2 | M2 | ✅ Done | [#117](https://github.com/nfiasco/Quant-Time-Machine/issues/117) | [nfiasco](https://github.com/nfiasco) |
| [S2.5](#s25-research-how-an-ai-assistant-could-introduce-hindsight) | Research: how an AI assistant could introduce hindsight | E2 | P1 | M | 7 | M6 | Backlog | [#118](https://github.com/nfiasco/Quant-Time-Machine/issues/118) | See issue |
| [S3.1](#s31-ratify-the-time-model) | Ratify the time model | E3 | P0 | S | 1 | M1 | ✅ Done | [#119](https://github.com/nfiasco/Quant-Time-Machine/issues/119) | [nfiasco](https://github.com/nfiasco) |
| [S3.2](#s32-spike-choose-the-storage-engine) | Spike: choose the storage engine | E3 | P0 | S | 1 | M1 | ✅ Done | [#20](https://github.com/nfiasco/Quant-Time-Machine/issues/20) | [nfiasco](https://github.com/nfiasco) |
| [S3.3](#s33-pointintimeview-the-only-way-to-read-data) | `PointInTimeView`: the only way to read data | E3 | P0 | M | 2 | M2 | ✅ Done | [#27](https://github.com/nfiasco/Quant-Time-Machine/issues/27) | [nfiasco](https://github.com/nfiasco) |
| [S3.4](#s34-raw-cache-provenance-and-ingestion-cli) | Raw cache, provenance, and ingestion CLI | E3 | P0 | M | 2 | M2 | ✅ Done | [#120](https://github.com/nfiasco/Quant-Time-Machine/issues/120) | [nfiasco](https://github.com/nfiasco) |
| [S3.5](#s35-trading-calendar) | Trading calendar | E3 | P0 | S | 2 | M2 | ✅ Done | [#121](https://github.com/nfiasco/Quant-Time-Machine/issues/121) | [nfiasco](https://github.com/nfiasco) |
| [S3.6](#s36-fixtures-and-golden-test-cases) | Fixtures and golden test cases | E3 | P0 | M | 2–3 | M3 | ✅ Done | [#21](https://github.com/nfiasco/Quant-Time-Machine/issues/21) | [nfiasco](https://github.com/nfiasco) |
| [S3.7](#s37-data-versions-for-reproducible-runs) | Data versions for reproducible runs | E3 | P0 | S | 3 | M3 | ✅ Done | [#122](https://github.com/nfiasco/Quant-Time-Machine/issues/122) | [nfiasco](https://github.com/nfiasco) |
| [S4.1](#s41-spike-explore-the-alfred-api) | Spike: explore the ALFRED API | E4 | P0 | S | 1 | M1 | ✅ Done | [#18](https://github.com/nfiasco/Quant-Time-Machine/issues/18) | [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco) |
| [S4.2](#s42-ingest-vintage-history-for-the-starter-series) | Ingest vintage history for the starter series | E4 | P0 | M | 2 | M2 | ✅ Done | [#123](https://github.com/nfiasco/Quant-Time-Machine/issues/123) | [nfiasco](https://github.com/nfiasco) |
| [S4.3](#s43-model-release-times) | Model release times | E4 | P0 | S | 2 | M2 | ✅ Done | [#124](https://github.com/nfiasco/Quant-Time-Machine/issues/124) | [nfiasco](https://github.com/nfiasco) |
| [S4.4](#s44-get_macro_as_of) | `get_macro_as_of` | E4 | P0 | M | 2 | M2 | ✅ Done | [#125](https://github.com/nfiasco/Quant-Time-Machine/issues/125) | [nfiasco](https://github.com/nfiasco) |
| [S4.5](#s45-revision-history) | Revision history | E4 | P1 | S | 3 | M3 | ✅ Done | [#126](https://github.com/nfiasco/Quant-Time-Machine/issues/126) | [nfiasco](https://github.com/nfiasco) |
| [S4.6](#s46-expand-the-series-catalog) | Expand the series catalog | E4 | P2 | M | 7 | M6 | Backlog | [#127](https://github.com/nfiasco/Quant-Time-Machine/issues/127) | See issue |
| [S5.1](#s51-spike-explore-the-edgar-apis) | Spike: explore the EDGAR APIs | E5 | P0 | S | 1 | M1 | ✅ Done | [#19](https://github.com/nfiasco/Quant-Time-Machine/issues/19) | [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco) |
| [S5.2](#s52-company-identity-cik-tickers-share-classes) | Company identity: CIK, tickers, share classes | E5 | P0 | M | 2 | M2 | ✅ Done | [#128](https://github.com/nfiasco/Quant-Time-Machine/issues/128) | [nfiasco](https://github.com/nfiasco) |
| [S5.3](#s53-ingest-filing-histories) | Ingest filing histories | E5 | P0 | M | 2 | M2 | ✅ Done | [#129](https://github.com/nfiasco/Quant-Time-Machine/issues/129) | [nfiasco](https://github.com/nfiasco) |
| [S5.4](#s54-get_latest_filing_as_of) | `get_latest_filing_as_of` | E5 | P0 | S | 2 | M2 | ✅ Done | [#130](https://github.com/nfiasco/Quant-Time-Machine/issues/130) | [nfiasco](https://github.com/nfiasco) |
| [S5.5](#s55-ingest-xbrl-company-facts) | Ingest XBRL company facts | E5 | P0 | M | 3 | M3 | ✅ Done | [#131](https://github.com/nfiasco/Quant-Time-Machine/issues/131) | [nfiasco](https://github.com/nfiasco) |
| [S5.6](#s56-map-xbrl-tags-to-standard-metrics) | Map XBRL tags to standard metrics | E5 | P0 | M | 3 | M3 | ✅ Done | [#132](https://github.com/nfiasco/Quant-Time-Machine/issues/132) | [nfiasco](https://github.com/nfiasco) |
| [S5.7](#s57-quarterly-fundamentals-as-known-at-a-time) | Quarterly fundamentals as known at a time | E5 | P0 | L | 3 | M3 | ✅ Done | [#133](https://github.com/nfiasco/Quant-Time-Machine/issues/133) | [nfiasco](https://github.com/nfiasco) |
| [S5.8](#s58-bulk-backfill-from-sec-bulk-files) | Bulk backfill from SEC bulk files | E5 | P2 | M | 7 | M6 | Backlog | [#134](https://github.com/nfiasco/Quant-Time-Machine/issues/134) | See issue |
| [S6.1](#s61-spike-choose-a-daily-price-source) | Spike: choose a daily price source | E6 | P0 | S | 1 | M1 | ✅ Done | [#17](https://github.com/nfiasco/Quant-Time-Machine/issues/17) | [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco) |
| [S6.2](#s62-ingest-raw-prices-and-corporate-actions) | Ingest raw prices and corporate actions | E6 | P0 | M | 2 | M2 | ✅ Done | [#135](https://github.com/nfiasco/Quant-Time-Machine/issues/135) | [nfiasco](https://github.com/nfiasco) |
| [S6.3](#s63-get_price_as_of) | `get_price_as_of` | E6 | P0 | S | 2 | M2 | ✅ Done | [#136](https://github.com/nfiasco/Quant-Time-Machine/issues/136) | [nfiasco](https://github.com/nfiasco) |
| [S6.4](#s64-total-returns-without-look-ahead) | Total returns without look-ahead | E6 | P0 | M | 3 | M3 | ✅ Done | [#137](https://github.com/nfiasco/Quant-Time-Machine/issues/137) | [nfiasco](https://github.com/nfiasco) |
| [S6.5](#s65-point-in-time-universe-v1) | Point-in-time universe v1 | E6 | P0 | M | 2–3 | M3 | ✅ Done | [#138](https://github.com/nfiasco/Quant-Time-Machine/issues/138) | [nfiasco](https://github.com/nfiasco) |
| [S6.6](#s66-universe-v2-top-n-by-market-cap-as-of-each-date) | Universe v2: top N by market cap as of each date | E6 | P1 | L | 7 | M6 | In progress | [#139](https://github.com/nfiasco/Quant-Time-Machine/issues/139) | See issue |
| [S6.7](#s67-delistings-and-coverage-report) | Delistings and coverage report | E6 | P1 | M | 4 | M4 | ✅ Done | [#140](https://github.com/nfiasco/Quant-Time-Machine/issues/140) | [nfiasco](https://github.com/nfiasco) |
| [S7.1](#s71-experiment-spec-v1) | Experiment spec v1 | E7 | P0 | M | 3 | M3 | ✅ Done | [#141](https://github.com/nfiasco/Quant-Time-Machine/issues/141) | [nfiasco](https://github.com/nfiasco) |
| [S7.2](#s72-rebalance-schedule-and-decision-and-fill-timing) | Rebalance schedule and decision and fill timing | E7 | P0 | S | 3 | M3 | ✅ Done | [#142](https://github.com/nfiasco/Quant-Time-Machine/issues/142) | [nfiasco](https://github.com/nfiasco) |
| [S7.3](#s73-simulation-loop) | Simulation loop | E7 | P0 | L | 4 | M4 | ✅ Done | [#30](https://github.com/nfiasco/Quant-Time-Machine/issues/30) | [nfiasco](https://github.com/nfiasco) |
| [S7.4](#s74-signal-library-v1) | Signal library v1 | E7 | P0 | M | 4 | M4 | ✅ Done | [#31](https://github.com/nfiasco/Quant-Time-Machine/issues/31) | [nfiasco](https://github.com/nfiasco) |
| [S7.5](#s75-portfolio-construction-and-costs) | Portfolio construction and costs | E7 | P0 | M | 4 | M4 | ✅ Done | [#143](https://github.com/nfiasco/Quant-Time-Machine/issues/143) | [nfiasco](https://github.com/nfiasco) |
| [S7.6](#s76-metrics-and-benchmark-comparison) | Metrics and benchmark comparison | E7 | P0 | M | 4 | M4 | ✅ Done | [#32](https://github.com/nfiasco/Quant-Time-Machine/issues/32) | [nfiasco](https://github.com/nfiasco) |
| [S7.7](#s77-run-records-determinism-and-audit-log) | Run records, determinism, and audit log | E7 | P0 | M | 4 | M4 | ✅ Done | [#36](https://github.com/nfiasco/Quant-Time-Machine/issues/36) | [nfiasco](https://github.com/nfiasco) |
| [S7.8](#s78-run-the-canonical-example-end-to-end) | Run the canonical example end to end | E7 | P0 | S | 4 | M4 | ✅ Done | [#144](https://github.com/nfiasco/Quant-Time-Machine/issues/144) | [nfiasco](https://github.com/nfiasco) |
| [S8.1](#s81-api-conventions) | API conventions | E8 | P0 | S | 2 | M2 | ✅ Done | [#23](https://github.com/nfiasco/Quant-Time-Machine/issues/23) | [nfiasco](https://github.com/nfiasco) |
| [S8.2](#s82-as-of-data-endpoints) | As-of data endpoints | E8 | P0 | M | 2–3 | M3 | ✅ Done | [#24](https://github.com/nfiasco/Quant-Time-Machine/issues/24) | [nfiasco](https://github.com/nfiasco) |
| [S8.3](#s83-knowledge-snapshot-endpoint) | Knowledge snapshot endpoint | E8 | P0 | M | 3 | M3 | ✅ Done | [#145](https://github.com/nfiasco/Quant-Time-Machine/issues/145) | [nfiasco](https://github.com/nfiasco) |
| [S8.4](#s84-backtest-endpoints) | Backtest endpoints | E8 | P0 | M | 4 | M4 | ✅ Done | [#25](https://github.com/nfiasco/Quant-Time-Machine/issues/25) | [nfiasco](https://github.com/nfiasco) |
| [S8.5](#s85-catalog-endpoints) | Catalog endpoints | E8 | P0 | S | 3 | M3 | ✅ Done | [#146](https://github.com/nfiasco/Quant-Time-Machine/issues/146) | [nfiasco](https://github.com/nfiasco) |
| [S8.6](#s86-typed-client-and-response-caching) | Typed client and response caching | E8 | P2 | S | 5 | M5 | ✅ Done | [#147](https://github.com/nfiasco/Quant-Time-Machine/issues/147) | [nfiasco](https://github.com/nfiasco) |
| [S9.1](#s91-app-shell-and-api-client) | App shell and API client | E9 | P0 | S | 2 | M2 | ✅ Done | [#148](https://github.com/nfiasco/Quant-Time-Machine/issues/148) | [ariudel](https://github.com/ariudel), [nfiasco](https://github.com/nfiasco) |
| [S9.2](#s92-time-machine-explorer) | Time Machine explorer | E9 | P0 | L | 3 | M3 | ✅ Done | [#35](https://github.com/nfiasco/Quant-Time-Machine/issues/35) | [nfiasco](https://github.com/nfiasco) |
| [S9.3](#s93-macro-revision-viewer) | Macro revision viewer | E9 | P1 | M | 4 | M4 | ✅ Done | [#149](https://github.com/nfiasco/Quant-Time-Machine/issues/149) | [ariudel](https://github.com/ariudel), [nfiasco](https://github.com/nfiasco) |
| [S9.4](#s94-company-filing-timeline) | Company filing timeline | E9 | P2 | M | 5 | M5 | ✅ Done | [#150](https://github.com/nfiasco/Quant-Time-Machine/issues/150) | [nfiasco](https://github.com/nfiasco) |
| [S9.5](#s95-backtest-builder) | Backtest builder | E9 | P0 | L | 5 | M5 | ✅ Done | [#33](https://github.com/nfiasco/Quant-Time-Machine/issues/33) | [jacobchacko05](https://github.com/jacobchacko05), [nfiasco](https://github.com/nfiasco) |
| [S9.6](#s96-backtest-results-page) | Backtest results page | E9 | P0 | L | 5 | M5 | ✅ Done | [#34](https://github.com/nfiasco/Quant-Time-Machine/issues/34) | [nfiasco](https://github.com/nfiasco) |
| [S9.7](#s97-methodology-page) | Methodology page | E9 | P1 | S | 5 | M5 | Backlog | [#151](https://github.com/nfiasco/Quant-Time-Machine/issues/151) | See issue |
| [S9.8](#s98-public-landing-page) | Public landing page | E9 | P1 | M | 3 | M2 | ✅ Done | [#203](https://github.com/nfiasco/Quant-Time-Machine/issues/203) | [iguy1](https://github.com/iguy1), [nfiasco](https://github.com/nfiasco) |
| [S10.1](#s101-spike-mcp-server-setup) | Spike: MCP server setup | E10 | P0 | S | 7 | M6 | Backlog | [#152](https://github.com/nfiasco/Quant-Time-Machine/issues/152) | See issue |
| [S10.2](#s102-data-tools) | Data tools | E10 | P0 | M | 7–8 | M7 | Backlog | [#153](https://github.com/nfiasco/Quant-Time-Machine/issues/153) | See issue |
| [S10.3](#s103-time-locked-sessions) | Time-locked sessions | E10 | P1 | M | 8 | M7 | Backlog | [#154](https://github.com/nfiasco/Quant-Time-Machine/issues/154) | See issue |
| [S10.4](#s104-experiment-tools) | Experiment tools | E10 | P0 | M | 8 | M7 | Backlog | [#155](https://github.com/nfiasco/Quant-Time-Machine/issues/155) | See issue |
| [S10.5](#s105-tool-call-logging) | Tool-call logging | E10 | P0 | S | 8 | M7 | Backlog | [#156](https://github.com/nfiasco/Quant-Time-Machine/issues/156) | See issue |
| [S11.1](#s111-spike-model-api-and-agent-loop) | Spike: model, API, and agent loop | E11 | P0 | S | 7 | M6 | Backlog | [#157](https://github.com/nfiasco/Quant-Time-Machine/issues/157) | See issue |
| [S11.2](#s112-question-to-experiment-spec) | Question to experiment spec | E11 | P0 | L | 8 | M7 | Backlog | [#158](https://github.com/nfiasco/Quant-Time-Machine/issues/158) | See issue |
| [S11.3](#s113-review-and-confirm-the-spec) | Review and confirm the spec | E11 | P0 | M | 9 | M7 | Backlog | [#159](https://github.com/nfiasco/Quant-Time-Machine/issues/159) | See issue |
| [S11.4](#s114-grounded-results-explanation) | Grounded results explanation | E11 | P0 | M | 9 | M7 | Backlog | [#160](https://github.com/nfiasco/Quant-Time-Machine/issues/160) | See issue |
| [S11.5](#s115-chat-interface) | Chat interface | E11 | P0 | L | 8–9 | M7 | Backlog | [#161](https://github.com/nfiasco/Quant-Time-Machine/issues/161) | See issue |
| [S11.6](#s116-guardrails-and-cost-limits) | Guardrails and cost limits | E11 | P0 | M | 9 | M7 | Backlog | [#162](https://github.com/nfiasco/Quant-Time-Machine/issues/162) | See issue |
| [S11.7](#s117-translation-eval-suite) | Translation eval suite | E11 | P0 | M | 9–10 | M8 | Backlog | [#163](https://github.com/nfiasco/Quant-Time-Machine/issues/163) | See issue |
| [S11.8](#s118-hindsight-mitigations) | Hindsight mitigations | E11 | P1 | M | 10 | M8 | Backlog | [#164](https://github.com/nfiasco/Quant-Time-Machine/issues/164) | See issue |
| [S12.1](#s121-audit-invariant-check) | Audit invariant check | E12 | P0 | S | 10 | M8 | Backlog | [#165](https://github.com/nfiasco/Quant-Time-Machine/issues/165) | See issue |
| [S12.2](#s122-future-perturbation-test) | Future-perturbation test | E12 | P1 | M | 10 | M8 | Backlog | [#166](https://github.com/nfiasco/Quant-Time-Machine/issues/166) | See issue |
| [S12.3](#s123-naive-vs-point-in-time-bias-delta-report) | Naive vs. point-in-time "bias delta" report | E12 | P0 | M | 11 | M8 | Backlog | [#167](https://github.com/nfiasco/Quant-Time-Machine/issues/167) | See issue |
| [S12.4](#s124-spec-lint-rules) | Spec lint rules | E12 | P1 | S | 11 | M8 | Backlog | [#168](https://github.com/nfiasco/Quant-Time-Machine/issues/168) | See issue |
| [S12.5](#s125-deliberately-biased-test-suite) | Deliberately biased test suite | E12 | P0 | M | 10–11 | M8 | Backlog | [#169](https://github.com/nfiasco/Quant-Time-Machine/issues/169) | See issue |
| [S12.6](#s126-bias-report-in-the-ui) | Bias report in the UI | E12 | P1 | M | 11 | M8 | Backlog | [#37](https://github.com/nfiasco/Quant-Time-Machine/issues/37) | See issue |
| [S13.1](#s131-persistent-run-registry) | Persistent run registry | E13 | P0 | M | 9 | M7 | Backlog | [#170](https://github.com/nfiasco/Quant-Time-Machine/issues/170) | See issue |
| [S13.2](#s132-re-run-and-verify) | Re-run and verify | E13 | P0 | S | 10 | M8 | Backlog | [#171](https://github.com/nfiasco/Quant-Time-Machine/issues/171) | See issue |
| [S13.3](#s133-experiment-history) | Experiment history | E13 | P0 | M | 10 | M8 | Backlog | [#172](https://github.com/nfiasco/Quant-Time-Machine/issues/172) | See issue |
| [S13.4](#s134-export-and-share) | Export and share | E13 | P1 | S | 11 | M8 | Backlog | [#173](https://github.com/nfiasco/Quant-Time-Machine/issues/173) | See issue |
| [S14.1](#s141-compare-strategies-side-by-side) | Compare strategies side by side | E14 | P0 | M | 12 | M9 | Backlog | [#174](https://github.com/nfiasco/Quant-Time-Machine/issues/174) | See issue |
| [S14.2](#s142-parameter-sensitivity-sweeps) | Parameter sensitivity sweeps | E14 | P0 | M | 11–12 | M9 | Backlog | [#175](https://github.com/nfiasco/Quant-Time-Machine/issues/175) | See issue |
| [S14.3](#s143-stress-tests-subperiods-timing-and-costs) | Stress tests: subperiods, timing, and costs | E14 | P1 | M | 12 | M9 | Backlog | [#176](https://github.com/nfiasco/Quant-Time-Machine/issues/176) | See issue |
| [S14.4](#s144-statistical-robustness) | Statistical robustness | E14 | P2 | L | 12 | M9 | Backlog | [#177](https://github.com/nfiasco/Quant-Time-Machine/issues/177) | See issue |
| [S14.5](#s145-robustness-report-and-assistant-support) | Robustness report and assistant support | E14 | P1 | M | 12 | M9 | Backlog | [#178](https://github.com/nfiasco/Quant-Time-Machine/issues/178) | See issue |
| [S15.1](#s151-deploy-the-backend-with-data) | Deploy the backend with data | E15 | P0 | M | 5 | M5 | ✅ Done | [#40](https://github.com/nfiasco/Quant-Time-Machine/issues/40) | [nfiasco](https://github.com/nfiasco) |
| [S15.2](#s152-performance-baseline) | Performance baseline | E15 | P1 | S | 5 | M5 | In review | [#179](https://github.com/nfiasco/Quant-Time-Machine/issues/179) | See issue |
| [S15.3](#s153-usability-test-round-1) | Usability test, round 1 | E15 | P1 | M | 6 | M5 | Backlog | [#180](https://github.com/nfiasco/Quant-Time-Machine/issues/180) | See issue |
| [S15.4](#s154-cisc-498-demo-and-final-report) | CISC 498 demo and final report | E15 | P0 | M | 6 | M5 | ✅ Done | [#42](https://github.com/nfiasco/Quant-Time-Machine/issues/42) | [nfiasco](https://github.com/nfiasco) |
| [S15.5](#s155-logging-monitoring-and-scheduled-data-refresh) | Logging, monitoring, and scheduled data refresh | E15 | P2 | M | 7 | M6 | Backlog | [#181](https://github.com/nfiasco/Quant-Time-Machine/issues/181) | See issue |
| [S15.6](#s156-protect-the-public-deployment) | Protect the public deployment | E15 | P0 | M | 8 | M7 | Backlog | [#182](https://github.com/nfiasco/Quant-Time-Machine/issues/182) | See issue |
| [S15.7](#s157-security-review) | Security review | E15 | P1 | S | 12 | M9 | Backlog | [#183](https://github.com/nfiasco/Quant-Time-Machine/issues/183) | See issue |
| [S15.8](#s158-usability-test-round-2) | Usability test, round 2 | E15 | P1 | M | 12 | M9 | Backlog | [#184](https://github.com/nfiasco/Quant-Time-Machine/issues/184) | See issue |
| [S15.9](#s159-final-documentation) | Final documentation | E15 | P1 | M | 13 | M10 | Backlog | [#41](https://github.com/nfiasco/Quant-Time-Machine/issues/41) | See issue |
| [S15.10](#s1510-cisc-499-final-release-and-showcase) | CISC 499 final release and showcase | E15 | P0 | M | 13 | M10 | Backlog | [#185](https://github.com/nfiasco/Quant-Time-Machine/issues/185) | See issue |
| [S16.1](#s161-spike-set-up-supabase-migrations-and-sign-in) | Spike: set up Supabase, migrations, and sign-in | E16 | P1 | S | 2 | M2 | In progress | [#186](https://github.com/nfiasco/Quant-Time-Machine/issues/186) | See issue |
| [S16.2](#s162-user-data-schema-with-row-level-security) | User-data schema with row-level security | E16 | P1 | M | 3 | M3 | Backlog | [#22](https://github.com/nfiasco/Quant-Time-Machine/issues/22) | See issue |
| [S16.3](#s163-sign-up-sign-in-and-sign-out) | Sign-up, sign-in, and sign-out | E16 | P1 | M | 4 | M4 | In progress | [#187](https://github.com/nfiasco/Quant-Time-Machine/issues/187) | See issue |
| [S16.4](#s164-the-backend-knows-who-is-calling) | The backend knows who is calling | E16 | P1 | S | 4 | M4 | ✅ Done | [#188](https://github.com/nfiasco/Quant-Time-Machine/issues/188) | [iguy1](https://github.com/iguy1) |
| [S16.5](#s165-save-and-reopen-experiments) | Save and reopen experiments | E16 | P1 | M | 5 | M5 | Backlog | [#189](https://github.com/nfiasco/Quant-Time-Machine/issues/189) | See issue |
| [S16.6](#s166-privacy-page-and-account-deletion) | Privacy page and account deletion | E16 | P1 | S | 5 | M5 | Backlog | [#190](https://github.com/nfiasco/Quant-Time-Machine/issues/190) | See issue |

## 8. Epics, stories, and tasks

Each story starts with a metadata line: priority, size, sprint, milestone, area, dependencies, and the requirements it covers. Then come the user story, acceptance criteria, and tasks. Each story is linked to its existing GitHub issue; maintain that issue rather than creating another copy. Evidence notes describe what the audited commit does and what remains.

| Epic | Goal | Semester | Milestones | Stories | P0 | Done | Status | GitHub |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [E1. Project foundation and team workflow](#e1-project-foundation-and-team-workflow) | Everyone can build, test, review, and ship changes safely, and the board runs the project | 498 | M0–M2 | 6 | 5 | 6/6 | ✅ Done | [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97) |
| [E2. Discovery and validation](#e2-discovery-and-validation) | Test our assumptions about users, existing tools, and data before building too much, and turn what we learn into scope decisions | 498 + 499 | M1, M2, M6 | 4 | 1 | 3/4 | In progress | [#98](https://github.com/nfiasco/Quant-Time-Machine/issues/98) |
| [E3. Point-in-time core and time model](#e3-point-in-time-core-and-time-model) | A single, tested way to ask "what was known at time *T*?" that every other part of the system uses | 498 | M1–M3 | 7 | 7 | 7/7 | ✅ Done | [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13) |
| [E4. Vintage macroeconomic data (ALFRED/FRED)](#e4-vintage-macroeconomic-data-alfredfred) | Economic series exactly as they were published at any past moment | 498 + 499 | M1–M3, M6 | 6 | 4 | 5/6 | In progress | [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99) |
| [E5. SEC filings and point-in-time fundamentals (EDGAR/XBRL)](#e5-sec-filings-and-point-in-time-fundamentals-edgarxbrl) | Know which filings and reported numbers existed at any moment | 498 + 499 | M1–M3, M6 | 8 | 7 | 7/8 | In progress | [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100) |
| [E6. Market prices, corporate actions, and universe](#e6-market-prices-corporate-actions-and-universe) | Honest daily prices and returns for a universe that reflects what existed at the time | 498 + 499 | M1–M4, M6 | 7 | 5 | 6/7 | In progress | [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101) |
| [E7. Deterministic backtesting engine v1](#e7-deterministic-backtesting-engine-v1) | Turn a structured experiment into reproducible results using only point-in-time data | 498 | M3–M4 | 8 | 8 | 8/8 | ✅ Done | [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14) |
| [E8. Research API](#e8-research-api) | Expose point-in-time data and backtests over HTTP for the web app, and later for the MCP server | 498 | M2–M5 | 6 | 5 | 6/6 | ✅ Done | [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102) |
| [E9. Web interface v1](#e9-web-interface-v1) | Make point-in-time research visible and usable without writing code | 498 | M2–M5 | 8 | 4 | 7/8 | In progress | [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15) |
| [E10. MCP server: point-in-time tools](#e10-mcp-server-point-in-time-tools) | Let AI clients use the data and engine only through safe, time-bounded tools | 499 | M6–M7 | 5 | 4 | 0/5 | Backlog | [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103) |
| [E11. AI research assistant](#e11-ai-research-assistant) | Turn research questions into structured, confirmed experiments, while the engine does the math | 499 | M6–M8 | 8 | 7 | 0/8 | Backlog | [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104) |
| [E12. Look-ahead-bias detection](#e12-look-ahead-bias-detection) | Prove, rather than promise, that a result didn't see the future, and show how much look-ahead would have changed it | 499 | M8 | 6 | 3 | 0/6 | Backlog | [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16) |
| [E13. Experiment tracking and reproducibility](#e13-experiment-tracking-and-reproducibility) | Every experiment is saved, findable, and re-runnable with identical results | 499 | M7–M8 | 4 | 3 | 0/4 | Backlog | [#105](https://github.com/nfiasco/Quant-Time-Machine/issues/105) |
| [E14. Strategy comparison and robustness testing](#e14-strategy-comparison-and-robustness-testing) | Help users tell a robust effect from a lucky backtest | 499 | M9 | 5 | 2 | 0/5 | Backlog | [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106) |
| [E15. Deployment, quality, and delivery](#e15-deployment-quality-and-delivery) | A dependable, documented system and strong semester deliverables | 498 + 499 | M5–M10 | 10 | 4 | 2/10 | In progress | [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107) |
| [E16. Accounts and user data](#e16-accounts-and-user-data) | People sign in, and what they save stays with their account, private by default | 498 (499 builds on it) | M2–M5 | 6 | 0 | 1/6 | In progress | [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108) |

### E1. Project foundation and team workflow

**Status:** Done · **Stories complete:** 6/6 · **GitHub:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

- **Goal:** everyone can build, test, review, and ship changes safely, and the board runs the project.
- **Done when:** the repo is public with a LICENSE, the board is populated, every teammate gets CI results and preview deploys, and backend hosting is decided.
- **Semester:** CISC 498 · **Milestones:** M0–M2

#### S1.1 Monorepo scaffold with CI

**Priority:** P0 · **Size:** M · **Sprint:** 0 · **Milestone:** M0 · **Area:** infra · **Depends on:** — · **Reqs:** NFR-2, NFR-9 · **Status:** Done

**Story:** As a developer, I want a working frontend, backend, and CI from day one, so that every change is linted, built, and tested automatically.

**Acceptance criteria**

- `npm run dev` and `uv run fastapi dev` start both apps locally.
- CI runs lint, format check, tests, and build for both apps on every pull request.

**Tasks**

- [x] Scaffold the Next.js app with `create-next-app`
- [x] Scaffold the FastAPI app with uv, pytest, and Ruff, and add `GET /health`
- [x] Add CI for frontend lint/build, backend lint/format/tests, and container build/start
- [x] Write the root and per-app READMEs
- [x] Add frontend automated tests and a formatting check to satisfy the original CI criterion for both apps (Vitest with S9.2; Prettier on 2026-11-16)

**Progress evidence (2026-11-08):** The monorepo, READMEs, backend checks, frontend lint/build, and container build/start are committed. The original criterion also calls for frontend tests and format checking; neither gate exists in the committed frontend scripts or workflow. Evidence: [PR #10](https://github.com/nfiasco/Quant-Time-Machine/pull/10), `.github/workflows/ci.yml`, `frontend/package.json`.

**Completion (2026-11-16):** Vitest has run in CI since the Time Machine explorer ([PR #196](https://github.com/nfiasco/Quant-Time-Machine/pull/196)). Prettier 3.9.10 now checks the frontend's formatting: `npm run format:check` runs in the required **Frontend (lint + test + build)** job, after one pass of `npm run format` over the existing code. Its configuration keeps the guideline's double quotes and semicolons, at 100 characters a line, and leaves out the generated shadcn files and Markdown (`.prettierignore`). Both apps now lint, check formatting, test, and build on every pull request.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#1](https://github.com/nfiasco/Quant-Time-Machine/issues/1) · **Parent epic:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

#### S1.2 Set up the GitHub Project board

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** infra · **Depends on:** — · **Reqs:** NFR-9 · **Status:** Done

**Story:** As a team member, I want all our work on one board, so that everyone knows what to do next and what's blocked.

**Acceptance criteria**

- The Project has the fields, labels, milestones, and views in [§6](#6-running-the-project-board).
- Every epic and story has one issue, with each story attached to its epic as a sub-issue.
- The iteration calendar, planned assignments, and unassigned backlog are visible. Completed-story contributors are supported by merged authored work.
- Planning for selected sprint work is recorded with confirmed owners and agreed carry-over/iteration assignments; unselected backlog can remain explicitly unassigned.

**Tasks**

- [x] Align labels and milestones M0–M10 with the roadmap and verify milestone totals
- [x] Configure the shared Project, planning fields, iteration calendar, and 10 focused views, including Story backlog, Bug tracker, and Pull requests
- [x] Connect the 16 epics and 104 stories from the original reconciliation through canonical issues and parent/sub-issue links
- [x] Reconcile historical PR titles, descriptions, assignees, labels, milestones, and issue/project links without changing merge or closure history
- [x] Verify all 32 completed-story contributors against authored commits and merged PRs; record the unresolved PR #94 account mapping separately
- [x] Verify seven native workflows for intake and lifecycle status; disable the unconditional PR-linked transition and restore completed stories to Done
- [x] Publish the team workflow and contribution-history guide
- [x] Record the team's planning outcome: owners for selected open work, carry-over decisions, and agreed iteration assignments ([planning record](project/planning.md), 2026-11-16)

**Progress evidence (2026-11-09):** The cleanup and board configuration are complete in [PR #191](https://github.com/nfiasco/Quant-Time-Machine/pull/191), [PR #192](https://github.com/nfiasco/Quant-Time-Machine/pull/192), [PR #193](https://github.com/nfiasco/Quant-Time-Machine/pull/193), and [PR #194](https://github.com/nfiasco/Quant-Time-Machine/pull/194). The original 57 closed PRs were reconciled, 27 completed-story assignments were corrected, and project statuses and milestone totals were verified. The [team workflow](project/github-workflow.md) and [contribution audit](project/contribution-history.md) record the result. Open-work planning has no committed confirmation, so S1.2 remains In progress; setup work does not need to be repeated.

**Completion (2026-11-16):** The team confirmed the open Fall work's owners and iterations as they stood on the project, left the unassigned stories explicitly unassigned, and recorded the day's scope decisions in the [planning record](project/planning.md). PR #94's account mapping remains a separate historical ownership question; its existing assignment is retained.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#109](https://github.com/nfiasco/Quant-Time-Machine/issues/109) · **Parent epic:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

#### S1.3 Make the repository public safely

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** infra · **Depends on:** — · **Reqs:** NFR-7, NFR-8 · **Status:** Done

**Story:** As a team, we want the repository public, so that Vercel builds previews for everyone's pull requests on the free plan.

**Acceptance criteria**

- A LICENSE file is present, and the choice is recorded (D11).
- Historical secret and data exposure is documented and resolved; a leaked key must be revoked even if history is rewritten.
- The README has a data policy: raw datasets are never committed.
- A teammate's pull request gets a Vercel preview.

**Tasks**

- [x] Confirm that the MIT license fits course and university ownership expectations (confirmed 2026-11-16)
- [x] Add the MIT LICENSE and a README data policy
- [x] Scan history and document the historical FRED key exposure; ignore local datasets
- [x] Make the repository public
- [x] Remove downloaded sample CSVs from the current tracked tree (PRs #65 and #73); keep tiny documented test fixtures
- [x] Record confirmation that the leaked FRED key was revoked and decide how to handle its historical exposure (revoked; history left as is, 2026-11-16)
- [x] Verify a teammate-authored preview: [PR #88](https://github.com/nfiasco/Quant-Time-Machine/pull/88), authored by `iguy1`, has a successful Vercel Preview deployment for commit [`efd3810`](https://github.com/nfiasco/Quant-Time-Machine/commit/efd38106a962fe7cb34cd8c72b55462b3b364524)

**Progress evidence (2026-11-09):** The repository is public, MIT and the data policy are committed, and downloaded sample CSVs were removed from the tracked tree. GitHub records a successful Vercel status and Preview deployment for teammate-authored PR #88 on November 2, 2026: [deployment record](https://vercel.com/quant-time-machine/quant-time-machine/7mBonfYr2NVkDWHb74eQP6wNBF69). This verifies the historical preview criterion; it does not claim the preview URL remains available indefinitely. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [PR #73](https://github.com/nfiasco/Quant-Time-Machine/pull/73), [PR #88](https://github.com/nfiasco/Quant-Time-Machine/pull/88), `LICENSE`, `.gitignore`, and `README.md`.

**Completion (2026-11-16):** The team confirmed that the FRED key exposed on October 9 has been revoked, so the copy in git history no longer works, and that the MIT license fits the course's code-ownership expectations (D11). History is left as is: rewriting a public repository's history would break clones, PR links, and commit references, and wouldn't un-leak the key.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#110](https://github.com/nfiasco/Quant-Time-Machine/issues/110) · **Parent epic:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

#### S1.4 Contribution templates and branch protection

**Priority:** P1 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** infra · **Depends on:** S1.2 · **Reqs:** NFR-9 · **Status:** Done

**Story:** As a reviewer, I want every pull request and issue to follow the same checklist, so that tests, docs, and issue links don't get skipped.

**Acceptance criteria**

- A pull request template contains the Definition of Done checklist.
- Story, spike, and bug forms collect scope/criteria and required area and priority selections.
- The PR metadata check validates a useful description, related issue or explained exception, assignees, labels, and milestone before merge; safe defaults are inherited only when unambiguous.
- `main` requires passing CI and one approving review.

**Tasks**

- [x] Add `.github/pull_request_template.md`
- [x] Replace the basic story, spike, and bug templates with structured forms requiring scope, area, and priority
- [x] Add the Protect main ruleset requiring pull requests and preventing deletion/force pushes
- [x] Require passing frontend, backend, image, organization-policy, and PR metadata checks on `main`
- [x] Require one approving review on `main` (2026-11-16; repository admins may bypass it when merging a PR)
- [x] Automate issue labels and PR metadata using trusted default-branch code and the built-in repository token
- [x] Verify both failing and passing metadata checks on PR #194, alongside 13 policy tests and the existing CI checks
- [x] Link the contributing workflow from the README

**Progress evidence (2026-11-09):** PR #193 adds structured issue forms, a PR template, tested metadata automation, and the team workflow guide. Protect main requires pull requests, prevents deletion/force pushes, and now requires the frontend, backend, image, organization-policy, and PR metadata checks. It still requires zero approving reviews, so the one-review criterion remains open. The live metadata gate rejected an unresolved priority and then passed after the choice was supplied on [PR #194](https://github.com/nfiasco/Quant-Time-Machine/pull/194); all required CI checks passed before merge. The forms, automation, and documentation work is complete. Only the one-approval requirement prevents story completion. Evidence: [PR #193](https://github.com/nfiasco/Quant-Time-Machine/pull/193), `.github/workflows/organization.yml`, `.github/ISSUE_TEMPLATE/story.yml`, [Protect main rules](https://github.com/nfiasco/Quant-Time-Machine/rules/25326876).

**Completion (2026-11-16):** Protect main now requires one approving review. Its only bypass actor is the repository admin role, in pull-request-only mode: an admin can merge a PR without an approval, GitHub records the bypass, and nobody can push to `main` directly. [GitHub settings](project/github-settings.md) and the [team workflow](project/github-workflow.md) describe it.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#111](https://github.com/nfiasco/Quant-Time-Machine/issues/111) · **Parent epic:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

#### S1.5 Configuration and secrets

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** infra · **Depends on:** — · **Reqs:** NFR-8, NFR-11 · **Status:** Done

**Story:** As a developer, I want one documented place for settings and API keys, so that I can run everything locally without committing secrets.

**Acceptance criteria**

- `backend/.env.example` lists `FRED_API_KEY`, `SEC_USER_AGENT`, and `DATA_DIR`, and `frontend/.env.example` lists `NEXT_PUBLIC_API_URL`.
- Backend settings load through one typed config module.
- CI runs without real keys, because tests use fixtures.

**Tasks**

- [x] Add a settings module (for example, pydantic-settings) at `backend/app/config.py`
- [x] Add the `.env.example` files
- [x] Document how to get a FRED API key and what the SEC User-Agent must contain
- [x] Read `NEXT_PUBLIC_API_URL` in one frontend helper (`frontend/lib/api/client.ts`)

**Progress evidence (2026-11-08):** Typed settings, example environments, shared API configuration, and fixture-only CI are committed. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [PR #73](https://github.com/nfiasco/Quant-Time-Machine/pull/73), `backend/app/config.py`, `backend/.env.example`, `frontend/.env.example`, `frontend/lib/api/client.ts`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#112](https://github.com/nfiasco/Quant-Time-Machine/issues/112) · **Parent epic:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

#### S1.6 Spike: choose backend and data hosting

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** infra · **Depends on:** S3.2 · **Reqs:** NFR-6 · **Status:** Done

**Story:** As a team, we want to know early where the API and its data will run, so that storage and job choices fit the host.

**Acceptance criteria**

- Options compared: Vercel (serverless), a container host with a persistent disk (Render, Railway, or Fly.io), and data kept in object storage.
- Compared on cost, cold starts, request time limits, bundle and disk size, and ease of use for five people.
- The decision is recorded in the [decision log](#10-decision-log) (D4).

**Tasks**

- [x] Estimate the data size for the starter universe: 65,829 rows in 1.2 MB of Parquet for the M2 set, and well under 1 GB for 100 securities with XBRL facts
- [x] Deploy the `/health` app to the top candidate: the original Fly.io trial was measured; the committed Railway follow-up supersedes it (PR #95, D4)
- [x] Check how long-running backtests would work there: minutes at full speed and over an hour on a throttled shared CPU, so they run in the background (S8.4) with batched reads
- [x] Record the decision and next steps for S15.1, in [`doc/reference/hosting.md`](reference/hosting.md)

**Progress evidence (2026-11-08):** The hosting comparison and D4 are committed. Railway replaced the historical Fly.io trial; deployment is tracked separately in S15.1. Evidence: [PR #71](https://github.com/nfiasco/Quant-Time-Machine/pull/71), [PR #95](https://github.com/nfiasco/Quant-Time-Machine/pull/95), `backend/spikes/hosting.py`, `backend/spikes/host_compare/run.py`, `doc/reference/hosting.md`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#113](https://github.com/nfiasco/Quant-Time-Machine/issues/113) · **Parent epic:** [#97](https://github.com/nfiasco/Quant-Time-Machine/issues/97)

### E2. Discovery and validation

**Status:** In progress · **Stories complete:** 3/4 · **GitHub:** [#98](https://github.com/nfiasco/Quant-Time-Machine/issues/98)

- **Goal:** test our assumptions about users, existing tools, and data before building too much, and turn what we learn into scope decisions.
- **Done when:** existing tools are compared, data sources and their terms documented, and success measures agreed.
- **Semester:** CISC 498, plus hindsight research early in CISC 499 · **Milestones:** M1, M2, M6

These stories follow the open questions in sections 9 and 10 of the team's Problem Exploration. S2.1, *Interview target users* ([#114](https://github.com/nfiasco/Quant-Time-Machine/issues/114)), was removed from scope on November 16, 2026: the course doesn't require interviews. Its issue is closed as not planned, and S2.4 takes its research-effort baseline from S2.2 instead.

#### S2.2 Compare existing tools

**Priority:** P1 · **Size:** M · **Sprint:** 1–2 · **Milestone:** M2 · **Area:** research · **Depends on:** — · **Reqs:** — · **Status:** Done

**Story:** As a team, we want to know where existing tools fall short, so that we can explain what Quant Time Machine does differently.

**Acceptance criteria**

- Four to six options compared (for example, QuantConnect, open-source Python backtesters, WRDS datasets, and spreadsheets or notebooks) on setup effort, cost, historical coverage, visibility into when data became available, and reproducibility.
- The canonical question tried hands-on in at least two tools.
- Three clear takeaways for our positioning.

**Tasks**

- [x] Choose the tools and criteria: a pandas notebook, backtrader, QuantConnect, and WRDS, on setup effort, cost, coverage, publication times, reproducibility, and public display
- [x] Try the canonical question in two tools and time it: a pandas notebook and backtrader, on the engine's own raw downloads. Run time and code size are recorded; writing time wasn't measured
- [x] Write the comparison and takeaways

**Evidence (2026-11-16):** [`doc/research/existing-tools.md`](research/existing-tools.md), from [`backend/spikes/tool_compare/`](../backend/spikes/tool_compare/). Written the obvious way, the notebook returns 25.1% a year against the engine's 18.5%: 6.6 points of silent look-ahead. The careful notebook matches the engine's 18.5%, but holds the engine's exact stocks at only 36 of 192 decisions. backtrader matches after three workarounds; its first attempt was 1.5 points low with 190 orders quietly rejected. QuantConnect and WRDS are compared from their documentation: one needs an account, and the UD library denied WRDS access.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#115](https://github.com/nfiasco/Quant-Time-Machine/issues/115) · **Parent epic:** [#98](https://github.com/nfiasco/Quant-Time-Machine/issues/98)

#### S2.3 Data sources and terms memo

**Priority:** P0 · **Size:** M · **Sprint:** 1 · **Milestone:** M1 · **Area:** research · **Depends on:** S4.1, S5.1, S6.1 · **Reqs:** NFR-6, NFR-7 · **Status:** Done

**Story:** As a team, we want one document describing every data source, so that we know what each covers, when its data became public, and what we're allowed to do with it.

**Acceptance criteria**

- `doc/reference/data-sources.md` covers each source: coverage, point-in-time fields, rate limits, cost, and terms (can we display it, redistribute it, or use it in a public app?).
- It flags known gaps: delisted companies, historical index membership, and fundamentals before XBRL.
- We've asked whether the university provides WRDS (CRSP) access for student projects, and recorded the answer and any license limits.

**Tasks**

- [x] Combine the findings from spikes S4.1, S5.1, and S6.1 in [`doc/reference/data-sources.md`](reference/data-sources.md)
- [x] Read and summarize each source's terms of use
- [x] Ask the library or business school about WRDS access: the UD library denied the request (2026-11-16), and the memo records the answer and what follows
- [x] Review the memo as a team: closed with the WRDS answer on 2026-11-16

**Progress evidence (2026-11-08):** Source coverage, terms, limitations, and published UD WRDS information are documented. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), `doc/reference/data-sources.md`.

**Completion (2026-11-16):** The UD library denied our request for WRDS access. [The memo](reference/data-sources.md#wrds-crsp-at-the-university-of-delaware) records the answer: CRSP and Compustat are unavailable, even internally, so delisted coverage stays limited to Tiingo's (R1) and S6.7 reports the gaps in every run. The story was closed at the team's direction.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#116](https://github.com/nfiasco/Quant-Time-Machine/issues/116) · **Parent epic:** [#98](https://github.com/nfiasco/Quant-Time-Machine/issues/98)

#### S2.4 Success measures and evaluation plan

**Priority:** P1 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** research · **Depends on:** S2.2 · **Reqs:** NFR-10 · **Status:** Done

**Story:** As a team, we want agreed success measures, so that our demos and final reports show evidence, not just features.

**Acceptance criteria**

- The measures and targets in [§1.5](#15-success-measures) are confirmed or changed.
- A usability-test protocol (tasks, timing, and what counts as success) is ready for S15.3.
- A baseline for research effort comes from the hands-on tool comparison (S2.2). *Changed on 2026-11-16 from the interview notes, when S2.1 was removed from scope.*

**Tasks**

- [x] Set the measures and targets: three confirmed, one changed, one added ([§1.5](#15-success-measures))
- [x] Write the usability-test protocol for S15.3
- [x] Take the research-effort baseline from S2.2's hands-on attempts

**Evidence (2026-11-16):** [`doc/research/evaluation-plan.md`](research/evaluation-plan.md) holds the measures, the baseline, and the round 1 protocol: six tasks with their success criteria and time limits, what to record, the consent and data rules, and the pass marks. §1.5 is updated to match.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#117](https://github.com/nfiasco/Quant-Time-Machine/issues/117) · **Parent epic:** [#98](https://github.com/nfiasco/Quant-Time-Machine/issues/98)

#### S2.5 Research: how an AI assistant could introduce hindsight

**Priority:** P1 · **Size:** M · **Sprint:** 7 · **Milestone:** M6 · **Area:** research · **Depends on:** — · **Reqs:** FR-AI11 · **Status:** Backlog

**Story:** As a team, we want to understand how a language model can leak future knowledge into an experiment, so that the assistant's design prevents it.

**Acceptance criteria**

- A short memo covering three routes: tool and web access, outcomes the model learned during training, and iterating until the results look good.
- Each risk is mapped to a mitigation in E10–E12.

**Tasks**

- [ ] Review recent writing on look-ahead bias in LLM-based finance research
- [ ] Probe the model, for example by asking it to pick "promising" companies as of 2010 and comparing its picks with what happened later
- [ ] Write the memo and update the E10–E12 stories

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#118](https://github.com/nfiasco/Quant-Time-Machine/issues/118) · **Parent epic:** [#98](https://github.com/nfiasco/Quant-Time-Machine/issues/98)

### E3. Point-in-time core and time model

**Status:** Done · **Stories complete:** 7/7 · **GitHub:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

- **Goal:** a single, tested way to ask "what was known at time *T*?" that every other part of the system uses.
- **Done when:** the conventions are ratified, storage is chosen, `PointInTimeView` enforces `available_at ≤ T` with tests in CI, and the trading calendar, golden fixtures, and data versions exist.
- **Semester:** CISC 498 · **Milestones:** M1–M3

#### S3.1 Ratify the time model

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** data · **Depends on:** — · **Reqs:** NFR-4, FR-B9 · **Status:** Done

**Story:** As a developer, I want written rules for how time works in the system, so that every data source and the engine treat "known at time *T*" the same way.

**Acceptance criteria**

- The conventions in [§2.2](#22-conventions) are reviewed by the whole team, adjusted, and saved as `doc/reference/time-model.md`.
- Each rule has a worked example; the June 5, 2020 table in [§2.3](#23-example-june-5-2020-at-930-am-et) is one.
- Default decision and fill timing chosen (D5).

**Tasks**

- [x] Walk through [§2.2](#22-conventions) as a team and settle open questions: ratified as written on 2026-11-16, with the questions kept as [known limitations](reference/time-model.md#known-limitations)
- [x] Write `doc/reference/time-model.md` with an example for each source
- [x] Turn each rule into a named test case for S3.6
- [x] Choose the default decision and fill timing: 09:30 ET decision, same-day close fill (D5)

**Progress evidence (2026-11-08):** The time model, examples, decisions, and named tests are committed. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [PR #53](https://github.com/nfiasco/Quant-Time-Machine/pull/53), [PR #79](https://github.com/nfiasco/Quant-Time-Machine/pull/79), `doc/reference/time-model.md`.

**Completion (2026-11-16):** The team ratified the time model as written, with D5 and D12. None of the listed questions changes a rule; they stay in the time model as known limitations for the methodology page (S9.7).

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#119](https://github.com/nfiasco/Quant-Time-Machine/issues/119) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

#### S3.2 Spike: choose the storage engine

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** data · **Depends on:** — · **Reqs:** NFR-5 · **Status:** Done

**Story:** As a developer, I want to pick the database for point-in-time data from a quick test, so that as-of queries are simple and fast.

**Acceptance criteria**

- Candidates tried on a synthetic dataset of about a million rows: DuckDB with Parquet files, and PostgreSQL (SQLite optional).
- The query "latest row per key with `available_at ≤ T`" written in each, including DuckDB's built-in `ASOF JOIN`.
- The decision is recorded (D1), including how it fits the hosting options in S1.6.

**Tasks**

- [x] Generate synthetic data
- [x] Write and time the as-of query in each candidate ([`backend/spikes/storage_benchmark.py`](../backend/spikes/storage_benchmark.py))
- [x] Record the decision with a short example for the team ([`doc/reference/storage.md`](reference/storage.md))

**Progress evidence (2026-11-08):** The million-row comparison, as-of queries, measurements, and Parquet/DuckDB decision are committed. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), `backend/spikes/storage_benchmark.py`, `doc/reference/storage.md`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#20](https://github.com/nfiasco/Quant-Time-Machine/issues/20) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

#### S3.3 `PointInTimeView`: the only way to read data

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.1, S3.2 · **Reqs:** FR-D2, FR-B7, NFR-1 · **Status:** Done

**Story:** As a developer, I want every read to go through an object bound to a knowledge time, so that look-ahead is impossible by construction rather than by carefulness.

**Acceptance criteria**

- `PointInTimeView(knowledge_time)` provides typed read methods for prices, macro values, filings, and facts, and each filters on `available_at ≤ knowledge_time`.
- Asking for anything dated after the knowledge time, such as the price on a later date, raises `LookAheadError`.
- Every read is recorded in an access log, which feeds the run audit and E12.
- A "poisoned future row" test proves that a far-future record never appears in results.

**Tasks**

- [x] Define the interface and result types
- [x] Implement the filtering on the chosen storage engine
- [x] Add `LookAheadError` and the access-log hook
- [x] Write the invariant and canary tests
- [x] Document usage with an example in the module docstring

**Progress evidence (2026-11-08):** Typed reads enforce knowledge time, reject look-ahead, record access, and exclude canary rows; fixture tests cover the contract. Evidence: [PR #57](https://github.com/nfiasco/Quant-Time-Machine/pull/57), `backend/app/data/view.py`, `backend/tests/test_view.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#27](https://github.com/nfiasco/Quant-Time-Machine/issues/27) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

#### S3.4 Raw cache, provenance, and ingestion CLI

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S1.5, S3.2 · **Reqs:** FR-D1, FR-D10, NFR-7 · **Status:** Done

**Story:** As a developer, I want ingestion to save exactly what each source returned and where it came from, so that we can re-run, debug, and prove the origin of every number.

**Acceptance criteria**

- A shared HTTP client handles retries, polite rate limits (for SEC, at most 10 requests per second with a declared User-Agent), and caching.
- Raw responses are saved under `DATA_DIR/raw/<source>/` with their URL and fetch time, and `DATA_DIR` is git-ignored.
- Normalized rows carry `source`, `source_ref`, `available_at`, and `ingested_at`.
- One entry point runs any source, for example `uv run python -m app.data.ingest <source> [--refresh]`.

**Tasks**

- [x] Build the HTTP client with retries, rate limiting, and caching
- [x] Define the raw cache layout and metadata file
- [x] Add the shared provenance columns to the storage schema
- [x] Write the ingestion CLI and a README section

**Progress evidence (2026-11-08):** The append-only writer, provenance, rate-limited client, raw response cache, ingestion CLI, tests, and usage docs are committed. Evidence: [PR #56](https://github.com/nfiasco/Quant-Time-Machine/pull/56), [PR #58](https://github.com/nfiasco/Quant-Time-Machine/pull/58), `backend/app/data/http.py`, `backend/app/data/raw_cache.py`, `backend/app/data/store.py`, `backend/app/data/ingest.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#120](https://github.com/nfiasco/Quant-Time-Machine/issues/120) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

#### S3.5 Trading calendar

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.1 · **Reqs:** NFR-4, FR-B9 · **Status:** Done

**Story:** As a developer, I want a reliable NYSE calendar, so that decision dates, bar availability, and "first trading day of the month" are always right.

**Acceptance criteria**

- Functions for trading days, session open and close (with early closes), previous and next session, and first trading day of a month, built on an established library such as `exchange_calendars`.
- Tests cover weekends, holidays, the Hurricane Sandy closure (October 29–30, 2012), and an early close (November 27, 2020, at 1:00 PM ET).

**Tasks**

- [x] Add the library and a thin wrapper module
- [x] Write the edge-case tests
- [x] Use the wrapper everywhere dates are computed

**Progress evidence (2026-11-08):** The NYSE wrapper and holiday, Sandy-closure, and early-close tests are committed and used by ingestion and scheduling. Evidence: [PR #55](https://github.com/nfiasco/Quant-Time-Machine/pull/55), `backend/app/data/calendar.py`, `backend/tests/test_calendar.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#121](https://github.com/nfiasco/Quant-Time-Machine/issues/121) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

#### S3.6 Fixtures and golden test cases

**Priority:** P0 · **Size:** M · **Sprint:** 2–3 · **Milestone:** M3 · **Area:** data · **Depends on:** S3.3 · **Reqs:** NFR-1, NFR-11 · **Status:** Done

**Story:** As a developer, I want small, committed test data with known right answers, so that CI proves point-in-time behavior without network access or API keys.

**Acceptance criteria**

- A tiny fixture dataset (synthetic values plus a few public figures) lives in `backend/tests/fixtures/`.
- Golden cases include January 1990 unemployment (5.3% as first reported, 5.4% after revision) and the June 5, 2020 snapshot in [§2.3](#23-example-june-5-2020-at-930-am-et).
- Tests that call real APIs are marked (for example, `@pytest.mark.network`) and skipped in CI.

**Tasks**

- [x] Build the fixture files and a pytest fixture that loads them into a temporary store
- [x] Verify the exact golden values and dates against ALFRED and EDGAR, then write the tests
- [x] Add the `network` marker and exclude it in CI

**Progress evidence (2026-11-08):** Fixture loading, sourced golden values, June 5 snapshot cases, restatements, future-row canaries, and network/local-data exclusions are committed. The isolated committed snapshot passes 713 tests; 52 network/local-data cases are deselected. Evidence: [PR #57](https://github.com/nfiasco/Quant-Time-Machine/pull/57), [PR #82](https://github.com/nfiasco/Quant-Time-Machine/pull/82), [PR #91](https://github.com/nfiasco/Quant-Time-Machine/pull/91), `backend/tests/fixture_loader.py`, `backend/tests/fixtures/README.md`, `backend/tests/test_macro.py`, `backend/tests/test_api_snapshot.py`, `backend/pyproject.toml`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#21](https://github.com/nfiasco/Quant-Time-Machine/issues/21) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

#### S3.7 Data versions for reproducible runs

**Priority:** P0 · **Size:** S · **Sprint:** 3 · **Milestone:** M3 · **Area:** data · **Depends on:** S3.4 · **Reqs:** FR-D10, NFR-2 · **Status:** Done

**Story:** As a researcher, I want each run pinned to the data that existed when it ran, so that re-running it later gives the same answer even after new data arrives.

**Acceptance criteria**

- Each ingestion writes a manifest (sources, row counts, content hash, and latest `ingested_at`) that defines a `data_version`.
- A `PointInTimeView` can be pinned to a `data_version`, which hides rows ingested later.
- A test shows that adding new rows doesn't change a pinned query's result.

**Tasks**

- [x] Write the manifest writer: [`app/data/versions.py`](../backend/app/data/versions.py), run at the end of every finished `ingest` command
- [x] Add the `data_version` filter to the view: a pinned view reads only its manifest's files, filters `ingested_at`, and fails clearly if a file is gone or changed; the API pins each request to the newest version and echoes it
- [x] Write the pinning test: `test_pinned_data_version_ignores_later_rows`

**Progress evidence (2026-11-08):** Manifests, pinned reads, file-integrity checks, API version echoes, and pinning tests are merged. Evidence: [PR #76](https://github.com/nfiasco/Quant-Time-Machine/pull/76), `backend/app/data/versions.py`, `backend/tests/test_versions.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#122](https://github.com/nfiasco/Quant-Time-Machine/issues/122) · **Parent epic:** [#13](https://github.com/nfiasco/Quant-Time-Machine/issues/13)

### E4. Vintage macroeconomic data (ALFRED/FRED)

**Status:** In progress · **Stories complete:** 5/6 · **GitHub:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

- **Goal:** economic series exactly as they were published at any past moment.
- **Done when:** the starter series are ingested with their full vintage history and release times, and `get_macro_as_of` passes the golden tests.
- **Semester:** CISC 498, with expansion in CISC 499 · **Milestones:** M1–M3, M6

#### S4.1 Spike: explore the ALFRED API

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** data · **Depends on:** — · **Reqs:** FR-D3 · **Status:** Done

**Story:** As a developer, I want to see how vintages work in practice, so that we model them correctly before writing ingestion.

**Acceptance criteria**

- A script retrieves January 1990 unemployment (UNRATE) as first published and as currently revised.
- Notes explain `realtime_start` and `realtime_end`, `output_type`, and `series/vintagedates`, plus request limits and the missing-value marker.
- A FRED API key is set up and documented.

**Tasks**

- [x] Get an API key. Setup is documented in the README and `backend/.env.example`; never reuse the key that was committed in the notebook.
- [x] Query observations with real-time parameters and list vintage dates ([`backend/spikes/alfred.py`](../backend/spikes/alfred.py)). January 1990 was 5.3% from 1990-02-02 and 5.4% from 1996-03-08; May 2020's 13.3% appears exactly on June 5, 2020.
- [x] Write up the findings for the data-sources memo (S2.3)
- [x] Fix the research notebook's "vintage" query, which passed a parameter FRED ignores and returned revised data

**Progress evidence (2026-11-08):** The vintage spike and first-print/revised UNRATE findings are committed. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), `backend/spikes/alfred.py`, `doc/reference/data-sources.md`.

**Verified contributors (2026-11-09):** [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#18](https://github.com/nfiasco/Quant-Time-Machine/issues/18) · **Parent epic:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

#### S4.2 Ingest vintage history for the starter series

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.4, S4.1 · **Reqs:** FR-D1, FR-D3 · **Status:** Done

**Story:** As a researcher, I want the full revision history of key economic series, so that any backtest date sees the values that existed then.

**Acceptance criteria**

- Starter series: UNRATE, PAYEMS, CPIAUCSL, GDP, FEDFUNDS, and TB3MS (the risk-free rate for Sharpe ratios).
- Every version of every observation is stored with its real-time period, and missing values (`.`) are handled.
- Series metadata (units, frequency, seasonal adjustment, release) is stored.
- Re-running ingestion is idempotent.

**Tasks**

- [x] Create the series config file
- [x] Fetch all vintages for each series
- [x] Normalize to (series, observation date, value, real-time start, real-time end)
- [x] Write fixture-based tests

**Progress evidence (2026-11-08):** All six starter series, vintage normalization, metadata, missing-value handling, and idempotency tests are committed. Evidence: [PR #60](https://github.com/nfiasco/Quant-Time-Machine/pull/60), `backend/app/data/sources/alfred.py`, `backend/app/data/sources/alfred_series.toml`, `backend/tests/test_alfred.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#123](https://github.com/nfiasco/Quant-Time-Machine/issues/123) · **Parent epic:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

#### S4.3 Model release times

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S4.2 · **Reqs:** FR-D3, NFR-4 · **Status:** Done

**Story:** As a researcher, I want each release to become visible at its actual release time, so that a 9:30 AM decision can use the 8:30 AM jobs report but an 8:00 AM decision can't.

**Acceptance criteria**

- `available_at` is the vintage date plus the release's scheduled time (for example, the Employment Situation and CPI at 08:30 ET).
- Releases without a known time use the conservative end-of-day rule and are flagged.
- Values before a series' first archived vintage count as unknown until that vintage (ALFRED's history starts later than the data for some series).
- Tests: at 09:30 ET on June 5, 2020, the May 2020 unemployment rate (13.3%) is known; at 08:00 ET it isn't.

**Tasks**

- [x] Map each series to its FRED release
- [x] Build a release-time table for the starter releases
- [x] Apply the default rule and flag it
- [x] Write the tests

**Progress evidence (2026-11-08):** Release mappings, scheduled times, conservative defaults, and pre/post-release tests are committed. Evidence: [PR #61](https://github.com/nfiasco/Quant-Time-Machine/pull/61), `backend/app/data/sources/alfred_series.toml`, `backend/tests/test_alfred.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#124](https://github.com/nfiasco/Quant-Time-Machine/issues/124) · **Parent epic:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

#### S4.4 `get_macro_as_of`

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.3, S4.3 · **Reqs:** FR-D3 · **Status:** Done

**Story:** As a researcher, I want to ask for a series' value as known at a moment, so that my experiments never use revised numbers.

**Acceptance criteria**

- `get_macro_as_of(series, knowledge_time, period=None)` returns the latest observation, or a given period, as known then, with the vintage date, release time, and source.
- `get_macro_series_as_of(series, knowledge_time, start, end)` returns the whole series as it looked then, for charts and signals.
- The golden tests pass: January 1990 UNRATE is 5.3% right after its first release and 5.4% after the revision.

**Tasks**

- [x] Implement both functions on `PointInTimeView`
- [x] Write golden and edge-case tests (before the first release, between revisions)
- [x] Add docstrings with examples

**Progress evidence (2026-11-08):** Both macro as-of methods and first-release/revision golden tests are merged. Evidence: [PR #62](https://github.com/nfiasco/Quant-Time-Machine/pull/62), `backend/app/data/view.py`, `backend/tests/test_macro.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#125](https://github.com/nfiasco/Quant-Time-Machine/issues/125) · **Parent epic:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

#### S4.5 Revision history

**Priority:** P1 · **Size:** S · **Sprint:** 3 · **Milestone:** M3 · **Area:** data · **Depends on:** S4.4 · **Reqs:** FR-D13 · **Status:** Done

**Story:** As a student researcher, I want to see every value an observation has had, so that I understand how much revisions matter.

**Acceptance criteria**

- `get_revision_history(series, period)` lists each published value with its publication time.
- It's exposed through the API (S8.2) for the revision viewer (S9.3).

**Tasks**

- [x] Write the query and tests: `get_revision_history` in [`app/data/view.py`](../backend/app/data/view.py) lists every version known at the knowledge time, oldest first, tested in [`tests/test_macro.py`](../backend/tests/test_macro.py)
- [x] Add the API route: `GET /v1/macro/{series_id}/revisions?as_of&period` in [`app/api/macro.py`](../backend/app/api/macro.py)

**Progress evidence (2026-11-08):** Revision-history queries and the HTTP route are merged and tested. Evidence: [PR #89](https://github.com/nfiasco/Quant-Time-Machine/pull/89), `backend/app/data/view.py`, `backend/app/api/macro.py`, `backend/tests/test_api_macro.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#126](https://github.com/nfiasco/Quant-Time-Machine/issues/126) · **Parent epic:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

#### S4.6 Expand the series catalog

**Priority:** P2 · **Size:** M · **Sprint:** 7 · **Milestone:** M6 · **Area:** data · **Depends on:** S4.4 · **Reqs:** FR-D3 · **Status:** Backlog

**Story:** As a researcher, I want more economic series available, so that I can test a wider range of macro hypotheses.

**Acceptance criteria**

- Twenty to thirty widely used series added (for example, retail sales, industrial production, jobless claims, and Treasury yields), each checked for copyright notes and vintage coverage.
- The catalog endpoint lists them with their coverage dates.

**Tasks**

- [ ] Choose the series with the team
- [ ] Check each series' terms and vintage history
- [ ] Ingest them and add their release times

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#127](https://github.com/nfiasco/Quant-Time-Machine/issues/127) · **Parent epic:** [#99](https://github.com/nfiasco/Quant-Time-Machine/issues/99)

### E5. SEC filings and point-in-time fundamentals (EDGAR/XBRL)

**Status:** In progress · **Stories complete:** 7/8 · **GitHub:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

- **Goal:** know which filings and reported numbers existed at any moment.
- **Done when:** filing histories have acceptance times, the latest filing as of any moment is correct, and revenue (plus a few other metrics) is available as known then, including restatements and derived Q4 values.
- **Semester:** CISC 498, with an optional bulk backfill in CISC 499 · **Milestones:** M1–M3, M6

#### S5.1 Spike: explore the EDGAR APIs

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** data · **Depends on:** — · **Reqs:** FR-D4, FR-D5 · **Status:** Done

**Story:** As a developer, I want to see real EDGAR responses and their timestamps, so that we pick the right "available at" field.

**Acceptance criteria**

- A script fetches Apple's (CIK 320193) submissions and company facts with a compliant User-Agent.
- Notes compare `acceptanceDateTime`, `filingDate`, and `reportDate`, and confirm the timezone of acceptance times against a filing's index page.
- Notes confirm that the frames API returns last-filed values and is therefore off-limits for backtests.

**Tasks**

- [x] Write the exploration script ([`backend/spikes/edgar.py`](../backend/spikes/edgar.py))
- [x] Check one filing's acceptance time against its EDGAR index page. Three were checked, plus every Apple filing against the 5:30 PM filing-date rule. Finding: the JSON's `acceptanceDateTime` runs ahead of the true time by the Eastern UTC offset, so ingestion must correct it.
- [x] Write up the findings for S2.3

**Progress evidence (2026-11-08):** The EDGAR spike and timing investigation are committed. Later corrections preserve true-UTC files and handle older shifted caches (S5.3). Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), `backend/spikes/edgar.py`, `doc/reference/data-sources.md`.

**Verified contributors (2026-11-09):** [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#19](https://github.com/nfiasco/Quant-Time-Machine/issues/19) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.2 Company identity: CIK, tickers, share classes

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.4 · **Reqs:** FR-D12 · **Status:** Done

**Story:** As a researcher, I want to type a ticker and get the right company for that date, so that ticker changes and reused symbols don't mix companies up.

**Acceptance criteria**

- A securities table with an internal security ID, CIK, name, and ticker history with valid-from and valid-to dates.
- `resolve_ticker(ticker, knowledge_time)` returns the company that used the ticker at that time.
- Multiple share classes under one CIK (for example, GOOG and GOOGL) are separate securities.
- The limitation is documented: SEC's ticker file lists current tickers only, so ticker history for the starter universe comes from a curated overrides file (for example, FB → META in 2022).

**Tasks**

- [x] Load SEC's current ticker file
- [x] Create the curated overrides file for historical tickers
- [x] Write the resolver and its tests

**Progress evidence (2026-11-08):** SEC ticker snapshots, curated historical identities, share classes, and the time-aware resolver are merged. Evidence: [PR #63](https://github.com/nfiasco/Quant-Time-Machine/pull/63), `backend/app/data/sources/securities.py`, `backend/app/data/sources/securities.toml`, `backend/tests/test_securities.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#128](https://github.com/nfiasco/Quant-Time-Machine/issues/128) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.3 Ingest filing histories

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S5.1, S5.2 · **Reqs:** FR-D1, FR-D4 · **Status:** Done

**Story:** As a researcher, I want every company's filing history with exact acceptance times, so that the system knows the moment each filing became public.

**Acceptance criteria**

- For the starter universe: accession number, form, filing date, acceptance time (UTC), period of report, primary document URL, and an amendment flag.
- Older filings beyond the "recent" block are followed through pagination and included.
- Amendments (10-K/A, 10-Q/A) link to the filing they amend when possible.
- Ingestion is idempotent and respects SEC rate limits.

**Tasks**

- [x] Fetch and normalize the submissions JSON
- [x] Follow the pagination files
- [x] Handle amendments
- [x] Write fixture tests

**Progress evidence (2026-11-08):** Filing normalization, pagination, amendments, idempotency, and per-file timestamp interpretation are merged. Evidence: [PR #68](https://github.com/nfiasco/Quant-Time-Machine/pull/68), [PR #79](https://github.com/nfiasco/Quant-Time-Machine/pull/79), `backend/app/data/sources/edgar.py`, `backend/tests/test_edgar.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#129](https://github.com/nfiasco/Quant-Time-Machine/issues/129) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.4 `get_latest_filing_as_of`

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.3, S5.3 · **Reqs:** FR-D4 · **Status:** Done

**Story:** As a researcher, I want the latest 10-K, 10-Q, or 8-K as of a moment, so that I only use filings that were public.

**Acceptance criteria**

- `get_latest_filing_as_of(ticker, knowledge_time, form="10-Q")` returns the latest filing accepted at or before that time, with its acceptance time and link; amendments can be included or excluded.
- `list_filings_as_of(...)` returns the filing history up to that time.
- Golden case: at 09:30 ET on June 5, 2020, Apple's latest 10-Q is for the quarter ended March 28, 2020, and the 10-Q for the quarter ended June 27, 2020 isn't visible.

**Tasks**

- [x] Implement both functions on `PointInTimeView`
- [x] Add form-family filters
- [x] Write golden and edge-case tests (a filing accepted after the close, an amendment)

**Progress evidence (2026-11-08):** Latest/list filing reads, form-family filters, amendment behavior, and golden cases are merged. Evidence: [PR #69](https://github.com/nfiasco/Quant-Time-Machine/pull/69), `backend/app/data/view.py`, `backend/tests/test_filings.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#130](https://github.com/nfiasco/Quant-Time-Machine/issues/130) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.5 Ingest XBRL company facts

**Priority:** P0 · **Size:** M · **Sprint:** 3 · **Milestone:** M3 · **Area:** data · **Depends on:** S5.3 · **Reqs:** FR-D1, FR-D5 · **Status:** Done

**Story:** As a researcher, I want every reported financial value tied to the filing that reported it, so that restated and re-reported numbers are tracked separately.

**Acceptance criteria**

- For a curated concept list (the revenue family, net income, diluted EPS, operating cash flow, total assets, and shares outstanding), each fact is stored with its period start and end, fiscal year and period, form, accession number, and an `available_at` taken from that filing's acceptance time.
- Values repeated in later filings (comparatives and restatements) are kept as separate rows; only exact duplicates are dropped.

**Tasks**

- [x] Fetch company facts for each CIK: [`sources/xbrl.py`](../backend/app/data/sources/xbrl.py), run by `ingest sec` right after each XBRL filer's filings
- [x] Normalize the facts and join each accession number to its acceptance time: the `xbrl_facts` table; a fact whose filing isn't in `filings` counts from the end of its filed date, flagged (rule 11)
- [x] Drop exact duplicates only: the value is part of each row's key
- [x] Write fixture tests: [`tests/test_xbrl.py`](../backend/tests/test_xbrl.py), with the data side of `test_fact_versions_follow_filing_acceptance`

**Progress evidence (2026-11-08):** Company-facts ingestion keeps distinct versions, joins acceptance times, uses a flagged conservative fallback, and has fixture tests. Evidence: [PR #80](https://github.com/nfiasco/Quant-Time-Machine/pull/80), [PR #84](https://github.com/nfiasco/Quant-Time-Machine/pull/84), `backend/app/data/sources/xbrl.py`, `backend/tests/test_xbrl.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#131](https://github.com/nfiasco/Quant-Time-Machine/issues/131) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.6 Map XBRL tags to standard metrics

**Priority:** P0 · **Size:** M · **Sprint:** 3 · **Milestone:** M3 · **Area:** data · **Depends on:** S5.5 · **Reqs:** FR-D5, FR-D11 · **Status:** Done

**Story:** As a researcher, I want "revenue" to mean the same thing across companies and years, so that growth signals compare like with like.

**Acceptance criteria**

- Each standard metric resolves through an ordered list of us-gaap concepts (for example, `RevenueFromContractWithCustomerExcludingAssessedTax`, `Revenues`, and `SalesRevenueNet`), with per-company overrides.
- The concept used is returned with every value.
- A coverage report lists companies and periods with no usable concept.

**Tasks**

- [x] Write the mapping config: [`sources/metrics.toml`](../backend/app/data/sources/metrics.toml), six metrics, with JPMorgan's revenue override
- [x] Implement the resolution logic: [`app/data/fundamentals.py`](../backend/app/data/fundamentals.py); for each period, the first concept with a value, which comes with it
- [x] Test companies whose tags changed around the 2018 revenue-recognition switch (ASC 606): Microsoft's quarter ended March 31, 2018, and JPMorgan's recast 2014
- [x] Generate the coverage report: `uv run python -m app.data.coverage`, with the first full load's results in [`doc/reference/data-sources.md`](reference/data-sources.md#sec-xbrl-reported-financials-company-facts)

**Progress evidence (2026-11-08):** Six standard metrics, company overrides, concept resolution, ASC 606 cases, and fundamentals coverage are merged. Evidence: [PR #81](https://github.com/nfiasco/Quant-Time-Machine/pull/81), [PR #84](https://github.com/nfiasco/Quant-Time-Machine/pull/84), `backend/app/data/sources/metrics.toml`, `backend/app/data/fundamentals.py`, `backend/app/data/coverage.py`, `backend/tests/test_coverage.py`.

**Follow-up (2026-11-10, found in S7.4):** A concept in `metrics.toml` can now add others up. Discover's income statement has no revenue total, and Wells Fargo's filings before 2017 tag none, so their revenue is net interest income plus noninterest income. `ingest sec` kept the two concepts, answering from the raw cache, in data version 20261111T030742Z. Revenue now covers 97.4% of the 3,049 filings, up from 94.4%, and Discover and Wells Fargo miss none. Evidence: `test_a_sum_adds_up_its_concepts_for_each_quarter` and `test_discovers_revenue_is_its_net_interest_and_other_income` in `backend/tests/test_fundamentals.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#132](https://github.com/nfiasco/Quant-Time-Machine/issues/132) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.7 Quarterly fundamentals as known at a time

**Priority:** P0 · **Size:** L · **Sprint:** 3 · **Milestone:** M3 · **Area:** data · **Depends on:** S5.6, S3.3 · **Reqs:** FR-D5 · **Status:** Done

**Story:** As a researcher, I want the last several quarters of a metric exactly as they were known at a moment, so that growth signals use only published numbers.

**Acceptance criteria**

- `get_fundamentals_as_of(ticker, metric, knowledge_time, quarters=8)` returns discrete three-month values, choosing facts by their duration rather than year-to-date totals.
- Q4 is derived as the full year minus the nine-month year-to-date value, only when both were known.
- For each period, the most recently filed value at or before the knowledge time wins, so a restatement appears only after it was filed.
- Each value cites its accession numbers, and 52/53-week fiscal years (such as Apple's) are handled.

**Tasks**

- [x] Classify fact durations (quarter, year-to-date, annual), allowing 13- and 14-week quarters and 52- and 53-week years
- [x] Derive Q4, and Q2 and Q3 from year-to-date totals too (decided 2026-11-01), since 10-Qs report cash flows only year to date; per-share amounts are never derived
- [x] Select the as-of value for each period: `PointInTimeView.get_fundamentals_as_of`, the latest filed value, citing its accession numbers
- [x] Write tests, including a synthetic restatement: [`tests/test_fundamentals.py`](../backend/tests/test_fundamentals.py), with `test_restatement_applies_from_amendment` (a made-up 10-K/A), Apple's fiscal 2021 Q4, and Microsoft's June fiscal year

**Progress evidence (2026-11-08):** Quarter classification, Q2/Q3/Q4 derivation, filing-time restatements, provenance, and fiscal-year edge cases are merged. Evidence: [PR #82](https://github.com/nfiasco/Quant-Time-Machine/pull/82), `backend/app/data/fundamentals.py`, `backend/tests/test_fundamentals.py`.

**Follow-up (2026-11-10, found in S7.4):** PepsiCo's year is three 12-week quarters and a 16-week fourth, so none of its fourth quarters was derived. Quarters now run 80 to 119 days, six months 161 to 196, and nine months 245 to 287. That adds PepsiCo's 18 fourth quarters of revenue from 2008 to 2025, and changes no other company's quarters in the local store. Evidence: `test_pepsicos_16_week_fourth_quarter_is_derived` in `backend/tests/test_fundamentals.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#133](https://github.com/nfiasco/Quant-Time-Machine/issues/133) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

#### S5.8 Bulk backfill from SEC bulk files

**Priority:** P2 · **Size:** M · **Sprint:** 7 · **Milestone:** M6 · **Area:** data · **Depends on:** S5.5 · **Reqs:** FR-D10 · **Status:** Backlog

**Story:** As a researcher, I want fundamentals for many more companies, so that experiments aren't limited to the starter universe.

**Acceptance criteria**

- Ingestion can load SEC's nightly bulk archives (or the Financial Statement Data Sets) instead of calling the API once per company.
- Results match the per-company path for a sample of companies.

**Tasks**

- [ ] Download and parse the bulk files
- [ ] Reuse the existing normalizers
- [ ] Check consistency against the API path

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#134](https://github.com/nfiasco/Quant-Time-Machine/issues/134) · **Parent epic:** [#100](https://github.com/nfiasco/Quant-Time-Machine/issues/100)

### E6. Market prices, corporate actions, and universe

**Status:** In progress · **Stories complete:** 6/7 · **GitHub:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

- **Goal:** honest daily prices and returns for a universe that reflects what existed at the time.
- **Done when:** raw prices, splits, and dividends are ingested for the starter universe and benchmark, `get_price_as_of` and total returns are correct, universe v1 is point-in-time, and gaps are reported.
- **Semester:** CISC 498, with universe v2 in CISC 499 · **Milestones:** M1–M4, M6

#### S6.1 Spike: choose a daily price source

**Priority:** P0 · **Size:** S · **Sprint:** 1 · **Milestone:** M1 · **Area:** data · **Depends on:** — · **Reqs:** FR-D6, NFR-7 · **Status:** Done

**Story:** As a team, we want a price source we can trust and are allowed to use, so that returns are right and the app can display them.

**Acceptance criteria**

- Candidates compared (for example, Tiingo, Stooq, yfinance, Alpha Vantage, and WRDS/CRSP if available) on history back to 2005, delisted coverage, raw and adjusted prices, splits and dividends, limits, cost, and terms.
- Test pulls done for AAPL and a delisted company (for example, Lehman Brothers).
- The decision is recorded (D2).

**Tasks**

- [x] Do test pulls from each candidate ([`backend/spikes/prices.py`](../backend/spikes/prices.py)). Stooq blocks scripts, and WRDS needs UD access.
- [x] Review each candidate's terms of use
- [x] Record the decision: Tiingo (D2). The test pull confirmed raw prices, splits, and dividends; delisted coverage is partial (Twitter yes, Lehman no).

**Progress evidence (2026-11-08):** Price candidates, test pulls, terms, and the Tiingo decision are documented. Production raw-price display remains disabled pending rights; choosing the source does not resolve that restriction. Evidence: [PR #44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), `backend/spikes/prices.py`, `doc/reference/data-sources.md`.

**Verified contributors (2026-11-09):** [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#17](https://github.com/nfiasco/Quant-Time-Machine/issues/17) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

#### S6.2 Ingest raw prices and corporate actions

**Priority:** P0 · **Size:** M · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.4, S3.5, S6.1 · **Reqs:** FR-D1, FR-D6, FR-D7 · **Status:** Done

**Story:** As a researcher, I want unadjusted daily prices plus split and dividend events, so that returns can be computed without leaking future splits into past prices.

**Acceptance criteria**

- Raw OHLCV for each trading day, with splits and cash dividends stored separately by ex-date.
- Each bar's `available_at` is its session close, respecting early closes.
- SPY is ingested as the default benchmark.
- Missing sessions are flagged, and updates are incremental and idempotent.

**Tasks**

- [x] Write the fetcher for the chosen source
- [x] Normalize and align bars to the trading calendar
- [x] Create the corporate actions table
- [x] Write fixture tests

**Progress evidence (2026-11-08):** Raw bars, separate corporate actions, calendar alignment, SPY, missing-session warnings, and incremental ingestion are merged. Evidence: [PR #66](https://github.com/nfiasco/Quant-Time-Machine/pull/66), `backend/app/data/sources/tiingo.py`, `backend/app/data/sources/prices.py`, `backend/tests/test_prices_ingest.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#135](https://github.com/nfiasco/Quant-Time-Machine/issues/135) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

#### S6.3 `get_price_as_of`

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** data · **Depends on:** S3.3, S6.2 · **Reqs:** FR-D6 · **Status:** Done

**Story:** As a researcher, I want the last known price at a moment, so that a 9:30 AM decision uses yesterday's close, not today's.

**Acceptance criteria**

- `get_price_as_of(ticker, knowledge_time)` returns the latest bar whose close was already known, with its date. At 09:30 ET on June 5, 2020, it returns the June 4 close.
- `get_price_history_as_of(ticker, knowledge_time, lookback)` returns lookback windows for signals.
- Tests cover weekends, holidays, and early closes.

**Tasks**

- [x] Implement both functions on `PointInTimeView`
- [x] Write the tests

**Progress evidence (2026-11-08):** Price and history reads, holiday/early-close behavior, and future-row protection are merged. Evidence: [PR #67](https://github.com/nfiasco/Quant-Time-Machine/pull/67), `backend/app/data/view.py`, `backend/tests/test_prices.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#136](https://github.com/nfiasco/Quant-Time-Machine/issues/136) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

#### S6.4 Total returns without look-ahead

**Priority:** P0 · **Size:** M · **Sprint:** 3 · **Milestone:** M3 · **Area:** engine · **Depends on:** S6.2 · **Reqs:** FR-D7 · **Status:** Done

**Story:** As a researcher, I want correct total returns, so that performance includes dividends and splits without relying on adjusted price levels.

**Acceptance criteria**

- Daily and monthly total returns are computed from raw prices, splits, and dividends (reinvested on the ex-date).
- For three sample tickers, the returns match a vendor's adjusted-close returns within a small tolerance.
- Signals that use price levels, such as market cap, use raw prices.

**Tasks**

- [x] Write the return calculator: [`app/backtest/returns.py`](../backend/app/backtest/returns.py), daily and monthly, with split factors such as 7.000007 rounded to the ratio they stand for
- [x] Write the reconciliation test: [`tests/test_returns_vs_tiingo.py`](../backend/tests/test_returns_vs_tiingo.py) checks the 43 curated securities that trade today against Tiingo's adjusted closes, locally (`-m local_data`), within 10⁻⁶; CI checks made-up bars ([`tests/test_returns.py`](../backend/tests/test_returns.py))
- [x] Explain the approach briefly in `doc/reference/time-model.md`: [rule 4](reference/time-model.md#4-a-daily-price-bar-is-known-at-its-sessions-close)

**Progress evidence (2026-11-08):** Daily/monthly raw-price total returns, hand-checkable fixtures, and the local vendor reconciliation test are merged. The vendor reconciliation is not run by offline CI. Evidence: [PR #85](https://github.com/nfiasco/Quant-Time-Machine/pull/85), `backend/app/backtest/returns.py`, `backend/tests/test_returns.py`, `backend/tests/test_returns_vs_tiingo.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#137](https://github.com/nfiasco/Quant-Time-Machine/issues/137) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

#### S6.5 Point-in-time universe v1

**Priority:** P0 · **Size:** M · **Sprint:** 2–3 · **Milestone:** M3 · **Area:** data · **Depends on:** S5.2, S6.1 · **Reqs:** FR-D8 · **Status:** Done

**Story:** As a researcher, I want the list of eligible companies to reflect each date, so that my test isn't limited to today's survivors.

**Acceptance criteria**

- Universe membership is stored as (security, added, removed, source).
- v1 is small and documented (D3: [`starter_large_caps`](reference/data-sources.md#universe-v1-starter_large_caps-decision-d3), built 2026-10-31 with 50 members, which ingestion loads with SPY): a curated set of 50–100 large companies with membership history, deliberately including companies that later left or were delisted.
- `universe_as_of(name, knowledge_time)` returns the members at that time.
- Tests: a company removed in year X is a member before X and not after.

**Tasks**

- [x] Choose and document v1 (D3): `starter_large_caps`, 50 to 100 large US companies, each a member while it was in the S&P 500, dated and cited from S&P's announcements; see [`doc/reference/data-sources.md`](reference/data-sources.md#universe-v1-starter_large_caps-decision-d3)
- [x] Build the membership history with sources: 50 members in [`universes.toml`](../backend/app/data/sources/universes.toml), dated from S&P's announcements, with their identities in `securities.toml`
- [x] Write the query and tests: `universe_as_of`, `test_universe_change_applies_from_effective_date`

**Progress evidence (2026-11-08):** The sourced 50-company universe, membership queries, and effective-date tests are merged. Evidence: [PR #77](https://github.com/nfiasco/Quant-Time-Machine/pull/77), `backend/app/data/sources/universes.toml`, `backend/tests/test_universes.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#138](https://github.com/nfiasco/Quant-Time-Machine/issues/138) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

#### S6.6 Universe v2: top N by market cap as of each date

**Priority:** P1 · **Size:** L · **Sprint:** 7 · **Milestone:** M6 · **Area:** data · **Depends on:** S6.5, S5.5 · **Reqs:** FR-D8 · **Status:** In progress

**Story:** As a researcher, I want a rules-based large-company universe, so that I don't depend on proprietary index lists.

**Acceptance criteria**

- Market cap is the raw price times the latest shares outstanding known at the time.
- `top_n_by_market_cap(n, knowledge_time)` is computed for each rebalance date.
- Coverage limits, such as companies without prices, are reported.

**Tasks**

- [x] Expose cover-page shares outstanding through the point-in-time fundamentals reader
- [ ] Resolve balance-sheet fallbacks and share-class coverage for shares outstanding
- [ ] Compute market cap and rankings
- [ ] Add universe v2 coverage results

**Progress evidence (2026-11-08):** Cover-page shares_outstanding can be read as of a time. Balance-sheet fallback, share-class coverage, market-cap ranking, and universe v2 are not implemented. Evidence: [PR #81](https://github.com/nfiasco/Quant-Time-Machine/pull/81), [PR #82](https://github.com/nfiasco/Quant-Time-Machine/pull/82), `backend/app/data/sources/metrics.toml`, `backend/app/data/view.py`.

**GitHub:** [#139](https://github.com/nfiasco/Quant-Time-Machine/issues/139) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

#### S6.7 Delistings and coverage report

**Priority:** P1 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** data · **Depends on:** S6.2, S5.6 · **Reqs:** FR-D11, FR-B8 · **Status:** Done

**Story:** As a researcher, I want to know where data is missing and how delistings were handled, so that I can judge how far to trust a result.

**Acceptance criteria**

- A security that stops trading is exited at its last available price, and the assumption is flagged in results. The delisting rule is configurable.
- A coverage report lists missing prices and fundamentals by security and period.
- Backtests show these as warnings (S7.3).

**Tasks**

- [x] Detect last trading dates for engine exits: a holding's last session that traded, which excludes Tiingo's zero-volume bars and its bars from the day the curated history ends the ticker (S7.3)
- [x] Add the engine hook for delisting exits and result warnings: the simulation loop values a holding whose bars end at its last close, sells it at the next fill, and warns (S7.3)
- [x] Make the delisting rule configurable: the spec's `delisting.assumed_return`, from −1 to 0, is the return assumed after a holding's last close once it stops trading. It's 0 by default; −0.3 is Shumway's average for delistings for poor performance, and −1 writes the holding off. The warning names it, and the builder asks for it as a loss in percent ([portfolio](reference/portfolio.md#6-delistings))
- [x] Implement and test fundamentals coverage reporting (S5.6)
- [x] Extend reporting to combined price/fundamental gaps by security and period: `python -m app.data.coverage` lists each member's missing sessions, and those without trades, while a member and until it stopped trading, beside each metric's missing periods, by company and year (`PointInTimeView.price_coverage`)
- [x] Report each run's coverage: every run saves `coverage.json`, its member-decisions by security and year, the ones left out for lack of data and what they lacked, and its exits at a last close. `app.runs` prints a summary, and `GET /v1/backtests/{run_id}/coverage` serves it ([run records](reference/runs.md#the-coverage-report))

**Progress evidence (2026-11-10):** The fundamentals coverage report exists, and the simulation loop exits delisted holdings at their last close that traded, with a warning (S7.3). Tiingo ends Twitter's, Pioneer Natural Resources', and Marathon Oil's bars with a zero-volume bar that repeats the last close, and Xilinx's with 353 shares after Nasdaq halted it; none of these counts. Combined price/fundamental gaps and a configurable delisting rule remain. Evidence: [PR #81](https://github.com/nfiasco/Quant-Time-Machine/pull/81), [PR #84](https://github.com/nfiasco/Quant-Time-Machine/pull/84), `backend/app/data/coverage.py`, `backend/tests/test_coverage.py`, `backend/app/backtest/simulation.py`.

**Progress evidence (2026-11-17):** The delisting rule is configurable, and every run reports its coverage. Measured on the local store (data version 20261111T030742Z, engine 1.1.0):
- **The default changes nothing.** The canonical spec from 2010 to 2025 gave run `40365a9a…`, whose returns, holdings, trades, metrics, warnings, and audit are byte for byte those of engine 1.0.0's run `ffe49fd6…`. Only its spec hash and run ID are new, since every spec now writes `delisting` out, and so is `coverage.json`. The toy run pinned in `test_records.py` agrees.
- **Its coverage report** counts 7,529 member-decisions, 326 of them left out for lack of data: 312 without fundamentals (`rev_accel`) and 25 without prices (`mom_12_1`), with AbbVie and PayPal lacking both 11 times. Three holdings were valued at their last close as they stopped trading: Celgene, Xilinx, and Pioneer. These are the counts S7.8's write-up made by hand.
- **The assumption matters, a little.** With `"assumed_return": -0.3`, only those three holdings change, each 30% lower, and the CAGR falls from 18.48% to 18.00%: $1 grows to $14.10 instead of $15.04, and the Sharpe ratio is 1.03 instead of 1.06.
- **The coverage command** checked the 165,729 sessions universe v1's 50 members should have traded in as of November 1, 2026, while members and until they stopped trading: none lacks a bar or trades. Eight members stopped trading, and each one's last trade is the close the engine values it at. All 131 company-years with gaps are in fundamentals ([data sources](reference/data-sources.md#universe-v1-starter_large_caps-decision-d3)).
- **Old runs stay readable.** The API serves `ffe49fd6…` with the spec hash its `run.json` saved, and `coverage: null`, since it predates the report.
- **Not done.** Nobody else has reviewed it yet. The results page (S9.6) will show the report, and the methodology page (S9.7) should say what it can't show: companies the universe never included.

Evidence: `backend/app/backtest/coverage.py`, `backend/app/data/coverage.py`, `backend/app/backtest/spec.py`, `backend/app/backtest/simulation.py`, `backend/tests/test_run_coverage.py`, [run records](reference/runs.md#the-coverage-report), [portfolio](reference/portfolio.md#6-delistings).

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #214](https://github.com/nfiasco/Quant-Time-Machine/pull/214)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#140](https://github.com/nfiasco/Quant-Time-Machine/issues/140) · **Parent epic:** [#101](https://github.com/nfiasco/Quant-Time-Machine/issues/101)

### E7. Deterministic backtesting engine v1

**Status:** Done · **Stories complete:** 8/8 · **GitHub:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

- **Goal:** turn a structured experiment into reproducible results using only point-in-time data.
- **Done when:** the canonical example runs end to end, the same inputs always give identical outputs, every decision's inputs are audited, and the metrics match a hand-computed case.
- **Semester:** CISC 498 · **Milestones:** M3–M4

#### S7.1 Experiment spec v1

**Priority:** P0 · **Size:** M · **Sprint:** 3 · **Milestone:** M3 · **Area:** engine · **Depends on:** S3.1 · **Reqs:** FR-B1 · **Status:** Done

**Story:** As a researcher, I want to describe an experiment as a validated document, so that it's explicit, repeatable, and (later) writable by the AI.

**Acceptance criteria**

- A Pydantic model with a `spec_version` covers the universe, period, schedule (rebalance, decision time, fill rule), signals with parameters, filters, weighting, benchmark, and costs.
- A JSON Schema is exported for the API and the assistant.
- Validation errors are readable and point to the field.
- The canonical example in [§3.4](#34-the-experiment-spec-where-the-ai-stops-and-code-starts) is a test fixture.

**Tasks**

- [x] Write the model and validators: [`app/backtest/spec.py`](../backend/app/backtest/spec.py), which matches the frontend's `ExperimentSpec` type field for field. Each error names its field: "schedule.fill must be 'same_day_close' or 'next_day_open'."
- [x] Export the JSON Schema: [`experiment-spec-v1.schema.json`](reference/experiment-spec-v1.schema.json), from `uv run python -m app.backtest.spec`, which a test keeps current
- [x] Add example specs and invalid-spec tests: §3.4's example is [`tests/fixtures/specs/canonical.json`](../backend/tests/fixtures/specs/canonical.json), and [`tests/test_spec.py`](../backend/tests/test_spec.py) checks valid variants and 30 invalid ones

**Progress evidence (2026-11-08):** The validated v1 spec, schema export, canonical fixture, and invalid-input tests are merged. A signal schema is not an implemented signal calculator. Evidence: [PR #86](https://github.com/nfiasco/Quant-Time-Machine/pull/86), `backend/app/backtest/spec.py`, `doc/reference/experiment-spec-v1.schema.json`, `backend/tests/test_spec.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#141](https://github.com/nfiasco/Quant-Time-Machine/issues/141) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.2 Rebalance schedule and decision and fill timing

**Priority:** P0 · **Size:** S · **Sprint:** 3 · **Milestone:** M3 · **Area:** engine · **Depends on:** S3.5, S7.1 · **Reqs:** FR-B9 · **Status:** Done

**Story:** As a researcher, I want rebalance dates and trade prices to follow clear rules, so that no trade uses information from after its decision.

**Acceptance criteria**

- Decision times are generated (default: the first trading day of each month at 09:30 ET), and fill times follow the chosen rule (default: the same day's close; option: the next day's open).
- The fill time is always strictly after the decision time, and a test enforces it across holidays and early closes.

**Tasks**

- [x] Write the schedule generator: [`app/backtest/schedule.py`](../backend/app/backtest/schedule.py), the first trading day of each month at the spec's New York time
- [x] Implement the fill rules: the same day's close (13:00 ET on an early close) or the next session's open, always strictly after the decision. A same-day close fill that wouldn't be raises an error that names each day
- [x] Write the tests: [`tests/test_schedule.py`](../backend/tests/test_schedule.py), with `test_fill_strictly_after_decision` over every month since 2005, a 16:00 decision, July 3, 2023's early close, and November 2012 after Hurricane Sandy

**Progress evidence (2026-11-08):** Rebalance decisions and strictly later fills are merged, including holiday and early-close tests. Evidence: [PR #87](https://github.com/nfiasco/Quant-Time-Machine/pull/87), `backend/app/backtest/schedule.py`, `backend/tests/test_schedule.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#142](https://github.com/nfiasco/Quant-Time-Machine/issues/142) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.3 Simulation loop

**Priority:** P0 · **Size:** L · **Sprint:** 4 · **Milestone:** M4 · **Area:** engine · **Depends on:** S7.2, S3.3, S6.4 · **Reqs:** FR-B2, FR-B8 · **Status:** Done

**Story:** As a researcher, I want the engine to step through history one decision at a time, so that each decision sees only what was known then.

**Acceptance criteria**

- For each decision, the engine creates a `PointInTimeView`, evaluates the signals, builds the target portfolio, computes trades and costs, holds until the next rebalance, and records returns.
- The engine receives only a view factory, never a raw database connection, and a test checks this.
- Delisting exits and missing-data exclusions produce warnings.

**Tasks**

- [x] Write the portfolio state and the loop: [`app/backtest/simulation.py`](../backend/app/backtest/simulation.py). `simulate(spec, views)` gets a view factory, never the store: each decision reads through a view bound to its time, and each fill is valued and traded through a view bound to the close of its session. Holdings are read by security ID, through the new `PointInTimeView.get_security`, so a ticker change or a delisting doesn't lose them
- [x] Compute trades, costs, and holding-period returns: [`app/backtest/portfolio.py`](../backend/app/backtest/portfolio.py) for the filters, equal weights, and costs in basis points of the value traded, and `holding_return` in [`app/backtest/returns.py`](../backend/app/backtest/returns.py) from one fill's price to the next's, at an open or a close. Value weights and long-short are rejected with a `SpecError` until S7.5
- [x] Collect warnings: members that stopped trading or have no signal value, empty portfolios, securities without a price at their fill, delisting exits at the last close, missing prices, a missing benchmark, and decisions that would fill after the period
- [x] Write toy-data tests: [`tests/test_simulation.py`](../backend/tests/test_simulation.py), on a made-up market ([`tests/toy_market.py`](../backend/tests/toy_market.py)): a hand-checked run of three stocks over four months, each decision seeing only bars through the previous close, a view-factory and store-access guard, next-day open fills, and each warning

**Progress evidence (2026-11-10):** The loop runs a spec end to end on toy data, with a scripted signal, and a smoke run on the local store from 2020 to 2022 took 28 seconds for 36 decisions. The signal registry (`app/backtest/signals.py`) is empty until S7.4, so the canonical spec is rejected until then, and a test says so. Evidence: `backend/app/backtest/simulation.py`, `backend/tests/test_simulation.py`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #205](https://github.com/nfiasco/Quant-Time-Machine/pull/205)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#30](https://github.com/nfiasco/Quant-Time-Machine/issues/30) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.4 Signal library v1

**Priority:** P0 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** engine · **Depends on:** S4.4, S5.7, S6.3 · **Reqs:** FR-B4 · **Status:** Done

**Story:** As a researcher, I want standard, documented signals, so that I can express common hypotheses without writing code.

**Acceptance criteria**

- Momentum: 12-1 by default, with configurable lookback and skip.
- Revenue growth year over year, and its acceleration (this quarter's growth minus last quarter's).
- Macro condition: a series' change over *k* releases is above or below a threshold, as known at the time.
- Each signal documents its formula, data needs, and minimum history, and returns "no value" with a reason when inputs are missing.
- Each signal has a poisoned-future test.

**Tasks**

- [x] Implement the signals: [`app/backtest/signals/`](../backend/app/backtest/signals/), one module per kind, each reading only through the decision's view and giving every member a value or the reason it has none.
  - `momentum` compounds total returns over whole months, 12-1 by default.
  - `revenue_growth` and `revenue_growth_acceleration` compare the latest quarter known with the same quarter a year earlier, matched by end date so 52- and 53-week years count. A latest quarter that ended more than 200 days before the decision gives no value.
  - `macro_change` is a series' change over its last *k* releases, both values at their latest versions known then. It's the same for every stock, and a filter sets the threshold: `unrate_3m < 0` holds stocks only while unemployment is lower than three months before.
  - The spec adds `revenue_growth` and `macro_change`, defaults momentum to 12-1, and allows at most 120 months or releases back. The frontend's types and spec summary follow.
- [x] Write [`doc/reference/signals.md`](reference/signals.md) with the formulas: each signal's data, minimum history, and every reason it can give, with worked examples. Apple's revenue grew 0.51% in the quarter known at the June 1, 2020 decision, after 8.91%, an acceleration of −8.39 points. UNRATE's change over one release on June 5, 2020 was −1.4 points at 09:30 ET and +10.3 at 08:00, before the jobs report.
- [x] Write the tests, including poisoned-future rows: [`test_momentum.py`](../backend/tests/test_momentum.py), [`test_revenue_growth.py`](../backend/tests/test_revenue_growth.py), and [`test_macro_change.py`](../backend/tests/test_macro_change.py). Each signal gets rows known only after the decision (a microsecond later, the next filing or release, or 2099), which never reach it but count once known. [`test_signals.py`](../backend/tests/test_signals.py) checks the library has every spec type, and `test_the_canonical_specs_signals_run_in_the_loop` runs the canonical spec's own signals on a toy market.

**Progress evidence (2026-11-10):** The engine runs the canonical spec with its own signals. On the local store (data version 20261111T030742Z), 2020 to 2022 took 32 seconds for 36 decisions, against 28 with S7.3's scripted signal, and held 4 to 31 stocks, 15.1 on average.
- **Cross-checks.** Apple's growth and acceleration at the June 1, 2020 decision match its 10-Qs, and at the November 1, 2021 decision they come from a derived fourth quarter (a `local_data` test checks both). Its 12-1 momentum matches an independent compounding of the same 11 months.
- **Coverage.** 15 of 1,425 member-decisions had no `rev_accel`, each with its reason: single missing quarters at Alphabet, Kohl's, and NVIDIA. The first runs also missed 51 more, now filled:
  - Discover's revenue at every decision. Its income statement has no total, so its revenue is now net interest income plus noninterest income (see S5.6's follow-up).
  - PepsiCo's 16-week fourth quarters, which are now derived (see S5.7's follow-up).
  - One of Wells Fargo's fourth quarters, filled by the same sum.
- **For S7.7.** Each decision's view logged about 18,000 rows, mostly the revenue facts it read: about 3.5 million over 2010 to 2025's 192 decisions, which the audit will need to summarize.

Evidence: `backend/app/backtest/signals/`, `doc/reference/signals.md`, `backend/tests/test_momentum.py`, `backend/tests/test_revenue_growth.py`, `backend/tests/test_macro_change.py`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #206](https://github.com/nfiasco/Quant-Time-Machine/pull/206)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#31](https://github.com/nfiasco/Quant-Time-Machine/issues/31) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.5 Portfolio construction and costs

**Priority:** P0 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** engine · **Depends on:** S7.3 · **Reqs:** FR-B5 · **Status:** Done

**Story:** As a researcher, I want to turn signals into portfolios in standard ways, so that I can test "stocks with X outperform" ideas.

**Acceptance criteria**

- Filters (for example, signal > 0), quantile ranking, and equal-weight long-only portfolios.
- Value weights and long-short are optional settings.
- Costs are charged in basis points on traded value, and turnover is reported.

**Tasks**

- [x] Implement filters and ranking: filters came with the loop (S7.3). The spec's optional `portfolio.rank` names a signal, a number of quantiles, and the end to hold, and [`app/backtest/portfolio.py`](../backend/app/backtest/portfolio.py) ranks the members that pass the filters.
  - Each end holds the number ranked divided by the quantiles, rounded down, and at least one, so the two ends never share a stock. Ties go to the lower security ID.
  - A member needs a value for the ranking's signal, as for a filter's. A `macro_change` can't rank, because it's the same for every stock, and the spec rejects it.
  - With fewer members than quantiles, each end holds one, with a `thin_ranking` warning.
- [x] Implement the weighting schemes: equal weights, long only (S7.3) or long-short. A long-short portfolio is long one end of the ranking at weights that add up to 1 and short the other at weights that add up to −1, so `long_only: false` needs a ranking.
  - A short is a holding with a negative weight; borrowing costs nothing and cash earns nothing.
  - A portfolio with nothing left at a period's end, or less than its next trades would cost, ends the run with a `wiped_out` warning.
  - Value weights stay rejected with a `SpecError` until market cap exists (S6.6): the cover-page share count is missing for companies with several share classes, such as Alphabet, Meta, and Mastercard.
- [x] Implement the cost model and turnover: `bps_per_trade` of the value traded, which is the sum of each weight's change, reported with the turnover for each holding period and each trade (S7.3). It works unchanged with negative weights. Costs must be less than 5,000 bps long only, and 2,500 long-short.
- [x] Write hand-checked tests: `test_a_hand_checked_ranked_run` and `test_a_hand_checked_long_short_run` in [`test_simulation.py`](../backend/tests/test_simulation.py) work four months by hand, and [`doc/reference/portfolio.md`](reference/portfolio.md) shows the long-short one's arithmetic. [`test_portfolio.py`](../backend/tests/test_portfolio.py) checks the ranking, the size of each end, and trades with signed weights.

**Progress evidence (2026-11-12):** The engine runs ranked and long-short specs. On the local store (data version 20261111T030742Z), 12-1 momentum in quintiles from 2020 to 2022 took 18 seconds for 36 decisions long only, and 22 long-short.
- **Ends.** The universe had 38 to 40 members, and each end held 7 or 8. The long weights added up to 1 and the short ones to −1 at every fill.
- **Turnover and costs.** After the first fill, turnover averaged 0.50 a month long only and 1.14 long-short, and 10 bps of it cost 1.8% and 4.1% of the portfolio over the three years. In every period the cost was 10 bps of the turnover, and the net return the gross return after it.
- **Past four.** Deciles of the members with positive momentum, long-short, held 1 to 4 a side, and one rebalance traded 4.25 times the portfolio: the 2,500 bps ceiling isn't a guarantee, so each fill checks that the portfolio can pay.
- **For S7.6 and S7.7.** A run can now end early, in a period that returns −100%, and a saved spec states `"rank": null` when it has no ranking.

Evidence: `backend/app/backtest/portfolio.py`, `backend/app/backtest/simulation.py`, `backend/app/backtest/spec.py`, `doc/reference/portfolio.md`, `backend/tests/test_portfolio.py`, `backend/tests/test_simulation.py`, `backend/tests/test_spec.py`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #207](https://github.com/nfiasco/Quant-Time-Machine/pull/207)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#143](https://github.com/nfiasco/Quant-Time-Machine/issues/143) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.6 Metrics and benchmark comparison

**Priority:** P0 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** engine · **Depends on:** S7.3 · **Reqs:** FR-B6 · **Status:** Done

**Story:** As a researcher, I want standard performance metrics against a benchmark, so that I can judge whether a strategy beat the market.

**Acceptance criteria**

- CAGR, annualized volatility, Sharpe ratio (risk-free rate from TB3MS as known at the time), maximum drawdown, turnover, hit rate, excess return, beta and alpha, and the t-statistic of mean monthly excess return.
- The formulas are documented.
- The results match a hand-computed spreadsheet for a toy case (three stocks over four months).

**Tasks**

- [x] Write the metrics module: [`app/backtest/metrics.py`](../backend/app/backtest/metrics.py). `summarize(result)` reduces a run's holding periods to its metrics, after costs, and `equity_curve(result)` gives the portfolio's value beside the benchmark's. Both only do arithmetic on what the loop recorded.
  - A period counts as a month: volatility and the Sharpe ratio annualize by √12, and alpha by 12. CAGR counts the days from the first fill to the last period's end.
  - The risk-free rate is TB3MS as each decision knew it, read through the decision's view in [`simulation.py`](../backend/app/backtest/simulation.py) and kept on the period as `risk_free_rate`. That's the average from two months back, because a month's comes out at 16:15 ET on the next month's first business day, after that day's decision.
  - Turnover is the mean of the rebalances after the first fill, and the hit rate the share of periods that beat the benchmark. Excess return is the CAGR less the benchmark's, and the t-statistic is of the mean monthly difference.
  - A metric that can't be computed is `None`: one period has no standard deviation, returns that don't vary can't be divided by their spread, and a period without a benchmark return leaves every benchmark metric empty.
- [x] Write the spreadsheet cross-check test: `test_a_hand_checked_runs_metrics_match_the_worked_example` in [`test_simulation.py`](../backend/tests/test_simulation.py) runs the loop's three stocks over four months against a benchmark and a risk-free rate that vary, and checks every metric against numbers worked by hand, to six places. [`test_backtest_metrics.py`](../backend/tests/test_backtest_metrics.py) checks each metric on its own, and when it has no value.
- [x] Document the formulas: [`doc/reference/metrics.md`](reference/metrics.md) has each formula, the rate a decision knew, when a metric has no value, the worked example as a table with its arithmetic, and the known limitations.

**Progress evidence (2026-11-12):** `summarize` gives every metric the story lists, and the three-stock run matches its hand-worked numbers. On the local store (data version 20261111T030742Z), the canonical spec from 2020 to 2022 took 34 seconds for 36 decisions, and its metrics a third of a millisecond.
- **Canonical spec.** A CAGR of 17.2% against SPY's 7.3%, an excess return of 9.9 points a year. Volatility was 23.3%, the Sharpe ratio 0.77, and the maximum drawdown −22.0%. It beat SPY in 23 months of 36, by 0.75% a month on average, a t-statistic of 1.50, with a beta of 0.93 and an alpha of 9.6% a year.
- **Quintiles of 12-1 momentum.** Long only: a CAGR of 18.1%, a Sharpe ratio of 0.76, and a beta of 0.94. Long-short: −2.3%, 0.06, and −0.61, with a drawdown of −44.5%. Their turnovers, 0.50 and 1.14, are the ones S7.5 measured.
- **The benchmark.** SPY returned 23.55% from the first fill, at January 2, 2020's close, to December 30, 2022's. By calendar year the same store gives 18.37%, 28.75%, and −18.17%, against the 18.37%, 28.75%, and −18.19% that Yahoo Finance lists. S7.8 checks the whole period.
- **The risk-free rate.** Every decision knew one, from 0.02% to 3.72%. January 2020's used November 2019's 1.54%, and May 1, 2020's used March's 0.29%: April's 0.14% came out that afternoon.
- **For S7.7.** A holding period has a new field, `risk_free_rate`, and a run a new warning, `missing_risk_free`. Each decision's access log now has its TB3MS read. CAGR is the engine's only power, whose last digit can differ between machines, so a saved number needs fixed rounding.

Evidence: `backend/app/backtest/metrics.py`, `backend/app/backtest/simulation.py`, `doc/reference/metrics.md`, `backend/tests/test_backtest_metrics.py`, `backend/tests/test_simulation.py`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #208](https://github.com/nfiasco/Quant-Time-Machine/pull/208)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#32](https://github.com/nfiasco/Quant-Time-Machine/issues/32) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.7 Run records, determinism, and audit log

**Priority:** P0 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** engine · **Depends on:** S7.3, S3.7 · **Reqs:** FR-B3, FR-B7, NFR-2 · **Status:** Done

**Story:** As a reviewer, I want every run to record exactly what it used and produced, so that I can verify and reproduce it.

**Acceptance criteria**

- Each run saves the canonical spec, spec hash, data version, engine version and git SHA, returns, holdings, trades, metrics, warnings, and the audit (every input at every decision, with its `available_at`).
- The run ID is a hash of the spec, data version, and engine version.
- Running the same inputs twice produces byte-identical result files, checked in CI.

**Tasks**

- [x] Write canonical JSON (sorted keys, fixed number formatting): [`app/backtest/canonical.py`](../backend/app/backtest/canonical.py). `canonical_json` sorts keys at every level and writes each number one way, so equal values give equal bytes.
  - Hashes use the compact text, and files the same text indented, so two runs can be compared with `diff`.
  - Computed results keep 12 significant digits (`rounded`), which absorbs the last digit of CAGR's power (S7.6). The spec is never rounded: it's saved exactly as it ran.
- [x] Write the run writer (files keyed by run ID for now): [`app/backtest/records.py`](../backend/app/backtest/records.py) builds a run's record and saves it in `DATA_DIR/runs/<run ID>/`, and [`app/runs.py`](../backend/app/runs.py) runs a spec on the store, pinned to a data version: `uv run python -m app.runs <spec.json>`.
  - A record is seven files: `run.json` (the spec, its hash, the data version, the engine version, the git SHA, and each other file's size and SHA-256), `returns.json`, `holdings.json`, `trades.json`, `metrics.json`, `warnings.json`, and `audit.json`.
  - The run ID is the SHA-256 of the spec, the data version, and `ENGINE_VERSION`, now 1.0.0 in [`app/backtest/__init__.py`](../backend/app/backtest/__init__.py). The git SHA is recorded but isn't part of it: the `GIT_SHA` setting, Railway's `RAILWAY_GIT_COMMIT_SHA`, or git's HEAD, with `-dirty` for uncommitted changes.
  - No file has a time of day in it, and a run that read the whole store, instead of a data version, can't be recorded.
  - Saving different results for a run that's already saved raises `RunConflictError`: the engine changed without a new version.
- [x] Build the audit from the access log: [`app/backtest/audit.py`](../backend/app/backtest/audit.py). As each view closes, the loop in [`simulation.py`](../backend/app/backtest/simulation.py) summarizes its access log and drops the rows, so a run never holds millions of them.
  - The audit has an entry for each view the run opened: a decision's, its fill's, and the period's end's.
  - For each table a view read, it has the distinct rows, the earliest and latest `available_at`, and a SHA-256 of every row.
  - It also groups each table's rows by security, company, or series, with the group's newest row's `available_at` and source: for a company's facts, the accession number of the last filing known.
- [x] Write the determinism test: [`tests/test_records.py`](../backend/tests/test_records.py), in CI's `uv run pytest`.
  - `test_the_same_inputs_give_byte_identical_files` runs a spec twice in one process, and `test_two_processes_give_byte_identical_files` in two fresh ones with different hash seeds. Both compare every byte.
  - `test_a_pinned_runs_files_never_change` has a toy run's ID and file hashes written into it, so a laptop and CI's Linux must agree, and a change to results fails until `ENGINE_VERSION` is raised.
  - [`tests/test_audit.py`](../backend/tests/test_audit.py) checks that nothing in an audit was known after its view's time, and that a row known a microsecond after a decision isn't in its audit. [`tests/test_canonical.py`](../backend/tests/test_canonical.py) checks the JSON.

**Progress evidence (2026-11-12):** A run saves everything the story lists, and the same inputs give the same bytes. [`doc/reference/runs.md`](reference/runs.md) has the files, the rules, and the limitations. Measured on the local store (data version 20261111T030742Z):
- **Byte-identical.** The canonical spec from 2020 to 2022, run in two processes with different hash seeds, gave run `9dfedcfa9183…` both times, and `diff -r` found no difference between the two folders. Its metrics are the ones S7.6 measured: a CAGR of 17.2% against SPY's 7.3%, and a Sharpe ratio of 0.77.
- **2010 to 2025.** The whole period took 216 seconds for 192 decisions, with 333 MB of memory at its peak. The folder is 10.9 MB, of which `audit.json` is 8.7 MB: 385 views that read 2,989,428 rows, in 37,377 groups. A decision read 9,208 to 19,686 rows. No table had a row known after its view's time. S7.8 reviews the results themselves.
- **The audit against the store.** At the June 1, 2020 decision, Apple's newest facts came from `0000320193-20-000052`, its 10-Q accepted at 18:03 ET on April 30, which is the latest filing the view gives at that moment. TB3MS came from the May 1 vintage, and Apple's newest bar was April 30's, since 12-1 momentum skips May. The macro table's hash, worked out by hand from its one row, matched.
- **Cost.** Summarizing the access log added about 3 seconds to the 36 decisions of 2020 to 2022, under 10%.
- **Not checked yet.** The pinned hashes were produced on macOS. CI's Linux run on the pull request is the first check that another machine agrees.
- **For S7.8.** `uv run python -m app.runs tests/fixtures/specs/canonical.json` is the run to review. It reported 340 warnings, 337 `missing_signal` and 3 `delisted_exit`, a CAGR of 18.5% against SPY's 13.9%, and a Sharpe ratio of 1.06.
- **For S8.4.** `run_backtest` in `app/runs.py` is the function to call. The deployed server's user can only read the volume, so runs there need a folder it can write to. Files hold UTC times, which the API shows in New York time (D12). At 216 seconds, the whole period needs the background task.
- **For S12.1 and S13.1.** Each audit entry has its view's `knowledge_time` and each table's `latest_available_at`, which is all the timing check compares. A saved run has no creation time or owner, which the registry adds beside the files.

Evidence: `backend/app/backtest/canonical.py`, `backend/app/backtest/audit.py`, `backend/app/backtest/records.py`, `backend/app/runs.py`, `backend/app/backtest/simulation.py`, `doc/reference/runs.md`, `backend/tests/test_canonical.py`, `backend/tests/test_audit.py`, `backend/tests/test_records.py`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #209](https://github.com/nfiasco/Quant-Time-Machine/pull/209)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#36](https://github.com/nfiasco/Quant-Time-Machine/issues/36) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

#### S7.8 Run the canonical example end to end

**Priority:** P0 · **Size:** S · **Sprint:** 4 · **Milestone:** M4 · **Area:** engine · **Depends on:** S7.4, S7.5, S7.6, S7.7, S6.5 · **Reqs:** FR-B1, FR-B6 · **Status:** Done

**Story:** As a team, we want the revenue-growth-plus-momentum question answered by the engine, so that we have a real result to demo and sanity-check.

**Acceptance criteria**

- The canonical spec runs on universe v1 for 2010–2025.
- The team reviews the results and coverage warnings. Expect thin fundamentals in 2010–2011, while XBRL was still phasing in.
- A short write-up doubles as the middle section of the demo script.

**Tasks**

- [x] Run the spec and inspect the results: `uv run python -m app.runs tests/fixtures/specs/canonical.json` on data version 20261111T030742Z gave run `ffe49fd67e83…`, 192 holding periods from January 4, 2010's close to December 31, 2025's.
  - Its metrics, each year against SPY, its 340 warnings by kind, year, and company, and its 2,868 holdings were read from the run's files.
  - The same spec without one filter, or without both, was run for comparison.
- [x] Sanity-check them (benchmark returns match published SPY returns; holdings look plausible): [`test_benchmark_vs_published.py`](../backend/tests/test_benchmark_vs_published.py), a `local_data` test, checks SPY's total return for each calendar year from 2010 to 2025 against the figures Yahoo Finance lists.
  - Every holding had both signals above zero and was a member at its decision, the weights are equal and add up to 1, and each period's returns and costs follow from its holdings and trades.
  - Microsoft's and Apple's signals at the June 1, 2020 decision, and the run's two largest acceleration values, match the companies' filings.
- [x] Write it up: [`doc/research/canonical-backtest.md`](research/canonical-backtest.md) has the result, the warnings, the checks, how far to trust it, and "In the demo", the middle section of the demo script (S15.4).

**Progress evidence (2026-11-15):** The canonical spec ran on universe v1 for 2010 to 2025, and its results are reviewed and written up. Measured on the local store (data version 20261111T030742Z, engine 1.0.0, commit `f3a971c`):
- **The result.** A CAGR of 18.5% against SPY's 13.9%, after costs: $1 became $15.04, against $8.03. The Sharpe ratio was 1.06, the maximum drawdown −22.0%, and the beta 0.94. It beat SPY in 107 months of 192, by 0.34% a month on average, a t-statistic of 2.32, and in 11 years of 16.
- **Most of that is the universe.** Every member at equal weights, with no filters, returned 17.6% a year, 3.7 points more than SPY. The two signals add 0.9 points: 0.05% a month, a t-statistic of 0.37. Either filter alone returned less than none, 17.5% for revenue and 17.1% for momentum. The filters lowered the drawdown, from −27.7%, for ten times the turnover.
- **The benchmark.** SPY's 16 calendar years are each within 0.005 points of the published figure, which is its rounding. The run's 702.63% for SPY compares with 702.69% from compounding the published years.
- **Coverage.** Revenue acceleration had no value for 312 member-decisions of 7,529. 2010 had 17.3% of its own without one and 2011 had 8.6%: thinner than later years, but less than expected. Twelve of 38 members lacked it at the first decision, and three by January 2011. Those three, ExxonMobil (until September 2018), Pioneer, and Goldman Sachs, are 216 of the 312, from how they tag revenue (S5.6), not from XBRL's phase-in. Momentum had no value 25 times, for AbbVie's and PayPal's first year after their spin-offs.
- **Delistings.** Three holdings stopped trading while held, as their acquisitions closed: Celgene, Xilinx, and Pioneer. Each was valued at its last close and sold at the next fill.
- **Concentration.** The portfolio held 4 to 31 stocks, 14.9 on average, and 8 or fewer in 32 months. In 2022 it averaged 7.3 and beat SPY by 26.3 points, with ExxonMobil and Marathon Oil in six of the months.
- **Determinism and the audit.** A second run of the whole period, in a fresh process with another hash seed, gave the same run ID, and `diff -r` found no difference. No table in the audit's 385 views had a row known after its view's time.
- **For S15.2.** The run took 196 seconds with 336 MB of memory at its peak, against NFR-5's target of 60 seconds.
- **For S6.6, S9.6, and S14.4.** A result on universe v1 says more about the 50 companies than about a signal, so the results page should show the unfiltered universe beside a run, or the engine should accept a second benchmark. S14.4's statistics should compare with it as well as with SPY.
- **Not done.** The team's review is this write-up's; nobody else has read it yet. The results page doesn't exist, so the demo section shows the command's report and the files.

Evidence: `doc/research/canonical-backtest.md`, `backend/tests/test_benchmark_vs_published.py`, `backend/tests/fixtures/specs/canonical.json`, `backend/app/runs.py`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #210](https://github.com/nfiasco/Quant-Time-Machine/pull/210)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#144](https://github.com/nfiasco/Quant-Time-Machine/issues/144) · **Parent epic:** [#14](https://github.com/nfiasco/Quant-Time-Machine/issues/14)

### E8. Research API

**Status:** Done · **Stories complete:** 6/6 · **GitHub:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

- **Goal:** expose point-in-time data and backtests over HTTP for the web app, and later for the MCP server.
- **Done when:** all endpoints are documented in OpenAPI, tested, and deployed.
- **Semester:** CISC 498 · **Milestones:** M2–M5

#### S8.1 API conventions

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** api · **Depends on:** S3.1 · **Reqs:** FR-A5, NFR-4 · **Status:** Done

**Story:** As a frontend developer, I want every endpoint to handle time, errors, and versions the same way, so that the client code stays simple.

**Acceptance criteria**

- Routes live under `/v1`.
- `as_of` accepts a date or an ISO timestamp (a bare date means 09:30 ET, and a time without an offset is New York time; D12), and every response echoes `knowledge_time` and `data_version`.
- Errors: 404 for an unknown ticker or series, 422 for invalid input (including a local time that never happened or happened twice), and 200 with `data: null` plus a reason when nothing was known yet.
- CORS allows the frontend origins (local and Vercel).
- The response and error formats follow the contract in [`doc/reference/api-v1.md`](reference/api-v1.md), written for S9.1's demo page and reviewed by the frontend.

**Tasks**

- [x] Write a shared `as_of` parsing dependency
- [x] Add the response envelope and error handlers
- [x] Configure CORS
- [x] Write the tests

**Progress evidence (2026-11-08):** Versioned routing, knowledge-time parsing, envelopes, errors, CORS, documentation, and tests are merged. Evidence: [PR #53](https://github.com/nfiasco/Quant-Time-Machine/pull/53), [PR #54](https://github.com/nfiasco/Quant-Time-Machine/pull/54), [PR #70](https://github.com/nfiasco/Quant-Time-Machine/pull/70), `backend/app/api/knowledge_time.py`, `backend/app/api/conventions.py`, `backend/app/api/errors.py`, `backend/tests/test_api_v1.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#23](https://github.com/nfiasco/Quant-Time-Machine/issues/23) · **Parent epic:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

#### S8.2 As-of data endpoints

**Priority:** P0 · **Size:** M · **Sprint:** 2–3 · **Milestone:** M3 · **Area:** api · **Depends on:** S8.1, S4.4, S5.4, S6.3, S5.7 · **Reqs:** FR-A1 · **Status:** Done

**Story:** As a frontend developer, I want HTTP endpoints for each as-of query, so that the web app can show point-in-time data.

**Acceptance criteria**

- `GET /v1/prices/{ticker}`, `GET /v1/macro/{series_id}` (plus `/revisions`), `GET /v1/filings/{ticker}` (plus `/latest`), and `GET /v1/fundamentals/{ticker}`, each taking `as_of`. Prices, macro, and filings are ready in Sprint 2 for the walking skeleton; fundamentals follow in Sprint 3.
- Tests use FastAPI's test client on fixtures.
- Examples appear in `/docs`.

**Tasks**

- [x] Write the routers and response models for each domain, `GET /v1/fundamentals/{ticker}` included ([`app/api/fundamentals.py`](../backend/app/api/fundamentals.py))
- [x] Write the tests
- [x] Add OpenAPI examples

**Progress evidence (2026-11-08):** Prices, macro/revisions, filings/latest, and fundamentals routes are merged, with test-client coverage and OpenAPI examples. Evidence: [PR #70](https://github.com/nfiasco/Quant-Time-Machine/pull/70), [PR #83](https://github.com/nfiasco/Quant-Time-Machine/pull/83), [PR #89](https://github.com/nfiasco/Quant-Time-Machine/pull/89), `backend/app/api/v1.py`, `doc/reference/api-v1.md`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#24](https://github.com/nfiasco/Quant-Time-Machine/issues/24) · **Parent epic:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

#### S8.3 Knowledge snapshot endpoint

**Priority:** P0 · **Size:** M · **Sprint:** 3 · **Milestone:** M3 · **Area:** api · **Depends on:** S8.2 · **Reqs:** FR-A2, FR-D9 · **Status:** Done

**Story:** As a researcher, I want one call that says what was and wasn't known at a moment, so that the time machine view can explain it.

**Acceptance criteria**

- `GET /v1/snapshot?as_of=…&tickers=AAPL&series=UNRATE` returns a "known" section (latest prices, filings, and macro values with release times) and a "not yet known" section (next filings and later revisions of the values shown) with their future timestamps.
- The "not yet known" section comes from a separate, clearly named function that deliberately looks ahead. The engine and MCP tools can't import it, and a test enforces this.
- It reproduces the June 5, 2020 table in [§2.3](#23-example-june-5-2020-at-930-am-et).

**Tasks**

- [x] Write the snapshot service: [`app/api/snapshot.py`](../backend/app/api/snapshot.py), whose known part reads the request's `PointInTimeView`. Each company also gets its latest revenue quarter and its universes, so every row of the June 5 table is covered.
- [x] Write the separate, teaching-only look-ahead query: [`app/data/look_ahead.py`](../backend/app/data/look_ahead.py). It reads through a view bound to the moment the data version was cut, so the fixtures' 2099 canaries never show. [`tests/test_look_ahead.py`](../backend/tests/test_look_ahead.py) fails if anything in `app/backtest/` imports it, directly or through another module, or if anything but the snapshot route does.
- [x] Add the endpoint and golden test: [`tests/test_api_snapshot.py`](../backend/tests/test_api_snapshot.py) checks every row of the June 5 table in [`time-model.md`](reference/time-model.md#june-5-2020-at-0930-et-1330z), which it reads from the doc

**Progress evidence (2026-11-08):** The snapshot, isolated teaching-only look-ahead path, import guard, and complete June 5 golden table are merged. Evidence: [PR #91](https://github.com/nfiasco/Quant-Time-Machine/pull/91), `backend/app/api/snapshot.py`, `backend/app/data/look_ahead.py`, `backend/tests/test_api_snapshot.py`, `backend/tests/test_look_ahead.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#145](https://github.com/nfiasco/Quant-Time-Machine/issues/145) · **Parent epic:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

#### S8.4 Backtest endpoints

**Priority:** P0 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** api · **Depends on:** S7.7, S8.1 · **Reqs:** FR-A3 · **Status:** Done

**Story:** As a frontend developer, I want to submit a spec and get results back, so that users can run backtests from the browser.

**Acceptance criteria**

- `POST /v1/backtests` validates the spec (422 with field paths on errors) and returns a run ID.
- `GET /v1/backtests/{id}` returns status, metrics, and series, and `GET /v1/backtests/{id}/audit` returns the audit.
- Runs execute synchronously if they're fast enough; otherwise they run as a background task with status polling, without extra infrastructure.

**Tasks**

- [x] Write the endpoints and models: [`app/api/backtests.py`](../backend/app/api/backtests.py), with the contract in [`api-v1.md`](reference/api-v1.md#backtests).
  - `POST /v1/backtests` answers with the run's ID at once: 202 when it's queued or already in progress, and 200 when that run is already saved, since a run ID names its inputs.
  - A 422 names each field by its path in the spec, with the spec's own sentences (`parse_spec`). It also covers what the engine can refuse before it reads any data, such as value weights or a period with no decision: `check_runnable` in [`simulation.py`](../backend/app/backtest/simulation.py).
  - `GET /v1/backtests/{run_id}` has the status, the progress, the spec as it runs, the versions, and once the run has succeeded, its metrics, holding periods, equity curve, and warnings.
  - `GET /v1/backtests/{run_id}/audit` has what each view read, for every decision or one (`?decision=2020-06-01`). `/holdings` and `/trades` serve those files the same way, for S9.6's tables.
  - Times are in New York time (D12), internal security IDs are left out of holdings, trades, and warnings, and no response holds a price (D2).
- [x] Add background execution if needed: [`app/run_queue.py`](../backend/app/run_queue.py). It's needed: the whole canonical period takes over three minutes.
  - One worker thread in the API's process runs one spec at a time, with up to five waiting. A sixth gets a 503 `runs_unavailable`. There's no broker and no second process.
  - A run's status is a job file, `DATA_DIR/runs/_jobs/<run ID>.json`, so the run's own files stay free of clocks (S7.7). A saved run has succeeded with or without one, so runs saved by `python -m app.runs` are served too.
  - `simulate` takes an optional `on_decision` hook, which the queue uses to report decisions done out of the total. It doesn't change a result, so `ENGINE_VERSION` stays 1.0.0, and the pinned-hash test agrees.
  - `execute(run_id, settings)` is a plain function that reads a job, runs it, and writes how it ended, so a task queue could call it on a host without background threads ([hosting](reference/hosting.md)).
- [x] Write the tests: [`tests/test_api_backtests.py`](../backend/tests/test_api_backtests.py) and [`tests/test_run_queue.py`](../backend/tests/test_run_queue.py), on the toy market, in CI's `uv run pytest`.
  - A submitted run's result equals its saved files, with the same instants in New York time, and no toy price in any response.
  - 422s for the spec's rules and the engine's, with their field paths, and nothing queued.
  - A run held in progress reports its progress, isn't queued twice, and fills the queue at five waiting.
  - A failed run says what's wrong with the spec, or only that the problem is ours, and can be submitted again.
  - The response models carry every field of the engine's records but internal IDs, so a new field can't be missed.
- [x] Mark interrupted background runs failed after restart, and set Railway CPU/memory limits from real run measurements (deployment follow-up from S15.1)
  - Done: as the server starts, `RunQueue.recover()` marks every job still `queued` or `running` as failed, with "The server restarted before this run finished. Submit it again." It runs from the app's lifespan in [`app/main.py`](../backend/app/main.py), so building an app in a test can't fail a run a server has going.
  - Done 2026-11-29: `/data/runs` on the deployed volume belongs to the server's user, so the deployed API takes runs ([`hosting.md`](reference/hosting.md#next-steps)).
  - Done 2026-11-29: limits of 4 vCPU and 2 GB, above the host's measured peak in a canonical run, 3.26 vCPU and 0.44 GB ([`hosting.md`](reference/hosting.md#settings)).

**Progress evidence (2026-11-15):** The endpoints run a submitted spec in the background and serve its status, results, and audit. Checked against a local server on the real store (data version 20261111T030742Z):
- **A saved run answers at once.** Submitting the canonical spec for 2010 to 2025 answered 200 with run `ffe49fd67e83…`, S7.8's, and its result has the same CAGR of 18.5% against SPY's 13.9%, a Sharpe ratio of 1.06, and 340 warnings.
- **A new run goes in the background.** The same spec for 2020 to 2022 answered 202 with run `9dfedcfa9183…`, the ID S7.7 measured. Polling showed `running` with 6, 10, 13, and on to 34 of 36 decisions, then `succeeded` after 36 seconds, with a CAGR of 17.2% against 7.3%. While it ran, `/health` answered in 1 to 5 ms, and the polls in 2 to 61 ms.
- **The audit by decision.** `?decision=2020-06-01` gave two views in 29 KB. The decision's read 17,732 rows, and Apple's newest facts came from `0000320193-20-000052`, known at 18:03 ET on April 30, as in S7.7. The whole audit is 1.1 MB for that run and 5.9 MB for 2010 to 2025, which took 0.1 seconds to serve.
- **A restart.** Stopping the server 5 decisions into a 48-decision run and starting it again left that run `failed` with the restart sentence, no result, and no half-written folder.
- **Refusals.** Value weights answered 422 naming `portfolio.weighting`, and an unknown ID 404.
- **Not done.** The Railway steps above, so the deployed API can't take a run yet. Nothing was changed on Railway.
- **Not built.** Listing runs, and tying a run to a user, wait for S13.1 and S16.5. Nobody signs in to submit one (S16.4), so the queue's limit of one running and five waiting is the only guard.
- **For S9.5.** Any 2xx from `POST /v1/backtests` means "read the run": poll `GET /v1/backtests/{run_id}` every few seconds until `status` is `succeeded` or `failed`, and show `progress`. A 422's `details[].field` uses the builder's own paths, such as `costs.bps_per_trade`. The TypeScript types are in [`api-v1.md`](reference/api-v1.md#typescript-types), and `runs_unavailable` joins the error codes.
- **For S9.6.** The equity curve, and the drawdown drawn from it, are in `result.equity_curve`. The assumptions are in `spec` and `data_version`, the warnings in `result.warnings`, the holdings at each rebalance at `/holdings?decision=`, and the audit drill-down at `/audit?decision=`. The run ID in the path is the permanent link. In the audit, a group of price bars is keyed by our own security ID, not a ticker.
- **For S10.4.** `RunQueue.submit` and `RunQueue.get` are what `run_backtest(spec)` and `get_backtest_result(run_id)` need.

Evidence: `backend/app/api/backtests.py`, `backend/app/run_queue.py`, `backend/app/runs.py`, `backend/app/backtest/simulation.py`, `backend/app/main.py`, `backend/app/api/examples.py`, `backend/app/api/errors.py`, `doc/reference/api-v1.md`, `doc/reference/runs.md`, `doc/reference/hosting.md`, `backend/tests/test_api_backtests.py`, `backend/tests/test_run_queue.py`, `backend/tests/test_simulation.py`.

**Progress evidence (2026-11-29):** The deployed API takes runs. `/data/runs` on its volume now belongs to the server's user, and its store is data version 20261111T030742Z, uploaded with `upload_store.sh`.
- **The canonical spec on the host.** Submitted to <https://quant-time-machine-api.up.railway.app>, it answered 202 with run `40365a9a…`, the laptop's ID, and succeeded in 368 seconds, about 1.9 times the laptop's time. Its eight result files have the laptop's SHA-256s, from Railway's Linux build; only `run.json` differs, by the git SHA it records. Submitted again, it answers 200 from the saved run in 0.15 seconds.
- **A deploy stops a run.** The first attempt failed three minutes in, when the merge of #219 redeployed the API: the server marked it failed as it started, with the restart sentence, and it succeeded when submitted again.
- **The live site.** The web app's page for the run shows its results from the deployed API, with Apple's row at June 1, 2020 answering T5.
- **The limits.** Railway's metrics peaked at 3.26 vCPU and 0.44 GB during the run, against Hobby's 8 vCPU and 8 GB, so the service's limits are now 4 vCPU and 2 GB, set with no redeploy.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #211](https://github.com/nfiasco/Quant-Time-Machine/pull/211), [PR #220](https://github.com/nfiasco/Quant-Time-Machine/pull/220)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#25](https://github.com/nfiasco/Quant-Time-Machine/issues/25) · **Parent epic:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

#### S8.5 Catalog endpoints

**Priority:** P0 · **Size:** S · **Sprint:** 3 · **Milestone:** M3 · **Area:** api · **Depends on:** S8.1 · **Reqs:** FR-A4 · **Status:** Done

**Story:** As a frontend developer, I want lists of available series, companies, and signals, so that forms and search boxes offer only valid choices.

**Acceptance criteria**

- `GET /v1/catalog/series`, `/v1/catalog/companies`, and `/v1/catalog/signals`, where signals include their parameter schemas.
- Coverage dates are included.

**Tasks**

- [x] Write the endpoints and tests: [`app/api/catalog.py`](../backend/app/api/catalog.py) and [`tests/test_api_catalog.py`](../backend/tests/test_api_catalog.py). Series and companies are as known at `as_of`, with coverage dates from the store. Signals come from the spec's models (S7.1) and take no `as_of`.

**Progress evidence (2026-11-08):** Series, companies, coverage dates, and signal schemas are served by merged and tested catalog endpoints. Evidence: [PR #90](https://github.com/nfiasco/Quant-Time-Machine/pull/90), `backend/app/api/catalog.py`, `backend/tests/test_api_catalog.py`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#146](https://github.com/nfiasco/Quant-Time-Machine/issues/146) · **Parent epic:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

#### S8.6 Typed client and response caching

**Priority:** P2 · **Size:** S · **Sprint:** 5 · **Milestone:** M5 · **Area:** api · **Depends on:** S8.2 · **Reqs:** NFR-5 · **Status:** Done

**Story:** As a developer, I want generated TypeScript types and cached as-of responses, so that the frontend stays in sync with the API and repeated queries are fast.

**Acceptance criteria**

- TypeScript types are generated from the OpenAPI schema by an npm script (for example, with `openapi-typescript`).
- As-of responses are cached by query, knowledge time, and data version, since they never change for a given data version.

**Tasks**

- [x] Add the type generation script: `npm run api:types` turns the committed OpenAPI schema, [`openapi.json`](reference/openapi.json), into `frontend/lib/api/schema.ts`. The frontend's type names, its API functions' return types, and the experiment spec's types come from it ([TypeScript types](reference/api-v1.md#typescript-types)). A backend test keeps the schema current, and CI's `npm run api:types:check` the generated file
- [x] Add cache headers (ETag) or an in-process cache: both. The API keeps each as-of 200 in memory for the store's newest data version, by path, query, and knowledge time, and starts over at a new data version. Cached answers carry an ETag, so a matching `If-None-Match` gets a 304 ([caching](reference/api-v1.md#caching))

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**Progress evidence (2026-11-19):** The frontend's API types are generated, and repeated as-of queries skip the store. Measured on the local store (data version 20261111T030742Z), inside the process:

- **Repeats are fast.** A repeated snapshot of AAPL, TSLA, UNRATE, and FEDFUNDS took 188 ms before and 0.7 ms now, and the catalogs 11 to 25 ms before and 0.6 ms now. A first request costs what it did: 189 ms against 194 ms.
- **Cached by query, knowledge time, and data version.** Equivalent `as_of` values share an answer, and an earlier moment never gets a later one: at 08:00 on June 5, 2020, the unemployment rate is still April's. A new data version starts the cache over. A store without a data version, errors, `/v1/catalog/signals`, and the backtest endpoints aren't cached. `tests/test_api_cache.py` checks each, and that all 17 documented as-of requests are cached.
- **The hand-written types hadn't drifted far.** The frontend compiled against the generated types unchanged. The error codes gained `runs_unavailable`, and the spec's `delisting.assumed_return` became optional, as the engine defaults it to 0. A type test fails the build if `GetResponse` stops resolving to a route's body.
- **One source.** The API contract's 350-line copy of the types is now a pointer, and the backend test that read the builder's types as text gave way to the generated chain: the models, `openapi.json`, `schema.ts`, then `next build`.
- **Not done.** Nobody else has reviewed it yet. Production isn't measured, and a first request there is as slow as before (a 723 ms snapshot in the D4 benchmark), so NFR-5's lookup target still needs S15.2. Request parameters aren't typed yet, only responses.

Evidence: `backend/app/api/cache.py`, `backend/app/api/openapi.py`, `doc/reference/openapi.json`, `frontend/lib/api/schema.ts`, `frontend/lib/api/types.ts`, `backend/tests/test_api_cache.py`, `backend/tests/test_openapi.py`, `frontend/lib/api/types.test.ts`, [caching](reference/api-v1.md#caching).

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #215](https://github.com/nfiasco/Quant-Time-Machine/pull/215)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#147](https://github.com/nfiasco/Quant-Time-Machine/issues/147) · **Parent epic:** [#102](https://github.com/nfiasco/Quant-Time-Machine/issues/102)

### E9. Web interface v1

**Status:** In progress · **Stories complete:** 7/8 · **GitHub:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

- **Goal:** make point-in-time research visible and usable without writing code.
- **Done when:** the Time Machine explorer, backtest builder, and results pages are deployed and working against the deployed API.
- **Semester:** CISC 498 · **Milestones:** M2–M5

Next.js 16 has breaking changes from older versions. Check the docs bundled in `frontend/node_modules/next/dist/docs/` before using an API (see `frontend/AGENTS.md`).

#### S9.1 App shell and API client

**Priority:** P0 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** web · **Depends on:** S1.5 · **Reqs:** FR-W1 · **Status:** Done

**Story:** As a user, I want consistent navigation and clear loading and error states, so that the app feels like one product.

**Acceptance criteria**

- A layout with navigation to Time Machine, Backtests, and Methodology.
- One API client helper reads `NEXT_PUBLIC_API_URL`.
- Shared loading, empty, and error states.
- A bare page shows the June 5, 2020 as-of results from the API (the M2 exit criterion).

**Tasks**

- [x] Build the layout and navigation
- [x] Write the API helper and error handling
- [x] Add shared loading, empty, and error states and the dashboard API health check
- [x] Build the live M2 June 5 data page, completing the integration through S9.2

**Progress evidence (2026-11-09):** The app shell, navigation, API helper, dashboard health check, and shared states are merged. The live June 5 data page arrives with the Time Machine explorer (S9.2), in review: `/time-machine?as_of=2020-06-05T09:30&tickers=AAPL,TSLA&series=UNRATE,FEDFUNDS` shows the June 5, 2020 as-of results from the API. Evidence: [PR #51](https://github.com/nfiasco/Quant-Time-Machine/pull/51), [PR #52](https://github.com/nfiasco/Quant-Time-Machine/pull/52), [PR #93](https://github.com/nfiasco/Quant-Time-Machine/pull/93), `frontend/components/layout/app-sidebar.tsx`, `frontend/lib/api/client.ts`, `frontend/app/(app)/loading.tsx`, `frontend/app/(app)/error.tsx`.

**Completion (2026-11-10):** [PR #196](https://github.com/nfiasco/Quant-Time-Machine/pull/196) merged the live explorer, which shows June 5, 2020's as-of results from the API, and closed the issue.

**Verified contributors (2026-11-16):** [ariudel](https://github.com/ariudel) built the shell and dashboard ([PR #51](https://github.com/nfiasco/Quant-Time-Machine/pull/51)); [nfiasco](https://github.com/nfiasco) built the live page ([PR #196](https://github.com/nfiasco/Quant-Time-Machine/pull/196)).

**GitHub:** [#148](https://github.com/nfiasco/Quant-Time-Machine/issues/148) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.2 Time Machine explorer

**Priority:** P0 · **Size:** L · **Sprint:** 3 · **Milestone:** M3 · **Area:** web · **Depends on:** S8.3, S9.1 · **Reqs:** FR-W1, FR-D9 · **Status:** Done

**Story:** As a student researcher, I want to pick a moment and see what was known and what wasn't, so that I understand look-ahead bias concretely.

**Acceptance criteria**

- Pick a date and time (default 09:30 ET), tickers, and series.
- "Known" shows the last close, the latest 10-K, 10-Q, and 8-K with acceptance times and links, and the latest macro values with release times.
- "Not yet known" shows upcoming filings and later revisions, clearly marked.
- It reproduces [§2.3](#23-example-june-5-2020-at-930-am-et), and the URL holds the state so views can be shared.

**Tasks**

- [x] Add the explorer route with knowledge-time URL parsing and display
- [x] Build date/time controls, ticker search, and the series picker
- [x] Render known and not-yet-known sections from `/v1/snapshot`
- [x] Keep the complete form state in shareable URL parameters
- [x] Add snapshot-specific empty and error states

**Progress evidence (2026-11-09):** The explorer renders live snapshots from `/v1/snapshot`: date and time controls, a ticker search over the universe on the chosen date with free entry, a series picker, and one knowledge horizon per company and series. The URL holds the whole view, and the page has empty, invalid-link, API-error, and unreachable-API states. Unit tests (Vitest, now in CI) cover the URL rules and show that a record dated after the knowledge time can't land on the known side. Evidence: `frontend/app/(app)/time-machine/page.tsx`, `frontend/features/time-machine/`, `frontend/features/time-machine/snapshot-events.test.ts`. Earlier work: [PR #51](https://github.com/nfiasco/Quant-Time-Machine/pull/51), [PR #92](https://github.com/nfiasco/Quant-Time-Machine/pull/92).

**Completion (2026-11-10):** Merged in [PR #196](https://github.com/nfiasco/Quant-Time-Machine/pull/196), which closed the issue.

**Verified contributors (2026-11-16):** [nfiasco](https://github.com/nfiasco).

**GitHub:** [#35](https://github.com/nfiasco/Quant-Time-Machine/issues/35) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.3 Macro revision viewer

**Priority:** P1 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** web · **Depends on:** S4.5, S9.1 · **Reqs:** FR-W2 · **Status:** Done

**Story:** As a student researcher, I want to see how a data point changed across releases, so that I appreciate why vintages matter.

**Acceptance criteria**

- Choose a series and an observation period, and a chart and table show each published value over time.
- The value that was visible at the Time Machine's current moment is highlighted.
- It works for January 1990 UNRATE.

**Tasks**

- [x] Draw the chart: hand-drawn SVG in [`revision-chart.tsx`](../frontend/features/revisions/revision-chart.tsx), not Recharts as D8 chose for every chart. Moving it to Recharts is a follow-up.
- [x] Build the chart and table: `frontend/app/(app)/revisions/page.tsx`
- [x] Link to it from the Time Machine: each series links to every published value of its latest period ([`revisions-link.ts`](../frontend/lib/revisions-link.ts))

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**Completion evidence (2026-12-05):** [PR #221](https://github.com/nfiasco/Quant-Time-Machine/pull/221) adds `/revisions`: pick a series and an observation period, and a chart and a table show every published value, with the value visible at the Time Machine's moment ringed. Each series in the Time Machine links to it ("See every published value of May 2020"). On the live site, January 1990 UNRATE shows its two versions: 5.3%, visible on March 1, 1990, and 5.4% from March 8, 1996. The chart is hand-drawn SVG rather than the Recharts that D8 chose for every chart.

**Verified contributors (2026-12-05):** [ariudel](https://github.com/ariudel) built the viewer: its chart, its table, and its link from the Time Machine. [nfiasco](https://github.com/nfiasco) fixed regressions before the merge ([PR #221](https://github.com/nfiasco/Quant-Time-Machine/pull/221)). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#149](https://github.com/nfiasco/Quant-Time-Machine/issues/149) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.4 Company filing timeline

**Priority:** P2 · **Size:** M · **Sprint:** 5 · **Milestone:** M5 · **Area:** web · **Depends on:** S8.2 · **Reqs:** FR-W3 · **Status:** Done

**Story:** As a student researcher, I want to see the gap between a quarter's end and its filing, so that I understand why period dates can't stand in for publication dates.

**Acceptance criteria**

- A timeline shows fiscal period ends against acceptance times, with amendments flagged.
- The reporting lag is shown for each filing (for example, "published 34 days after quarter end").

**Tasks**

- [x] Build the timeline component: [`timeline-chart.tsx`](../frontend/features/filings/timeline-chart.tsx), with Recharts through shadcn's `chart` (D8). Each 10-K and 10-Q is a row, newest first, from its period end (a hollow square) to EDGAR's acceptance (a filled mark), with its form and lag beside it. Rows come two years at a time, with T marked.
  - Amendments are flagged three ways:
    - a diamond and a dotted line on the chart
    - an "Amendment" badge in the table
    - notes that link each one to its original and back ("Amends the 10-K accepted Oct 27, 2009, 4:18 PM ET")

    An amendment carries its original's period, so it's drawn just above it ([`timeline.ts`](../frontend/features/filings/timeline.ts)).
  - The page asks `GET /v1/filings/{ticker}` once per family (10-K and 10-Q, with amendments) at T, which is now unless `as_of` says otherwise. `until` picks the two years drawn, and Earlier and Later move it without changing T: most tickers aren't known before 2005, so moving T back would end in a 404.
  - Every company in the Time Machine links to its filing timeline at the same T.
- [x] Calculate the lag: calendar days from `period_of_report` to the ET date of `available_at` ([`timeline.ts`](../frontend/features/filings/timeline.ts)). It shows in each row's notes ("Published 33 days after the quarter ended"), and as the median and range per family over every filing known at T ([`lags.ts`](../frontend/features/filings/lags.ts)).
  - A period of report on or after the day of acceptance is an EDGAR quirk, found in 19 filings, such as NVIDIA's 2007–2008 10-Qs. Such a filing has no lag: it's left out of the medians, with a note.
  - The API's contract now says what `period_of_report` is, and documents a filing history with its amendments ([api-v1.md](reference/api-v1.md#a-filings-period-and-amendments)). These are two examples the backend replays against its fixtures, which the frontend's tests use.

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**Progress evidence (2026-11-29):** The filing timeline is live at `/filings`. Checked in the browser against a local API on the real store (data version 20261111T030742Z):

- **Apple now.**
  - 134 10-Ks and 10-Qs since 1993:
    - the 98 10-Qs became public a median of 33 days after their quarters ended (24 to 181)
    - the 32 10-Ks a median of 36 days after their fiscal years ended (30 to 90)
    - the 4 amendments 30 to 121 days after their periods ended
  - The two years before T show seven filings, each published 34 days after its period ended and accepted at about 6:01 AM ET, with T at the right.
- **An amendment beside its original.**
  - At `as_of=2010-02-01`, Apple's FY2009 10-K/A sits above its 10-K. The 10-K/A was accepted at 4:25 PM ET on January 25, 2010, 121 days after the fiscal year ended; the 10-K came 31 days after.
  - The 10-Q/A for the quarter ended March 28, 2009 (30 days) sits above its 10-Q (26 days).
  - Each row's notes name the other.
  - At `as_of=2007-01-01`, NVIDIA's 2006 restatement shows a 10-Q 122 days after its quarter ended, a 10-Q/A after 213 days, and a 10-K/A after 304.
- **Lags that can't be measured, and assumed times.**
  - At `as_of=2009-01-01`, five of NVIDIA's eight filings give their own acceptance date as their period of report. They say so and stay out of the medians.
  - Apple's 1997–1998 filings have only a date from EDGAR, so each says its time is assumed: the end of that day.
- **States.**
  - SPY gives the API's two reasons.
  - Facebook gives the 404 sentence by the company field at May 17, 2012; at May 21, nothing filed yet; at August 15, one 10-Q and the 10-K's reason.
  - Celgene at the default T gives the 404, with a hint to choose an earlier moment; at November 1, 2019, it gives its timeline.
  - A list of tickers, a moment after now, and a time zone in `as_of` each make an invalid link. An unreadable `until` falls back to the default window, with a note.
- **Windows and the Time Machine.**
  - Earlier and Later keep T and the scroll position, and skip empty windows. A window before T says T is after it.
  - From the Time Machine's June 5, 2020 view, Apple's "Filing timeline" opens at T = 9:30 AM ET that day, with the April 30 10-Q (33 days) on top, and Back returns.
- **Layout.**
  - 375, 768, and 1280 px wide, in dark and light, with no sideways scrolling of the page.
  - On a phone, the chart scrolls in its own region and opens at the newest end; the table scrolls in its own container.
  - No console errors.
- **Tests.**
  - 311 Vitest tests, 59 of them new, on the API's documented filing examples. They cover:
    - the lags and their order, and amendments linked both ways
    - a 10-K405 in the 10-K family, with its assumed time
    - the windows and their links, and the chart's axis and T
    - the medians and their wording
    - a filing accepted after T, left out
  - 1,321 backend tests, 5 of them new: the two new examples replay against the fixtures and are cached like every documented as-of request, and a test pins that an amendment carries its original's period.
  - `npm run lint`, `format:check`, `api:types:check`, and `build` pass, as do ruff's checks.
- **Not done.**
  - Nobody else has reviewed it, and it was checked only against a local API.
  - The company picker suggests the universe at the page's T, not at a date being typed, though any ticker can be typed.
  - 8-Ks aren't drawn, including the earnings releases that come before a 10-Q.
  - Three features now have their own copy of the API-failure messages; sharing them is left for later.

Evidence:
- `frontend/features/filings/`: `timeline.ts`, `lags.ts`, `params.ts`, `timeline-chart.tsx`, `timeline-marks.tsx`, `timeline-card.tsx`, `filings-table.tsx`, `lag-summary.tsx`, `filings-results.tsx`, `filings-form.tsx`, `company-picker.tsx`, `window-nav.tsx`, and their tests
- `frontend/app/(app)/filings/page.tsx`, `frontend/lib/filings.ts`, `frontend/lib/companies.ts`, `frontend/lib/api/filings.ts`, `frontend/lib/time.ts`, `frontend/features/time-machine/snapshot-results.tsx`
- `backend/app/api/examples.py`, `backend/app/api/filings.py`, `backend/tests/test_api_filings.py`, `doc/reference/api-v1.md`

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #219](https://github.com/nfiasco/Quant-Time-Machine/pull/219)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#150](https://github.com/nfiasco/Quant-Time-Machine/issues/150) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.5 Backtest builder

**Priority:** P0 · **Size:** L · **Sprint:** 5 · **Milestone:** M5 · **Area:** web · **Depends on:** S8.4, S8.5 · **Reqs:** FR-W4 · **Status:** Done

**Story:** As a researcher, I want to build a backtest with a form, so that I can test ideas without code, before the AI assistant exists.

**Acceptance criteria**

- Choose the universe, period, rebalance frequency, signals and their parameters, filters, weighting, benchmark, and costs.
- The canonical example is a one-click preset.
- Validation errors from the API appear next to the right fields.
- Submitting starts a run and shows its progress.

**Tasks**

- [x] Build initial period, schedule, weighting, benchmark, and cost controls with a spec preview
- [x] Add the canonical preset
- [x] Display client-side field validation errors
- [x] Load catalogs and add editable universe, signal parameters, and filters: the page loads `GET /v1/catalog/signals` and `/v1/catalog/series` on the server, and each signal's fields come from its kind's JSON Schema in the catalog ([`signal-kinds.ts`](../frontend/features/backtests/signal-kinds.ts)), so a signal added to the engine shows up with no change to the frontend.
  - The form edits a draft rather than a spec ([`draft.ts`](../frontend/features/backtests/draft.ts)). Rows keep their place while a signal's ID changes, so filters and the ranking follow a renamed signal, and a removed one leaves them for the user to fix. A signal's ID follows its parameters (`mom_12_1`, `unrate_chg_3`) until it's typed.
  - The portfolio holds everything that passes or one end of a ranking, long only or long-short. Value weights are listed but disabled, since the engine refuses them, and the universe is universe v1, the only one (D3).
  - The form checks signal IDs, each parameter against its schema, the filters, the ranking, and long-short without a ranking ([`validation.ts`](../frontend/features/backtests/validation.ts)). Rules between parameters, such as momentum's skip below its lookback, are left to the API.
- [x] Display API validation errors beside the affected fields: a 422's `details` land at the field or section their path names, or else its nearest enclosing section, and anything with no place in the form, such as `spec`, in its alert ([`field-errors.ts`](../frontend/features/backtests/field-errors.ts)). An edit clears its section's old messages, and focus moves to the first problem.
- [x] Submit runs and poll for status after S8.4: a Server Action posts the spec and opens the run's page, `/backtests/<run_id>` ([`actions.ts`](../frontend/features/backtests/actions.ts)).
  - The page reads the run on the server and refreshes itself every 2 seconds while it's queued or running, with the decisions done on a progress bar ([`run-view.tsx`](../frontend/features/backtests/run-view.tsx)). It refreshes with `router.refresh()` rather than polling the action, as Next 16's docs advise, and pauses while the tab is hidden.
  - A failed run shows the API's sentence, with "Run it again" and "Edit and run again", which opens the builder on the run's spec (`/backtests/new?from=<run_id>`). A finished one shows its headline metrics, its spec, and what it ran on.

**Progress evidence (2026-11-08):** The initial form, canonical preset, client validation, and spec preview are merged. Universe/signals/filters come from the preset; the Run button is disabled. Catalog controls, API errors, submission, and polling remain open. Evidence: [PR #94](https://github.com/nfiasco/Quant-Time-Machine/pull/94), `frontend/features/backtests/backtest-builder.tsx`, `frontend/features/backtests/presets.ts`, `frontend/features/backtests/validation.ts`.

**Progress evidence (2026-11-19):** The builder edits every part of the spec, shows the API's errors beside their fields, and runs what it builds. Checked in the browser against a local API on the real store (data version 20261111T030742Z, engine 1.1.0):

- **The canonical preset opens its saved run at once.** Run answered 200, and the page showed run `40365a9a819b…`: a CAGR of 18.5% against SPY's 13.9%, a Sharpe ratio of 1.06, and 340 warnings, as in S6.7's rerun.
- **The evaluation plan's T6.** "Edit and run again" with 2020 to 2022 at 25 bps answered 202 with run `e739396c55d7…`. The page moved from 2 to 16 to 25 of 36 decisions by itself, and after 36 seconds showed a CAGR of 15.9% against SPY's 7.3%, down from 17.2% at 10 bps ([api-v1.md's run](reference/api-v1.md#get-v1backtestsrun_id)). It read the run 19 times and stopped once the run had finished.
- **The API's errors beside their fields.** A momentum skip of 12 months, as long as its lookback, came back at `signals.mom_12_12.skip_months`; costs of 6,000 bps at `costs.bps_per_trade`; and January 15 to 20, 2020, which has no decision, at `period`. Focus moved to each, and editing the field cleared its message.
- **The form's own checks.** A blank name, a filter whose signal was removed, and long-short without a ranking each showed beside its field, nothing was sent, and focus moved to the first. Choosing long-short turns the ranking on, and a macro change can't be chosen to rank by.
- **Failures.** A benchmark of `NOPE` was queued and failed with the API's sentence, and "Run it again" queued it again. With the API stopped, Run said nothing answered, the builder showed its signals read-only with a retry, and a run's page kept trying until the API was back, then showed the run.
- **Layout.** 375, 768, 1024, and 1280 px wide, in dark and light, with no sideways scrolling. The preview sits beside the form from 1280 px.
- **Tests.** 151 Vitest tests, 53 of them new: the canonical preset round-trips through the draft, IDs follow their parameters, filters follow a renamed signal, the API's documented 422 lands on `benchmark` and `costs`, and run states come from api-v1.md's examples. `npm run lint`, `format:check`, `api:types:check`, and `build` pass.
- **Not done.** Nobody else has reviewed it yet, and it was checked only against a local API: the deployed API can't take a run until `/data/runs` is writable there (S8.4). *Nov 29:* the deployed API now takes runs (S8.4). Runs aren't listed or saved to an account (S13.1, S16.5), and the run page's charts, holdings, warnings, and audit are S9.6's. The canonical example is still the only preset.

Evidence: `frontend/features/backtests/` (`backtest-builder.tsx`, `signal-fields.tsx`, `filter-fields.tsx`, `portfolio-fields.tsx`, `draft.ts`, `signal-kinds.ts`, `validation.ts`, `field-errors.ts`, `actions.ts`, `run-view.tsx`, `run-status.ts`, `run-refresher.tsx`, and their tests), `frontend/app/(app)/backtests/new/page.tsx`, `frontend/app/(app)/backtests/[runId]/page.tsx`, `frontend/lib/api/backtests.ts`, `frontend/lib/api/catalog.ts`, `frontend/lib/api/types.ts`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #94](https://github.com/nfiasco/Quant-Time-Machine/pull/94), [PR #217](https://github.com/nfiasco/Quant-Time-Machine/pull/217)), and every task is checked.

**Verified contributors (2026-12-05):** [jacobchacko05](https://github.com/jacobchacko05) built the first form with client-side validation ([PR #94](https://github.com/nfiasco/Quant-Time-Machine/pull/94)); [nfiasco](https://github.com/nfiasco) connected it to the catalogs and made it run backtests, with a page for each run ([PR #217](https://github.com/nfiasco/Quant-Time-Machine/pull/217)). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#33](https://github.com/nfiasco/Quant-Time-Machine/issues/33) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.6 Backtest results page

**Priority:** P0 · **Size:** L · **Sprint:** 5 · **Milestone:** M5 · **Area:** web · **Depends on:** S8.4 · **Reqs:** FR-W5, NFR-3 · **Status:** Done

**Story:** As a researcher, I want clear results with the evidence behind them, so that I can trust, or question, the outcome.

**Acceptance criteria**

- Equity curve against the benchmark, drawdown chart, metrics table, and holdings at each rebalance.
- Assumptions (decision time, fill rule, costs, data version) and warnings (coverage, delistings) are shown prominently.
- Audit drill-down: pick a rebalance date to see every input used, with its `available_at`.
- Each run has a permanent link by run ID.

**Tasks**

- [x] Build the charts with the library chosen in D8: Recharts, through shadcn's `chart` ([`result-charts.tsx`](../frontend/features/backtests/result-charts.tsx)). D8 is decided below.
  - The growth of $1 beside the benchmark, and both drawdowns, drawn from the API's equity curve ([`equity.ts`](../frontend/features/backtests/equity.ts)). The benchmark's drawdown comes from its curve too, as api-v1.md says.
  - The strategy is a solid line and the benchmark a dashed one, so they differ by more than color, and the rebalance shown below is marked T. The same numbers are in a sentence and in a table of all 193 closes, each date linking to its rebalance.
- [x] Build the metrics and holdings tables: every metric, after costs, beside the benchmark's where there is one, with what it measures ([`metric-rows.ts`](../frontend/features/backtests/metric-rows.ts)).
  - Each rebalance lists every member of the universe, held or not and why: its weight, every signal's value, its return over the period, and the newest filing its decision read ([`members.ts`](../frontend/features/backtests/members.ts)). Its trades are beside them.
- [x] Build the assumptions and warnings panel: the spec's decision time, fill rule, costs, delisting return, benchmark, and universe, the data version, and what every run assumes ([`assumptions.ts`](../frontend/features/backtests/assumptions.ts)). Then the warnings by kind, each linking to its rebalance, and the coverage report from S6.7 ([`warnings.ts`](../frontend/features/backtests/warnings.ts)).
- [x] Build the audit drill-down: `?decision=2020-06-01`, the API's own name, picks the rebalance ([`decisions.ts`](../frontend/features/backtests/decisions.ts)). Each view it opened shows its knowledge time T in the Time Machine's label and every table it read, with when its earliest and newest rows became public and each company's or series' newest source one step away ([`audit.ts`](../frontend/features/backtests/audit.ts)). A row dated after T would show as a leak, which a test checks.
- [x] Save every member's signals at each decision, for eval task T5 (why June 1, 2020's decision didn't buy Apple): only held members carried their signals. Every run now saves [`members.json`](reference/runs.md#the-members-record) (record version 3), and `GET /v1/backtests/{run_id}/members?decision=` serves it ([api-v1.md](reference/api-v1.md#get-v1backtestsrun_idmembers)).
  - Each member's outcome is checked in the loop's order: held, a filter it failed, a signal it lacked and why, outside the ranking, or chosen but not traded ([`members.py`](../backend/app/backtest/members.py)).
  - The engine version and every run ID stay the same: no result changed. Saving a run again on its data version adds the file to an older folder, and the API serves `null` for one without it.
- [x] Add the permalink: `/backtests/<run_id>`, which the builder opens when a run is submitted (S9.5)

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**Progress evidence (2026-11-19):** S9.5 built the page this story fills out. `/backtests/<run_id>` reads the run on the server and refreshes until it has finished; then it shows the headline metrics (CAGR and total return beside the benchmark's, the Sharpe ratio, and the max drawdown), the warnings' count, the spec, and what the run ran on: its ID, data version, engine version, code, and times in ET. The run ID in the path is the permanent link. The charts, the metrics table, the holdings, the assumptions and warnings panel, and the audit drill-down remain. Evidence: `frontend/app/(app)/backtests/[runId]/page.tsx`, `frontend/features/backtests/run-view.tsx`, `frontend/features/backtests/run-status.ts`.

**Progress evidence (2026-11-24):** A succeeded run's page is its results. Checked in the browser against a local API on the real store (data version 20261111T030742Z, engine 1.1.0):

- **The canonical run.** Run `40365a9a…` shows a CAGR of 18.5% against SPY's 13.9%, $1 grown to $15.04 against $8.03, and maximum drawdowns of −22.0% and −23.8%, both at the April 1, 2020 close. The hit rate is 55.7%, 107 of 192 months, and the t-statistic 2.32. It noted 340 warnings, 337 `missing_signal` and 3 `delisted_exit` (Celgene, Xilinx, Pioneer), and its coverage report left out 326 of 7,529 member-decisions: 312 without fundamentals and 25 without prices. These are S7.8's numbers.
- **Eval task T5, on one row.** At `?decision=2020-06-01`, 40 members: 10 held, 29 failed a filter, and Kohl's left out without `rev_accel`. Apple's row says "Not held: Failed rev_accel > 0", with an acceleration of −8.39 points, and names the newest filing the decision read for it, `0000320193-20-000052`, public at 6:03 PM ET on April 30, 2020, linked to EDGAR. The audit's decision view has all 17,732 rows public at or before 9:30 AM ET.
- **The members record.** Saving the canonical run and the 2020–2022 run at 25 bps again added `members.json` in place: the same run IDs, record version 3, and their seven older files byte for byte the same. Of the canonical run's 7,529 member-decisions, 2,868 were held, the holdings' count; 4,335 failed a filter; and 326 were left out, the coverage report's count. The API serves `members: null` for runs saved before it (`9dfedcfa…`, `ffe49fd6…`), and their pages list the holdings with a note.
- **Picking a rebalance.** The select, previous and next, the warnings' dates, and the dates in the curve's table change `?decision=` and keep the scroll. A day without a decision shows the one before it, with a notice. While a six-month run was going, its page read only the run; once it had succeeded, the five parts, once.
- **Layout.** 375, 768, and 1280 px wide, in dark and light, with no sideways scrolling: a wide table scrolls in its own container. No console errors. The Time Machine's T label, now shared from `components/knowledge/`, looks as it did.
- **Tests.** 252 Vitest tests, 74 of them new, on the API's documented examples and metrics.md's worked example: the drawdown metrics.md works by hand, Apple's outcome and filing, and a record dated after T showing as a leak. 1,316 backend tests, 15 of them new: each outcome on hand-made runs, the pinned toy run's `members.json` beside its seven unchanged hashes, an older folder gaining the file, and the endpoint's `null` for one without it. `npm run lint`, `format:check`, `api:types:check`, and `build` pass, as do ruff's checks.
- **Not done.** Nobody else has reviewed it, and it was checked only against a local API. The deployed API has no saved runs and can't take one until `/data/runs` is writable (S8.4); T5 is run on the deployed site, so its runs must be saved there with record version 3. *Nov 29:* the deployed API now takes runs, and the canonical run is saved there with its members record (S8.4). The unfiltered universe beside a run (S7.8's finding) is left to S14.4. The methodology link opens S9.7's placeholder until that page exists.

Evidence: `frontend/features/backtests/` (`run-results.tsx`, `results-data.ts`, `assumptions-panel.tsx`, `warnings-panel.tsx`, `charts-card.tsx`, `result-charts.tsx`, `metrics-table.tsx`, `rebalance-section.tsx`, `rebalance-picker.tsx`, `members-table.tsx`, `trades-table.tsx`, `audit-panel.tsx`, and their pure modules and tests), `frontend/components/knowledge/knowledge-time-label.tsx`, `frontend/components/ui/chart.tsx`, `frontend/components/ui/table.tsx`, `frontend/lib/api/backtests.ts`, `backend/app/backtest/members.py`, `backend/app/backtest/records.py`, `backend/app/api/backtests.py`, `backend/tests/test_run_members.py`, `doc/reference/runs.md`, `doc/reference/api-v1.md`.

**Completion evidence (2026-12-05):** Done at the M4 and M5 reconciliation: its acceptance criteria are met in merged work ([PR #218](https://github.com/nfiasco/Quant-Time-Machine/pull/218)), and every task is checked.

**Verified contributors (2026-12-05):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#34](https://github.com/nfiasco/Quant-Time-Machine/issues/34) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.7 Methodology page

**Priority:** P1 · **Size:** S · **Sprint:** 5 · **Milestone:** M5 · **Area:** web · **Depends on:** S3.1 · **Reqs:** FR-W6, NFR-3 · **Status:** Backlog

**Story:** As a reviewer, I want the rules and limitations in plain language, so that I know what the results do and don't prove.

**Acceptance criteria**

- It explains the timing rule for each source, the append-only store, and known limitations (survivorship gaps, fundamentals starting in 2009–2011, conservative defaults).
- It's linked from the results page.

**Tasks**

- [ ] Write the content, reusing `doc/reference/time-model.md`
- [ ] Build the page and add links

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#151](https://github.com/nfiasco/Quant-Time-Machine/issues/151) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

#### S9.8 Public landing page

**Priority:** P1 · **Size:** M · **Sprint:** 3 (delivered) · **Milestone:** M2 · **Area:** web · **Depends on:** S9.1 (dashboard), S8.3 (example fixture) · **Reqs:** FR-W7, NFR-7, NFR-12 · **Status:** Done

**Story:** As a first-time visitor, I want a public landing page that explains what information a backtest could have known at a past moment, so I can understand Quant Time Machine before entering the workspace.

**Acceptance criteria**

- The homepage at `/` explains the project without requiring an account or a running API. **Enter workspace** leads to `/dashboard`.
- The static June 5, 2020, 9:30 a.m. ET example shows what was known and what came later. It omits raw prices and identifies the decorative ticker values as random.
- Keyboard visitors can skip the story. The content is readable with reduced motion, and the animated ticker can be paused.
- The features and API sections show what is available and a sample response. The page notes that accounts are not yet live next to the sign-up link.

**Tasks**

- [x] Add the homepage route and workspace entry.
- [x] Build the timeline from the snapshot test fixtures, with optional scroll animation and a static fallback.
- [x] Add the features and API sections, account entry, and frontend documentation.

**Completion evidence (2026-11-05):** [PR #88](https://github.com/nfiasco/Quant-Time-Machine/pull/88) shipped the initial homepage; [PR #92](https://github.com/nfiasco/Quant-Time-Machine/pull/92) shipped the scroll story and its reduced-motion fallback. See the [frontend implementation](../frontend/features/landing/) and [landing page guide](../frontend/README.md#landing-page). This story covers the static introduction. The live explorer remains separate in [S9.2](#s92-time-machine-explorer).

**GitHub:** [#203](https://github.com/nfiasco/Quant-Time-Machine/issues/203) · **Parent epic:** [#15](https://github.com/nfiasco/Quant-Time-Machine/issues/15)

### E10. MCP server: point-in-time tools

**Status:** Backlog · **Stories complete:** 0/5 · **GitHub:** [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103)

- **Goal:** let AI clients use the data and engine only through safe, time-bounded tools.
- **Done when:** the MCP server exposes data and experiment tools, works in MCP Inspector and a real MCP client, and every tool respects knowledge-time limits.
- **Semester:** CISC 499 · **Milestones:** M6–M7

#### S10.1 Spike: MCP server setup

**Priority:** P0 · **Size:** S · **Sprint:** 7 · **Milestone:** M6 · **Area:** ai · **Depends on:** S4.4 · **Reqs:** FR-AI1 · **Status:** Backlog

**Story:** As a developer, I want a minimal MCP server working end to end, so that we learn the SDK and choose how the web assistant will connect to it.

**Acceptance criteria**

- A server built with the official MCP Python SDK in `backend/app/mcp/` exposes `get_macro_as_of` over stdio.
- The tool works from MCP Inspector and from a desktop MCP client such as Claude Desktop or Claude Code.
- A decision is recorded on how the web assistant reaches the tools (D7): same-process function calls, or the MCP server over Streamable HTTP.

**Tasks**

- [ ] Add the SDK and a one-tool server
- [ ] Test it with MCP Inspector and a desktop client
- [ ] Record D7

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#152](https://github.com/nfiasco/Quant-Time-Machine/issues/152) · **Parent epic:** [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103)

#### S10.2 Data tools

**Priority:** P0 · **Size:** M · **Sprint:** 7–8 · **Milestone:** M7 · **Area:** ai · **Depends on:** S10.1, S8.2 · **Reqs:** FR-AI1 · **Status:** Backlog

**Story:** As a researcher using an AI assistant, I want point-in-time data tools with clear descriptions, so that the assistant can answer questions about any past moment without seeing its future.

**Acceptance criteria**

- Tools: `get_price_as_of`, `get_macro_as_of`, `get_latest_filing_as_of`, `get_fundamentals_as_of`, `search_companies`, `list_series`, and `get_knowledge_snapshot` (the known part only).
- They are thin wrappers over the same service functions the API uses.
- Descriptions and input schemas explain the time rules, and errors return guidance instead of stack traces.

**Tasks**

- [ ] Implement the tools
- [ ] Write the descriptions and schemas
- [ ] Write tests that call each tool directly

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#153](https://github.com/nfiasco/Quant-Time-Machine/issues/153) · **Parent epic:** [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103)

#### S10.3 Time-locked sessions

**Priority:** P1 · **Size:** M · **Sprint:** 8 · **Milestone:** M7 · **Area:** ai · **Depends on:** S10.2 · **Reqs:** FR-AI10 · **Status:** Backlog

**Story:** As a researcher, I want to lock a conversation to a moment in history, so that the assistant can't look past it, even by accident.

**Acceptance criteria**

- A session can set a maximum knowledge time, and tool calls asking for later data are refused with an explanation.
- The lock is logged.
- Test: a session locked to June 5, 2020, can't fetch June 6 prices.

**Tasks**

- [ ] Add the session context
- [ ] Enforce the lock in the tool layer
- [ ] Write the tests

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#154](https://github.com/nfiasco/Quant-Time-Machine/issues/154) · **Parent epic:** [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103)

#### S10.4 Experiment tools

**Priority:** P0 · **Size:** M · **Sprint:** 8 · **Milestone:** M7 · **Area:** ai · **Depends on:** S10.2, S8.4 · **Reqs:** FR-AI2 · **Status:** Backlog

**Story:** As a researcher using the assistant, I want it to validate and run experiments through the engine, so that results come from tested code.

**Acceptance criteria**

- `validate_experiment(spec)` returns errors and warnings, including coverage gaps.
- `run_backtest(spec)` returns a run ID and summary metrics, `get_backtest_result(run_id)` returns details, and `explain_signal(name)` returns a signal's definition.
- Outputs are compact, with links to the full results.

**Tasks**

- [ ] Implement the tools
- [ ] Limit output sizes
- [ ] Write the tests

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#155](https://github.com/nfiasco/Quant-Time-Machine/issues/155) · **Parent epic:** [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103)

#### S10.5 Tool-call logging

**Priority:** P0 · **Size:** S · **Sprint:** 8 · **Milestone:** M7 · **Area:** ai · **Depends on:** S10.2 · **Reqs:** FR-AI9 · **Status:** Backlog

**Story:** As a reviewer, I want every tool call recorded, so that I can see exactly what the assistant looked at.

**Acceptance criteria**

- Each call logs its inputs, a summary of its output, the knowledge time, latency, and session.
- Logs are viewable per conversation and linked from runs.

**Tasks**

- [ ] Add logging middleware
- [ ] Store the logs and build a simple viewer

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#156](https://github.com/nfiasco/Quant-Time-Machine/issues/156) · **Parent epic:** [#103](https://github.com/nfiasco/Quant-Time-Machine/issues/103)

### E11. AI research assistant

**Status:** Backlog · **Stories complete:** 0/8 · **GitHub:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

- **Goal:** turn research questions into structured, confirmed experiments, while the engine does the math.
- **Done when:** a user can type the canonical question, review and confirm the generated spec, run it, and get an explanation grounded in the run's numbers, and the eval suite meets its target.
- **Semester:** CISC 499 · **Milestones:** M6–M8

#### S11.1 Spike: model, API, and agent loop

**Priority:** P0 · **Size:** S · **Sprint:** 7 · **Milestone:** M6 · **Area:** ai · **Depends on:** S10.1 · **Reqs:** FR-AI3, NFR-6 · **Status:** Backlog

**Story:** As a team, we want to choose the model and agent setup from a small test, so that the assistant is reliable and affordable.

**Acceptance criteria**

- A prototype uses Claude through the Anthropic API (the default candidate), with tool use for data and experiment calls, and structured outputs or strict tool schemas so the generated spec always matches its JSON Schema.
- It's tried on 10 sample questions, recording tool-call reliability, spec validity, latency, and cost per conversation.
- Where the loop runs is decided (recommended: the Python backend, reusing the MCP tool functions) and recorded as D6.

**Tasks**

- [ ] Prototype the loop, with the SDK's tool runner or a hand-written loop
- [ ] Run the 10 questions and record the results
- [ ] Estimate the monthly cost of demo usage
- [ ] Record D6

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#157](https://github.com/nfiasco/Quant-Time-Machine/issues/157) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.2 Question to experiment spec

**Priority:** P0 · **Size:** L · **Sprint:** 8 · **Milestone:** M7 · **Area:** ai · **Depends on:** S11.1, S10.4, S7.1 · **Reqs:** FR-AI3 · **Status:** Backlog

**Story:** As a researcher, I want to describe a hypothesis in plain English and get a precise experiment, so that I don't have to learn the spec format.

**Acceptance criteria**

- The canonical questions produce schema-valid specs.
- Ambiguous terms trigger clarifying questions. For example: does "the market" mean SPY? Does "improving revenue growth" mean year-over-year acceleration?
- Every assumption is listed explicitly in the spec.
- If the requested period exceeds data coverage (for example, 2005–2025 needs fundamentals from before XBRL), the assistant explains the gap and suggests alternatives, such as a shorter period or macro-only signals for the early years.

**Tasks**

- [ ] Write the system prompt with the spec schema and signal catalog
- [ ] Produce the spec with validation and a retry on errors
- [ ] Add clarifying-question behavior
- [ ] Check coverage through `validate_experiment`

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#158](https://github.com/nfiasco/Quant-Time-Machine/issues/158) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.3 Review and confirm the spec

**Priority:** P0 · **Size:** M · **Sprint:** 9 · **Milestone:** M7 · **Area:** ai · **Depends on:** S11.2 · **Reqs:** FR-AI4 · **Status:** Backlog

**Story:** As a researcher, I want to see and approve the experiment before it runs, so that the AI never runs something I didn't intend.

**Acceptance criteria**

- A readable plan card shows the universe, period, timing, signals with their definitions, assumptions, and warnings.
- Nothing runs until the user confirms, and edits are re-validated.

**Tasks**

- [ ] Build the plan card component
- [ ] Build the edit flow with re-validation
- [ ] Add the confirmation gate to the agent loop

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#159](https://github.com/nfiasco/Quant-Time-Machine/issues/159) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.4 Grounded results explanation

**Priority:** P0 · **Size:** M · **Sprint:** 9 · **Milestone:** M7 · **Area:** ai · **Depends on:** S11.3 · **Reqs:** FR-AI5 · **Status:** Backlog

**Story:** As a researcher, I want the assistant's summary to match the actual results, so that I can trust what it tells me.

**Acceptance criteria**

- Summaries cite the run ID. Metrics and charts are rendered from the run record by the UI, not typed by the model.
- Limitations and warnings are included.
- A check compares any numbers in the text with the run record and flags mismatches.

**Tasks**

- [ ] Design the result-summary tool output for explanation
- [ ] Render numbers in the UI from the API
- [ ] Write the numeric-claim check

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#160](https://github.com/nfiasco/Quant-Time-Machine/issues/160) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.5 Chat interface

**Priority:** P0 · **Size:** L · **Sprint:** 8–9 · **Milestone:** M7 · **Area:** web · **Depends on:** S11.1, S9.1 · **Reqs:** FR-AI7 · **Status:** Backlog

**Story:** As a researcher, I want a chat page that shows the conversation, the plan, and the results together, so that research feels like one flow.

**Acceptance criteria**

- Streaming responses, the plan card, run status, and a results panel on one page.
- Conversation history for each session.

**Tasks**

- [ ] Build the chat page with streaming
- [ ] Integrate the plan card and results panel
- [ ] Save session history

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#161](https://github.com/nfiasco/Quant-Time-Machine/issues/161) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.6 Guardrails and cost limits

**Priority:** P0 · **Size:** M · **Sprint:** 9 · **Milestone:** M7 · **Area:** ai · **Depends on:** S11.2 · **Reqs:** FR-AI6, NFR-6, NFR-8 · **Status:** Backlog

**Story:** As a team, we want firm limits on what the assistant can do and spend, so that it stays safe, honest, and within budget.

**Acceptance criteria**

- Only whitelisted tools and signals are available: no code execution and no web access.
- Requests for investment advice ("should I buy X?") get a research-framed answer instead.
- Text inside data, such as a filing's content, can't trigger actions.
- Spend limits apply per session and per day, and prompt caching covers the stable system prompt and tool definitions.

**Tasks**

- [ ] Add the tool whitelist and refusal behaviors
- [ ] Track spend and enforce limits
- [ ] Set up prompt caching and effort settings, and measure the savings
- [ ] Add an eval case for each guardrail (S11.7)

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#162](https://github.com/nfiasco/Quant-Time-Machine/issues/162) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.7 Translation eval suite

**Priority:** P0 · **Size:** M · **Sprint:** 9–10 · **Milestone:** M8 · **Area:** ai · **Depends on:** S11.2 · **Reqs:** FR-AI8 · **Status:** Backlog

**Story:** As a team, we want a repeatable test of the assistant, so that prompt or model changes don't silently make it worse.

**Acceptance criteria**

- 25–40 questions with expected specs: clear, ambiguous, out-of-coverage, advice-seeking, and look-ahead-inducing (for example, "use revised GDP for 2020 decisions").
- An automatic scorer compares specs field by field; for ambiguous cases, a clarifying question counts as correct.
- It runs on demand (a manually triggered workflow, to control cost), results are tracked over time, and a target is set after the first baseline.

**Tasks**

- [ ] Write the cases
- [ ] Write the scorer and report
- [ ] Add the manually triggered workflow
- [ ] Record the baseline and set the target

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#163](https://github.com/nfiasco/Quant-Time-Machine/issues/163) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

#### S11.8 Hindsight mitigations

**Priority:** P1 · **Size:** M · **Sprint:** 10 · **Milestone:** M8 · **Area:** ai · **Depends on:** S2.5, S11.2 · **Reqs:** FR-AI11 · **Status:** Backlog

**Story:** As a researcher, I want the assistant kept from using what it "knows" about later events, so that its help doesn't smuggle hindsight into my experiment.

**Acceptance criteria**

- Mitigations from the S2.5 memo are implemented. For example: warn when the assistant, not the user, introduces tickers, dates, or parameters; optionally anonymize company names in tool outputs; and log every variant to experiment tracking.
- Each mitigation has an eval case.

**Tasks**

- [ ] Implement the chosen mitigations
- [ ] Add the eval cases

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#164](https://github.com/nfiasco/Quant-Time-Machine/issues/164) · **Parent epic:** [#104](https://github.com/nfiasco/Quant-Time-Machine/issues/104)

### E12. Look-ahead-bias detection

**Status:** Backlog · **Stories complete:** 0/6 · **GitHub:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

- **Goal:** prove, rather than promise, that a result didn't see the future, and show how much look-ahead would have changed it.
- **Done when:** every run gets a bias report and every deliberately biased experiment is caught.
- **Semester:** CISC 499 · **Milestone:** M8

#### S12.1 Audit invariant check

**Priority:** P0 · **Size:** S · **Sprint:** 10 · **Milestone:** M8 · **Area:** engine · **Depends on:** S7.7 · **Reqs:** FR-L1, NFR-1 · **Status:** Backlog

**Story:** As a reviewer, I want an automatic check of every input's timing, so that each run carries proof that it used only available data.

**Acceptance criteria**

- For every decision, all audited inputs have `available_at` ≤ decision time, and fills come after decisions.
- The result is shown as pass or fail with details, and the check runs by default.

**Tasks**

- [ ] Write the checker
- [ ] Define the report model
- [ ] Add a badge to the results page

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#165](https://github.com/nfiasco/Quant-Time-Machine/issues/165) · **Parent epic:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

#### S12.2 Future-perturbation test

**Priority:** P1 · **Size:** M · **Sprint:** 10 · **Milestone:** M8 · **Area:** engine · **Depends on:** S12.1 · **Reqs:** FR-L2 · **Status:** Backlog

**Story:** As a reviewer, I want to confirm that changing the future doesn't change the past, so that leaks the audit can't see are still caught.

**Acceptance criteria**

- The experiment re-runs with all data after a cutoff *T* scrambled, and every decision and return before *T* must be identical.
- Any difference reports the first diverging decision.
- Sampled cutoffs keep the runtime reasonable.

**Tasks**

- [ ] Build the scrambled-future data view
- [ ] Write the comparator and report
- [ ] Tune performance

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#166](https://github.com/nfiasco/Quant-Time-Machine/issues/166) · **Parent epic:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

#### S12.3 Naive vs. point-in-time "bias delta" report

**Priority:** P0 · **Size:** M · **Sprint:** 11 · **Milestone:** M8 · **Area:** engine · **Depends on:** S12.1 · **Reqs:** FR-L3 · **Status:** Backlog

**Story:** As a researcher, I want to see how much a naive backtest would have overstated my results, so that the value of point-in-time data is concrete.

**Acceptance criteria**

- A clearly labeled naive mode, never the default, uses the latest revised macro values, dates fundamentals by period end, uses today's universe, and uses adjusted prices.
- The same spec runs both ways, and a report compares the metrics (for example, Sharpe ratio and CAGR, point-in-time vs. naive).

**Tasks**

- [ ] Build the naive data view
- [ ] Run both modes and write the comparison report
- [ ] Add a section to the results page

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#167](https://github.com/nfiasco/Quant-Time-Machine/issues/167) · **Parent epic:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

#### S12.4 Spec lint rules

**Priority:** P1 · **Size:** S · **Sprint:** 11 · **Milestone:** M8 · **Area:** engine · **Depends on:** S7.1 · **Reqs:** FR-L4 · **Status:** Backlog

**Story:** As a researcher, I want warnings about risky experiment choices, so that I can fix them before running.

**Acceptance criteria**

- Rules flag, with suggested fixes: hand-picked ticker lists (possible hindsight), fills at or before decisions, lookback windows that end after the decision, and series without vintage history.
- Warnings appear during validation in the API, the form, and the assistant.

**Tasks**

- [ ] Write the rules and messages
- [ ] Wire them into validation
- [ ] Write the tests

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#168](https://github.com/nfiasco/Quant-Time-Machine/issues/168) · **Parent epic:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

#### S12.5 Deliberately biased test suite

**Priority:** P0 · **Size:** M · **Sprint:** 10–11 · **Milestone:** M8 · **Area:** engine · **Depends on:** S12.1, S12.3 · **Reqs:** FR-L5 · **Status:** Backlog

**Story:** As a team, we want known-bad experiments that must be caught, so that we know the detectors work, as the Problem Exploration asked.

**Acceptance criteria**

- At least six biased cases: revenue dated by period end, revised unemployment data, today's universe, a same-day close used for a 9:30 AM decision, adjusted price levels in a signal, and an injected future-dated row.
- Each case is flagged by at least one detector, and the suite runs in CI on fixtures.

**Tasks**

- [ ] Build each case
- [ ] Write assertions for each detector
- [ ] Add the suite to CI

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#169](https://github.com/nfiasco/Quant-Time-Machine/issues/169) · **Parent epic:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

#### S12.6 Bias report in the UI

**Priority:** P1 · **Size:** M · **Sprint:** 11 · **Milestone:** M8 · **Area:** web · **Depends on:** S12.1, S12.3 · **Reqs:** FR-L6 · **Status:** Backlog

**Story:** As a researcher, I want the bias checks explained on the results page, so that I understand what they found.

**Acceptance criteria**

- A summary of the checks (pass, fail, warnings), the bias-delta chart, and plain-language explanations linked to the methodology page.

**Tasks**

- [ ] Build the bias report section
- [ ] Write the explanations and links

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#37](https://github.com/nfiasco/Quant-Time-Machine/issues/37) · **Parent epic:** [#16](https://github.com/nfiasco/Quant-Time-Machine/issues/16)

### E13. Experiment tracking and reproducibility

**Status:** Backlog · **Stories complete:** 0/4 · **GitHub:** [#105](https://github.com/nfiasco/Quant-Time-Machine/issues/105)

- **Goal:** every experiment is saved, findable, and re-runnable with identical results.
- **Done when:** runs persist in a database and can be re-run and verified, browsed in the UI, and exported.
- **Semester:** CISC 499 · **Milestones:** M7–M8

#### S13.1 Persistent run registry

**Priority:** P0 · **Size:** M · **Sprint:** 9 · **Milestone:** M7 · **Area:** api · **Depends on:** S7.7, S16.2 · **Reqs:** FR-X1, FR-U2 · **Status:** Backlog

**Story:** As a researcher, I want all my runs saved, so that I can come back to them and show them to others.

**Acceptance criteria**

- Runs are stored in Supabase under their owner's account (D10, extending the tables from S16.2), with their ID, spec, spec hash, data version, engine version and git SHA, creation time, status, metric summary, tags, and the question or conversation that produced them.
- Result files are stored alongside and survive redeploys.

**Tasks**

- [ ] Extend the S16.2 schema with these fields
- [ ] Move the file-based run writer onto it
- [ ] Write the store and load API

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#170](https://github.com/nfiasco/Quant-Time-Machine/issues/170) · **Parent epic:** [#105](https://github.com/nfiasco/Quant-Time-Machine/issues/105)

#### S13.2 Re-run and verify

**Priority:** P0 · **Size:** S · **Sprint:** 10 · **Milestone:** M8 · **Area:** engine · **Depends on:** S13.1 · **Reqs:** FR-X2, NFR-2 · **Status:** Backlog

**Story:** As a reviewer, I want to re-run any saved experiment and confirm it matches, so that I can trust results I didn't produce.

**Acceptance criteria**

- "Re-run" replays the run with its pinned data version and engine version.
- The result is either "identical" or a diff of the spec, data, and code versions and of the results.

**Tasks**

- [ ] Write the re-run endpoint
- [ ] Write the result comparator
- [ ] Add the button and diff view

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#171](https://github.com/nfiasco/Quant-Time-Machine/issues/171) · **Parent epic:** [#105](https://github.com/nfiasco/Quant-Time-Machine/issues/105)

#### S13.3 Experiment history

**Priority:** P0 · **Size:** M · **Sprint:** 10 · **Milestone:** M8 · **Area:** web · **Depends on:** S13.1 · **Reqs:** FR-X3 · **Status:** Backlog

**Story:** As a researcher, I want to browse and annotate my experiments, so that I can keep track of what I've tried.

**Acceptance criteria**

- List, search, and filter runs by name, tag, date, and metric, and add notes.
- Runs are grouped under a research question, showing how many variants were tried.

**Tasks**

- [ ] Build the history page
- [ ] Add filters to the API
- [ ] Add notes and grouping

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#172](https://github.com/nfiasco/Quant-Time-Machine/issues/172) · **Parent epic:** [#105](https://github.com/nfiasco/Quant-Time-Machine/issues/105)

#### S13.4 Export and share

**Priority:** P1 · **Size:** S · **Sprint:** 11 · **Milestone:** M8 · **Area:** api · **Depends on:** S13.1 · **Reqs:** FR-X4 · **Status:** Backlog

**Story:** As a researcher, I want to export and share a run, so that instructors and collaborators can review it.

**Acceptance criteria**

- Export as JSON (spec and data manifest) plus CSV (returns, holdings, and audit).
- A read-only share link.

**Tasks**

- [ ] Write the export endpoint
- [ ] Add share links

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#173](https://github.com/nfiasco/Quant-Time-Machine/issues/173) · **Parent epic:** [#105](https://github.com/nfiasco/Quant-Time-Machine/issues/105)

### E14. Strategy comparison and robustness testing

**Status:** Backlog · **Stories complete:** 0/5 · **GitHub:** [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106)

- **Goal:** help users tell a robust effect from a lucky backtest.
- **Done when:** comparison and a robustness suite run from the UI and the assistant, with a summary report.
- **Semester:** CISC 499 · **Milestone:** M9

#### S14.1 Compare strategies side by side

**Priority:** P0 · **Size:** M · **Sprint:** 12 · **Milestone:** M9 · **Area:** web · **Depends on:** S13.3 · **Reqs:** FR-R1 · **Status:** Backlog

**Story:** As a researcher, I want to compare strategies directly, so that I can see which idea is actually better.

**Acceptance criteria**

- Select two to four runs to see a metrics table, overlaid equity curves, and a spec diff.
- The difference in monthly returns is shown with its mean, t-statistic, and correlation.

**Tasks**

- [ ] Write the comparison API
- [ ] Build the comparison page

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#174](https://github.com/nfiasco/Quant-Time-Machine/issues/174) · **Parent epic:** [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106)

#### S14.2 Parameter sensitivity sweeps

**Priority:** P0 · **Size:** M · **Sprint:** 11–12 · **Milestone:** M9 · **Area:** engine · **Depends on:** S13.1 · **Reqs:** FR-R2 · **Status:** Backlog

**Story:** As a researcher, I want to vary parameters systematically, so that I can see whether results hold across reasonable choices.

**Acceptance criteria**

- A sweep defines a small grid (for example, momentum lookback of 6, 9, or 12 months and 3, 5, or 10 quantiles) and runs every combination deterministically, tracking each run.
- A heatmap shows a chosen metric, and the report notes whether good results form a broad plateau or an isolated peak.

**Tasks**

- [ ] Write the sweep spec and runner
- [ ] Build the heatmap view
- [ ] Add the plateau-or-peak note

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#175](https://github.com/nfiasco/Quant-Time-Machine/issues/175) · **Parent epic:** [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106)

#### S14.3 Stress tests: subperiods, timing, and costs

**Priority:** P1 · **Size:** M · **Sprint:** 12 · **Milestone:** M9 · **Area:** engine · **Depends on:** S14.2 · **Reqs:** FR-R3 · **Status:** Backlog

**Story:** As a researcher, I want to see whether results depend on a lucky period, rebalance day, or cost assumption, so that I don't over-trust a fragile result.

**Acceptance criteria**

- Metrics by subperiod (for example, 2010–15, 2016–20, and 2021–25) and over rolling 36-month windows.
- Rebalance-day offsets (1st, 5th, and 10th trading day).
- Costs of 0, 10, 25, and 50 basis points, with the break-even cost.

**Tasks**

- [ ] Compute subperiod and rolling metrics
- [ ] Add timing offsets
- [ ] Add cost sensitivity

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#176](https://github.com/nfiasco/Quant-Time-Machine/issues/176) · **Parent epic:** [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106)

#### S14.4 Statistical robustness

**Priority:** P2 · **Size:** L · **Sprint:** 12 · **Milestone:** M9 · **Area:** engine · **Depends on:** S14.2, S13.3 · **Reqs:** FR-R4 · **Status:** Backlog

**Story:** As a researcher, I want statistics that account for luck and for how many variants I tried, so that I don't fool myself.

**Acceptance criteria**

- Block-bootstrap confidence intervals for the Sharpe ratio and excess return, with a fixed random seed.
- A placebo test using random signals with similar turnover.
- A deflated Sharpe ratio (Bailey and López de Prado, 2014) using the variant count from experiment tracking.

**Tasks**

- [ ] Implement the bootstrap
- [ ] Implement the placebo test
- [ ] Implement the deflated Sharpe ratio
- [ ] Compare a run with its universe at equal weights, unfiltered, as well as with SPY: S7.8 found that universe v1 alone explains most of the canonical result. The results page (S9.6) compares with the benchmark only.

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#177](https://github.com/nfiasco/Quant-Time-Machine/issues/177) · **Parent epic:** [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106)

#### S14.5 Robustness report and assistant support

**Priority:** P1 · **Size:** M · **Sprint:** 12 · **Milestone:** M9 · **Area:** ai · **Depends on:** S14.3, S11.4 · **Reqs:** FR-R5 · **Status:** Backlog

**Story:** As a researcher, I want one robustness report I can request from the UI or the assistant, so that checking robustness becomes a habit, not a chore.

**Acceptance criteria**

- One click runs the sweeps and stress tests and produces a summary report.
- The assistant can propose the suite, run it after confirmation, and summarize it with grounded numbers.

**Tasks**

- [ ] Write the report generator
- [ ] Add the UI button
- [ ] Add the assistant tool and an eval case

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#178](https://github.com/nfiasco/Quant-Time-Machine/issues/178) · **Parent epic:** [#106](https://github.com/nfiasco/Quant-Time-Machine/issues/106)

### E15. Deployment, quality, and delivery

**Status:** In progress · **Stories complete:** 2/10 · **GitHub:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

- **Goal:** a dependable, documented system and strong semester deliverables.
- **Done when:** the demo is deployed in both semesters, the docs are complete, usability tests are done, and the final reports and presentations are delivered.
- **Semester:** CISC 498 and CISC 499 · **Milestones:** M5–M10

#### S15.1 Deploy the backend with data

**Priority:** P0 · **Size:** M · **Sprint:** 5 · **Milestone:** M5 · **Area:** infra · **Depends on:** S1.6, S8.3 · **Reqs:** NFR-6, NFR-8 · **Status:** Done

**Story:** As a user, I want the web app working online, so that the demo doesn't depend on someone's laptop.

**Acceptance criteria**

- The backend is deployed per D4, with the point-in-time data available (persistent disk or object storage).
- The production frontend uses it, with CORS and secrets configured.
- A smoke-test script checks the key endpoints after each deploy.

**Tasks**

- [x] Provision and configure the host: Railway project `quant-time-machine`, service `api` in US East, built from `backend/` on merges to `main` after CI, at <https://quant-time-machine-api.up.railway.app>
- [x] Upload the data and set environment variables: the universe v1 store (data version `20261101T202624Z`) on a volume at `/data`, uploaded by [`backend/scripts/upload_store.sh`](../backend/scripts/upload_store.sh); `CORS_ORIGINS` for the Vercel site, and no secrets on the host
- [x] Write the smoke-test script: [`backend/scripts/smoke_test.py`](../backend/scripts/smoke_test.py), run after each deploy by [`smoke.yml`](../.github/workflows/smoke.yml) and tested against the fixtures by [`tests/test_smoke_test.py`](../backend/tests/test_smoke_test.py)
- [x] Document the deploy steps: [`doc/reference/hosting.md`](reference/hosting.md#the-deployment-on-railway)

**Progress evidence (2026-11-08):** The committed deployment record documents Railway, the persisted store, production frontend configuration, upload script, and post-deploy smoke checks. Background backtests and CPU/memory sizing belong to S8.4, which is still open. Evidence: [PR #96](https://github.com/nfiasco/Quant-Time-Machine/pull/96), `backend/Dockerfile`, `backend/scripts/smoke_test.py`, `.github/workflows/smoke.yml`, `doc/reference/hosting.md`.

**Verified contributors (2026-11-09):** [nfiasco](https://github.com/nfiasco). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#40](https://github.com/nfiasco/Quant-Time-Machine/issues/40) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.2 Performance baseline

**Priority:** P1 · **Size:** S · **Sprint:** 5 · **Milestone:** M5 · **Area:** engine · **Depends on:** S7.8 · **Reqs:** NFR-5 · **Status:** In review

**Story:** As a user, I want backtests and lookups to feel quick, so that exploring ideas isn't frustrating.

**Acceptance criteria**

- The canonical backtest and single lookups are timed against the NFR-5 targets.
- Hot spots are profiled, and follow-up issues are filed (for example, caching per decision date).

**Tasks**

- [x] Write a timing harness: [`timing_baseline.py`](../backend/scripts/timing_baseline.py) times the lookups the web app sends, in process or against a running API, and the canonical backtest, whole, by part, and by table.
  - Each lookup asks about its own microsecond just after 09:30 ET on June 5, 2020, so the API's cache (S8.6) can't answer it. Repeating one request, as the first version did, times the cache.
  - The backtest is the run the API makes, and its results must match the saved run's.
- [x] Profile and file issues: [`performance-baseline.md`](research/performance-baseline.md) has the results, where the time goes, and what 60 seconds would take. Four issues follow from it, in M6. They have no roadmap IDs yet: numbering them is for Sprint 7 planning.
  - Keep the data version's tables in memory ([#228](https://github.com/nfiasco/Quant-Time-Machine/issues/228))
  - Batch the engine's reads ([#229](https://github.com/nfiasco/Quant-Time-Machine/issues/229))
  - Read each company once in a snapshot ([#230](https://github.com/nfiasco/Quant-Time-Machine/issues/230))
  - Make the run audit cheaper ([#231](https://github.com/nfiasco/Quant-Time-Machine/issues/231))

**Progress evidence (2026-11-08):** Hosting spikes benchmark synthetic backtest-shaped workloads and lookups. They do not establish the canonical backtest baseline, because the engine is not implemented. Evidence: [PR #71](https://github.com/nfiasco/Quant-Time-Machine/pull/71), [PR #95](https://github.com/nfiasco/Quant-Time-Machine/pull/95), `backend/spikes/hosting.py`, `doc/reference/hosting.md`.

**Progress evidence (2026-12-11):** Lookups and the canonical backtest are timed against NFR-5, on a laptop and on the deployed API (data version 20261111T030742Z, engine 1.1.0):

- **Single lookups meet the 300 ms target.** Their p95 is at most 34 ms on a laptop and 246 ms on the deployed API.
- **Snapshots miss it on the deployed API.** The Time Machine's example, two companies, has a p95 of 715 ms there (223 ms on the laptop), and ten companies 2,675 ms (954 ms). A repeat comes from the API's cache, in about 20 ms.
- **The canonical backtest misses the 60-second target.** It took 182 s on the laptop, the median of three runs (181.5 to 188.3 s), with 387 MB of memory at its peak, and 368 s on the server on 2026-11-29 (S8.4).
- **Where the time goes.** DuckDB's queries are 73% of the run: 60,642 of them, one or more for each member at each decision, each opening its table's Parquet files again. The audit's hashing is 8%.
- **What would help.** In a trial with the store's tables held in memory, the run took 94 s, and 77 s on one DuckDB thread, with byte-identical results. Batching the reads as well should bring it to about 50 s on the laptop (estimated).
- **Not done.** Nobody else has reviewed it. Nothing is faster yet: the fixes are the four issues. The server's backtest wasn't timed again, and nothing was measured under load.

Evidence: `backend/scripts/timing_baseline.py`, `backend/tests/test_timing_baseline.py`, `doc/research/performance-baseline.md`.

**GitHub:** [#179](https://github.com/nfiasco/Quant-Time-Machine/issues/179) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.3 Usability test, round 1

**Priority:** P1 · **Size:** M · **Sprint:** 6 · **Milestone:** M5 · **Area:** research · **Depends on:** S2.4, S9.6 · **Reqs:** NFR-10, NFR-12 · **Status:** Backlog

**Story:** As a team, we want to watch real users try the app, so that we fix confusing parts before building more.

**Acceptance criteria**

- Three to five participants complete the protocol tasks: explore a moment, run the canonical backtest, and find the inputs behind one rebalance.
- Success rate and time per task are recorded, and issues are filed and prioritized for Sprint 7.

**Tasks**

- [ ] Recruit participants, following the [round 1 protocol](research/evaluation-plan.md#usability-test-protocol-round-1-s153)
- [ ] Run the sessions
- [ ] Summarize and file issues

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#180](https://github.com/nfiasco/Quant-Time-Machine/issues/180) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.4 CISC 498 demo and final report

**Priority:** P0 · **Size:** M · **Sprint:** 6 · **Milestone:** M5 · **Area:** research · **Depends on:** S9.6, S15.1 · **Reqs:** — · **Status:** Done

**Story:** As a team, we want a polished demo and report, so that the first semester's work comes across clearly.

**Original demo acceptance criteria**

- Demo script: June 5, 2020, in the Time Machine, then UNRATE revisions, then the canonical backtest, then an audit drill-down, then the limitations.
- The report and slides meet the course requirements, a dry run is done, and a backup recording exists.

**Tasks**

- [x] Write the demo script and check the data it uses: [the demo guide](showcase/cisc498-demo-guide.pdf) §3, in this story's order. Its §11 records the automated check of every value it quotes, on the live site.
- [x] Prepare the slides and report: [the final report](showcase/cisc498-final-report.pdf), [the backup slides](showcase/cisc498-backup-slides.pdf), and [the poster](showcase/cisc498-poster.pdf), in [`doc/showcase/`](showcase/README.md)
- [x] Run the automated walkthrough and make a backup recording. The check passed and the recording was made on December 3.

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**Progress evidence (2026-12-03):** The showcase deliverables are built from the live deployment, and they're in [`doc/showcase/`](showcase/README.md) as PDFs. The team lead keeps the HTML sources and scripts they were printed from outside the repository.

- **The demo script.** [The demo guide](showcase/cisc498-demo-guide.pdf) takes about four minutes, in five steps:
  - June 5, 2020, 9:30 AM ET in the Time Machine: Apple's March-quarter 10-Q is known, and its June-quarter 10-Q isn't.
  - The May 2020 UNRATE revisions: 13.3% was visible that morning, and later versions said 13.2%.
  - The canonical backtest, from the builder's preset to the saved run `40365a9a…`: 18.5% a year against SPY's 13.9%, and 17.6% with no filters (S7.8).
  - The drill-down at June 1, 2020: Apple not held at −8.39 points, from `0000320193-20-000052`, and all 17,732 rows read public by 9:30.
  - The limitations.

  It adds the course's 60–90 second introduction, deeper technical topics, answers to likely questions, a table of what is complete, partial, and planned, booth roles, a backup plan, and a visitor-feedback log.
- **The data it uses, checked.** A script loads each step on the live site in a fresh browser and checks every value the demo script quotes. On December 3 every step passed. The workspace pages loaded in under a second; the landing page's first load took 6.3 s.
- **The report and slides.** [The final report](showcase/cisc498-final-report.pdf) (15 pages) covers the problem, the architecture, progress against M0–M5, the canonical result and how far to trust it, testing, lessons, risks, and the CISC 499 plan. It answers the course's five second-semester questions. [The backup slides](showcase/cisc498-backup-slides.pdf) have one slide per step, and [the poster](showcase/cisc498-poster.pdf) is 48 × 36 in.
- **The backup recording.** A script drove the same walkthrough on the live site and recorded it: 3 min 54 s at 1080p, captioned, and narrated by a synthetic voice. It isn't kept in the repository.
- **The numbers.** Results come from the deployed run (data version 20261111T030742Z, engine 1.1.0) and S7.8's write-up. That day, 1,321 backend and 313 frontend tests passed. The store at that data version held 242,265 price bars, 24,907 filings, 64,250 XBRL facts, and 24,552 macro observations.
- **Team preparation.** On December 3, the team still needed to rehearse, time the script, review the materials, and confirm the names on them. The submission is due December 9, and the showcase is December 10 in Clayton Hall.

Evidence: `doc/showcase/` (`README.md`, `cisc498-poster.pdf`, `cisc498-final-report.pdf`, `cisc498-demo-guide.pdf`, `cisc498-backup-slides.pdf`).

**December 5 submission decision.** The team chose Option 1, the poster. The submission ZIP contains the poster and a one-page PDF with the team's members and GitHub accounts, the repository, the [contributors graph](https://github.com/nfiasco/Quant-Time-Machine/graphs/contributors), and a link to [the final report](showcase/cisc498-final-report.pdf). The demo guide and slides are available as backups in `doc/showcase/`.

**December 6 closeout.** [PR #222](https://github.com/nfiasco/Quant-Time-Machine/pull/222) put the poster, final report, and backup materials on `main` and closed S15.4 for the poster option. The team will rehearse before the December 10 showcase. See the [Sprint 6 planning record](project/planning.md#december-6-closeout) for the course follow-up.

**GitHub:** [#42](https://github.com/nfiasco/Quant-Time-Machine/issues/42) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.5 Logging, monitoring, and scheduled data refresh

**Priority:** P2 · **Size:** M · **Sprint:** 7 · **Milestone:** M6 · **Area:** infra · **Depends on:** S15.1 · **Reqs:** FR-D10, NFR-9 · **Status:** Backlog

**Story:** As a team, we want to see errors and keep data current without manual work, so that the deployed app stays healthy.

**Acceptance criteria**

- Structured logs with request IDs for the API and ingestion.
- A scheduled job (for example, a GitHub Actions cron workflow) runs incremental ingestion weekly and reports failures, and the store stays append-only.

**Tasks**

- [ ] Add structured logging
- [ ] Add the scheduled ingestion workflow
- [ ] Add failure notifications

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#181](https://github.com/nfiasco/Quant-Time-Machine/issues/181) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.6 Protect the public deployment

**Priority:** P0 · **Size:** M · **Sprint:** 8 · **Milestone:** M7 · **Area:** infra · **Depends on:** S15.1, S16.4 · **Reqs:** NFR-6, NFR-8 · **Status:** Backlog

**Story:** As a team, we want the AI features protected from abuse, so that a public link can't run up our bill.

**Acceptance criteria**

- AI endpoints require sign-in with an account (D9, E16).
- Rate limits apply per user or IP, and spend alerts are set.
- All keys stay on the server.

**Tasks**

- [ ] Require sign-in on the AI endpoints (using S16.4)
- [ ] Add rate limiting
- [ ] Set up spend alerts

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#182](https://github.com/nfiasco/Quant-Time-Machine/issues/182) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.7 Security review

**Priority:** P1 · **Size:** S · **Sprint:** 12 · **Milestone:** M9 · **Area:** infra · **Depends on:** S11.6 · **Reqs:** NFR-8 · **Status:** Backlog

**Story:** As a team, we want a security pass before the final release, so that we don't ship obvious holes.

**Acceptance criteria**

- A dependency audit, secret scan, input-validation review, and prompt-injection review of the assistant's tools.
- Findings are fixed or filed.

**Tasks**

- [ ] Run the audits and scans
- [ ] Review the AI tool surface
- [ ] Fix or file the findings

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#183](https://github.com/nfiasco/Quant-Time-Machine/issues/183) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.8 Usability test, round 2

**Priority:** P1 · **Size:** M · **Sprint:** 12 · **Milestone:** M9 · **Area:** research · **Depends on:** S15.3, S11.5 · **Reqs:** NFR-10 · **Status:** Backlog

**Story:** As a team, we want to test the AI-assisted flow with real users, so that the final release is easy to use.

**Acceptance criteria**

- Three to five participants ask their own hypothesis in chat, approve a spec, and read the bias and robustness reports.
- Results are compared with round 1 and with the S2.2 baseline for the research-effort measure in [§1.5](#15-success-measures).

**Tasks**

- [ ] Update the protocol
- [ ] Run the sessions
- [ ] Summarize and fix the top issues

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#184](https://github.com/nfiasco/Quant-Time-Machine/issues/184) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.9 Final documentation

**Priority:** P1 · **Size:** M · **Sprint:** 13 · **Milestone:** M10 · **Area:** infra · **Depends on:** — · **Reqs:** NFR-9, NFR-11 · **Status:** Backlog

**Story:** As a future contributor, I want complete docs, so that I can use, run, and extend the project after the course ends.

**Acceptance criteria**

- The READMEs are current; architecture, data ingestion, and time-model docs live in `doc/`; the API reference comes from OpenAPI; and there's a user guide for the web app.
- Someone outside the team sets up the project and runs the tests in under 30 minutes (NFR-11).

**Tasks**

- [ ] Update the docs and fill gaps
- [ ] Run the outside-reader setup test

**Progress evidence (2026-11-08):** Current setup, data, API, and hosting docs exist. A final user guide, final feature review, and outside-reader setup test are still pending. Evidence: [PR #72](https://github.com/nfiasco/Quant-Time-Machine/pull/72), [PR #84](https://github.com/nfiasco/Quant-Time-Machine/pull/84), [PR #96](https://github.com/nfiasco/Quant-Time-Machine/pull/96), `README.md`, `backend/README.md`, `doc/reference/api-v1.md`.

**GitHub:** [#41](https://github.com/nfiasco/Quant-Time-Machine/issues/41) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

#### S15.10 CISC 499 final release and showcase

**Priority:** P0 · **Size:** M · **Sprint:** 13 · **Milestone:** M10 · **Area:** research · **Depends on:** S12.3, S14.2, S11.4 · **Reqs:** — · **Status:** Backlog

**Story:** As a team, we want a stable release and a strong showcase, so that the project ends with a clear, working demo.

**Acceptance criteria**

- `v1.0` is tagged, with release notes.
- Showcase demo: a plain-English question, an approved spec, a run, a bias report, and a robustness report.
- The final report and presentation are delivered, a dry run is done, and a backup recording exists.

**Tasks**

- [ ] Work through a release checklist and tag the release
- [ ] Write and rehearse the demo script
- [ ] Prepare the final report and slides

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#185](https://github.com/nfiasco/Quant-Time-Machine/issues/185) · **Parent epic:** [#107](https://github.com/nfiasco/Quant-Time-Machine/issues/107)

### E16. Accounts and user data

**Status:** In progress · **Stories complete:** 1/6 · **GitHub:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

- **Goal:** people can sign in, and everything they save (experiment specs, runs, settings) stays with their account, private by default.
- **Done when:**
  - sign-up, sign-in, and sign-out work in the web app;
  - the backend knows who is calling;
  - saved experiments and runs live in Supabase behind tested row-level security;
  - a privacy page is published;
  - no market data is stored in Supabase ([`doc/reference/storage.md`](reference/storage.md#two-stores-point-in-time-data-and-accounts)).
- **Semester:** CISC 498; the full run registry (S13.1) builds on it in CISC 499 · **Milestones:** M2–M5
- **Owner:** the database lead, the teammate who set up Supabase. They own the Supabase project, the schema, sign-in, and the security rules. Teammates pair on the web pages (S16.3, S16.5) and the API hook (S16.4).

#### S16.1 Spike: set up Supabase, migrations, and sign-in

**Priority:** P1 · **Size:** S · **Sprint:** 2 · **Milestone:** M2 · **Area:** infra · **Depends on:** — · **Reqs:** FR-U1, NFR-8 · **Status:** In progress

**Story:** As a team, we want the Supabase project and its workflow in place before we build on it, so that every schema change is reviewed and reproducible and nobody edits the database by hand.

**Acceptance criteria**

- A hosted Supabase project (free plan) exists for development, and running Supabase locally (CLI plus Docker) is documented.
- Schema changes are SQL migrations in `supabase/migrations/`, reviewed in pull requests like code. The `seed.sql` that `supabase/config.toml` points to exists, or the reference is removed.
- The sign-in methods are chosen (for example, email and password, magic links, or GitHub), along with how the backend verifies Supabase's tokens. The decision is recorded (D9).
- New settings are in the `.env.example` files: the project URL and public key for the frontend, and what the backend needs to verify tokens. The secret (service-role) key is used only on the server, if at all.
- The free plan's limits are written down (500 MB, two active projects, paused after a week without activity), with a plan for demo days.

**Tasks**

- [x] Initialize the Supabase CLI configuration
- [ ] Verify the hosted development project and team access in a committed setup record
- [ ] Add the first migration and fix the missing `seed.sql` reference
- [ ] Choose sign-in methods and token verification (D9)
- [ ] Add account settings to `.env.example` and `backend/app/config.py`
- [ ] Write `supabase/README.md` with migration workflow, local setup, and demo-day limits

**Branch implementation (2026-11-16, pending review):** Auth foundation migration, empty seed, environment settings, D9, and local/hosted workflow are in place. The authenticated CLI confirms the existing project is healthy in us-west-2; Auth health, email confirmation settings, ES256 keys, database connectivity, and pending migration dry run were verified. Free-plan membership, other teammates' access, SMTP/redirect setup, and local migration replay still require verification. See [`supabase/README.md`](../supabase/README.md).

**GitHub:** [#186](https://github.com/nfiasco/Quant-Time-Machine/issues/186) · **Parent epic:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

#### S16.2 User-data schema with row-level security

**Priority:** P1 · **Size:** M · **Sprint:** 3 · **Milestone:** M3 · **Area:** data · **Depends on:** S16.1 · **Reqs:** FR-U2, NFR-8 · **Status:** Backlog

**Story:** As a user, I want my saved work visible only to me, so that my research stays private unless I choose to share it.

**Acceptance criteria**

- Migrations create tables for profiles, saved experiments (name, spec JSON, notes), and runs (spec hash, `data_version`, status, metric summary, timestamps). Each row has a `user_id` tied to the signed-in user.
- Row-level security is on for every table, so users can read and write only their own rows. Tests prove that one user can't read or change another user's rows.
- No market data is stored in Supabase. Runs point to it through `data_version` (S3.7).
- Deleting an account deletes that user's rows.
- The run-registry storage decision is recorded (D10).

**Tasks**

- [ ] Write the migrations
- [ ] Write the row-level security policies
- [ ] Test the policies with two test users against the local Supabase
- [ ] Document the tables in `supabase/README.md`

**Progress evidence (2026-11-08):** The market-data schema is already implemented under E3–E6. This issue now tracks the remaining user-data schema: there are no committed account migrations or row-level security tests. Evidence: `supabase/config.toml`, `doc/reference/storage.md`.

**GitHub:** [#22](https://github.com/nfiasco/Quant-Time-Machine/issues/22) · **Parent epic:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

#### S16.3 Sign-up, sign-in, and sign-out

**Priority:** P1 · **Size:** M · **Sprint:** 4 · **Milestone:** M4 · **Area:** web · **Depends on:** S16.1, S9.1 · **Reqs:** FR-U1 · **Status:** In progress

**Story:** As a user, I want to create an account and sign in, so that my experiments are waiting for me next time.

**Acceptance criteria**

- Sign-up, sign-in, sign-out, and password reset (or magic links) work in the web app through Supabase Auth, with the methods chosen in S16.1.
- The page header shows whether you're signed in, and pages that need an account send you to sign in.
- The session survives a page reload. Only the public key is in the browser bundle.

**Tasks**

- [x] Build sign-in/sign-up forms with client/server validation and an explicit unavailable state
- [ ] Add the Supabase Auth client and real sign-in, sign-up, sign-out, and recovery actions
- [ ] Add account/session UI and persistence across reloads
- [ ] Protect pages that need an account
- [ ] Add a smoke test for the sign-in flow

**Branch implementation (2026-11-16, pending review):** Real Supabase Auth actions cover sign-up/sign-in/sign-out and password recovery, with email callbacks, persistent server cookies, verified account header, private-page checks, and an SDK-backed synthetic smoke test. Missing configuration stays explicitly unavailable. The worktree is configured with the hosted public key and a live invalid-credentials response was checked; email delivery and successful live signup/recovery still require verification; saved experiments remain S16.5. See [`supabase/README.md`](../supabase/README.md).

**GitHub:** [#187](https://github.com/nfiasco/Quant-Time-Machine/issues/187) · **Parent epic:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

#### S16.4 The backend knows who is calling

**Priority:** P1 · **Size:** S · **Sprint:** 4 · **Milestone:** M4 · **Area:** api · **Depends on:** S16.1, S8.1 · **Reqs:** FR-U1, NFR-8 · **Status:** Done

**Story:** As a developer, I want each API request tied to a verified user, so that results are saved to the right account and use can be limited per person.

**Acceptance criteria**

- A FastAPI dependency verifies the Supabase access token on each request and provides the user's ID. Missing, invalid, or expired tokens get HTTP 401.
- Point-in-time data endpoints work without an account. Endpoints that save or list a user's data require one.
- Tests use locally signed test tokens, so CI needs no Supabase project.

**Tasks**

- [x] Write the token-check dependency
- [x] Mark which endpoints require sign-in
- [x] Write tests with test tokens

**Branch implementation (2026-11-19, pending review):** `CurrentUser` verifies Supabase JWT signatures/claims using bounded public JWKS caching. `/v1/me` requires a valid user token and bypasses the shared market-data cache; public research and public backtest endpoints remain accessible. The Experiments server page forwards its session token and checks the API subject. Tests use locally signed ES256/RS256 tokens and a synthetic JWKS provider, with coverage for missing/invalid/expired credentials, project boundaries, rotation, cache isolation, and explicit legacy Auth verification. Saved private experiments and owner/RLS policies remain S16.2/S16.5.

**Completion evidence (2026-12-05):** Merged in [PR #216](https://github.com/nfiasco/Quant-Time-Machine/pull/216). `CurrentUser` verifies Supabase access tokens against the project's public keys and answers 401 for a missing, invalid, or expired token. `/v1/me` requires one, while the point-in-time and backtest endpoints stay public. `backend/tests/test_auth.py` uses locally signed ES256 and RS256 tokens and a synthetic key server, so CI needs no Supabase project.

**Verified contributors (2026-12-05):** [iguy1](https://github.com/iguy1). [Authorship evidence](project/contribution-history.md).

**GitHub:** [#188](https://github.com/nfiasco/Quant-Time-Machine/issues/188) · **Parent epic:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

#### S16.5 Save and reopen experiments

**Priority:** P1 · **Size:** M · **Sprint:** 5 · **Milestone:** M5 · **Area:** web · **Depends on:** S16.2, S16.3, S16.4, S9.5 · **Reqs:** FR-U2, FR-X1 · **Status:** Backlog

**Story:** As a researcher, I want to save an experiment and its runs to my account, so that I can come back to them later.

**Acceptance criteria**

- From the backtest builder, a signed-in user can save a spec, run it again later, and find it on a "My experiments" page.
- Each saved run records its spec, `data_version`, and metric summary, so it can be reproduced (S7.7). The full run registry and history (S13.1, S13.3) build on these tables in CISC 499.
- Signed-out users can still run the canonical example; saving asks them to sign in.

**Tasks**

- [ ] Add save and list endpoints, or Supabase queries under row-level security
- [ ] Add "Save" to the builder and results pages
- [ ] Build the "My experiments" page

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#189](https://github.com/nfiasco/Quant-Time-Machine/issues/189) · **Parent epic:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

#### S16.6 Privacy page and account deletion

**Priority:** P1 · **Size:** S · **Sprint:** 5 · **Milestone:** M5 · **Area:** web · **Depends on:** S16.2 · **Reqs:** FR-U3, NFR-8 · **Status:** Backlog

**Story:** As a user, I want to know what the app stores about me and to be able to delete it, so that I can trust it with an account.

**Acceptance criteria**

- A privacy page says what is stored (email address, saved experiments, runs), why, where (Supabase), and how to delete it. FRED's terms require a privacy policy when an app collects user information.
- A signed-in user can delete their account, which deletes their data.
- The README and the site footer link to the privacy page.

**Tasks**

- [ ] Write the privacy page
- [ ] Add "Delete my account"
- [ ] Ask the course staff whether a student project needs anything more

**Progress evidence (2026-11-08):** No implementation or completion evidence for these acceptance criteria is present in the audited commit. This remains planned work.

**GitHub:** [#190](https://github.com/nfiasco/Quant-Time-Machine/issues/190) · **Parent epic:** [#108](https://github.com/nfiasco/Quant-Time-Machine/issues/108)

## 9. Risks

Review this table at every milestone.

| ID | Risk | Likelihood | Impact | Mitigation | Related |
| --- | --- | --- | --- | --- | --- |
| R1 | Free price data leaves out delisted companies, creating survivorship bias | High | High | Test delisted coverage (S6.1); report coverage gaps in every run (S6.7); state the limitation on the methodology page. *Oct 12:* Yahoo has none (LEH, LEHMQ, and TWTR return nothing). Tiingo covers recent delistings (Twitter) but few before 2010 (no Lehman), so check each universe member's coverage. *Nov 16:* the UD library denied WRDS access, so CRSP can't measure the gap; the per-run coverage report (S6.7) is the mitigation. *Nov 17:* every run saves its coverage report, `app.data.coverage` lists each member's price gaps, and a spec can assume a delisted holding lost more after its last close (S6.7). Companies the universe never included stay out of view. | S6.1, S6.7 |
| R2 | Historical index membership is proprietary or incomplete | High | Medium | Start with a small, documented universe (S6.5); add a rules-based universe later (S6.6) | S6.5, S6.6 |
| R3 | XBRL fundamentals start in 2009–2011, and tags vary by company and year | High | Medium | Tag mapping with a coverage report (S5.6); coverage-aware specs and assistant (S11.2); expect thin data in 2010–2011 | S5.6, S7.8 |
| R4 | Timestamps are ambiguous: the timezone of acceptance times, ALFRED's date-only vintages, and missing early vintages | Medium | High | Verify against source pages (S5.1); use conservative defaults (S4.3); lock behavior in with golden tests (S3.6). *Oct 11:* confirmed. EDGAR's JSON acceptance times run ahead by the Eastern UTC offset, and FRED's real-time parameters default to today. Both are now rules in [`doc/reference/time-model.md`](reference/time-model.md) with named tests. | S3.6, S4.3, S5.1 |
| R5 | API rate limits or outages slow ingestion | Medium | Medium | Raw cache and idempotent ingestion (S3.4); bulk files (S5.8); ingest once and reuse | S3.4, S5.8 |
| R6 | A source's terms don't allow display in a public app | Medium | High | Review terms before choosing sources (S2.3); keep data out of git; show only what the terms allow. *Oct 11:* this has happened for prices. Tiingo's free and Power plans are internal use only, so settle display rights before M5 (D2), and show FRED's required notice. | S2.3, S6.1 |
| R7 | The assistant mistranslates questions or states wrong numbers | High | High | Schema-validated specs, user confirmation, numbers only from the engine, and an eval suite | S11.2, S11.3, S11.4, S11.7 |
| R8 | The model's training data leaks hindsight into experiments | Medium | Medium | The AI translates rather than picks; time-locked tools; variant logging; research memo | S2.5, S10.3, S11.8 |
| R9 | The scope is too big for two semesters | High | High | The live walking-skeleton page arrived on November 10, after its October 25 target; a P0-only demo path; the cut order in [§5.5](#55-if-we-fall-behind); re-plan at every milestone | All epics |
| R10 | Hosting limits (timeouts, bundle or disk size) block long backtests | Medium | Medium | Hosting spike in Sprint 2 (S1.6); background runs (S8.4); performance baseline (S15.2). *Nov 8:* hosting benchmarks and Railway deployment are committed. The simulation is not built yet; batched reads, background execution, interruption recovery, and final CPU/memory sizing remain in S7.3/S8.4. The production volume holds the 8.6 MB universe-v1 store ([`doc/reference/hosting.md`](reference/hosting.md)). *Nov 29:* a whole canonical run took 368 seconds on the host, in the background with no time limit, and the service's limits are 4 vCPU and 2 GB, above that run's measured peak (S8.4). *Dec 11:* the [performance baseline](research/performance-baseline.md) put 73% of a run in DuckDB's queries, and filed the fixes ([#228](https://github.com/nfiasco/Quant-Time-Machine/issues/228), [#229](https://github.com/nfiasco/Quant-Time-Machine/issues/229)). | S1.6, S8.4, S15.2 |
| R11 | AI costs grow with public use | Medium | Medium | Access control, rate limits, spend caps, and prompt caching | S11.6, S15.6 |
| R12 | Team capacity dips around midterms, Thanksgiving, and finals | High | Medium | Lighter sprints where expected, small pull requests, pairing on critical stories, and a current board | S1.2 |
| R13 | Knowledge silos: one person is the only one who understands XBRL or the engine | Medium | Medium | Rotate reviewers, write module docs, and pair on L-sized stories | S1.4 |
| R14 | Secrets get committed. It happened on Oct 9: a FRED key in a notebook, which gitleaks didn't catch because notebook JSON escapes quotes. | High | High | *Nov 16:* the key is revoked, and history is left as is (S1.3). Keys only in git-ignored `.env` files; review notebooks for keys and outputs before merging; scan before going public | S1.3, S1.5 |
| R15 | Accounts bring personal data and new security work. A missing row-level security rule or a leaked secret key would expose users' data, and the free Supabase project pauses after a week without activity. | Medium | High | Row-level security tests (S16.2); keep the secret key on the server (NFR-8); a privacy page (S16.6); security review (S15.7); use the project before demos, or upgrade for the demo month | E16, S15.7 |

## 10. Decision log

Open decisions, each owned by a story. When one is made, record the outcome and the date here and in the story.

| ID | Decision | Options | Current leaning | Decide by | Story | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | Point-in-time storage | DuckDB + Parquet, PostgreSQL, SQLite | **Parquet files queried with DuckDB, in-process.** On 1M rows it was about 10× faster than PostgreSQL for snapshots and about 18× for backtest-style as-of joins, with no server to run. Accounts and user data are a separate store in Supabase (PostgreSQL and Auth; D9, D10). See [`doc/reference/storage.md`](reference/storage.md). | Sprint 1 | S3.2 | Decided 2026-10-11 (pending team review) |
| D2 | Daily price source | Tiingo, Stooq, yfinance, Alpha Vantage, WRDS/CRSP | **Tiingo end-of-day API**: raw closes plus split and dividend fields on every bar (confirmed: AAPL's raw $702.10 close on 2012-09-19). Delisted coverage is partial. Yahoo returns split-adjusted closes and no delisted tickers; Stooq blocks scripts; Alpha Vantage's free tier has no history. WRDS (CRSP) access was denied by the UD library on 2026-11-16. Display rights need settling before M5. See [`doc/reference/data-sources.md`](reference/data-sources.md#daily-prices-decision-d2). | Sprint 1 | S6.1 | Decided 2026-10-11; the test pull on 2026-10-12 confirmed it (pending team review) |
| D3 | Universe v1 | Curated list with history, Dow 30 history, reconstructed S&P 500, top N by market cap | **A curated list, `starter_large_caps`:** 50 to 100 large US companies (v1 aims for 50). Each is a member from the effective date it joined the S&P 500 until the date it left, cited from S&P's public announcements, from 2010-01-01 on. It deliberately includes at least 10 companies that left and 10 that joined, Tesla among them for rule 8's test. Every member files 10-Ks and 10-Qs and has Tiingo prices for its whole membership; gaps are listed, not dropped. *Built 2026-10-31 (S6.5):* 50 members, 13 that joined after 2010 and 13 that left; ingestion loads them with SPY. See [`doc/reference/data-sources.md`](reference/data-sources.md#universe-v1-starter_large_caps-decision-d3). | Sprint 3 (moved from early Sprint 2; the M2 set unblocks ingestion) | S6.5 | Decided 2026-10-29 (pending team review) |
| D4 | Backend and data hosting | Vercel, Render, Railway, Fly.io, AWS Lambda, ECS on Fargate, AWS Batch, Step Functions, Google Cloud Run, Cloudflare, object storage for data | **Railway's Hobby plan:** the same container, built from GitHub on each merge to `main` and always on, for $5 a month with $5 of usage included (the API should use about $2–3). It has no cold starts, unthrottled CPU, and no time limit on background work, so S8.4 runs backtests in a thread. Railway reopened sign-ups on 2026-11-02, but its 2026-10-21 security incident still has no final report, so the host keeps few secrets. Google Cloud Run's free tier is the way out if paying stops being worth it. DuckDB stays. *History:* Fly.io was decided on 2026-10-23 and ran on its free trial until 2026-10-31, and AWS Lambda led from 2026-10-31. See [`doc/reference/hosting.md`](reference/hosting.md). | Sprint 2 | S1.6 | Decided 2026-11-06 (pending team review), replacing Fly.io (2026-10-23). Deployed 2026-11-07 (S15.1) |
| D5 | Default decision and fill timing | 09:30 ET decision with same-day close fill, or next-day open fill | **09:30 ET decision, same-day close fill**, configurable per spec; next-day open is a robustness check (S14.3). See [`doc/reference/time-model.md`](reference/time-model.md#10-fills-strictly-after-the-decision-by-default-the-decision-days-close-d5). | Sprint 1 | S3.1 | Decided 2026-10-11; ratified by the team 2026-11-16 |
| D6 | Model, API, and where the agent loop runs | Claude through the Anthropic API (default candidate) or alternatives; backend or frontend | Claude through the Anthropic API, with the loop in the Python backend | Sprint 7 | S11.1 | Open |
| D7 | How the assistant reaches the tools | Same-process calls, MCP over Streamable HTTP, or both | The same functions behind both; decide in the spike | Sprint 7 | S10.1 | Open |
| D8 | Charting library | Recharts, Chart.js, lightweight-charts, others | **Recharts, through shadcn's `chart` component** (`frontend/components/ui/chart.tsx`), for every chart. It draws SVG with the `--chart-*` tokens, so both themes work as they are, renders on the server at a starting size, and has tooltips and keyboard support; and it's a shadcn component, as the guidelines ask. lightweight-charts and Chart.js draw on a canvas, so every color would have to be read out of the CSS by hand, and hand-drawn SVG would leave S9.3 to build its own. Recharts 3 needs `react-is` to match React, so it's pinned with React. | Sprint 4 | S9.3, S9.6 | Decided 2026-11-23 (S9.6; pending team review) |
| D9 | Access control and sign-in | Access code, GitHub sign-in, Supabase Auth accounts, none | **Supabase email/password Auth**, email confirmation and password reset; cookie-backed SSR sessions verified with Auth. Backend S16.4 verifies asymmetric JWTs via project JWKS (issuer/audience/expiry), with explicit opt-in Auth `/user` verification for legacy/local HS256. See [`supabase/README.md`](../supabase/README.md#d9-authentication-and-token-verification). | Sprint 2 (original target passed) | S16.1 | Decided 2026-11-16 (pending team review) |
| D10 | Run registry storage | Files, SQLite, PostgreSQL | Supabase PostgreSQL with row-level security, alongside accounts (D9), in the tables from S16.2; files until accounts exist. Runs point to market data by `data_version` and never copy it ([`doc/reference/storage.md`](reference/storage.md#two-stores-point-in-time-data-and-accounts)). | Sprint 3 (not yet implemented) | S16.2 | Open |
| D11 | License | MIT, Apache-2.0, other | **MIT** ([`LICENSE`](../LICENSE)); the team confirmed it fits the course's code-ownership expectations | Sprint 1 | S1.3 | Decided 2026-10-11; confirmed 2026-11-16 |
| D12 | Knowledge-time input and timestamps in API responses | Reject a time without an offset, or read it as New York time; echo times in UTC or in New York time | **A time without an offset is New York time**, which is the market clock and what the web app already sends. A local time that never happened or happened twice (the daylight-saving hours) gets a 422. Responses write every timestamp in New York time with its offset. See [time-model rule 3](reference/time-model.md#3-a-bare-date-means-0930-et-and-a-time-without-an-offset-is-new-york-time) and [`doc/reference/api-v1.md`](reference/api-v1.md). | Sprint 2 | S8.1 | Decided 2026-10-19; ratified with the time model 2026-11-16 |

## 11. Glossary

| Term | Meaning |
| --- | --- |
| As-of query | A question asked "as of" a knowledge time, which returns only what was public by then |
| Knowledge time (*T*) | The moment a decision is made; the limit on what data it can use |
| `available_at` | When a fact became public |
| `ingested_at`, data version | When our database stored a fact; a data version is a snapshot of the store that makes runs reproducible |
| Vintage | One published version of an economic series. ALFRED keeps all of them. |
| Real-time period | ALFRED's `realtime_start` to `realtime_end`: the dates during which a value was the current published one |
| Acceptance time | When EDGAR accepted a filing, which is effectively when it became public |
| Accession number | EDGAR's unique ID for a filing |
| XBRL, company facts | Machine-readable financial data tagged in filings; the SEC publishes all of a company's facts as JSON |
| Restatement, amendment | A later correction of reported numbers; a filing such as a 10-K/A amends an earlier one |
| Look-ahead bias | Using information in a backtest before it was actually available |
| Survivorship bias | Testing only companies that still exist today, ignoring those that failed or were delisted |
| Data snooping | Trying many variants and keeping the best, which overstates how good an idea is |
| Universe | The set of companies eligible at each decision |
| Rebalance, decision, fill | The scheduled portfolio update; the moment the choice is made; the price at which trades execute |
| Benchmark | What a strategy is compared with. Default: SPY, an S&P 500 index ETF. |
| Momentum (12-1) | The return over the past 12 months, skipping the most recent month |
| Revenue growth acceleration | This quarter's year-over-year revenue growth minus last quarter's |
| Sharpe ratio, max drawdown, turnover | Return per unit of risk; the largest peak-to-trough loss; how much of the portfolio trades at each rebalance |
| MCP (Model Context Protocol) | An open standard for connecting AI applications to tools and data |
| Experiment spec | The validated JSON document that fully describes a backtest |
| Walking skeleton | The thinnest end-to-end version of the system, built first to prove the pieces connect |
| Spike | A short, time-boxed investigation that ends in a decision |

## 12. References

- The team's Problem Exploration (CISC 498 course deliverable, Fall 2026).
- Sprint 1 write-ups: [time model](reference/time-model.md), [data sources and terms](reference/data-sources.md), and [storage decision](reference/storage.md); the evidence is in [`backend/spikes/`](../backend/spikes/).
- ALFRED API documentation: <https://fred.stlouisfed.org/docs/api/fred/alfred.html>
- FRED API Terms of Use: <https://fred.stlouisfed.org/docs/api/terms_of_use.html>
- SEC, accessing EDGAR data (fair access and User-Agent): <https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data>
- Tiingo end-of-day API: <https://www.tiingo.com/documentation/end-of-day>
- FRED API documentation: <https://fred.stlouisfed.org/docs/api/fred/>
- SEC EDGAR APIs: <https://www.sec.gov/search-filings/edgar-application-programming-interfaces>
- QuantConnect research guide, on sources of bias: <https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/research-guide>
- Daniel, Sornette, and Wöhrmann, "Look-Ahead Benchmark Bias in Portfolio Performance Evaluation": <https://arxiv.org/abs/0810.1922>
- Bailey and López de Prado (2014), "The Deflated Sharpe Ratio," *Journal of Portfolio Management*.
- Model Context Protocol: <https://modelcontextprotocol.io>, and its Python SDK: <https://github.com/modelcontextprotocol/python-sdk>
- Claude API docs on [tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview), [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), and [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- GitHub Projects documentation: <https://docs.github.com/en/issues/planning-and-tracking-with-projects>
- `exchange_calendars`: <https://github.com/gerrymanoim/exchange_calendars>
- DuckDB: <https://duckdb.org>
