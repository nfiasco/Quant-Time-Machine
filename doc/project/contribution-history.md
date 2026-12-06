# Contribution history

Who built what in Quant Time Machine, and where to check it.

## Where to see each member's work

GitHub's [contributors graph](https://github.com/nfiasco/Quant-Time-Machine/graphs/contributors) shows each account's commits to `main`. GitHub credits each commit to the account its author email belongs to, so look for these accounts:

| Member | GitHub account | Name on the contributors graph | Pull requests |
| --- | --- | --- | --- |
| Ari | [ariudel](https://github.com/ariudel) | `ariudel`, which also counts commits signed "Arivattral Rajkumar" and "Ari Rajkumar" | [#51](https://github.com/nfiasco/Quant-Time-Machine/pull/51), [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221) (and [#48](https://github.com/nfiasco/Quant-Time-Machine/pull/48), [#49](https://github.com/nfiasco/Quant-Time-Machine/pull/49), closed without merging) |
| Elijah | [ElijahJeu](https://github.com/ElijahJeu) | `ElijahJeu` | [#43](https://github.com/nfiasco/Quant-Time-Machine/pull/43), [#59](https://github.com/nfiasco/Quant-Time-Machine/pull/59), [#65](https://github.com/nfiasco/Quant-Time-Machine/pull/65) |
| Ian | [iguy1](https://github.com/iguy1) | `iguy1` | [#46](https://github.com/nfiasco/Quant-Time-Machine/pull/46), [#88](https://github.com/nfiasco/Quant-Time-Machine/pull/88), [#216](https://github.com/nfiasco/Quant-Time-Machine/pull/216) |
| Jacob | [jacobchacko05](https://github.com/jacobchacko05) | **`jchac05`**: his commit is linked to that account, while `jacobchacko05` opened his pull request | [#94](https://github.com/nfiasco/Quant-Time-Machine/pull/94) |
| Nico | [nfiasco](https://github.com/nfiasco) | `nfiasco` | Every other pull request |

The graph also shows the lines each account added and deleted, but those totals include raw data and files that tools write. [Lines each member contributed](#lines-each-member-contributed) counts code and documentation separately. The graph leaves out merge commits and research that never reached `main`.

## What each member built

- **Ari** ([ariudel](https://github.com/ariudel)): the app shell, navigation, design tokens, light and dark themes, dashboard, and frontend guidelines (S9.1); the sign-in and sign-up pages; and the macro revision viewer (S9.3).
- **Elijah** ([ElijahJeu](https://github.com/ElijahJeu)): the research on the ALFRED, EDGAR, and price APIs behind the first data decisions (S4.1, S5.1, S6.1); a market, economic, and SEC data-retrieval prototype; and a Supabase sample-data uploader.
- **Ian** ([iguy1](https://github.com/iguy1)): the first repository folders and the Supabase setup; the first landing page (S9.8); and the Supabase account flows and the API's token verification (S16.4, with S16.1 and S16.3 in progress).
- **Jacob** ([jacobchacko05](https://github.com/jacobchacko05)): the first backtest builder form, with client-side validation (S9.5).
- **Nico** ([nfiasco](https://github.com/nfiasco)): the roadmap and project board; the point-in-time store, its reader, the trading calendar, and the ingestion of SEC filings, ALFRED data, and prices; fundamentals and the universe; the experiment spec and the backtest engine; the research API; hosting and deployment; the Time Machine, filing timeline, builder, and results pages; and the documentation.

## Lines each member contributed

GitHub's graph counts every line a commit adds or deletes, in any file. Some of those lines are raw data or files that tools write, so the graph's totals don't show how much code each member wrote. This table counts the same commits and sorts their lines into code, documentation, auto-generated files, and lines not counted. Each member is listed under the account the graph shows.

| Member | Commits | Added (graph) | Deleted (graph) | Code added | Documentation added | Auto-generated | Not counted |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ari (`ariudel`) | 13 | 10,475 | 354 | 3,157 | 274 | 7,044 | 0 |
| Elijah (`ElijahJeu`) | 8 | 19,014 | 8,833 | 572 | 92 | 554 | 17,796 |
| Ian (`iguy1`) | 6 | 5,801 | 356 | 4,666 | 207 | 865 | 63 |
| Jacob (`jchac05`) | 1 | 357 | 25 | 357 | 0 | 0 | 0 |
| Nico (`nfiasco`) | 278 | 94,612 | 21,855 | 56,657 | 11,805 | 21,846 | 4,304 |

The last four columns sum to the graph's lines added. Auto-generated lines are files that tools write: the dependency lockfiles (`package-lock.json` and `uv.lock`), the OpenAPI schema and JSON Schema the backend generates, the TypeScript API types generated from the OpenAPI schema, the Supabase CLI's configuration, and the shadcn/ui components.

Deleted lines mix the same kinds. Of Nico's 21,855 deleted lines, 7,646 are code and documentation. The rest are the sample data, which [#73](https://github.com/nfiasco/Quant-Time-Machine/pull/73) removed from the repository (8,660), files that moved (3,666), and auto-generated files, formatting, and the notebook's saved outputs (1,883). Of Elijah's 8,833 deleted lines, 8,660 are the sample data, which he removed once before committing it again.

### Lines in the final version

How many lines of `main` at [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221) each member last wrote or changed. Lines that later work replaced, such as most of the first landing page, count as added above but don't appear here.

| Member | Code | Share of the code | Documentation | Share of the documentation |
| --- | ---: | ---: | ---: | ---: |
| Ari (`ariudel`) | 2,624 | 4.4% | 248 | 2.5% |
| Elijah (`ElijahJeu`) | 391 | 0.7% | 92 | 0.9% |
| Ian (`iguy1`) | 1,890 | 3.2% | 196 | 2.0% |
| Jacob (`jchac05`) | 170 | 0.3% | 0 | 0% |
| Nico (`nfiasco`) | 54,582 | 91.5% | 9,419 | 94.6% |
| **Total** | **59,657** | | **9,955** | |

### How the lines were counted

- **Commits**: every commit on `main` through [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221) except merge commits, as GitHub's graph counts them. The graph columns match GitHub's contributor statistics for every account.
- **Code**: source code, tests, test fixtures, styles, and configuration, including the hand-curated lists of securities, universes, metrics, and economic series in `backend/app/data/sources/`.
- **Documentation**: Markdown files, and the research notebook's text cells. The notebook's code cells count as code.
- **Not counted**:
  - the raw sample data in `backend/app/data/samples/`;
  - the research notebook's JSON structure and saved outputs;
  - the commit that only reformatted the frontend with Prettier;
  - lines in files that moved, which GitHub counts as deleted and added again;
  - the license and icons.
- **Final version**: `git blame -w -M -C` on `main`, skipping the Prettier commit. A line counts for whoever last changed it, so editing a teammate's line makes it the editor's. Whitespace changes don't count, and lines that moved or were copied keep their author.
- Lines measure size, not difficulty. Reviews, planning, and research outside the repository don't appear in them; the other sections cover those.

## Completed stories

All 58 completed stories, with who built them and the pull requests that delivered them.

| Story | Contributors | Pull requests | Notes |
| --- | --- | --- | --- |
| [S1.1](https://github.com/nfiasco/Quant-Time-Machine/issues/1) Monorepo scaffold with CI | [nfiasco](https://github.com/nfiasco) | [#10](https://github.com/nfiasco/Quant-Time-Machine/pull/10), [#196](https://github.com/nfiasco/Quant-Time-Machine/pull/196), [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) |  |
| [S1.2](https://github.com/nfiasco/Quant-Time-Machine/issues/109) Set up the GitHub Project board | [nfiasco](https://github.com/nfiasco) | [#191](https://github.com/nfiasco/Quant-Time-Machine/pull/191), [#192](https://github.com/nfiasco/Quant-Time-Machine/pull/192), [#193](https://github.com/nfiasco/Quant-Time-Machine/pull/193), [#194](https://github.com/nfiasco/Quant-Time-Machine/pull/194), [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) |  |
| [S1.3](https://github.com/nfiasco/Quant-Time-Machine/issues/110) Make the repository public safely | [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [#73](https://github.com/nfiasco/Quant-Time-Machine/pull/73) |  |
| [S1.4](https://github.com/nfiasco/Quant-Time-Machine/issues/111) Contribution templates and branch protection | [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [#193](https://github.com/nfiasco/Quant-Time-Machine/pull/193), [#194](https://github.com/nfiasco/Quant-Time-Machine/pull/194), [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) |  |
| [S1.5](https://github.com/nfiasco/Quant-Time-Machine/issues/112) Configuration and secrets | [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [#73](https://github.com/nfiasco/Quant-Time-Machine/pull/73) |  |
| [S1.6](https://github.com/nfiasco/Quant-Time-Machine/issues/113) Spike: choose backend and data hosting | [nfiasco](https://github.com/nfiasco) | [#71](https://github.com/nfiasco/Quant-Time-Machine/pull/71), [#95](https://github.com/nfiasco/Quant-Time-Machine/pull/95) |  |
| [S2.2](https://github.com/nfiasco/Quant-Time-Machine/issues/115) Compare existing tools | [nfiasco](https://github.com/nfiasco) | [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) |  |
| [S2.3](https://github.com/nfiasco/Quant-Time-Machine/issues/116) Data sources and terms memo | [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) |  |
| [S2.4](https://github.com/nfiasco/Quant-Time-Machine/issues/117) Success measures and evaluation plan | [nfiasco](https://github.com/nfiasco) | [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) |  |
| [S3.1](https://github.com/nfiasco/Quant-Time-Machine/issues/119) Ratify the time model | [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [#53](https://github.com/nfiasco/Quant-Time-Machine/pull/53), [#79](https://github.com/nfiasco/Quant-Time-Machine/pull/79), [#213](https://github.com/nfiasco/Quant-Time-Machine/pull/213) |  |
| [S3.2](https://github.com/nfiasco/Quant-Time-Machine/issues/20) Spike: choose the storage engine | [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44) |  |
| [S3.3](https://github.com/nfiasco/Quant-Time-Machine/issues/27) `PointInTimeView`: the only way to read data | [nfiasco](https://github.com/nfiasco) | [#57](https://github.com/nfiasco/Quant-Time-Machine/pull/57) |  |
| [S3.4](https://github.com/nfiasco/Quant-Time-Machine/issues/120) Raw cache, provenance, and ingestion CLI | [nfiasco](https://github.com/nfiasco) | [#56](https://github.com/nfiasco/Quant-Time-Machine/pull/56), [#58](https://github.com/nfiasco/Quant-Time-Machine/pull/58) |  |
| [S3.5](https://github.com/nfiasco/Quant-Time-Machine/issues/121) Trading calendar | [nfiasco](https://github.com/nfiasco) | [#55](https://github.com/nfiasco/Quant-Time-Machine/pull/55) |  |
| [S3.6](https://github.com/nfiasco/Quant-Time-Machine/issues/21) Fixtures and golden test cases | [nfiasco](https://github.com/nfiasco) | [#57](https://github.com/nfiasco/Quant-Time-Machine/pull/57), [#82](https://github.com/nfiasco/Quant-Time-Machine/pull/82), [#91](https://github.com/nfiasco/Quant-Time-Machine/pull/91) |  |
| [S3.7](https://github.com/nfiasco/Quant-Time-Machine/issues/122) Data versions for reproducible runs | [nfiasco](https://github.com/nfiasco) | [#76](https://github.com/nfiasco/Quant-Time-Machine/pull/76) |  |
| [S4.1](https://github.com/nfiasco/Quant-Time-Machine/issues/18) Spike: explore the ALFRED API | [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco) | [#43](https://github.com/nfiasco/Quant-Time-Machine/pull/43), [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44) | ElijahJeu wrote the first source-research notebook; nfiasco built the reproducible spike and the final findings. |
| [S4.2](https://github.com/nfiasco/Quant-Time-Machine/issues/123) Ingest vintage history for the starter series | [nfiasco](https://github.com/nfiasco) | [#60](https://github.com/nfiasco/Quant-Time-Machine/pull/60) |  |
| [S4.3](https://github.com/nfiasco/Quant-Time-Machine/issues/124) Model release times | [nfiasco](https://github.com/nfiasco) | [#61](https://github.com/nfiasco/Quant-Time-Machine/pull/61) |  |
| [S4.4](https://github.com/nfiasco/Quant-Time-Machine/issues/125) `get_macro_as_of` | [nfiasco](https://github.com/nfiasco) | [#62](https://github.com/nfiasco/Quant-Time-Machine/pull/62) |  |
| [S4.5](https://github.com/nfiasco/Quant-Time-Machine/issues/126) Revision history | [nfiasco](https://github.com/nfiasco) | [#89](https://github.com/nfiasco/Quant-Time-Machine/pull/89) |  |
| [S5.1](https://github.com/nfiasco/Quant-Time-Machine/issues/19) Spike: explore the EDGAR APIs | [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco) | [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44), [#59](https://github.com/nfiasco/Quant-Time-Machine/pull/59) | nfiasco built the EDGAR spike and the acceptance-time findings; ElijahJeu wrote a separate SEC retrieval prototype. |
| [S5.2](https://github.com/nfiasco/Quant-Time-Machine/issues/128) Company identity: CIK, tickers, share classes | [nfiasco](https://github.com/nfiasco) | [#63](https://github.com/nfiasco/Quant-Time-Machine/pull/63) |  |
| [S5.3](https://github.com/nfiasco/Quant-Time-Machine/issues/129) Ingest filing histories | [nfiasco](https://github.com/nfiasco) | [#68](https://github.com/nfiasco/Quant-Time-Machine/pull/68), [#79](https://github.com/nfiasco/Quant-Time-Machine/pull/79) |  |
| [S5.4](https://github.com/nfiasco/Quant-Time-Machine/issues/130) `get_latest_filing_as_of` | [nfiasco](https://github.com/nfiasco) | [#69](https://github.com/nfiasco/Quant-Time-Machine/pull/69) |  |
| [S5.5](https://github.com/nfiasco/Quant-Time-Machine/issues/131) Ingest XBRL company facts | [nfiasco](https://github.com/nfiasco) | [#80](https://github.com/nfiasco/Quant-Time-Machine/pull/80), [#84](https://github.com/nfiasco/Quant-Time-Machine/pull/84) |  |
| [S5.6](https://github.com/nfiasco/Quant-Time-Machine/issues/132) Map XBRL tags to standard metrics | [nfiasco](https://github.com/nfiasco) | [#81](https://github.com/nfiasco/Quant-Time-Machine/pull/81), [#84](https://github.com/nfiasco/Quant-Time-Machine/pull/84) |  |
| [S5.7](https://github.com/nfiasco/Quant-Time-Machine/issues/133) Quarterly fundamentals as known at a time | [nfiasco](https://github.com/nfiasco) | [#82](https://github.com/nfiasco/Quant-Time-Machine/pull/82) |  |
| [S6.1](https://github.com/nfiasco/Quant-Time-Machine/issues/17) Spike: choose a daily price source | [ElijahJeu](https://github.com/ElijahJeu), [nfiasco](https://github.com/nfiasco) | [#43](https://github.com/nfiasco/Quant-Time-Machine/pull/43), [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44) | ElijahJeu wrote the first source-research notebook; nfiasco built the reproducible spike and the final findings. |
| [S6.2](https://github.com/nfiasco/Quant-Time-Machine/issues/135) Ingest raw prices and corporate actions | [nfiasco](https://github.com/nfiasco) | [#66](https://github.com/nfiasco/Quant-Time-Machine/pull/66) |  |
| [S6.3](https://github.com/nfiasco/Quant-Time-Machine/issues/136) `get_price_as_of` | [nfiasco](https://github.com/nfiasco) | [#67](https://github.com/nfiasco/Quant-Time-Machine/pull/67) |  |
| [S6.4](https://github.com/nfiasco/Quant-Time-Machine/issues/137) Total returns without look-ahead | [nfiasco](https://github.com/nfiasco) | [#85](https://github.com/nfiasco/Quant-Time-Machine/pull/85) |  |
| [S6.5](https://github.com/nfiasco/Quant-Time-Machine/issues/138) Point-in-time universe v1 | [nfiasco](https://github.com/nfiasco) | [#77](https://github.com/nfiasco/Quant-Time-Machine/pull/77) |  |
| [S6.7](https://github.com/nfiasco/Quant-Time-Machine/issues/140) Delistings and coverage report | [nfiasco](https://github.com/nfiasco) | [#214](https://github.com/nfiasco/Quant-Time-Machine/pull/214) |  |
| [S7.1](https://github.com/nfiasco/Quant-Time-Machine/issues/141) Experiment spec v1 | [nfiasco](https://github.com/nfiasco) | [#86](https://github.com/nfiasco/Quant-Time-Machine/pull/86) |  |
| [S7.2](https://github.com/nfiasco/Quant-Time-Machine/issues/142) Rebalance schedule and decision and fill timing | [nfiasco](https://github.com/nfiasco) | [#87](https://github.com/nfiasco/Quant-Time-Machine/pull/87) |  |
| [S7.3](https://github.com/nfiasco/Quant-Time-Machine/issues/30) Simulation loop | [nfiasco](https://github.com/nfiasco) | [#205](https://github.com/nfiasco/Quant-Time-Machine/pull/205) |  |
| [S7.4](https://github.com/nfiasco/Quant-Time-Machine/issues/31) Signal library v1 | [nfiasco](https://github.com/nfiasco) | [#206](https://github.com/nfiasco/Quant-Time-Machine/pull/206) |  |
| [S7.5](https://github.com/nfiasco/Quant-Time-Machine/issues/143) Portfolio construction and costs | [nfiasco](https://github.com/nfiasco) | [#207](https://github.com/nfiasco/Quant-Time-Machine/pull/207) |  |
| [S7.6](https://github.com/nfiasco/Quant-Time-Machine/issues/32) Metrics and benchmark comparison | [nfiasco](https://github.com/nfiasco) | [#208](https://github.com/nfiasco/Quant-Time-Machine/pull/208) |  |
| [S7.7](https://github.com/nfiasco/Quant-Time-Machine/issues/36) Run records, determinism, and audit log | [nfiasco](https://github.com/nfiasco) | [#209](https://github.com/nfiasco/Quant-Time-Machine/pull/209) |  |
| [S7.8](https://github.com/nfiasco/Quant-Time-Machine/issues/144) Run the canonical example end to end | [nfiasco](https://github.com/nfiasco) | [#210](https://github.com/nfiasco/Quant-Time-Machine/pull/210) |  |
| [S8.1](https://github.com/nfiasco/Quant-Time-Machine/issues/23) API conventions | [nfiasco](https://github.com/nfiasco) | [#53](https://github.com/nfiasco/Quant-Time-Machine/pull/53), [#54](https://github.com/nfiasco/Quant-Time-Machine/pull/54), [#70](https://github.com/nfiasco/Quant-Time-Machine/pull/70) |  |
| [S8.2](https://github.com/nfiasco/Quant-Time-Machine/issues/24) As-of data endpoints | [nfiasco](https://github.com/nfiasco) | [#70](https://github.com/nfiasco/Quant-Time-Machine/pull/70), [#83](https://github.com/nfiasco/Quant-Time-Machine/pull/83), [#89](https://github.com/nfiasco/Quant-Time-Machine/pull/89) |  |
| [S8.3](https://github.com/nfiasco/Quant-Time-Machine/issues/145) Knowledge snapshot endpoint | [nfiasco](https://github.com/nfiasco) | [#91](https://github.com/nfiasco/Quant-Time-Machine/pull/91) |  |
| [S8.4](https://github.com/nfiasco/Quant-Time-Machine/issues/25) Backtest endpoints | [nfiasco](https://github.com/nfiasco) | [#211](https://github.com/nfiasco/Quant-Time-Machine/pull/211), [#220](https://github.com/nfiasco/Quant-Time-Machine/pull/220) |  |
| [S8.5](https://github.com/nfiasco/Quant-Time-Machine/issues/146) Catalog endpoints | [nfiasco](https://github.com/nfiasco) | [#90](https://github.com/nfiasco/Quant-Time-Machine/pull/90) |  |
| [S8.6](https://github.com/nfiasco/Quant-Time-Machine/issues/147) Typed client and response caching | [nfiasco](https://github.com/nfiasco) | [#215](https://github.com/nfiasco/Quant-Time-Machine/pull/215) |  |
| [S9.1](https://github.com/nfiasco/Quant-Time-Machine/issues/148) App shell and API client | [ariudel](https://github.com/ariudel), [nfiasco](https://github.com/nfiasco) | [#51](https://github.com/nfiasco/Quant-Time-Machine/pull/51), [#52](https://github.com/nfiasco/Quant-Time-Machine/pull/52), [#93](https://github.com/nfiasco/Quant-Time-Machine/pull/93), [#196](https://github.com/nfiasco/Quant-Time-Machine/pull/196) | ariudel built the app shell and dashboard ([#51](https://github.com/nfiasco/Quant-Time-Machine/pull/51)); nfiasco built the live page ([#196](https://github.com/nfiasco/Quant-Time-Machine/pull/196)). |
| [S9.2](https://github.com/nfiasco/Quant-Time-Machine/issues/35) Time Machine explorer | [nfiasco](https://github.com/nfiasco) | [#196](https://github.com/nfiasco/Quant-Time-Machine/pull/196) |  |
| [S9.3](https://github.com/nfiasco/Quant-Time-Machine/issues/149) Macro revision viewer | [ariudel](https://github.com/ariudel), [nfiasco](https://github.com/nfiasco) | [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221) | ariudel built the viewer; nfiasco fixed regressions before the merge. |
| [S9.4](https://github.com/nfiasco/Quant-Time-Machine/issues/150) Company filing timeline | [nfiasco](https://github.com/nfiasco) | [#219](https://github.com/nfiasco/Quant-Time-Machine/pull/219) |  |
| [S9.5](https://github.com/nfiasco/Quant-Time-Machine/issues/33) Backtest builder | [jacobchacko05](https://github.com/jacobchacko05), [nfiasco](https://github.com/nfiasco) | [#94](https://github.com/nfiasco/Quant-Time-Machine/pull/94), [#217](https://github.com/nfiasco/Quant-Time-Machine/pull/217) | jacobchacko05, committing as `jchac05`, built the first form ([#94](https://github.com/nfiasco/Quant-Time-Machine/pull/94)); nfiasco made it run backtests ([#217](https://github.com/nfiasco/Quant-Time-Machine/pull/217)). |
| [S9.6](https://github.com/nfiasco/Quant-Time-Machine/issues/34) Backtest results page | [nfiasco](https://github.com/nfiasco) | [#218](https://github.com/nfiasco/Quant-Time-Machine/pull/218) |  |
| [S9.8](https://github.com/nfiasco/Quant-Time-Machine/issues/203) Public landing page | [iguy1](https://github.com/iguy1), [nfiasco](https://github.com/nfiasco) | [#88](https://github.com/nfiasco/Quant-Time-Machine/pull/88), [#92](https://github.com/nfiasco/Quant-Time-Machine/pull/92) | iguy1 built the first homepage ([#88](https://github.com/nfiasco/Quant-Time-Machine/pull/88)); nfiasco built the scroll story and its static version ([#92](https://github.com/nfiasco/Quant-Time-Machine/pull/92)). |
| [S15.1](https://github.com/nfiasco/Quant-Time-Machine/issues/40) Deploy the backend with data | [nfiasco](https://github.com/nfiasco) | [#96](https://github.com/nfiasco/Quant-Time-Machine/pull/96) |  |
| [S15.4](https://github.com/nfiasco/Quant-Time-Machine/issues/42) CISC 498 demo and final report | [nfiasco](https://github.com/nfiasco) | [#222](https://github.com/nfiasco/Quant-Time-Machine/pull/222) | Option 1 poster, final report, and backup demo materials. |
| [S16.4](https://github.com/nfiasco/Quant-Time-Machine/issues/188) The backend knows who is calling | [iguy1](https://github.com/iguy1) | [#216](https://github.com/nfiasco/Quant-Time-Machine/pull/216) |  |

## Stories in progress

| Story | Contributors | Pull requests | What remains |
| --- | --- | --- | --- |
| [S16.1](https://github.com/nfiasco/Quant-Time-Machine/issues/186) Spike: set up Supabase, migrations, and sign-in | [iguy1](https://github.com/iguy1) | [#216](https://github.com/nfiasco/Quant-Time-Machine/pull/216) | Built in code: the hosted project's setup record, the first migration, and the sign-in decision (D9). Verifying against the hosted project and applying its migration remain. |
| [S16.3](https://github.com/nfiasco/Quant-Time-Machine/issues/187) Sign-up, sign-in, and sign-out | [iguy1](https://github.com/iguy1), [ariudel](https://github.com/ariudel) | [#51](https://github.com/nfiasco/Quant-Time-Machine/pull/51), [#216](https://github.com/nfiasco/Quant-Time-Machine/pull/216) | ariudel built the pages; iguy1 connected them to Supabase Auth, with sessions and protected pages. Verifying against the hosted project remains, and the live site doesn't offer accounts yet. |

## All pull requests

<details>
<summary>85 pull requests through #222 · 80 merged · 5 closed without merging</summary>

| PR | Work | Assignees | Milestone | Outcome |
| --- | --- | --- | --- | --- |
| [#10](https://github.com/nfiasco/Quant-Time-Machine/pull/10) | Set up Next.js frontend, FastAPI backend, and CI | [nfiasco](https://github.com/nfiasco) | M0 | Merged |
| [#11](https://github.com/nfiasco/Quant-Time-Machine/pull/11) | Document the product roadmap and backlog | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#43](https://github.com/nfiasco/Quant-Time-Machine/pull/43) | Explore market data and economic vintages in a research notebook | [ElijahJeu](https://github.com/ElijahJeu) | M1 | Merged |
| [#44](https://github.com/nfiasco/Quant-Time-Machine/pull/44) | Record M1 decisions, data spikes, and project foundations | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#45](https://github.com/nfiasco/Quant-Time-Machine/pull/45) | Pin setup-uv to v10.3.0 so the backend CI job can start | [nfiasco](https://github.com/nfiasco) | M0 | Merged |
| [#46](https://github.com/nfiasco/Quant-Time-Machine/pull/46) | Add placeholder backtesting modules | [iguy1](https://github.com/iguy1) | M4 | Merged |
| [#47](https://github.com/nfiasco/Quant-Time-Machine/pull/47) | Added the live site to the README | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#48](https://github.com/nfiasco/Quant-Time-Machine/pull/48) | Propose a starter home page (closed without changes) | [ariudel](https://github.com/ariudel) | M2 | Closed without merging |
| [#49](https://github.com/nfiasco/Quant-Time-Machine/pull/49) | Improve the home-page button contrast | [ariudel](https://github.com/ariudel) | M2 | Closed without merging |
| [#50](https://github.com/nfiasco/Quant-Time-Machine/pull/50) | Update Next.js to 16.4.2 and align frontend guidance | [nfiasco](https://github.com/nfiasco) | M0 | Merged |
| [#51](https://github.com/nfiasco/Quant-Time-Machine/pull/51) | Build the application shell and dashboard (S9.1) | [ariudel](https://github.com/ariudel) | M2 | Merged |
| [#52](https://github.com/nfiasco/Quant-Time-Machine/pull/52) | docs: update frontend setup references | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#53](https://github.com/nfiasco/Quant-Time-Machine/pull/53) | Decide the as_of rule, the /v1 contract, and the M2 tickers (S8.1, D12) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#54](https://github.com/nfiasco/Quant-Time-Machine/pull/54) | Add API conventions and knowledge-time parsing (S8.1) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#55](https://github.com/nfiasco/Quant-Time-Machine/pull/55) | Add the NYSE trading calendar (S3.5) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#56](https://github.com/nfiasco/Quant-Time-Machine/pull/56) | Add the append-only Parquet store and its writer (S3.4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#57](https://github.com/nfiasco/Quant-Time-Machine/pull/57) | Add PointInTimeView and future-data guard fixtures (S3.3) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#58](https://github.com/nfiasco/Quant-Time-Machine/pull/58) | Add the cached ingestion client and CLI (S3.4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#59](https://github.com/nfiasco/Quant-Time-Machine/pull/59) | Prototype market, economic, and SEC data retrieval | [ElijahJeu](https://github.com/ElijahJeu) | M2 | Merged |
| [#60](https://github.com/nfiasco/Quant-Time-Machine/pull/60) | Ingest every ALFRED vintage of the six starter series (S4.2) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#61](https://github.com/nfiasco/Quant-Time-Machine/pull/61) | Give each macro release its time of day (S4.3) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#62](https://github.com/nfiasco/Quant-Time-Machine/pull/62) | Read macro series as they were published (S4.4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#63](https://github.com/nfiasco/Quant-Time-Machine/pull/63) | Resolve tickers to securities as of a time (S5.2) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#65](https://github.com/nfiasco/Quant-Time-Machine/pull/65) | Add the experimental Supabase sample-data uploader | [ElijahJeu](https://github.com/ElijahJeu) | M2 | Merged |
| [#66](https://github.com/nfiasco/Quant-Time-Machine/pull/66) | Ingest raw daily prices and corporate actions (S6.2) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#67](https://github.com/nfiasco/Quant-Time-Machine/pull/67) | Read daily prices as they were known (S6.3) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#68](https://github.com/nfiasco/Quant-Time-Machine/pull/68) | Ingest filing histories with true acceptance times (S5.3) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#69](https://github.com/nfiasco/Quant-Time-Machine/pull/69) | Read filings as EDGAR had accepted them (S5.4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#70](https://github.com/nfiasco/Quant-Time-Machine/pull/70) | Add point-in-time prices, macro, and filings endpoints (S8.2) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#71](https://github.com/nfiasco/Quant-Time-Machine/pull/71) | Deploy the API to Fly.io and measure hosting (S1.6, D4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#72](https://github.com/nfiasco/Quant-Time-Machine/pull/72) | Document ingestion, the data layout, and the endpoints (M2) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#73](https://github.com/nfiasco/Quant-Time-Machine/pull/73) | Finish #64: keep samples out of Git, read keys through settings | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#74](https://github.com/nfiasco/Quant-Time-Machine/pull/74) | Sprint 3 decisions: universe v1, data versions, and the snapshot contract | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#75](https://github.com/nfiasco/Quant-Time-Machine/pull/75) | Reassess backend hosting after the Fly trial expired (D4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#76](https://github.com/nfiasco/Quant-Time-Machine/pull/76) | Pin reads to data versions and echo them in responses (S3.7) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#77](https://github.com/nfiasco/Quant-Time-Machine/pull/77) | Add the point-in-time starter universe (S6.5) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#78](https://github.com/nfiasco/Quant-Time-Machine/pull/78) | Record the universe load, statuses, and the pending upload | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#79](https://github.com/nfiasco/Quant-Time-Machine/pull/79) | Read EDGAR times as shown when no majority says they're shifted (S5.3) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#80](https://github.com/nfiasco/Quant-Time-Machine/pull/80) | Ingest XBRL company facts for the curated concepts (S5.5) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#81](https://github.com/nfiasco/Quant-Time-Machine/pull/81) | Map XBRL tags to standard metrics, with a coverage report (S5.6) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#82](https://github.com/nfiasco/Quant-Time-Machine/pull/82) | Read quarterly fundamentals as known at a time (S5.7) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#83](https://github.com/nfiasco/Quant-Time-Machine/pull/83) | Serve fundamentals as known at a time (S8.2) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#84](https://github.com/nfiasco/Quant-Time-Machine/pull/84) | Load company facts for universe v1, with the overrides it showed | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#85](https://github.com/nfiasco/Quant-Time-Machine/pull/85) | Compute total returns from raw prices, splits, and dividends (S6.4) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#86](https://github.com/nfiasco/Quant-Time-Machine/pull/86) | Add experiment spec v1, with its JSON Schema (S7.1) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#87](https://github.com/nfiasco/Quant-Time-Machine/pull/87) | Generate rebalance decisions and their fills (S7.2) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#88](https://github.com/nfiasco/Quant-Time-Machine/pull/88) | Add Quant Time Machine landing page | [iguy1](https://github.com/iguy1) | M2 | Merged |
| [#89](https://github.com/nfiasco/Quant-Time-Machine/pull/89) | Add point-in-time macro revision history (S4.5) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#90](https://github.com/nfiasco/Quant-Time-Machine/pull/90) | Add catalog endpoints (S8.5) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#91](https://github.com/nfiasco/Quant-Time-Machine/pull/91) | Add the knowledge snapshot endpoint (S8.3) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#92](https://github.com/nfiasco/Quant-Time-Machine/pull/92) | Replace the landing page with the Quant Time Machine scroll story | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#93](https://github.com/nfiasco/Quant-Time-Machine/pull/93) | Restyle the workspace in the neutral and amber palette | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#94](https://github.com/nfiasco/Quant-Time-Machine/pull/94) | S9.5: backtest builder form with client-side validation | [jacobchacko05](https://github.com/jacobchacko05) | M5 | Merged |
| [#95](https://github.com/nfiasco/Quant-Time-Machine/pull/95) | Choose Railway after benchmarking Cloud Run (D4) | [nfiasco](https://github.com/nfiasco) | M2 | Merged |
| [#96](https://github.com/nfiasco/Quant-Time-Machine/pull/96) | Deploy the API and data store on Railway (S15.1) | [nfiasco](https://github.com/nfiasco) | M5 | Merged |
| [#191](https://github.com/nfiasco/Quant-Time-Machine/pull/191) | Reconcile roadmap and GitHub project planning | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#192](https://github.com/nfiasco/Quant-Time-Machine/pull/192) | Refresh roadmap links after milestone reconciliation | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#193](https://github.com/nfiasco/Quant-Time-Machine/pull/193) | Maintain GitHub organization and verify contribution history | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#194](https://github.com/nfiasco/Quant-Time-Machine/pull/194) | Record verified workflow enforcement and current roadmap evidence | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#195](https://github.com/nfiasco/Quant-Time-Machine/pull/195) | Reconcile cleanup story checklists and milestone dependencies | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#196](https://github.com/nfiasco/Quant-Time-Machine/pull/196) | Build the Time Machine explorer (S9.2) | [nfiasco](https://github.com/nfiasco) | M3 | Merged |
| [#197](https://github.com/nfiasco/Quant-Time-Machine/pull/197) | Rename the frontend CI check to include its tests | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#198](https://github.com/nfiasco/Quant-Time-Machine/pull/198) | Bump certifi from 2026.7.22 to 2026.10.18 in /backend | Dependabot | None | Closed without merging |
| [#199](https://github.com/nfiasco/Quant-Time-Machine/pull/199) | Bump dnspython from 2.8.0 to 2.9.0 in /backend | Dependabot | None | Closed without merging |
| [#200](https://github.com/nfiasco/Quant-Time-Machine/pull/200) | Bump fast-uri from 3.1.8 to 3.1.9 in /frontend | Dependabot | None | Closed without merging |
| [#201](https://github.com/nfiasco/Quant-Time-Machine/pull/201) | Establish community policies and repository security checks | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#204](https://github.com/nfiasco/Quant-Time-Machine/pull/204) | Record the completed landing page and organize repository docs | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#205](https://github.com/nfiasco/Quant-Time-Machine/pull/205) | Build the simulation loop (S7.3) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#206](https://github.com/nfiasco/Quant-Time-Machine/pull/206) | Build the signal library (S7.4) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#207](https://github.com/nfiasco/Quant-Time-Machine/pull/207) | Build ranked and long-short portfolios (S7.5) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#208](https://github.com/nfiasco/Quant-Time-Machine/pull/208) | Build performance metrics and the benchmark comparison (S7.6) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#209](https://github.com/nfiasco/Quant-Time-Machine/pull/209) | Save run records with a hashed run ID and an audit (S7.7) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#210](https://github.com/nfiasco/Quant-Time-Machine/pull/210) | Run and review the canonical backtest for 2010 to 2025 (S7.8) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#211](https://github.com/nfiasco/Quant-Time-Machine/pull/211) | Serve backtests over the API with background runs (S8.4) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#212](https://github.com/nfiasco/Quant-Time-Machine/pull/212) | Close out milestones M0 to M3 (S1.1, S1.2, S2.2, S2.4) | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#213](https://github.com/nfiasco/Quant-Time-Machine/pull/213) | Record the time model ratification (S3.1) | [nfiasco](https://github.com/nfiasco) | M1 | Merged |
| [#214](https://github.com/nfiasco/Quant-Time-Machine/pull/214) | Configure delisting returns and report each run's coverage (S6.7) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#215](https://github.com/nfiasco/Quant-Time-Machine/pull/215) | Generate the frontend's API types and cache as-of answers (S8.6) | [nfiasco](https://github.com/nfiasco) | M5 | Merged |
| [#216](https://github.com/nfiasco/Quant-Time-Machine/pull/216) | Add Supabase account flows and FastAPI token verification | [iguy1](https://github.com/iguy1) | M4 | Merged |
| [#217](https://github.com/nfiasco/Quant-Time-Machine/pull/217) | Build and run backtests from the form, with a page for each run (S9.5) | [nfiasco](https://github.com/nfiasco) | M5 | Merged |
| [#218](https://github.com/nfiasco/Quant-Time-Machine/pull/218) | Show each run's results with the evidence behind them (S9.6) | [nfiasco](https://github.com/nfiasco) | M5 | Merged |
| [#219](https://github.com/nfiasco/Quant-Time-Machine/pull/219) | Show each filing's period end against its acceptance time (S9.4) | [nfiasco](https://github.com/nfiasco) | M5 | Merged |
| [#220](https://github.com/nfiasco/Quant-Time-Machine/pull/220) | Record runs and resource limits on the deployed API (S8.4) | [nfiasco](https://github.com/nfiasco) | M4 | Merged |
| [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221) | Add a macro revision viewer with Time Machine links (S9.3) | [ariudel](https://github.com/ariudel) | M4 | Merged, with nfiasco's fixes |
| [#222](https://github.com/nfiasco/Quant-Time-Machine/pull/222) | Record the CISC 498 showcase deliverables and reconcile the merged M4 and M5 stories (S15.4) | [nfiasco](https://github.com/nfiasco) | M5 | Merged |

</details>

## How this record was checked

- Pull requests' authors, assignees, milestones, outcomes, and reviews come from GitHub. Commit authors come from `main`'s history, with GitHub's link from each commit to an account.
- Line counts come from `git log --numstat` and `git blame` on `main`, by the rules in [How the lines were counted](#how-the-lines-were-counted).
- A pull request's assignees are the people who wrote its work, not whoever merged it. Research stories credit both the research and the implementation.
- Four pull requests carry an approving review: [#88](https://github.com/nfiasco/Quant-Time-Machine/pull/88), [#94](https://github.com/nfiasco/Quant-Time-Machine/pull/94), [#216](https://github.com/nfiasco/Quant-Time-Machine/pull/216), [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221). `main` requires one approval, which repository admins may bypass when merging (S1.4).
- Jacob's commit in [#94](https://github.com/nfiasco/Quant-Time-Machine/pull/94) is linked to the account `jchac05`. Confirm with him that both accounts are his.
- The story and pull request tables cover `main` through [#222](https://github.com/nfiasco/Quant-Time-Machine/pull/222). The line counts are from the snapshot through [#221](https://github.com/nfiasco/Quant-Time-Machine/pull/221).
