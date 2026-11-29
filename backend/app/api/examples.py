"""Example responses for the OpenAPI docs at /docs, one set per route (S8.2), and the
example body of POST /v1/backtests (S8.4).

Each example's description is the request that produces it. tests/test_api_examples.py
replays every one against the test fixtures and requires the same answer, so an example
can't drift from what the API returns. The macro, filing, and fundamentals examples are
real SEC and FRED values, except two amendments, a 10-Q/A and a 10-K/A, which the
fixtures make up for the amendment tests, as their `source_ref` says. The price example
is made up, because Tiingo's terms don't allow sharing its data (D2). The signal catalog's example is built from the spec's own
models, whose schemas tests/test_api_catalog.py pins to the committed JSON Schema.
"""

from typing import Any

from fastapi import FastAPI

from app.api.errors import ErrorResponse
from app.backtest.spec import signal_types

type Responses = dict[int | str, dict[str, Any]]


def example(request: str, summary: str, value: object) -> dict[str, Any]:
    """One named example: `request` is the GET it answers, such as /v1/prices/AAPL?…"""
    return {"summary": summary, "description": f"GET {request}", "value": value}


def _ok(**examples: dict[str, Any]) -> dict[str, Any]:
    return {"content": {"application/json": {"examples": examples}}}


def _error(description: str, **examples: dict[str, Any]) -> dict[str, Any]:
    return {"model": ErrorResponse, "description": description, **_ok(**examples)}


def _error_body(code: str, message: str, field: str | None = None) -> dict[str, Any]:
    details = [] if field is None else [{"field": field, "message": message}]
    return {"error": {"code": code, "message": message, "details": details}}


EXAMPLE_DATA_VERSION = "20261019T120000Z"
"""The test fixtures' data version (tests/conftest.py), which the examples are replayed
against."""


def _known_at(
    knowledge_time: str, data: object, reason: str | None = None
) -> dict[str, Any]:
    return {
        "knowledge_time": knowledge_time,
        "data_version": EXAMPLE_DATA_VERSION,
        "data": data,
        "reason": reason,
    }


JUNE_5_2020 = "2020-06-05T09:30:00-04:00"
DEC_31_2021 = "2021-12-31T09:30:00-05:00"

V1_ERRORS: Responses = {
    422: {"model": ErrorResponse, "description": "A parameter is missing or invalid"},
    500: {"model": ErrorResponse, "description": "A bug. The message is generic."},
}
"""The errors every /v1 endpoint can answer with. A route's own entries replace these."""

_UNRATE = {
    "series_id": "UNRATE",
    "title": "Unemployment Rate",
    "units": "Percent",
    "frequency": "Monthly",
    "seasonal_adjustment": "Seasonally Adjusted",
    "release": "Employment Situation",
    "time_assumed": False,
    "source": "alfred",
}


def _unrate_version(
    period: str, value: float, vintage_date: str, available_at: str
) -> dict[str, Any]:
    """One published version of an UNRATE observation."""
    return {
        **_UNRATE,
        "period": period,
        "value": value,
        "vintage_date": vintage_date,
        "available_at": available_at,
        "source_ref": f"UNRATE vintage {vintage_date}",
    }


_DST_GAP = (
    "2:30 AM on March 8, 2020 never happened in New York: clocks jumped from 2:00 to "
    "3:00 AM. Add an offset, or choose another time."
)

MACRO: Responses = {
    200: _ok(
        after_jobs_report=example(
            "/v1/macro/UNRATE?as_of=2020-06-05",
            "May 2020's first print, from the 08:30 jobs report",
            _known_at(
                JUNE_5_2020,
                _unrate_version(
                    "2020-05-01", 13.3, "2020-06-05", "2020-06-05T08:30:00-04:00"
                ),
            ),
        ),
        before_jobs_report=example(
            "/v1/macro/UNRATE?as_of=2020-06-05T08:00",
            "Half an hour earlier, the latest value is April's first print",
            _known_at(
                "2020-06-05T08:00:00-04:00",
                _unrate_version(
                    "2020-04-01", 14.7, "2020-05-08", "2020-05-08T08:30:00-04:00"
                ),
            ),
        ),
        not_published_yet=example(
            "/v1/macro/UNRATE?as_of=2020-06-05&period=2020-06-01",
            "June 2020 wasn't published until July 2",
            _known_at(
                JUNE_5_2020,
                None,
                "No UNRATE value for 2020-06-01 had been published by June 5, 2020, "
                "9:30 AM ET.",
            ),
        ),
    ),
    404: _error(
        "The series isn't in our catalog",
        unknown_series=example(
            "/v1/macro/DGS10?as_of=2020-06-05",
            "A series we don't load",
            _error_body("unknown_series", "DGS10 isn't a series in our catalog."),
        ),
    ),
    422: _error(
        "A parameter is missing or invalid",
        time_that_never_happened=example(
            "/v1/macro/UNRATE?as_of=2020-03-08T02:30",
            "A New York time skipped by daylight saving",
            _error_body("invalid_request", _DST_GAP, "as_of"),
        ),
    ),
}

REVISIONS: Responses = {
    200: _ok(
        january_1990=example(
            "/v1/macro/UNRATE/revisions?as_of=2020-06-05&period=1990-01-01",
            "January 1990: first published as 5.3%, revised to 5.4% in March 1996",
            _known_at(
                JUNE_5_2020,
                [
                    _unrate_version(
                        "1990-01-01", 5.3, "1990-02-02", "1990-02-02T08:30:00-05:00"
                    ),
                    _unrate_version(
                        "1990-01-01", 5.4, "1996-03-08", "1996-03-08T08:30:00-05:00"
                    ),
                ],
            ),
        ),
        not_published_yet=example(
            "/v1/macro/UNRATE/revisions?as_of=2020-06-05&period=2020-06-01",
            "June 2020 wasn't published until July 2",
            _known_at(
                JUNE_5_2020,
                [],
                "No UNRATE value for 2020-06-01 had been published by June 5, 2020, "
                "9:30 AM ET.",
            ),
        ),
    ),
    404: _error(
        "The series isn't in our catalog",
        unknown_series=example(
            "/v1/macro/DGS10/revisions?as_of=2020-06-05&period=2020-05-01",
            "A series we don't load",
            _error_body("unknown_series", "DGS10 isn't a series in our catalog."),
        ),
    ),
    422: _error(
        "A parameter is missing or invalid",
        period_required=example(
            "/v1/macro/UNRATE/revisions?as_of=2020-06-05",
            "The history is of one observation, so period is required",
            _error_body("invalid_request", "period is required.", "period"),
        ),
    ),
}

PRICES: Responses = {
    200: _ok(
        june_4_close=example(
            "/v1/prices/AAPL?as_of=2020-06-05",
            "At 09:30 on June 5, the latest bar is June 4's (made-up numbers)",
            _known_at(
                JUNE_5_2020,
                {
                    "ticker": "AAPL",
                    "cik": 320193,
                    "session_date": "2020-06-04",
                    "open": 102.5,
                    "high": 103.5,
                    "low": 101.5,
                    "close": 102.0,
                    "volume": 1300000,
                    "available_at": "2020-06-04T16:00:00-04:00",
                    "time_assumed": False,
                    "source": "tiingo",
                    "source_ref": "made up: AAPL 2020-06-04",
                },
            ),
        ),
    ),
    403: _error(
        "Raw prices are turned off on this deployment (SERVE_RAW_PRICES)",
        prices_restricted=example(
            "/v1/prices/AAPL?as_of=2020-06-05",
            "Until Tiingo's display terms are settled (D2)",
            _error_body(
                "prices_restricted",
                "Raw prices are turned off on this server, because our price "
                "vendor's terms don't allow showing them publicly yet.",
            ),
        ),
    ),
    404: _error(
        "No security in our data used the ticker at the knowledge time",
        meta_before_2022=example(
            "/v1/prices/META?as_of=2020-06-05",
            "Facebook traded as FB until June 9, 2022",
            _error_body(
                "unknown_ticker",
                "No security in our data used the ticker META as of June 5, 2020, "
                "9:30 AM ET.",
            ),
        ),
    ),
    422: _error(
        "A parameter is missing or invalid",
        unreadable_as_of=example(
            "/v1/prices/AAPL?as_of=yesterday",
            "as_of must be a date or a time",
            _error_body(
                "invalid_request",
                "'yesterday' isn't a knowledge time. Use a date such as 2020-06-05 "
                "(9:30 AM ET that day), a New York time such as 2020-06-05T09:30, or a "
                "time with an offset such as 2020-06-05T13:30Z.",
                "as_of",
            ),
        ),
    ),
}

_APPLE_10Q = {
    "ticker": "AAPL",
    "cik": 320193,
    "company_name": "Apple Inc.",
    "form": "10-Q",
    "is_amendment": False,
    "amends": None,
    "time_assumed": False,
    "source": "edgar",
}
_EDGAR = "https://www.sec.gov/Archives/edgar/data/320193"

_APPLE_Q2_2020 = {
    **_APPLE_10Q,
    "accession_number": "0000320193-20-000052",
    "period_of_report": "2020-03-28",
    "filing_date": "2020-05-01",
    "available_at": "2020-04-30T18:03:10-04:00",
    "document_url": f"{_EDGAR}/000032019320000052/a10-qq220203282020.htm",
    "index_url": f"{_EDGAR}/000032019320000052/0000320193-20-000052-index.htm",
    "source_ref": "0000320193-20-000052",
}

_APPLE_Q1_2020 = {
    **_APPLE_10Q,
    "accession_number": "0000320193-20-000010",
    "period_of_report": "2019-12-28",
    "filing_date": "2020-01-29",
    "available_at": "2020-01-28T18:02:44-05:00",
    "document_url": f"{_EDGAR}/000032019320000010/a10-qq1202012282019.htm",
    "index_url": f"{_EDGAR}/000032019320000010/0000320193-20-000010-index.htm",
    "source_ref": "0000320193-20-000010",
}


def _apple_filing(
    accession: str,
    form: str,
    period_of_report: str,
    filing_date: str,
    available_at: str,
    document: str,
    **changes: Any,
) -> dict[str, Any]:
    """One of Apple's filings, with its EDGAR links."""
    folder = f"{_EDGAR}/{accession.replace('-', '')}"
    return {
        **_APPLE_10Q,
        "accession_number": accession,
        "form": form,
        "period_of_report": period_of_report,
        "filing_date": filing_date,
        "available_at": available_at,
        "document_url": f"{folder}/{document}",
        "index_url": f"{folder}/{accession}-index.htm",
        "source_ref": accession,
        **changes,
    }


# The fixtures' latest 10-K before 2020 is 2001's, whose time of day EDGAR didn't give.
_APPLE_FY2001_10K405 = _apple_filing(
    "0000912057-01-544436",
    "10-K405",
    "2001-09-29",
    "2001-12-21",
    "2001-12-21T23:59:59.999999-05:00",
    "a2066171z10-k405.htm",
    time_assumed=True,
)
_APPLE_Q2_2020_AMENDMENT = _apple_filing(
    "0000320193-20-900001",
    "10-Q/A",
    "2020-03-28",
    "2020-06-10",
    "2020-06-10T16:00:00-04:00",
    "amendment.htm",
    is_amendment=True,
    amends="0000320193-20-000052",
    source_ref="made up: an amendment for the amendment tests",
)
_APPLE_Q3_2020 = _apple_filing(
    "0000320193-20-000062",
    "10-Q",
    "2020-06-27",
    "2020-07-31",
    "2020-07-30T19:29:09-04:00",
    "aapl-20200627.htm",
)
_APPLE_FY2020_10K = _apple_filing(
    "0000320193-20-000096",
    "10-K",
    "2020-09-26",
    "2020-10-30",
    "2020-10-29T18:06:25-04:00",
    "aapl-20200926.htm",
)
_APPLE_Q2_2021 = _apple_filing(
    "0000320193-21-000056",
    "10-Q",
    "2021-03-27",
    "2021-04-29",
    "2021-04-28T18:02:54-04:00",
    "aapl-20210327.htm",
)
_APPLE_Q3_2021 = _apple_filing(
    "0000320193-21-000065",
    "10-Q",
    "2021-06-26",
    "2021-07-28",
    "2021-07-27T18:03:42-04:00",
    "aapl-20210626.htm",
)
_APPLE_FY2021_10K = _apple_filing(
    "0000320193-21-000105",
    "10-K",
    "2021-09-25",
    "2021-10-29",
    "2021-10-28T18:04:28-04:00",
    "aapl-20210925.htm",
)
_APPLE_FY2021_10K_AMENDMENT = _apple_filing(
    "0000320193-21-900001",
    "10-K/A",
    "2021-09-25",
    "2021-12-15",
    "2021-12-15T16:30:00-05:00",
    "amendment.htm",
    is_amendment=True,
    amends="0000320193-21-000105",
    source_ref="made up: a restatement for the restatement tests",
)


def _fb_before_its_ipo(path: str) -> dict[str, Any]:
    return _error(
        "No security in our data used the ticker at the knowledge time",
        fb_before_its_ipo=example(
            f"{path}?as_of=2012-05-17",
            "Facebook's shares began trading on May 18, 2012",
            _error_body(
                "unknown_ticker",
                "No security in our data used the ticker FB as of May 17, 2012, "
                "9:30 AM ET.",
            ),
        ),
    )


LATEST_FILING: Responses = {
    200: _ok(
        apple_10q=example(
            "/v1/filings/AAPL/latest?as_of=2020-06-05&form=10-Q",
            "The 10-Q accepted on April 30; the next one came on July 30",
            _known_at(JUNE_5_2020, _APPLE_Q2_2020),
        ),
        nothing_filed_yet=example(
            "/v1/filings/FB/latest?as_of=2012-05-21",
            "Three days after its IPO, Facebook hadn't filed a 10-Q",
            _known_at(
                "2012-05-21T09:30:00-04:00",
                None,
                "No 10-Q from Facebook, Inc. had been accepted by EDGAR by May 21, "
                "2012, 9:30 AM ET.",
            ),
        ),
    ),
    404: _fb_before_its_ipo("/v1/filings/FB/latest"),
    422: _error(
        "A parameter is missing or invalid",
        unknown_form=example(
            "/v1/filings/AAPL/latest?as_of=2020-06-05&form=S-1",
            "Only 10-K, 10-Q, and 8-K filings are loaded",
            _error_body(
                "invalid_request", "form must be '10-K', '10-Q' or '8-K'.", "form"
            ),
        ),
    ),
}

FILINGS: Responses = {
    200: _ok(
        apple_10qs=example(
            "/v1/filings/AAPL?as_of=2020-06-05&form=10-Q&limit=2",
            "Apple's latest two 10-Qs, newest first",
            _known_at(JUNE_5_2020, [_APPLE_Q2_2020, _APPLE_Q1_2020]),
        ),
        apple_10ks_and_amendments=example(
            "/v1/filings/AAPL?as_of=2021-12-31&form=10-K&include_amendments=true",
            "Apple's 10-Ks with their amendments: the 10-K/A, made up in the test "
            "data, carries its original's period",
            _known_at(
                DEC_31_2021,
                [
                    _APPLE_FY2021_10K_AMENDMENT,
                    _APPLE_FY2021_10K,
                    _APPLE_FY2020_10K,
                    _APPLE_FY2001_10K405,
                ],
            ),
        ),
        apple_10qs_and_amendments=example(
            "/v1/filings/AAPL?as_of=2021-12-31&form=10-Q&include_amendments=true",
            "Apple's 10-Qs with their amendments, newest first by acceptance: the "
            "10-Q/A is made up in the test data",
            _known_at(
                DEC_31_2021,
                [
                    _APPLE_Q3_2021,
                    _APPLE_Q2_2021,
                    _APPLE_Q3_2020,
                    _APPLE_Q2_2020_AMENDMENT,
                    _APPLE_Q2_2020,
                    _APPLE_Q1_2020,
                ],
            ),
        ),
        a_fund_files_none=example(
            "/v1/filings/SPY?as_of=2020-06-05",
            "SPY, an exchange-traded fund, files no 10-K, 10-Q, or 8-K",
            _known_at(
                JUNE_5_2020,
                [],
                "No 10-K, 10-Q, or 8-K filings from SPDR S&P 500 ETF Trust had been "
                "accepted by EDGAR by June 5, 2020, 9:30 AM ET.",
            ),
        ),
    ),
    404: _fb_before_its_ipo("/v1/filings/FB"),
    422: _error(
        "A parameter is missing or invalid",
        limit_too_high=example(
            "/v1/filings/AAPL?as_of=2020-06-05&limit=1001",
            "At most 1,000 filings per request",
            _error_body("invalid_request", "limit must be at most 1000.", "limit"),
        ),
    ),
}


_APPLE_REVENUE = {
    "ticker": "AAPL",
    "cik": 320193,
    "metric": "revenue",
    "concept": "us-gaap:RevenueFromContractWithCustomerExcludingAssessedTax",
    "unit": "USD",
    "time_assumed": False,
    "source": "edgar",
}


def _apple_quarter(
    accession: str,
    period: tuple[str, str],
    fiscal_quarter: str,
    value: float,
    available_at: str,
) -> dict[str, Any]:
    """One quarter of Apple's revenue, as its own 10-Q reported it. `fiscal_quarter`
    is written like "2020 Q1"."""
    fiscal_year, fiscal_period = fiscal_quarter.split()
    return {
        **_APPLE_REVENUE,
        "period_start": period[0],
        "period_end": period[1],
        "fiscal_year": int(fiscal_year),
        "fiscal_period": fiscal_period,
        "value": value,
        "derived": False,
        "accession_numbers": [accession],
        "available_at": available_at,
        "source_ref": accession,
    }


FUNDAMENTALS: Responses = {
    200: _ok(
        apple_revenue=example(
            "/v1/fundamentals/AAPL?as_of=2020-06-05&metric=revenue&quarters=2",
            "Apple's last two quarters of revenue, each from its own 10-Q",
            _known_at(
                JUNE_5_2020,
                [
                    _apple_quarter(
                        "0000320193-20-000010",
                        ("2019-09-29", "2019-12-28"),
                        "2020 Q1",
                        91819000000.0,
                        "2020-01-28T18:02:44-05:00",
                    ),
                    _apple_quarter(
                        "0000320193-20-000052",
                        ("2019-12-29", "2020-03-28"),
                        "2020 Q2",
                        58313000000.0,
                        "2020-04-30T18:03:10-04:00",
                    ),
                ],
            ),
        ),
        derived_fourth_quarter=example(
            "/v1/fundamentals/AAPL?as_of=2021-11-01&quarters=2",
            "The 10-K gave the full year, not Q4: the year minus nine months",
            _known_at(
                "2021-11-01T09:30:00-04:00",
                [
                    _apple_quarter(
                        "0000320193-21-000065",
                        ("2021-03-28", "2021-06-26"),
                        "2021 Q3",
                        81434000000.0,
                        "2021-07-27T18:03:42-04:00",
                    ),
                    {
                        **_APPLE_REVENUE,
                        "period_start": "2021-06-27",
                        "period_end": "2021-09-25",
                        "fiscal_year": 2021,
                        "fiscal_period": "Q4",
                        "value": 83360000000.0,
                        "derived": True,
                        "accession_numbers": [
                            "0000320193-21-000105",
                            "0000320193-21-000065",
                        ],
                        "available_at": "2021-10-28T18:04:28-04:00",
                        "source_ref": "0000320193-21-000105 minus 0000320193-21-000065",
                    },
                ],
            ),
        ),
        a_fund_reports_none=example(
            "/v1/fundamentals/SPY?as_of=2020-06-05",
            "SPY, an exchange-traded fund, files no 10-Q or 10-K",
            _known_at(
                JUNE_5_2020,
                [],
                "No filing EDGAR had accepted from SPDR S&P 500 ETF Trust by June 5, "
                "2020, 9:30 AM ET reported quarterly revenue.",
            ),
        ),
    ),
    404: _fb_before_its_ipo("/v1/fundamentals/FB"),
    422: _error(
        "A parameter is missing or invalid",
        unknown_metric=example(
            "/v1/fundamentals/AAPL?as_of=2020-06-05&metric=ebitda",
            "Only the standard metrics in our catalog",
            _error_body(
                "invalid_request",
                "metric must be 'revenue', 'net_income', 'eps_diluted', "
                "'operating_cash_flow', 'total_assets' or 'shares_outstanding'.",
                "metric",
            ),
        ),
    ),
}


def _span(first: str, last: str | None = None) -> dict[str, str]:
    """A date range, as the catalogs write it: one day when `last` is left out."""
    return {"first": first, "last": first if last is None else last}


def _catalog_series(
    series_id: str,
    title: str,
    units: str,
    frequency: str,
    seasonal_adjustment: str,
    release: str,
    observations: dict[str, str] | None = None,
    vintages: dict[str, str] | None = None,
) -> dict[str, Any]:
    return {
        "series_id": series_id,
        "title": title,
        "units": units,
        "frequency": frequency,
        "seasonal_adjustment": seasonal_adjustment,
        "release": release,
        "observations": observations,
        "vintages": vintages,
    }


CATALOG_SERIES: Responses = {
    200: _ok(
        june_5_2020=example(
            "/v1/catalog/series?as_of=2020-06-05",
            "Each series, with what was published by 09:30 on June 5, 2020",
            _known_at(
                JUNE_5_2020,
                [
                    _catalog_series(
                        "UNRATE",
                        "Unemployment Rate",
                        "Percent",
                        "Monthly",
                        "Seasonally Adjusted",
                        "Employment Situation",
                        _span("1990-01-01", "2020-05-01"),
                        _span("1990-02-02", "2020-06-05"),
                    ),
                    _catalog_series(
                        "PAYEMS",
                        "All Employees, Total Nonfarm",
                        "Thousands of Persons",
                        "Monthly",
                        "Seasonally Adjusted",
                        "Employment Situation",
                    ),
                    _catalog_series(
                        "CPIAUCSL",
                        "Consumer Price Index for All Urban Consumers: All Items in "
                        "U.S. City Average",
                        "Index 1982-1984=100",
                        "Monthly",
                        "Seasonally Adjusted",
                        "Consumer Price Index",
                    ),
                    _catalog_series(
                        "GDP",
                        "Gross Domestic Product",
                        "Billions of Dollars",
                        "Quarterly",
                        "Seasonally Adjusted Annual Rate",
                        "Gross Domestic Product",
                        _span("1985-01-01"),
                        _span("1991-12-04"),
                    ),
                    _catalog_series(
                        "FEDFUNDS",
                        "Federal Funds Effective Rate",
                        "Percent",
                        "Monthly",
                        "Not Seasonally Adjusted",
                        "H.15 Selected Interest Rates",
                        _span("2020-05-01"),
                        _span("2020-06-01"),
                    ),
                    _catalog_series(
                        "TB3MS",
                        "3-Month Treasury Bill Secondary Market Rate, Discount Basis",
                        "Percent",
                        "Monthly",
                        "Not Seasonally Adjusted",
                        "H.15 Selected Interest Rates",
                    ),
                ],
            ),
        ),
    ),
}

CATALOG_COMPANIES: Responses = {
    200: _ok(
        june_5_2020=example(
            "/v1/catalog/companies?as_of=2020-06-05",
            "Universe v1's members then, under their tickers then (test data)",
            _known_at(
                JUNE_5_2020,
                [
                    {
                        "ticker": "AAPL",
                        "name": "Apple Inc.",
                        "cik": 320193,
                        "universe": "starter_large_caps",
                        "added": "2010-01-01",
                        "prices": _span("2020-06-01", "2020-06-04"),
                        "filings": _span("2001-12-21", "2020-04-30"),
                        "fundamentals": _span("2020-01-28", "2020-04-30"),
                    },
                    {
                        "ticker": "FB",
                        "name": "Facebook, Inc.",
                        "cik": 1326801,
                        "universe": "starter_large_caps",
                        "added": "2013-12-23",
                        "prices": _span("2020-06-04"),
                        "filings": _span("2012-07-31"),
                        "fundamentals": None,
                    },
                    {
                        "ticker": "TWTR",
                        "name": "Twitter, Inc.",
                        "cik": 1418091,
                        "universe": "starter_large_caps",
                        "added": "2018-06-07",
                        "prices": None,
                        "filings": None,
                        "fundamentals": None,
                    },
                ],
            ),
        ),
        before_2010=example(
            "/v1/catalog/companies?as_of=2009-06-01",
            "Universe v1 starts on January 1, 2010 (D3)",
            _known_at(
                "2009-06-01T09:30:00-04:00",
                [],
                "No company was in a universe as of June 1, 2009, 9:30 AM ET: "
                "membership history starts on 2010-01-01.",
            ),
        ),
    ),
}

CATALOG_SIGNALS: Responses = {
    200: _ok(
        spec_v1=example(
            "/v1/catalog/signals",
            "The signals experiment spec version 1 accepts, with their JSON Schemas",
            {
                "spec_version": 1,
                "data": [
                    {
                        "type": signal.type,
                        "description": signal.description,
                        "parameters": signal.schema,
                    }
                    for signal in signal_types()
                ],
            },
        ),
    ),
}


def _apple_march_2020_revenue(accession: str, available_at: str) -> dict[str, Any]:
    """Apple's revenue for the quarter ended March 28, 2020, as one filing reported it."""
    return _apple_quarter(
        accession, ("2019-12-29", "2020-03-28"), "2020 Q2", 58313000000.0, available_at
    )


SNAPSHOT_JUNE_5 = (
    "/v1/snapshot?as_of=2020-06-05&tickers=AAPL,TSLA&series=UNRATE,FEDFUNDS"
)
"""The June 5, 2020 table in doc/reference/time-model.md, as one request."""

_NO_FILINGS = {"10-K": None, "10-Q": None, "8-K": None}

SNAPSHOT: Responses = {
    200: _ok(
        june_5_2020=example(
            SNAPSHOT_JUNE_5,
            "The June 5, 2020 table, on a server with raw prices off (test data)",
            _known_at(
                JUNE_5_2020,
                {
                    "known": {
                        "companies": [
                            {
                                "ticker": "AAPL",
                                "cik": 320193,
                                "company_name": "Apple Inc.",
                                "prices_withheld": True,
                                "latest_bar": {
                                    "ticker": "AAPL",
                                    "cik": 320193,
                                    "session_date": "2020-06-04",
                                    "open": None,
                                    "high": None,
                                    "low": None,
                                    "close": None,
                                    "volume": None,
                                    "available_at": "2020-06-04T16:00:00-04:00",
                                    "time_assumed": False,
                                    "source": "tiingo",
                                    "source_ref": "made up: AAPL 2020-06-04",
                                },
                                "latest_filings": {
                                    # The fixtures' latest 10-K is 2001's.
                                    "10-K": _APPLE_FY2001_10K405,
                                    "10-Q": _APPLE_Q2_2020,
                                    "8-K": _apple_filing(
                                        "0000320193-20-000050",
                                        "8-K",
                                        "2020-04-30",
                                        "2020-04-30",
                                        "2020-04-30T16:30:41-04:00",
                                        "a8-kq220203282020.htm",
                                    ),
                                },
                                "latest_revenue": _apple_march_2020_revenue(
                                    "0000320193-20-000052",
                                    "2020-04-30T18:03:10-04:00",
                                ),
                                "universes": [
                                    {
                                        "universe": "starter_large_caps",
                                        "added": "2010-01-01",
                                        "available_at": "2010-01-01T00:00:00-05:00",
                                        "time_assumed": False,
                                        "source": "curated",
                                        "source_ref": (
                                            "https://www.sec.gov/Archives/edgar/data/"
                                            "884394/000095012309066888/b77788a1nv30d.txt"
                                        ),
                                    }
                                ],
                            },
                            {
                                "ticker": "TSLA",
                                "cik": 1318605,
                                "company_name": "Tesla, Inc.",
                                "prices_withheld": True,
                                "latest_bar": None,
                                "latest_filings": _NO_FILINGS,
                                "latest_revenue": None,
                                "universes": [],
                            },
                        ],
                        "series": [
                            {
                                "series_id": "UNRATE",
                                "latest": _unrate_version(
                                    "2020-05-01",
                                    13.3,
                                    "2020-06-05",
                                    "2020-06-05T08:30:00-04:00",
                                ),
                            },
                            {
                                "series_id": "FEDFUNDS",
                                "latest": {
                                    "series_id": "FEDFUNDS",
                                    "title": "Federal Funds Effective Rate",
                                    "units": "Percent",
                                    "frequency": "Monthly",
                                    "seasonal_adjustment": "Not Seasonally Adjusted",
                                    "release": "H.15 Selected Interest Rates",
                                    "period": "2020-05-01",
                                    "value": 0.05,
                                    "vintage_date": "2020-06-01",
                                    "available_at": "2020-06-01T16:15:00-04:00",
                                    "time_assumed": False,
                                    "source": "alfred",
                                    "source_ref": "FEDFUNDS vintage 2020-06-01",
                                },
                            },
                        ],
                    },
                    "not_yet_known": {
                        "companies": [
                            {
                                "ticker": "AAPL",
                                "next_bar": {
                                    "session_date": "2020-06-05",
                                    "available_at": "2020-06-05T16:00:00-04:00",
                                },
                                "next_filings": {
                                    "10-K": _APPLE_FY2020_10K,
                                    "10-Q": _APPLE_Q3_2020,
                                    "8-K": None,
                                },
                                "later_amendments": [_APPLE_Q2_2020_AMENDMENT],
                                "later_revenue": [
                                    _apple_march_2020_revenue(
                                        "0000320193-20-000096",
                                        "2020-10-29T18:06:25-04:00",
                                    ),
                                    _apple_march_2020_revenue(
                                        "0000320193-21-000056",
                                        "2021-04-28T18:02:54-04:00",
                                    ),
                                ],
                                "universe_changes": [],
                            },
                            {
                                "ticker": "TSLA",
                                "next_bar": None,
                                "next_filings": _NO_FILINGS,
                                "later_amendments": [],
                                "later_revenue": [],
                                "universe_changes": [
                                    {
                                        "universe": "starter_large_caps",
                                        "change": "joins",
                                        "effective": "2020-12-21",
                                        "available_at": "2020-12-21T00:00:00-05:00",
                                        "time_assumed": False,
                                        "source": "curated",
                                        "source_ref": (
                                            "https://press.spglobal.com/2020-11-16-"
                                            "Tesla-Set-to-Join-S-P-500"
                                        ),
                                    }
                                ],
                            },
                        ],
                        "series": [
                            {
                                "series_id": "UNRATE",
                                "period": "2020-05-01",
                                "revisions": [
                                    _unrate_version(
                                        "2020-05-01",
                                        13.2,
                                        "2022-01-07",
                                        "2022-01-07T08:30:00-05:00",
                                    )
                                ],
                            },
                            {
                                "series_id": "FEDFUNDS",
                                "period": "2020-05-01",
                                "revisions": [],
                            },
                        ],
                    },
                },
            ),
        ),
    ),
    404: _error(
        "No security in our data used a ticker at the knowledge time, or a series "
        "isn't in our catalog",
        meta_before_2022=example(
            "/v1/snapshot?as_of=2020-06-05&tickers=META",
            "Facebook traded as FB until June 9, 2022",
            _error_body(
                "unknown_ticker",
                "No security in our data used the ticker META as of June 5, 2020, "
                "9:30 AM ET.",
            ),
        ),
    ),
    422: _error(
        "A parameter is missing or invalid",
        nothing_asked=example(
            "/v1/snapshot?as_of=2020-06-05",
            "Ask about at least one ticker or series",
            _error_body("invalid_request", "tickers or series is required.", "tickers"),
        ),
    ),
}

CANONICAL_SPEC: dict[str, Any] = {
    "spec_version": 1,
    "name": "Improving revenue growth + positive momentum",
    "universe": {"type": "point_in_time_list", "id": "starter_large_caps"},
    "period": {"start": "2010-01-01", "end": "2025-12-31"},
    "schedule": {
        "rebalance": "monthly",
        "decision": "first_trading_day 09:30 America/New_York",
        "fill": "same_day_close",
    },
    "signals": {
        "rev_accel": {
            "type": "revenue_growth_acceleration",
            "basis": "yoy_quarterly",
        },
        "mom_12_1": {"type": "momentum", "lookback_months": 12, "skip_months": 1},
    },
    "filters": [
        {"signal": "rev_accel", "op": ">", "value": 0},
        {"signal": "mom_12_1", "op": ">", "value": 0},
    ],
    "portfolio": {"weighting": "equal", "long_only": True},
    "benchmark": "SPY",
    "costs": {"bps_per_trade": 10},
}
"""The canonical experiment (roadmap §3.4), as the body of POST /v1/backtests in /docs.
tests/test_api_backtests.py keeps it the same as tests/fixtures/specs/canonical.json."""

_NO_RUN = "0" * 64
"""A run ID nothing hashes to, for the examples of a run we don't have."""


def _no_such_run(path: str = "") -> Responses:
    """A run's routes share one error of their own: no run has the ID. Its other
    answers depend on runs the fixtures don't have, so doc/reference/api-v1.md shows
    them instead."""
    return {
        404: _error(
            "No run with this ID was saved or submitted",
            unknown_run=example(
                f"/v1/backtests/{_NO_RUN}{path}",
                "A run we don't have",
                _error_body("not_found", f"We have no run {_NO_RUN}."),
            ),
        )
    }


BACKTEST = _no_such_run()
BACKTEST_AUDIT = _no_such_run("/audit")
BACKTEST_HOLDINGS = _no_such_run("/holdings")
BACKTEST_TRADES = _no_such_run("/trades")
BACKTEST_COVERAGE = _no_such_run("/coverage")
BACKTEST_MEMBERS = _no_such_run("/members")

WITHOUT_RAW_PRICES = frozenset({SNAPSHOT_JUNE_5})
"""Requests whose examples show a server with raw prices off, as deployed (D2), so
tests/test_api_examples.py replays them that way."""


def keep_nulls(app: FastAPI) -> None:
    """Make `app.openapi()` keep the nulls in these examples.

    FastAPI writes the OpenAPI spec without null values, which also strips them from
    examples, so `"data": null` and `"reason": null` would vanish from /docs. This
    wraps `app.openapi`, FastAPI's documented hook, to put each example's value back,
    matched by its status and request.
    """
    originals = {
        (str(status), example["description"]): example["value"]
        for responses in (
            MACRO,
            REVISIONS,
            PRICES,
            LATEST_FILING,
            FILINGS,
            FUNDAMENTALS,
            CATALOG_SERIES,
            CATALOG_COMPANIES,
            CATALOG_SIGNALS,
            SNAPSHOT,
            BACKTEST,
            BACKTEST_AUDIT,
            BACKTEST_HOLDINGS,
            BACKTEST_TRADES,
            BACKTEST_COVERAGE,
            BACKTEST_MEMBERS,
        )
        for status, response in responses.items()
        for example in _examples_in(response).values()
    }
    generate = app.openapi

    def openapi() -> dict[str, Any]:
        spec = generate()
        for operations in spec.get("paths", {}).values():
            for operation in operations.values():
                for status, response in operation.get("responses", {}).items():
                    for example in _examples_in(response).values():
                        key = (status, example.get("description"))
                        if key in originals:
                            example["value"] = originals[key]
        return spec

    app.openapi = openapi  # type: ignore[method-assign]


def _examples_in(response: dict[str, Any]) -> dict[str, Any]:
    return response.get("content", {}).get("application/json", {}).get("examples", {})
