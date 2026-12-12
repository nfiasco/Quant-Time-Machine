"""Times the app against NFR-5's targets (S15.2): a single as-of lookup under 300 ms, and
the canonical backtest under 60 s. The results are in
doc/research/performance-baseline.md.

From backend/:

    uv run python scripts/timing_baseline.py              # lookups, on DATA_DIR's store
    uv run python scripts/timing_baseline.py --cache      # the same, from the API's cache
    uv run python scripts/timing_baseline.py --url https://quant-time-machine-api.up.railway.app
    uv run python scripts/timing_baseline.py --backtest   # about 3 minutes a run

**Lookups** are requests the web app sends, as of June 5, 2020 at 09:30 ET, the acceptance
example in doc/reference/time-model.md: a macro value and its revisions, a company's
filings and fundamentals, the catalogs, and the Time Machine's snapshot of one company, of
its example's two, and of ten, the most it takes. `/health` reads no data, so with --url
it shows the network's share of the others.

- In process, the default, the API reads DATA_DIR's store through FastAPI's TestClient.
  With --url, it's a running API over HTTP, on one connection that's kept open.
- The API caches its answers (app/api/cache.py). So each request asks about its own
  microsecond after 09:30, and the API must work the answer out. With --cache, they all
  ask about 09:30, and the cache answers. The table says how many it did.

**The backtest** is `run_backtest` (app/runs.py), as the API's worker calls it, on
tests/fixtures/specs/canonical.json. It's timed whole, then by part, by wrapping the
functions it calls: nothing in app/ changes. If DATA_DIR/runs has the same run, its
results must match.

It only reads the store, and saves runs to a temporary folder. It prints Markdown. With no
local store, it says so and exits 0. It exits 1 if a request doesn't answer 200, or if a
run's results differ from the saved run's. A missed target isn't a failure: this measures,
and gates nothing.
"""

import argparse
import itertools
import math
import os
import platform
import random
import sys
import tempfile
import time
from collections import defaultdict
from collections.abc import Callable, Iterator, Mapping, Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
from functools import partial, wraps
from importlib.metadata import version
from pathlib import Path
from typing import Any
from unittest import mock

import httpx2
from fastapi.testclient import TestClient

# Run as `python scripts/timing_baseline.py`, so put backend/ on the import path.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import runs
from app.api.cache import CACHE_NAME
from app.backtest import simulation
from app.backtest.records import RESULT_FILES, RunRecord
from app.backtest.spec import ExperimentSpec, parse_spec
from app.config import BACKEND_DIR, Settings, get_settings
from app.data.store import store_dir
from app.data.versions import latest_data_version
from app.data.view import PointInTimeView
from app.main import create_app
from spikes.hosting import peak_memory_mb

LOOKUP_TARGET_MS = 300.0
BACKTEST_TARGET_S = 60.0

AS_OF = "2020-06-05T09:30"
CANONICAL_SPEC = BACKEND_DIR / "tests" / "fixtures" / "specs" / "canonical.json"

TEN_COMPANIES = (
    "/v1/snapshot?as_of={as_of}&tickers=AAPL,MSFT,JPM,TSLA,AMZN,NVDA,INTC,PFE,HD,KO"
    "&series=UNRATE,FEDFUNDS"
)
"""The largest snapshot the API takes, by companies."""

PATHS: tuple[str, ...] = (
    "/health",
    "/v1/macro/UNRATE?as_of={as_of}",
    "/v1/macro/UNRATE/revisions?as_of={as_of}&period=2020-05-01",
    "/v1/filings/AAPL/latest?as_of={as_of}&form=10-Q",
    "/v1/filings/AAPL?as_of={as_of}",
    "/v1/fundamentals/AAPL?as_of={as_of}",
    "/v1/catalog/companies?as_of={as_of}",
    "/v1/catalog/series?as_of={as_of}",
    "/v1/snapshot?as_of={as_of}&tickers=AAPL&series=UNRATE",
    # The Time Machine's example (frontend/features/time-machine/params.ts).
    "/v1/snapshot?as_of={as_of}&tickers=AAPL,TSLA&series=UNRATE,FEDFUNDS",
    TEN_COMPANIES,
)

NO_STORE = (
    "No local store with a data version in DATA_DIR, so there's nothing to time. Ingest "
    "first (see backend/README.md), or pass --url."
)


@dataclass(frozen=True)
class Timing:
    """One lookup's timed requests."""

    path: str
    millis: tuple[float, ...]
    statuses: frozenset[int]
    hits: int
    """How many of them the API's cache answered."""

    @property
    def p50(self) -> float:
        return percentile(self.millis, 50)

    @property
    def p95(self) -> float:
        return percentile(self.millis, 95)

    @property
    def ok(self) -> bool:
        return self.statuses == {200}


def percentile(values: Sequence[float], pct: float) -> float:
    """The nearest-rank percentile of `values`: the smallest value with at least `pct`
    percent of the values at or below it."""
    if not values:
        raise ValueError("no values")
    ordered = sorted(values)
    rank = max(1, math.ceil(pct / 100 * len(ordered)))
    return ordered[rank - 1]


def distinct_moments() -> Iterator[str]:
    """Moments just after 09:30 ET on June 5, 2020, each a microsecond after the last.

    The API caches an answer under its exact moment, so it has none for these. They start
    somewhere random in the minute, so timing the same server again doesn't repeat them.
    Nothing in our data became public in that minute, so each has 09:30's answer.
    """
    start = datetime.fromisoformat(AS_OF)
    first = random.randrange(1, 30_000_000)
    for microseconds in itertools.count(first):
        yield (start + timedelta(microseconds=microseconds)).isoformat()


def time_paths(
    client: httpx2.Client,
    paths: Sequence[str] = PATHS,
    *,
    repeat: int = 20,
    warmup: int = 1,
    cache: bool = False,
) -> list[Timing]:
    """Times each path `repeat` times, after `warmup` untimed requests.

    Each request asks about its own moment, so the API works out every answer. With
    `cache`, they all ask about 09:30, so its cache answers every one after the first.
    """
    moments = itertools.repeat(AS_OF) if cache else distinct_moments()
    timings = []
    for path in paths:
        for _ in range(warmup):
            client.get(path.format(as_of=next(moments)))
        millis, statuses, hits = [], set(), 0
        for _ in range(repeat):
            url = path.format(as_of=next(moments))
            started = time.perf_counter()
            response = client.get(url)
            millis.append((time.perf_counter() - started) * 1000)
            statuses.add(response.status_code)
            hits += response.headers.get("Cache-Status") == f"{CACHE_NAME}; hit"
        timings.append(Timing(path, tuple(millis), frozenset(statuses), hits))
    return timings


def lookup_table(timings: Sequence[Timing], target_ms: float = LOOKUP_TARGET_MS) -> str:
    """The lookups' timings as a Markdown table."""
    lines = [
        "| Request | Status | From the cache | p50 (ms) | p95 (ms) | p95 under target |",
        "| --- | --- | --- | ---: | ---: | --- |",
    ]
    for timing in timings:
        status = ", ".join(str(code) for code in sorted(timing.statuses))
        under = "yes" if timing.p95 < target_ms else "no"
        lines.append(
            f"| `GET {timing.path.format(as_of='…')}` | {status} "
            f"| {timing.hits} of {len(timing.millis)} "
            f"| {timing.p50:.1f} | {timing.p95:.1f} | {under} |"
        )
    return "\n".join(lines)


@dataclass
class Stage:
    """The calls to one part of a run, the rows they read, and their time."""

    calls: int = 0
    rows: int = 0
    seconds: float = 0.0


class Stopwatch:
    """Adds up the calls to the functions it wraps, and their time, by name."""

    def __init__(self) -> None:
        self.stages: defaultdict[str, Stage] = defaultdict(Stage)

    def timed(self, name: str, function: Callable[..., Any]) -> Callable[..., Any]:
        """`function`, adding each call to the stage `name`."""

        @wraps(function)
        def call(*args: Any, **kwargs: Any) -> Any:
            started = time.perf_counter()
            try:
                return function(*args, **kwargs)
            finally:
                stage = self.stages[name]
                stage.calls += 1
                stage.seconds += time.perf_counter() - started

        return call


class TimedConnection:
    """A view's DuckDB connection, with its queries and its closing timed."""

    def __init__(self, connection: Any, watch: Stopwatch) -> None:
        self.execute = watch.timed("query", connection.execute)
        self.close = watch.timed("close", connection.close)


class TimedView(PointInTimeView):
    """A `PointInTimeView` that times how it opens, its reads by table, and its queries."""

    def __init__(self, *args: Any, watch: Stopwatch, **kwargs: Any) -> None:
        watch.timed("open", super().__init__)(*args, **kwargs)
        self._watch = watch
        self._connection = TimedConnection(self._connection, watch)

    def _select(self, table: str, **kwargs: Any) -> list[dict[str, Any]]:
        name = f"read {table}"
        rows = self._watch.timed(name, super()._select)(table, **kwargs)
        self._watch.stages[name].rows += len(rows)
        return rows


@dataclass(frozen=True)
class BacktestTiming:
    """One run of a spec: how long it took, and where the time went."""

    record: RunRecord
    seconds: float
    cpu_seconds: float
    """On every thread: DuckDB can spread one query over several."""
    parts: Mapping[str, Stage]
    """The run's parts, in order. They add up to `seconds`."""
    tables: Mapping[str, Stage]
    """Its reads by table, the slowest first: the query, then checking and logging its
    rows."""


def time_backtest(
    spec: ExperimentSpec, settings: Settings, folder: Path
) -> BacktestTiming:
    """Run `spec` as the API's worker does, saving the run in `folder`, and time it."""
    watch = Stopwatch()
    audited = watch.timed("audit", simulation.summarize_inputs)
    with (
        mock.patch.object(runs, "PointInTimeView", partial(TimedView, watch=watch)),
        mock.patch.object(runs, "simulate", watch.timed("simulate", runs.simulate)),
        mock.patch.object(
            runs, "build_record", watch.timed("build", runs.build_record)
        ),
        mock.patch.object(simulation, "summarize_inputs", audited),
    ):
        started, cpu_started = time.perf_counter(), time.process_time()
        saved = runs.run_backtest(spec, settings, out=folder)
        seconds = time.perf_counter() - started
        cpu_seconds = time.process_time() - cpu_started

    stages = watch.stages
    tables = {
        name.removeprefix("read "): stage
        for name, stage in stages.items()
        if name.startswith("read ")
    }
    queries = sum(stage.calls for stage in tables.values())
    rows = sum(stage.rows for stage in tables.values())
    reading = sum(stage.seconds for stage in tables.values())
    querying = stages["query"].seconds
    views = stages["open"].seconds + stages["close"].seconds
    auditing = stages["audit"].seconds
    simulating, building = stages["simulate"].seconds, stages["build"].seconds
    parts = {
        "Opening and closing views": Stage(stages["open"].calls, 0, views),
        "DuckDB's queries": Stage(queries, rows, querying),
        "Checking and logging their rows": Stage(queries, rows, reading - querying),
        "Audit summaries": stages["audit"],
        "Signals, returns, and the rest of the loop": Stage(
            1, 0, simulating - views - reading - auditing
        ),
        "Building the record": stages["build"],
        "Saving it": Stage(1, 0, seconds - simulating - building),
    }
    slowest = sorted(tables.items(), key=lambda item: -item[1].seconds)
    return BacktestTiming(saved.record, seconds, cpu_seconds, parts, dict(slowest))


def matches_saved(record: RunRecord, settings: Settings) -> bool | None:
    """Whether a run's results are the ones DATA_DIR/runs has for the same run ID, or
    None if it isn't saved there."""
    folder = runs.saved_run(record.run_id, settings)
    if folder is None:
        return None
    return all(
        (folder / name).read_bytes() == record.files[name]
        for name in RESULT_FILES
        if (folder / name).is_file()  # a run saved with an older layout has fewer
    )


def parts_table(timing: BacktestTiming) -> str:
    """Where a run's time went, as a Markdown table."""
    lines = [
        "| Part of the run | Calls | Seconds | Share |",
        "| --- | ---: | ---: | ---: |",
    ]
    for name, part in timing.parts.items():
        share = part.seconds / timing.seconds
        lines.append(f"| {name} | {part.calls:,} | {part.seconds:.1f} | {share:.0%} |")
    return "\n".join(lines)


def reads_table(timing: BacktestTiming) -> str:
    """A run's reads by table, as a Markdown table."""
    lines = [
        "| Table | Queries | Rows | Seconds | ms per query |",
        "| --- | ---: | ---: | ---: | ---: |",
    ]
    for name, stage in timing.tables.items():
        lines.append(
            f"| `{name}` | {stage.calls:,} | {stage.rows:,} | {stage.seconds:.1f} "
            f"| {stage.seconds / stage.calls * 1000:.2f} |"
        )
    return "\n".join(lines)


def this_machine() -> str:
    """What the in-process timings ran on."""
    return (
        f"Python {platform.python_version()}, DuckDB {version('duckdb')}, "
        f"{platform.platform()}, {os.cpu_count()} CPUs."
    )


def report_lookups(
    client: httpx2.Client, where: str, *, repeat: int, warmup: int, cache: bool
) -> int:
    """Time every lookup and print the table. Returns the exit code."""
    timings = time_paths(client, repeat=repeat, warmup=warmup, cache=cache)
    print(f"As-of lookups ({where}), {repeat} timed requests each, as of {AS_OF}.")
    print(f"NFR-5 target: a single lookup under {LOOKUP_TARGET_MS:.0f} ms.\n")
    print(lookup_table(timings))
    failed = [timing.path for timing in timings if not timing.ok]
    if failed:
        print(f"\n{len(failed)} request(s) didn't answer 200 every time.")
        return 1
    return 0


def report_backtest(settings: Settings, where: str, *, repeat: int) -> int:
    """Time the canonical backtest `repeat` times and print the tables. Returns the exit
    code."""
    spec = parse_spec(CANONICAL_SPEC.read_text(encoding="utf-8"))
    print(f"The canonical backtest ({where}).")
    print(f"NFR-5 target: under {BACKTEST_TARGET_S:.0f} s.\n")
    print("| Run | Seconds | CPU seconds | Under target |")
    print("| --- | ---: | ---: | --- |", flush=True)
    timings = []
    for number in range(1, repeat + 1):
        with tempfile.TemporaryDirectory() as folder:
            timing = time_backtest(spec, settings, Path(folder))
        timings.append(timing)
        under = "yes" if timing.seconds < BACKTEST_TARGET_S else "no"
        print(
            f"| {number} | {timing.seconds:.1f} | {timing.cpu_seconds:.1f} | {under} |",
            flush=True,
        )

    median = sorted(timings, key=lambda timing: timing.seconds)[(repeat - 1) // 2]
    record = median.record
    print(f"\nPeak memory: {peak_memory_mb():.0f} MB.")
    print(f"Run {record.run_id}, on engine {record.engine_version}.")
    matched = matches_saved(record, settings)
    if matched is not None:
        verb = "match" if matched else "DIFFER from"
        print(f"Its results {verb} the same run saved in DATA_DIR/runs.")
    which = "the median run" if repeat > 1 else "that run"
    print(f"\nWhere the time went ({which}):\n")
    print(parts_table(median))
    print("\nIts reads, by table:\n")
    print(reads_table(median))
    return 1 if matched is False else 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument(
        "--url", help="Time a running API at this base URL instead of in process"
    )
    parser.add_argument(
        "--backtest",
        action="store_true",
        help="Time the canonical backtest, in process, instead of lookups",
    )
    parser.add_argument(
        "--repeat",
        type=int,
        help="Timed requests per lookup (default 20), or timed backtests (default 1)",
    )
    parser.add_argument(
        "--warmup",
        type=int,
        default=1,
        help="Untimed requests per lookup first (default 1)",
    )
    parser.add_argument(
        "--cache",
        action="store_true",
        help="Repeat the same moment, so the API's cache answers the lookups",
    )
    args = parser.parse_args(argv)
    repeat = args.repeat if args.repeat is not None else (1 if args.backtest else 20)
    if repeat < 1 or args.warmup < 0:
        parser.error("--repeat must be at least 1, and --warmup at least 0")
    if args.backtest and (args.url or args.cache):
        parser.error("--backtest runs in process and times no lookups")

    lookups = partial(
        report_lookups, repeat=repeat, warmup=args.warmup, cache=args.cache
    )
    if args.url:
        with httpx2.Client(base_url=args.url, timeout=60) as client:
            return lookups(client, args.url)

    settings = get_settings()
    data_version = latest_data_version(store_dir(settings.data_dir))
    if data_version is None:
        print(NO_STORE)
        return 0
    print(this_machine())
    where = f"in process, data version {data_version}"
    if args.backtest:
        return report_backtest(settings, where, repeat=repeat)
    # Outside a `with`, the app's startup steps don't run. One of them would mark a
    # running server's backtests as failed.
    return lookups(TestClient(create_app(settings)), where)


if __name__ == "__main__":
    sys.exit(main())
