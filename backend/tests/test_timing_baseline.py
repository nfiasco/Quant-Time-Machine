"""scripts/timing_baseline.py (S15.2): its lookups run against the API reading the fixture
store, and its backtest on the toy market, with no network calls."""

import itertools
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.backtest.spec import parse_spec
from app.config import Settings, get_settings
from app.data.store import store_dir as store_in
from app.data.tables import TABLES
from app.data.versions import latest_data_version, write_manifest
from app.main import create_app
from app.runs import run_backtest, runs_dir
from scripts import timing_baseline
from scripts.timing_baseline import (
    AS_OF,
    PATHS,
    TEN_COMPANIES,
    Timing,
    distinct_moments,
    lookup_table,
    percentile,
    time_backtest,
    time_paths,
)
from tests.toy_market import INGESTED_AT, canonical_market, canonical_spec_data

UNRATE = "/v1/macro/UNRATE?as_of={as_of}"


@pytest.fixture
def settings(store_dir: Path) -> Settings:
    """Settings for the toy market, frozen as one data version."""
    canonical_market(store_dir)
    write_manifest(store_dir, TABLES.values(), now=INGESTED_AT)
    return Settings(_env_file=None, data_dir=store_dir.parent, git_sha="0" * 40)


def test_percentile_is_nearest_rank() -> None:
    values = [float(n) for n in range(1, 21)]
    assert percentile(values, 50) == 10.0
    assert percentile(values, 95) == 19.0
    assert percentile([7.0], 95) == 7.0
    with pytest.raises(ValueError):
        percentile([], 50)


def test_every_lookup_answers_against_the_fixture_store(client: TestClient) -> None:
    # The fixtures have seven companies. A local_data test below covers all ten.
    paths = [path for path in PATHS if path != TEN_COMPANIES]
    timings = time_paths(client, paths, repeat=2, warmup=0)
    assert [timing.path for timing in timings] == paths
    assert [timing.path for timing in timings if not timing.ok] == []
    assert all(len(timing.millis) == 2 for timing in timings)


def test_the_api_works_out_each_answer_unless_asked_for_the_cache(
    client: TestClient,
) -> None:
    # The fixture client caches, as a running API does, so repeating one moment would
    # time the cache.
    [computed] = time_paths(client, [UNRATE], repeat=3)
    [cached] = time_paths(client, [UNRATE], repeat=3, cache=True)
    assert (computed.hits, cached.hits) == (0, 3)


def test_the_moments_differ_and_have_0930s_answer(client: TestClient) -> None:
    moments = list(itertools.islice(distinct_moments(), 100))
    assert len(set(moments)) == 100

    def answer(moment: str) -> object:
        return client.get(UNRATE.format(as_of=moment)).json()["data"]

    assert answer(moments[0]) == answer(moments[-1]) == answer(AS_OF)


@pytest.mark.local_data
def test_every_lookup_has_0930s_answer_on_the_local_store() -> None:
    """All of them, the ten companies' snapshot too: that they answer, and that nothing
    became public in the minute the moments come from."""
    settings = get_settings()
    if latest_data_version(store_in(settings.data_dir)) is None:
        pytest.skip("no local store")
    client = TestClient(create_app(settings))
    for path in PATHS:
        just_after, at_0930 = (
            client.get(path.format(as_of=moment))
            for moment in (next(distinct_moments()), AS_OF)
        )
        assert just_after.status_code == at_0930.status_code == 200, path
        assert just_after.json().get("data") == at_0930.json().get("data"), path


def test_table_flags_a_lookup_over_the_target() -> None:
    fast = Timing("/fast", (10.0, 20.0), frozenset({200}), hits=0)
    slow = Timing("/slow", (400.0, 500.0), frozenset({200}), hits=2)
    lines = lookup_table([fast, slow], target_ms=300).splitlines()
    assert "| 0 of 2 |" in lines[2] and lines[2].endswith("| yes |")
    assert "| 2 of 2 |" in lines[3] and lines[3].endswith("| no |")


def test_timing_a_backtest_changes_nothing_it_saves(
    settings: Settings, tmp_path: Path
) -> None:
    spec = parse_spec(canonical_spec_data())
    plain = run_backtest(spec, settings, out=tmp_path / "plain")
    timing = time_backtest(spec, settings, tmp_path / "timed")
    assert timing.record.files == plain.record.files
    assert not runs_dir(settings.data_dir).exists()


def test_a_backtests_parts_add_up_to_the_whole(
    settings: Settings, tmp_path: Path
) -> None:
    timing = time_backtest(parse_spec(canonical_spec_data()), settings, tmp_path)
    parts = timing.parts
    assert sum(part.seconds for part in parts.values()) == pytest.approx(timing.seconds)
    assert all(part.seconds >= 0 for part in parts.values())

    # Four decisions, each with a view for it and one for its fill, then the last close.
    audit = json.loads(timing.record.files["audit.json"])
    assert parts["Opening and closing views"].calls == len(audit) == 9
    assert parts["Audit summaries"].calls == 9

    # Every table the run read is there, with at least the rows its audit counts once.
    read = {table["table"] for view in audit for table in view["tables"]}
    assert read <= set(timing.tables)
    queries = parts["DuckDB's queries"]
    assert queries.calls == sum(table.calls for table in timing.tables.values())
    assert queries.rows >= sum(view["rows"] for view in audit)


def test_the_backtest_command_checks_its_results_against_the_saved_run(
    settings: Settings,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    path = tmp_path / "spec.json"
    path.write_text(json.dumps(canonical_spec_data()), encoding="utf-8")
    monkeypatch.setattr(timing_baseline, "CANONICAL_SPEC", path)
    monkeypatch.setattr(timing_baseline, "get_settings", lambda: settings)
    saved = run_backtest(parse_spec(canonical_spec_data()), settings)

    assert timing_baseline.main(["--backtest", "--repeat", "2"]) == 0
    report = capsys.readouterr().out
    assert saved.record.run_id in report
    assert "Its results match the same run saved in DATA_DIR/runs." in report
    assert "| `price_bars` |" in report

    # As if the engine had changed without a new version.
    (saved.folder / "metrics.json").write_text("{}", encoding="utf-8")
    assert timing_baseline.main(["--backtest"]) == 1
    assert "Its results DIFFER from the same run" in capsys.readouterr().out


def test_no_local_store_exits_cleanly(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    empty = Settings(_env_file=None, data_dir=tmp_path / "nothing")
    monkeypatch.setattr(timing_baseline, "get_settings", lambda: empty)
    for arguments in ([], ["--backtest"]):
        assert timing_baseline.main(arguments) == 0
        assert "No local store" in capsys.readouterr().out


def test_a_backtest_cant_be_timed_with_a_lookups_options() -> None:
    for arguments in (["--backtest", "--cache"], ["--backtest", "--url", "http://x"]):
        with pytest.raises(SystemExit):
            timing_baseline.main(arguments)
