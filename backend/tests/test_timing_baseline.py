"""scripts/timing_baseline.py, run against the API reading the fixture store (S15.2)."""

import pytest
from fastapi.testclient import TestClient

from scripts import timing_baseline
from scripts.timing_baseline import PATHS, Timing, percentile, table, time_paths


def test_percentile_is_nearest_rank() -> None:
    values = [float(n) for n in range(1, 21)]
    assert percentile(values, 50) == 10.0
    assert percentile(values, 95) == 19.0
    assert percentile([7.0], 95) == 7.0
    with pytest.raises(ValueError):
        percentile([], 50)


def test_every_lookup_answers_against_the_fixture_store(client: TestClient) -> None:
    timings = time_paths(lambda path: client.get(path).status_code, repeat=2, warmup=0)
    assert [timing.path for timing in timings] == list(PATHS)
    failed = [timing.path for timing in timings if not timing.ok]
    assert failed == []
    assert all(len(timing.millis) == 2 for timing in timings)


def test_table_flags_a_lookup_over_the_target() -> None:
    fast = Timing("/fast", (10.0, 20.0), frozenset({200}))
    slow = Timing("/slow", (400.0, 500.0), frozenset({200}))
    lines = table([fast, slow], target_ms=300).splitlines()
    assert lines[2].endswith("| yes |")
    assert lines[3].endswith("| no |")


def test_no_local_store_exits_cleanly(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(timing_baseline, "in_process_get", lambda cache: None)
    assert timing_baseline.main([]) == 0
    assert "No local store" in capsys.readouterr().out
