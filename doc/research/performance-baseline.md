# Performance baseline

> **Story S15.2.** Measured 2026-12-11 at commit `10f5aec`, on data version 20261111T030742Z and engine 1.1.0. The server's backtest is the run of 2026-11-29 (S8.4). After a change meant to make something faster, run it again and add the new numbers beside these.

**The question.** NFR-5 sets two targets: a single as-of lookup under 300 ms, and the canonical 2010–2025 backtest under 60 seconds. Does the app meet them?

**The short answer.** Single lookups do, on a laptop and on the deployed API. The Time Machine's snapshots miss on the deployed API. The backtest misses everywhere: it takes three times the target on a laptop and six times on the server.

| | Target | Laptop | Deployed API |
| --- | ---: | ---: | ---: |
| Single lookups: a value, filings, fundamentals, or a catalog (p95) | 300 ms | 11–34 ms | 170–246 ms |
| The Time Machine's example, a snapshot of two companies (p95) | 300 ms | 223 ms | **715 ms** |
| The largest snapshot, of ten companies (p95) | 300 ms | **954 ms** | **2,675 ms** |
| Any of these from the API's cache (p50) | 300 ms | 0.6 ms | 16–20 ms |
| The canonical backtest | 60 s | **182 s** | **368 s** |

Bold misses its target. Both misses have the same cause: many small queries, each of which opens its table's Parquet files again. [Four issues](#hot-spots-and-the-issues-filed) follow from it.

## Since then

**2026-12-11, with the store in memory ([#228](https://github.com/nfiasco/Quant-Time-Machine/issues/228)).** A view pinned to a data version now reads tables that the process loads once, on one DuckDB thread. Measured the same evening as the baseline, with the same data and the same requests. The server's earlier backtest is 2026-11-29's:

| | Laptop, before | Now | Deployed API, before | Now |
| --- | ---: | ---: | ---: | ---: |
| Single lookups (p95) | 11–34 ms | 5–13 ms | 170–246 ms | 39–75 ms |
| A snapshot of one company (p95) | 124 ms | 53 ms | **527 ms** | 192 ms |
| The Time Machine's example, of two companies (p95) | 223 ms | 93 ms | **715 ms** | **456 ms** |
| The largest snapshot, of ten companies (p95) | **954 ms** | **408 ms** | **2,675 ms** | **1,942 ms** |
| The canonical backtest | **182 s** | **77 s** | **368 s** | **300 s** |
| Its CPU time | 725 s | 77 s | About 850 s | About 290 s |
| Memory at its peak | 387 MB | 441 MB | 0.44 GB | 0.50 GB |

- **The results are the same.** On the laptop, the run's files match the saved run's, byte for byte. On the server, the same spec under another name gave the saved run's results, holdings, and trades.
- **Loading takes 0.1 s on the laptop,** once in a process: the first request took 176 ms, and the next 5 ms.
- **The server's slowest requests are now close to its typical ones.** A single lookup's p95 there was 2.5 to 3 times its p50, and it's now at most 1.3 times.
- **What's left of the laptop's run:** its 60,642 queries take 35 s, the audit 15 s, checking and logging the rows 14 s, and the signals, returns, and the rest of the loop 12 s.

**Why the server's backtest gained so little.** It needs a third of the CPU time it did. But before, DuckDB spread that work over two to three cores, and now one core does it all, and one core there is slow at this work. A check inside the container timed the spec's 12 decisions of 2020, on one DuckDB thread:

| | Laptop | Server | Times as long |
| --- | ---: | ---: | ---: |
| DuckDB's queries | 2.3 s | 11.5 s | 5.0 |
| Checking and logging their rows | 1.0 s | 3.3 s | 3.3 |
| Audit summaries | 1.1 s | 2.8 s | 2.5 |
| Signals, returns, and the rest of the loop | 0.8 s | 2.3 s | 2.9 |
| All of it | 5.2 s | 20.2 s | 3.9 |

- **It isn't only the processor.** A plain Python loop takes about 1.75 times as long there, on an AMD EPYC 9655, and the CPU limit never held the run back. We don't know yet what else slows the queries.
- **One DuckDB thread is the fastest there too:** two took 22.1 s, and four 21.9 to 22.3 s. Four is what DuckDB starts by default, one for each vCPU the service may use.

**What it means for 60 seconds.** On the laptop, batching the reads ([#229](https://github.com/nfiasco/Quant-Time-Machine/issues/229)) should be enough. It should help the server more, since queries are 57% of its run. But everything else would still take about 130 s there (estimated), and halving the audit ([#231](https://github.com/nfiasco/Quant-Time-Machine/issues/231)) would save about 20 s of that. So the issues filed so far don't bring the server to the target: it needs the cause of that slowness found, less work for each decision, or a target that says it's for a laptop.

The rest of this page is the baseline, as it was measured before that change.

## How it was measured

[`backend/scripts/timing_baseline.py`](../../backend/scripts/timing_baseline.py) times both. From `backend/`:

```bash
uv run python scripts/timing_baseline.py --repeat 50            # lookups, on the laptop
uv run python scripts/timing_baseline.py --url https://quant-time-machine-api.up.railway.app
uv run python scripts/timing_baseline.py --backtest --repeat 3  # about 10 minutes then, 4 now
```

- **The laptop** is an Apple M3 Pro with 11 cores and 18 GB, running macOS 27.2, Python 3.14.10, and DuckDB 1.5.6. It was on battery, with Low Power Mode off. Its lookups run inside the process, so there's no network in them.
- **The deployed API** is Railway's, limited to 4 vCPU and 2 GB ([hosting](../reference/hosting.md#settings)). It was asked from a laptop in Delaware, on one connection kept open. `/health`, which reads no data, shows the network's share: 17 ms.
- **Every lookup asks about its own moment.** The API caches its answers (S8.6), so asking the same thing again times the cache. Each request asks about a different microsecond just after 09:30 ET on June 5, 2020, and the response's `Cache-Status` confirms that the API worked the answer out. Nothing in our data became public in that minute, so the answers are 09:30's.
- **The backtest is the run the API makes.** The script calls `run_backtest`, saves the run to a temporary folder, and checks its eight result files against the saved run `40365a9a…`. They were the same, byte for byte.
- **A p95** is the nearest rank: of 50 requests on the laptop, and of 20 to the deployed API.

## Lookups

In milliseconds, with the API working out every answer:

| `GET` | Laptop, p50 | p95 | Deployed, p50 | p95 |
| --- | ---: | ---: | ---: | ---: |
| `/health`, which reads no data | 0.7 | 0.7 | 17 | 21 |
| `/v1/macro/UNRATE` | 11 | 11 | 59 | 183 |
| `/v1/macro/UNRATE/revisions` | 11 | 12 | 60 | 170 |
| `/v1/filings/AAPL/latest` | 16 | 19 | 73 | 189 |
| `/v1/filings/AAPL` | 17 | 18 | 70 | 176 |
| `/v1/fundamentals/AAPL` | 17 | 20 | 81 | 205 |
| `/v1/catalog/companies` | 28 | 34 | 98 | 246 |
| `/v1/catalog/series` | 13 | 14 | 56 | 175 |
| `/v1/snapshot`: AAPL and UNRATE | 106 | 124 | 299 | **527** |
| `/v1/snapshot`: AAPL, TSLA, UNRATE, and FEDFUNDS | 200 | 223 | 524 | **715** |
| `/v1/snapshot`: ten companies and two series | 844 | **954** | 2,217 | **2,675** |

- **The cache hides this from everyone but the first to ask.** A repeat takes 16 to 20 ms from the deployed API, nearly all of it the network. But the cache answers one exact request, so whoever picks a new moment, or other companies, waits for the numbers above.
- **A snapshot is many lookups in one request.** It takes 29 queries for one company and one series, 56 for the Time Machine's example, and 256 for ten companies and two series. Half of them read `securities`, because every read function resolves the company's ticker and CIKs again.
- **On the server, some requests take far longer than most.** A single lookup's p95 there is about 2.5 to 3 times its p50, while on the laptop it's within a quarter. The network isn't why: `/health` has a p95 of 21 ms. We haven't found the cause, but it went away with the store in memory ([above](#since-then)).

## The canonical backtest

| Run | Time | CPU time |
| --- | ---: | ---: |
| Laptop, 1 | 181.5 s | 729 s |
| Laptop, 2 | 181.7 s | 725 s |
| Laptop, 3 | 188.3 s | 745 s |
| Server, 2026-11-29 | 368 s | Not measured |

- **It keeps four cores busy,** because DuckDB spreads each query over several threads. S8.4 had put a laptop's run at one CPU.
- **Memory** peaked at 387 MB, over the three runs in one process.
- **The server's run wasn't repeated.** The engine hasn't changed since, and submitting the same spec there returns the saved run.

## Where the time goes

The laptop's median run, by part. The parts add up to the whole:

| Part of the run | Calls | Seconds | Share |
| --- | ---: | ---: | ---: |
| Opening and closing views | 385 | 3.9 | 2% |
| DuckDB's queries | 60,642 | 132.2 | 73% |
| Checking and logging their rows | 60,642 | 17.5 | 10% |
| Audit summaries | 385 | 14.8 | 8% |
| Signals, returns, and the rest of the loop | 1 | 12.8 | 7% |
| Building and saving the record | 1 | 0.6 | 0% |

Its reads by table, each with the time to check and log its rows:

| Table | Queries | Rows | Seconds | ms per query |
| --- | ---: | ---: | ---: | ---: |
| `price_bars` | 13,457 | 1,810,601 | 56.5 | 4.20 |
| `xbrl_facts` | 7,529 | 1,137,855 | 32.1 | 4.27 |
| `securities` | 28,708 | 37,147 | 30.8 | 1.07 |
| `corporate_actions` | 10,564 | 23,181 | 29.6 | 2.80 |
| `macro_observations` | 192 | 192 | 0.4 | 2.00 |
| `universe_members` | 192 | 7,529 | 0.3 | 1.64 |

- **The engine asks about one member at a time,** which makes about 316 queries for each decision and its fill. Nearly half of them read `securities`, only to say who a company is.
- **Half of a price query goes on files it doesn't need.** One company's eleven months of prices take 3.9 ms from the table's 56 files, 2.0 ms from the two that hold its rows, and 1.7 ms from memory.
- **The rest is Python working through three million rows,** from a store of 380,000. Each row is checked, logged, used, and hashed for the audit, and most are read again at the next decision: one month's momentum window shares ten of its eleven months with the next one's.

## Hot spots, and the issues filed

In the order to fix them. Each issue has its acceptance criteria.

1. **Every query opens the Parquet files again** ([#228](https://github.com/nfiasco/Quant-Time-Machine/issues/228)). The whole store loads into memory in 0.1 s. With its tables held there, the canonical run took 94 s instead of 182 s, and 77 s on one DuckDB thread, which also cut its CPU time from 725 s to 77 s. The Time Machine's example took 105 ms instead of 191 ms, and ten companies 456 ms instead of 827 ms (p50). One thread helps only in memory: on the Parquet files the run took 236 s.
2. **The engine reads one member at a time** ([#229](https://github.com/nfiasco/Quant-Time-Machine/issues/229)). At the June 1, 2020 decision, the 40 members' prices took 193 ms in 40 queries and 44 ms in one. Their identities took 42 ms and 1.5 ms.
3. **A snapshot reads each company many times** ([#230](https://github.com/nfiasco/Quant-Time-Machine/issues/230)). This is the miss that visitors see.
4. **The audit hashes every row of every view** ([#231](https://github.com/nfiasco/Quant-Time-Machine/issues/231)). That's 8% of the run now, and 19% once the store is in memory.

The in-memory runs gave byte-identical results.

**Not filed: caching each decision's signals,** the story's own example. It can't speed up a spec's first run. It would help runs that share their signals and differ in their filters or costs, so decide it with the parameter sweeps (S14.2), once the first two fixes are measured.

## What 60 seconds would take

| The canonical run on the laptop | Time | |
| --- | ---: | --- |
| As it is | 182 s | Measured |
| With the store in memory (#228) | 94 s | Measured |
| And one DuckDB thread | 77 s | Measured |
| And the reads batched (#229) | About 50 s | Estimated: 42 of the 77 s aren't queries, and the few queries left should take under 10 s |
| And the audit halved (#231) | About 43 s | Estimated |

So a laptop should meet the target with the first two issues. The server is less certain. At twice the laptop's time, as now, it would still need about 100 s. But it also has fewer CPUs, and CPU time is what these changes cut most, so measure it again before planning more. *Measured since:* the server gained much less than the laptop ([why](#since-then)).

## Limits

- **One laptop, with its usual apps open.** The three full runs were within 7 s of each other, but two tries of a 12-decision run took 11.2 s and 13.9 s. Compare changes on the same machine, on the same day.
- **One request at a time.** Nothing here says how the API does with several visitors at once, or with a backtest running beside them.
- **Twenty requests for each lookup on the server,** from one place, on one evening.
- **The in-memory numbers come from a trial patch,** which loaded each table once and gave every view a cursor on it. It isn't in the repository, and it skipped what real code must handle, such as a new data version arriving.
- **NFR-5 doesn't say which machine its targets are for.** This page gives both. The server is the one that visitors wait for.
