import type { GetResponse } from "@/lib/api/types";

// Apple's 10-Ks and 10-Qs with their amendments, as the API documents them: the
// "apple_10ks_and_amendments" and "apple_10qs_and_amendments" examples in its OpenAPI
// schema (backend/app/api/examples.py), which the backend replays against its test
// fixtures. Test data, not production: the 10-K/A and the 10-Q/A are made up, as their
// `source_ref` says, and the 2001 10-K405's time is assumed. `satisfies` makes `next build`
// fail if they no longer match the route's response type, which is generated from the same
// schema (lib/api/types.ts).
//
// To refresh them, from frontend/:
//   jq '.paths["/v1/filings/{ticker}"].get.responses["200"].content["application/json"].examples.apple_10ks_and_amendments.value' ../doc/reference/openapi.json
//   jq '.paths["/v1/filings/{ticker}"].get.responses["200"].content["application/json"].examples.apple_10qs_and_amendments.value' ../doc/reference/openapi.json

/** GET /v1/filings/AAPL?as_of=2021-12-31&form=10-K&include_amendments=true */
export const appleTenKs = {
  knowledge_time: "2021-12-31T09:30:00-05:00",
  data_version: "20261019T120000Z",
  data: [
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-21-900001",
      form: "10-K/A",
      is_amendment: true,
      amends: "0000320193-21-000105",
      period_of_report: "2021-09-25",
      filing_date: "2021-12-15",
      available_at: "2021-12-15T16:30:00-05:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321900001/amendment.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321900001/0000320193-21-900001-index.htm",
      source: "edgar",
      source_ref: "made up: a restatement for the restatement tests",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-21-000105",
      form: "10-K",
      is_amendment: false,
      amends: null,
      period_of_report: "2021-09-25",
      filing_date: "2021-10-29",
      available_at: "2021-10-28T18:04:28-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321000105/aapl-20210925.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321000105/0000320193-21-000105-index.htm",
      source: "edgar",
      source_ref: "0000320193-21-000105",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-20-000096",
      form: "10-K",
      is_amendment: false,
      amends: null,
      period_of_report: "2020-09-26",
      filing_date: "2020-10-30",
      available_at: "2020-10-29T18:06:25-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000096/aapl-20200926.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000096/0000320193-20-000096-index.htm",
      source: "edgar",
      source_ref: "0000320193-20-000096",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000912057-01-544436",
      form: "10-K405",
      is_amendment: false,
      amends: null,
      period_of_report: "2001-09-29",
      filing_date: "2001-12-21",
      available_at: "2001-12-21T23:59:59.999999-05:00",
      time_assumed: true,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000091205701544436/a2066171z10-k405.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000091205701544436/0000912057-01-544436-index.htm",
      source: "edgar",
      source_ref: "0000912057-01-544436",
    },
  ],
  reason: null,
} satisfies GetResponse<"/v1/filings/{ticker}">;

/** GET /v1/filings/AAPL?as_of=2021-12-31&form=10-Q&include_amendments=true */
export const appleTenQs = {
  knowledge_time: "2021-12-31T09:30:00-05:00",
  data_version: "20261019T120000Z",
  data: [
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-21-000065",
      form: "10-Q",
      is_amendment: false,
      amends: null,
      period_of_report: "2021-06-26",
      filing_date: "2021-07-28",
      available_at: "2021-07-27T18:03:42-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321000065/aapl-20210626.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321000065/0000320193-21-000065-index.htm",
      source: "edgar",
      source_ref: "0000320193-21-000065",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-21-000056",
      form: "10-Q",
      is_amendment: false,
      amends: null,
      period_of_report: "2021-03-27",
      filing_date: "2021-04-29",
      available_at: "2021-04-28T18:02:54-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321000056/aapl-20210327.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019321000056/0000320193-21-000056-index.htm",
      source: "edgar",
      source_ref: "0000320193-21-000056",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-20-000062",
      form: "10-Q",
      is_amendment: false,
      amends: null,
      period_of_report: "2020-06-27",
      filing_date: "2020-07-31",
      available_at: "2020-07-30T19:29:09-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000062/aapl-20200627.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000062/0000320193-20-000062-index.htm",
      source: "edgar",
      source_ref: "0000320193-20-000062",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-20-900001",
      form: "10-Q/A",
      is_amendment: true,
      amends: "0000320193-20-000052",
      period_of_report: "2020-03-28",
      filing_date: "2020-06-10",
      available_at: "2020-06-10T16:00:00-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320900001/amendment.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320900001/0000320193-20-900001-index.htm",
      source: "edgar",
      source_ref: "made up: an amendment for the amendment tests",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-20-000052",
      form: "10-Q",
      is_amendment: false,
      amends: null,
      period_of_report: "2020-03-28",
      filing_date: "2020-05-01",
      available_at: "2020-04-30T18:03:10-04:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000052/a10-qq220203282020.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000052/0000320193-20-000052-index.htm",
      source: "edgar",
      source_ref: "0000320193-20-000052",
    },
    {
      ticker: "AAPL",
      cik: 320193,
      company_name: "Apple Inc.",
      accession_number: "0000320193-20-000010",
      form: "10-Q",
      is_amendment: false,
      amends: null,
      period_of_report: "2019-12-28",
      filing_date: "2020-01-29",
      available_at: "2020-01-28T18:02:44-05:00",
      time_assumed: false,
      document_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000010/a10-qq1202012282019.htm",
      index_url:
        "https://www.sec.gov/Archives/edgar/data/320193/000032019320000010/0000320193-20-000010-index.htm",
      source: "edgar",
      source_ref: "0000320193-20-000010",
    },
  ],
  reason: null,
} satisfies GetResponse<"/v1/filings/{ticker}">;
