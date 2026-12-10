"""Times single as-of lookups against NFR-5's 300 ms target (S15.2's baseline).

From backend/:

    uv run python scripts/timing_baseline.py         # in process, on DATA_DIR's store
    uv run python scripts/timing_baseline.py --repeat 50
    uv run python scripts/timing_baseline.py --url http://localhost:8000

Every request asks about June 5, 2020 at 09:30 ET, the acceptance example in
doc/reference/time-model.md: the snapshot for AAPL and UNRATE, UNRATE's value and its
revisions for May 2020, Apple's filings, and its fundamentals.

- **In process** (the default), the API reads the local store in DATA_DIR through
  FastAPI's TestClient. The cache of as-of answers is off, so each request reads the
  store; pass --cache to time repeats from the cache instead. With no store, it says so
  and exits 0.
- **With --url**, it times a running API over HTTP. That API's own cache answers repeats
  unless it runs with RESPONSE_CACHE_MB=0.

Read-only: it never writes to the store or the runs folder. The server's startup steps,
which mark interrupted runs failed, don't run in process. It prints a Markdown table of
the median (p50) and p95 of each request, in milliseconds. Exits 1 if a request
doesn't answer 200. The canonical backtest isn't timed here.
"""

import argparse
import math
import sys
import time
import urllib.error
import urllib.request
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from pathlib import Path

# Run as `python scripts/timing_baseline.py`, so put backend/ on the import path.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

TARGET_MS = 300.0
AS_OF = "2020-06-05T09:30"

PATHS: tuple[str, ...] = (
    f"/v1/snapshot?as_of={AS_OF}&tickers=AAPL&series=UNRATE",
    f"/v1/macro/UNRATE?as_of={AS_OF}",
    f"/v1/macro/UNRATE/revisions?as_of={AS_OF}&period=2020-05-01",
    f"/v1/filings/AAPL/latest?as_of={AS_OF}&form=10-Q",
    f"/v1/filings/AAPL?as_of={AS_OF}",
    f"/v1/fundamentals/AAPL?as_of={AS_OF}",
)

Get = Callable[[str], int]
"""Fetches a path, such as "/v1/macro/UNRATE?as_of=…", and returns the status code."""


@dataclass(frozen=True)
class Timing:
    path: str
    millis: tuple[float, ...]
    statuses: frozenset[int]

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


def time_paths(
    get: Get, paths: Sequence[str] = PATHS, *, repeat: int = 20, warmup: int = 1
) -> list[Timing]:
    """Times each path `repeat` times, after `warmup` untimed requests."""
    timings = []
    for path in paths:
        for _ in range(warmup):
            get(path)
        millis = []
        statuses = set()
        for _ in range(repeat):
            started = time.perf_counter()
            statuses.add(get(path))
            millis.append((time.perf_counter() - started) * 1000)
        timings.append(Timing(path, tuple(millis), frozenset(statuses)))
    return timings


def table(timings: Sequence[Timing], target_ms: float = TARGET_MS) -> str:
    """The timings as a Markdown table."""
    lines = [
        "| Request | Status | p50 (ms) | p95 (ms) | p95 under target |",
        "| --- | --- | ---: | ---: | --- |",
    ]
    for timing in timings:
        status = ", ".join(str(code) for code in sorted(timing.statuses))
        under = "yes" if timing.p95 < target_ms else "no"
        lines.append(
            f"| `GET {timing.path}` | {status} | {timing.p50:.1f} | {timing.p95:.1f} "
            f"| {under} |"
        )
    return "\n".join(lines)


def http_get(base_url: str, *, timeout: float = 30) -> Get:
    def get(path: str) -> int:
        url = base_url.rstrip("/") + path
        try:
            with urllib.request.urlopen(url, timeout=timeout) as response:
                response.read()
                return response.status
        except urllib.error.HTTPError as error:
            error.read()
            return error.code

    return get


def in_process_get(*, cache: bool) -> tuple[Get, str] | None:
    """A Get through the API reading DATA_DIR's store, and its data version, or None
    when there's no store. The app runs without its lifespan, so nothing is written."""
    from fastapi.testclient import TestClient

    from app.config import get_settings
    from app.data.store import store_dir
    from app.data.versions import latest_data_version
    from app.main import create_app

    settings = get_settings()
    store = store_dir(settings.data_dir)
    version = latest_data_version(store) if store.is_dir() else None
    if version is None:
        return None
    if not cache:
        settings = settings.model_copy(update={"response_cache_mb": 0})
    client = TestClient(create_app(settings))
    return (lambda path: client.get(path).status_code), version


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument(
        "--url", help="Time a running API at this base URL instead of in process"
    )
    parser.add_argument(
        "--repeat", type=int, default=20, help="Timed requests per path (default 20)"
    )
    parser.add_argument(
        "--warmup", type=int, default=1, help="Untimed requests first (default 1)"
    )
    parser.add_argument(
        "--cache",
        action="store_true",
        help="In process, keep the cache of as-of answers on, to time repeats",
    )
    args = parser.parse_args(argv)
    if args.repeat < 1 or args.warmup < 0:
        parser.error("--repeat must be at least 1, and --warmup at least 0")

    if args.url:
        get = http_get(args.url)
        where = args.url
    else:
        found = in_process_get(cache=args.cache)
        if found is None:
            print(
                "No local store with a data version in DATA_DIR, so there's nothing to "
                "time. Ingest first (see backend/README.md), or pass --url."
            )
            return 0
        get, version = found
        cache = "on" if args.cache else "off"
        where = f"in process, data version {version}, cache {cache}"

    timings = time_paths(get, repeat=args.repeat, warmup=args.warmup)
    print(f"As-of lookups ({where}), {args.repeat} timed requests each, as of {AS_OF}.")
    print(f"NFR-5 target: a single lookup under {TARGET_MS:.0f} ms.\n")
    print(table(timings))
    failed = [timing.path for timing in timings if not timing.ok]
    if failed:
        print(f"\n{len(failed)} request(s) didn't answer 200 every time.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
