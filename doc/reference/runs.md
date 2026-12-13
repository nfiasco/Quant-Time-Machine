# Run records, determinism, and the audit

> **Stories S7.7, S8.4, S6.7, and S9.6.** Version 1, 2026-11-12; [runs from the API](#runs-from-the-api) added 2026-11-15, [the coverage report](#the-coverage-report) 2026-11-17, and [the members record](#the-members-record) 2026-11-23. To change what a run saves, update [`app/backtest/records.py`](../../backend/app/backtest/records.py), [`app/backtest/audit.py`](../../backend/app/backtest/audit.py), [`app/backtest/coverage.py`](../../backend/app/backtest/coverage.py), [`app/backtest/members.py`](../../backend/app/backtest/members.py), [`app/backtest/canonical.py`](../../backend/app/backtest/canonical.py), their tests, and this page together.

Every run saves a record: a folder of JSON files that say exactly what it used and what it produced. A reviewer can read them, check them, and run the same thing again.

```bash
cd backend
uv run python -m app.runs tests/fixtures/specs/canonical.json
```

```python
from app.backtest.spec import parse_spec
from app.config import get_settings
from app.runs import run_backtest

saved = run_backtest(parse_spec(text), get_settings())
saved.record.run_id  # names the spec, the data version, and the engine version
saved.folder  # DATA_DIR/runs/<run ID>/
```

- **The same inputs give the same bytes.** The same spec, data version, and engine version always produce the same run ID and the same files, byte for byte.
- **A run is pinned to a data version** ([`app/data/versions.py`](../../backend/app/data/versions.py)): the store's newest, unless `--data-version` names another. A run that read the whole store can't be recorded.
- **No file holds a price.** As everywhere in the engine, results are weights, returns, and dates: Tiingo's prices are for internal use only (D2).

## What a run saves

Runs live in `DATA_DIR/runs/`, one folder for each run ID.

| File | What it holds |
| --- | --- |
| `run.json` | The run ID, the spec exactly as it ran, its hash, the data version, the engine version, the git SHA, and each other file's size and SHA-256 |
| `returns.json` | `periods`: each holding period's decision and fill times, where it ends, the universe's size, turnover, cost, gross and net returns, the benchmark's return, the risk-free rate, and the portfolio's value. `equity_curve`: the portfolio's value beside the benchmark's |
| `holdings.json` | Each holding of each period: its weight, its signals' values at the decision, its return, and where it was valued |
| `trades.json` | Each trade: its fill, its weight before and after, the value traded, and its cost |
| `metrics.json` | The run's [metrics](metrics.md) |
| `warnings.json` | Each gap in the data, and what the run assumed instead |
| `coverage.json` | [What data its decisions lacked](#the-coverage-report), by security and year, and the holdings it valued at their last close |
| `members.json` | [Every member of the universe at each decision](#the-members-record): its signals' values, and whether the run held it, or why not |
| `audit.json` | [What each view the run opened read](#the-audit), and when the newest of it became known |

Every holding, trade, warning, and exit carries `decision`, the New York day of its decision, so the files join on it. The coverage report's rows go by security and year instead. Times are in UTC, as `2020-06-01T13:30:00Z`. The API shows them in New York time, as it does everywhere (D12).

`run.json` for the canonical spec from 2020 to 2022, as engine 1.0.0 saved it before runs kept `coverage.json`, with the spec and four of the files left out:

```json
{
  "data_version": "20261111T030742Z",
  "engine_version": "1.0.0",
  "files": {
    "audit.json": {
      "bytes": 1652696,
      "sha256": "…"
    },
    "metrics.json": {
      "bytes": 641,
      "sha256": "…"
    }
  },
  "git_sha": "…",
  "record_version": 1,
  "run_id": "9dfedcfa918368dcbd3d3af6d83abe4496f4ea6ed475303da691b5b1dcb2b30f",
  "spec": {},
  "spec_hash": "f62a573942cd9cea91535597a86307047874cf788c5639040e2e5b9ed7298102"
}
```

**What isn't saved, on purpose:** when the run happened, and how long it took. Either would make two runs of the same inputs differ. A run submitted to the API has them in its [job file](#runs-from-the-api), beside the runs, until the run registry keeps them (S13.1).

## The run ID and the spec hash

- **The spec hash** is the SHA-256 of the spec's [canonical JSON](#canonical-json). It hashes the validated spec, not the text it came from. So the order of its keys, its spacing, `10` against `10.0`, and whether a default such as `"rank": null` was written out don't change it. The order of a list, such as the filters, does, and so does the spec's `name`.
- **The run ID** is the SHA-256 of the canonical JSON of three things:

  ```json
  {"data_version":"20261111T030742Z","engine_version":"1.0.0","spec":{}}
  ```

  It's all 64 hex digits. The same three always give the same ID, so a run ID names its inputs, not the moment it ran.
- **The engine version** is `ENGINE_VERSION` in [`app/backtest/__init__.py`](../../backend/app/backtest/__init__.py). Raise it with any change that can change a saved result: to a signal, the portfolio, returns, metrics, or the loop, or to how `app/data` reads the store, such as how a quarter is derived.
- **The git SHA** is recorded and isn't part of the ID. It's the `GIT_SHA` setting if there is one (Railway sets `RAILWAY_GIT_COMMIT_SHA` on a deploy from GitHub), or else git's HEAD, with `-dirty` after it when tracked files have uncommitted changes. It's `null` where neither is known. The commit also pins every dependency, through `uv.lock`.
- **The record version**, `record_version`, is the version of the files' layout. It isn't part of the ID either: a new layout says the same things about the same run. Version 2 added `coverage.json`, with engine 1.1.0 (S6.7), and version 3 `members.json` (S9.6). Version 3 changed no other file, so the engine version and every run ID stayed: the pinned toy run's seven older files kept their hashes.

## Canonical JSON

[`canonical_json`](../../backend/app/backtest/canonical.py) writes a value one way only:

- An object's keys are sorted, at every level.
- The text is UTF-8, and characters are written as themselves, not as `\u` escapes.
- A number is the shortest text that reads back as the same float, as Python writes it: `0.1`, `1e-07`, `1.5e+16`. A whole float keeps its `.0`, an integer has none, and `-0.0` is written `0.0`.
- NaN and the infinities aren't JSON, and are rejected.

Hashes use the compact form, with no spaces. Files use the same text indented by two spaces, with a newline at the end, so two runs can be compared line by line with `diff`.

**Numbers are rounded before they're saved.** Every computed number in `returns.json`, `holdings.json`, `trades.json`, `metrics.json`, and `members.json` keeps 12 significant digits. `coverage.json` holds counts only. A float has 15 to 17, and the last one or two are where machines differ: CAGR is a power, and a power's last digit depends on the machine's maths library. The spec is never rounded. It's saved exactly as it ran, or the saved spec wouldn't be the one to run again.

## The audit

Every row a `PointInTimeView` returns goes in its access log ([`app/data/view.py`](../../backend/app/data/view.py)). The loop opens a view for each decision, bound to the decision's time, so the log is the list of everything that decision could have used.

One decision of the canonical spec reads about 17,700 rows: 9,300 price bars, 8,200 XBRL facts, and the rest identities, memberships, corporate actions, and the risk-free rate. From 2010 to 2025 that's about 3 million. So the loop summarizes each view's log as the view closes and keeps the summary, not the rows. For that whole period, `audit.json` is 8.7 MB of the run's 10.9 MB: 385 views, and 37,377 groups.

`audit.json` has one entry for each view the run opened, in order:

| `purpose` | Bound to | What's read through it |
| --- | --- | --- |
| `decision` | The decision's time, 09:30 ET by default | The universe's members, each signal's inputs, the benchmark's identity, and the risk-free rate |
| `fill` | The close of the decision's fill session | The bars that value the period that ends there, and that say which of the decision's choices can fill |
| `end` | The close of the run's last session | The bars that value the last period |

An entry has its `decision` (the New York day), its `knowledge_time`, its `rows`, and for each table it read:

- `rows`: how many distinct rows. A row read twice, as the revenue facts are by `rev_growth` and `rev_accel`, counts once.
- `earliest_available_at` and `latest_available_at`: when the oldest and the newest of them became known.
- `sha256`: [a hash of every row](#checking-a-hash).
- `groups`: the rows by the table's first key column, each with its `rows` and its newest row's `available_at` and `source_ref`.

| Table | A group is | Its `latest_source_ref` is |
| --- | --- | --- |
| `price_bars`, `corporate_actions` | A security | The newest bar or action read |
| `xbrl_facts` | A company, by CIK | The accession number of the last filing known |
| `macro_observations` | A series | The vintage read |
| `securities` | A security | Where its identity comes from |
| `universe_members` | A universe | The newest change to its members |

From the June 1, 2020 decision of the canonical spec, on data version 20261111T030742Z:

```json
{
  "decision": "2020-06-01",
  "knowledge_time": "2020-06-01T13:30:00Z",
  "purpose": "decision",
  "rows": 17732,
  "tables": [
    {
      "table": "macro_observations",
      "rows": 1,
      "groups": [
        {
          "key": "TB3MS",
          "latest_available_at": "2020-05-01T20:15:00Z",
          "latest_source_ref": "TB3MS vintage 2020-05-01",
          "rows": 1
        }
      ]
    },
    {
      "table": "xbrl_facts",
      "rows": 8249,
      "latest_available_at": "2020-05-26T23:59:23Z",
      "groups": [
        {
          "key": 320193,
          "latest_available_at": "2020-04-30T22:03:10Z",
          "latest_source_ref": "0000320193-20-000052",
          "rows": 248
        }
      ]
    }
  ]
}
```

(Shortened: four tables, 40 companies, and each table's hash are left out, and the keys are reordered to read more easily.) CIK 320193 is Apple, and `0000320193-20-000052` is its 10-Q for the quarter that ended in March 2020, accepted at 18:03 ET on April 30. That's the latest filing `get_latest_filing_as_of("AAPL")` gives at the same moment. Apple's newest bar is April 30's: 12-1 momentum skips May.

**What the audit proves.** On every entry, each table's `latest_available_at` is at or before the entry's `knowledge_time`, so nothing a decision read was known after it. Since that holds for the newest row, it holds for them all. S12.1 will check it on every run and show the result. A fill's view is bound to the fill session's close, after its decision, because a fill's price isn't known until then ([time model](time-model.md), rules 4 and 10).

**What it leaves out.** The rows themselves. A table's hash says a later run read exactly the same ones, and the groups say which filing, release, or bar was each one's newest. To see every row, run the decision again: the same data version gives the same rows.

### Checking a hash

A table's `sha256` covers every distinct row the view returned from it:

1. Write each row as the canonical JSON of a list: its key's values, in the order [`app/data/tables.py`](../../backend/app/data/tables.py) lists them, then its `available_at`, then its `source_ref`. Dates are written as `2020-04-01`, and times in UTC.

   ```json
   ["TB3MS","2020-04-01","2020-05-01T20:15:00Z","TB3MS vintage 2020-05-01"]
   ```

2. Sort the lines, join them with newlines, and take the SHA-256 of the UTF-8 text.

The order the rows were read in doesn't matter, which it must not: the store returns rows that tie in any order. `row_line` and `rows_hash` in [`audit.py`](../../backend/app/backtest/audit.py) do both steps.

## The coverage report

Free price data leaves out companies that stopped trading, and WRDS access was denied, so nothing can measure that gap from outside ([data sources](data-sources.md#wrds-crsp-at-the-university-of-delaware), R1). Instead, every run says where its own data ran out. `coverage.json` is reduced from the run's members, warnings, and holdings by [`app/backtest/coverage.py`](../../backend/app/backtest/coverage.py), the way `metrics.json` is from its periods. It reads no data of its own, so the audit doesn't change.

- **A member-decision** is a member of the universe at a decision.
- **It's left out for lack of data** when the member had stopped trading (`stopped_trading`), or when a signal a filter or the ranking needs had no value (`missing_signal`). A member without two signals counts once. A member that failed a filter wasn't left out for lack of data.
- **`missing`** says what it lacked, by what the signals read: `prices` for momentum, `fundamentals` for revenue growth and its acceleration, and `macro` for a macro change ([`DATA`](../../backend/app/backtest/signals/__init__.py)). A member without two kinds counts once in each, so they can add up to more than `left_out`. Missing prices usually mean too short a history, such as a spin-off's first year, rather than a missing bar: `python -m app.data.coverage` lists those (S6.7).
- **`signals`** counts each needed signal's gaps, by its ID in the spec.
- **`no_fill_price`** counts chosen members whose trade had no price at the fill.
- **`exits`** are holdings valued at their last close before their period ended: `delisted_exit` for one that stopped trading, after the spec's [assumed delisting return](portfolio.md#6-delistings), and `missing_price` for one whose bar at the period's end was missing.

`rows` has one entry for each security and New York calendar year in which it was a member at a decision, by security ID and then year, so the thin early years of XBRL show. Its `ticker` and `name` are the last it had that year. `totals` adds the rows up, and `exits` lists each exit with its last close and its period's end.

From the canonical spec, 2010 to 2025, on data version 20261111T030742Z (run `40365a9a…`), with one of its 637 rows and one of its three exits:

```json
{
  "decisions": 192,
  "totals": {
    "member_decisions": 7529,
    "left_out": 326,
    "stopped_trading": 0,
    "missing": { "fundamentals": 312, "prices": 25 },
    "signals": { "mom_12_1": 25, "rev_accel": 312 },
    "no_fill_price": 0,
    "exits": 3
  },
  "rows": [
    {
      "security_id": "abbvie",
      "ticker": "ABBV",
      "name": "AbbVie Inc.",
      "year": 2013,
      "member_decisions": 12,
      "left_out": 12,
      "stopped_trading": 0,
      "missing": { "fundamentals": 8, "prices": 12 },
      "signals": { "mom_12_1": 12, "rev_accel": 8 },
      "no_fill_price": 0,
      "exits": 0
    }
  ],
  "exits": [
    {
      "decision": "2019-11-01",
      "security_id": "celgene",
      "ticker": "CELG",
      "kind": "delisted_exit",
      "valued_at": { "session": "2019-11-20", "price": "close" },
      "end": { "session": "2019-12-02", "price": "close" }
    }
  ]
}
```

(The file's keys are in sorted order; they're reordered here to read more easily.) AbbVie, spun off from Abbott in January 2013, had no 12-1 momentum at any decision that year and no revenue acceleration at eight, so all twelve of its member-decisions were left out. Over the run, 326 of 7,529 member-decisions were left out, 4.3%: the counts the [canonical write-up](../research/canonical-backtest.md#what-the-engine-warned-about) took from the warnings by hand. Celgene stopped trading after November 20, 2019, while held, and was sold at the next fill.

## The members record

A run's holdings say what it bought, and its warnings which members it left out for lack of data. Neither says what a member that failed a filter scored, so nobody could see why a decision passed over a company it knew about. `members.json` has every member of the universe at every decision, in decision order, then security ID order. Like the coverage report, it's reduced from what the loop recorded, by [`app/backtest/members.py`](../../backend/app/backtest/members.py): each decision's members, every signal's value or reason for each of them, and the targets the decision chose. It reads no data of its own.

Each member gets one `outcome`, checked in the order the loop decides:

| `outcome` | When |
| --- | --- |
| `stopped_trading` | It had stopped trading by the decision, so no signal was evaluated for it |
| `missing_signal` | A signal a filter or the ranking needs had no value: `missing` lists them, the filters' first, and `reasons` says why |
| `failed_filter` | It had them all, but failed a filter: `failed` lists every one, by its place in the spec's `filters`, from 0 |
| `held` | The decision chose it, at `weight`, and the run held it until the next fill |
| `no_fill_price` | The decision chose it, but it had no price at the fill, so it was neither bought nor sold short |
| `wiped_out` | The decision chose it, but the run ended there, before its trades were made |
| `outside_ranking` | It passed every filter, but the ranking didn't put it in an end the portfolio holds, or a long-short portfolio had too few members to rank |

- **`signals`** has every signal in the spec, by its ID, with `null` for one the member had no value for, and `reasons` a sentence for each `null`. `holdings.json` leaves those out instead.
- **`weight`** is the target weight of a member the decision chose, negative for a short, whether or not it was held. **`rank`** is a member's place in the ranking of those that passed every filter, from 1 for the highest value, as the portfolio ranks them; `null` without a ranking.
- **`cik`** is the key of the member's group of XBRL facts in [the audit](#the-audit), and its `ticker` and `name` are the ones it had at the decision.

From the canonical spec on data version 20261111T030742Z (run `40365a9a…`), Apple at the June 1, 2020 decision, one of the 29 of 40 members that failed a filter that day:

```json
{
  "decision": "2020-06-01",
  "security_id": "apple",
  "ticker": "AAPL",
  "name": "Apple Inc.",
  "cik": 320193,
  "outcome": "failed_filter",
  "weight": null,
  "signals": { "mom_12_1": 0.693680328621, "rev_accel": -0.0839275653488 },
  "reasons": {},
  "missing": [],
  "failed": [0],
  "rank": null
}
```

(The file's keys are in sorted order; they're reordered here to read more easily.) Apple's revenue growth slowed by 8.39 points, so it failed the spec's first filter, `rev_accel > 0` ([signals](signals.md#3-revenue-growth-acceleration)). Over the run, 2,868 member-decisions were held, the holdings' count, 4,335 failed a filter, and 326 were left out for lack of data, the coverage report's count.

## Determinism

**The promise.** The same spec, data version, and engine version give the same run ID and byte-identical files (FR-B3, NFR-2).

**What makes it hold:**

- Every read is pinned to a data version, whose files never change ([`versions.py`](../../backend/app/data/versions.py)).
- The engine only reads through views, never the clock or the network, and has no randomness.
- Holdings, trades, and warnings are in a fixed order, and the audit doesn't depend on the order of reads.
- The files are canonical JSON, their numbers are rounded, and none has a time of day in it.

**How it's checked**, in CI on every pull request ([`tests/test_records.py`](../../backend/tests/test_records.py)):

- `test_the_same_inputs_give_byte_identical_files` runs a spec twice in one process and compares every byte.
- `test_two_processes_give_byte_identical_files` runs the command in two fresh processes with different hash seeds. Python orders a set of strings differently in each process, so anything that leaned on that order would differ between them, though never within one.
- `test_a_pinned_runs_files_never_change` has a toy run's ID and file hashes written into the test. A laptop and CI's Linux must both produce them, and a change to the engine that changes a result fails it until `ENGINE_VERSION` is raised.

### Saving a run that's already saved

A run ID names its inputs, so saving the same run again finds its folder there.

- **The same results:** the folder is left as it is, with the git SHA that first wrote it.
- **An older layout:** a folder whose `run.json` doesn't list a file the new layout has, such as `members.json` before record version 3, is written again whole if every file it kept is the same, with the new layout and the git SHA that saved it again. That's how a saved run gains a new file: run its spec again on its data version, `--data-version` and all. The API never does: it answers with a saved run as it is.
- **Different results:** the same inputs gave two answers, which means the engine changed without a new `ENGINE_VERSION`. `write_run` raises `RunConflictError`, which names the files that differ. Raise the version, or replace the saved run with `--overwrite`.

A folder is written whole or not at all: the files are written beside it, then moved into place.

## Runs from the API

`POST /v1/backtests` runs a spec the same way the command does, through `run_backtest`, but in the background ([`app/run_queue.py`](../../backend/app/run_queue.py), S8.4; the contract is in [api-v1.md](api-v1.md#backtests)).

- **The ID comes first.** A run ID needs only the spec, the data version, and the engine version, so the API answers with it before the run starts. The data version is the store's newest when the spec is submitted.
- **A job file holds the status:** `DATA_DIR/runs/_jobs/<run ID>.json`, with the spec, the data version, the engine version, `status`, `submitted_at`, `started_at`, `finished_at` (UTC, to the second), and `error`.

  | `status` | Meaning |
  | --- | --- |
  | `queued` | Waiting for the run ahead of it |
  | `running` | In progress. How many decisions are done is kept in memory, not in the file |
  | `succeeded` | Its folder is saved |
  | `failed` | It stopped. `error` is a sentence that says why |

- **One run at a time,** in a worker thread in the API's process, with up to five waiting. A whole canonical run peaks at about 440 MB and uses one CPU, for over a minute on a laptop and five minutes on the server, and nobody signs in to start one yet.
- **The saved folder decides.** A run whose folder is saved has succeeded, whatever its job file says, and even without one: a run saved by the command is served too. Submitting a saved run again answers with it and runs nothing. A job marked `succeeded` whose folder is gone is no run at all.
- **A restart fails what was in progress.** A deploy stops the process, and the thread with it. As the server starts, it marks every job still `queued` or `running` as `failed`: "The server restarted before this run finished. Submit it again." Nothing half-written is left, because a run's folder is moved into place whole.
- **A failed run can be submitted again.** Its job file is replaced.
- **What a failed run says.** A spec the engine refuses gives the engine's sentence, which names the field. Anything else says only that the problem is on our side, and the server's log has the rest.
- **`execute(run_id, settings)` is a plain function** that reads a job's file, runs it, and writes how it ended. A thread calls it now, and a task queue could call it the same way on a host without background threads ([hosting](hosting.md)).

## Known limitations

- **Rounding can't cover every case.** If two machines' results straddle a rounding boundary, their 12th digits differ. None has been seen, and the pinned test would show one.
- **The pinned hashes were produced on macOS.** CI's Linux run is the first check that another machine agrees.
- **The audit is a summary.** It proves the timing of every row and names each group's newest source, but it doesn't list the rows.
- **A member that had stopped trading has no signals** in the members record, since the loop evaluates signals only for members that were trading.
- **The coverage report only knows the universe's members.** It can't count the companies a universe never included because our prices don't cover them, such as Lehman Brothers. Universe v1's [coverage gaps](data-sources.md#universe-v1-starter_large_caps-decision-d3) list those.
- **The audit covers what views returned.** The catalogs' coverage reads return date ranges, not rows, and aren't logged. The engine doesn't use them.
- **A `-dirty` git SHA** says the code had uncommitted changes, not what they were.
- **Runs aren't tied to a user yet,** and two people who run the same spec on the same data share one folder. Accounts and the run registry come with S13.1.
- **The deployed server keeps its runs on its volume,** at `/data/runs`, which belongs to the server's user ([hosting](hosting.md#next-steps)). A store upload leaves them alone, but nothing copies them anywhere else, and a run saved on a laptop isn't there until it's run there too.
- **One server runs the jobs.** The queue assumes it's the only process using its `_jobs` folder, which holds for one replica. Two servers on one folder could each run the same spec, and one's restart would fail the other's jobs.
- **Job files are never cleaned up.** Each is a few kilobytes. The run registry replaces them (S13.1).
- **Re-running needs the data version's files.** Deleting a table to rebuild it breaks every run pinned to a version that lists its files ([database choice review](../research/database-choice-review.md)).
