# AI-MSL project estimate: hyperdxio/hyperdx

What your last 3 months of changes would take with AI-MSL, next to what they took your team. Window 2026-09-21 to 2026-12-20, line of history `origin/main`. Generated on this machine by msl-estimate. Nothing was sent anywhere.

> **Basis.** Every figure carries its basis: **Measured**, counted from git or GitHub; **Estimated**, calculated by the estimator.

| | Value | Detail | Basis |
|---|---|---|---|
| Project complexity | **7 / 10** | size, code complexity, coupling | Estimated |
| Readiness for AI development | **6 / 10** | hotspots, debt, tests, ownership | Estimated |
| Changes in 3 months | **425** | S 115, M 163, L 138, XL 9 | Measured |
| Your team | **13 weeks** | 55 contributors | Measured |
| With MSL | **1,542 to 1,847 h** | MSL time plus supervisor time | Estimated |
| Cost with MSL | **$61,680 to $73,880** | 1,542 to 1,847 hours at Pro Plan pricing | Estimated |
| With 8 MSL supervisors | **6 to 8 weeks** | 257 to 307 hours | Estimated |

## 1. Project complexity

**7 / 10** (Estimated)

| Dimension | Score | Based on | Basis (data, score) |
|---|---|---|---|
| Size | 7 / 10 | 1,307 code files and 823 test files in 273 directories, 3 languages (TypeScript, SQL, JavaScript) | Measured, Estimated |
| Code complexity | 6 / 10 | 82 high or critical complexity findings out of 498 | Measured, Estimated |
| Coupling | 7 / 10 | 21 high or critical coupling findings out of 51 | Measured, Estimated |

For more detail, run our Optimization Discovery.

## 2. Readiness for AI development

**6 / 10** (Estimated)

| Factor | Finding | Basis |
|---|---|---|
| Hotspots | 31 directories with change risk above 70 of 100, out of 195 | Measured |
| Technical debt | 23 critical and 118 high findings out of 689 (complexity, coupling, ownership, duplication, size) | Measured |
| Tests | 823 test files among 1,307 code files | Measured |
| Ownership | 4 high or critical and 16 medium ownership findings out of 41 | Measured |
| Dependencies | TypeScript stack (Express, Next.js, React); end of life versions not checked, not scored | Measured |

Check more in our optimization assessment.

## 3. Project history, last 3 months

| | Value | Basis |
|---|---|---|
| Contributors (authors of the changes, bots left out) | 55 | Measured |
| Changes merged | 425 | Measured |

## 4. Changes in the last 3 months, by size

| Size | Changes | Median code lines | Basis |
|---|---|---|---|
| S | 115 | 10 | Measured |
| M | 163 | 69 | Measured |
| L | 138 | 310 | Measured |
| XL | 9 | 1,665 | Measured |
| **Total** | **425** | | |

## 5. MSL estimate

If those changes were developed with MSL, that would take

**1,542 to 1,847 hours**

MSL time plus supervisor time. (Estimated)

and would cost

**$61,680 to $73,880**

1,542 to 1,847 hours at Pro Plan pricing, the AI-MSL service rate. (Estimated)

## 6. MSL supervisors

| MSL supervisors | Hours | Calendar weeks | Basis |
|---|---|---|---|
| 1 | 1,542 to 1,847 | 39 to 46 | Estimated |
| 2 | 848 to 1,016 | 21 to 25 | Estimated |
| 4 | 466 to 559 | 12 to 14 | Estimated |
| 8 | 257 to 307 | 6 to 8 | Estimated |
| Your team | | 13 | Measured |

Calendar weeks assume 8 hours a day, 5 days a week. Adding supervisors does not scale linearly.

## 7. Notes

- We cannot see the time your team spent before the first pull request (planning, discussion with a product manager, working out the task). Time from pull request to acceptance is therefore a lower bound of your team's time.
- The estimate treats every change as one of the first changes MSL makes in this project. MSL tunes itself to the project after every change, so later changes take less effort.
- Range: the midpoint of each change's calibrated range, plus or minus 9%. The full calibrated range, 960 to 2,992 hours, is in the estimate detail below and in report.json, next to the hours adjusted for code health.
- Sizes follow the estimator's measured bands, renamed S to XL.
- Supervisor rows: one supervisor equals the MSL estimate in section 5, and each doubling of supervisors cuts the time by 45%. The 45% is our working assumption; it is not measured yet.
- Complexity and readiness, 1 to 10, use our working formulas over the measured findings; they are not calibrated yet.

## 8. What AI-MSL targets

These are targets, not measured results. Actual results depend on the work and your review requirements.

- **10 to 20% faster delivery each month.** AI-MSL is tuned to your application after every accepted change, so later changes take less effort.
- **Automatic approval for 20 to 50% of changes by month 12**, under rules you have approved. Start with low-risk work in noncritical components.
- **A prioritized roadmap within 24 hours** of receiving your inputs, with an estimate for every item in DevCredits (one DevCredit is one US dollar). Nothing starts until you approve it.

---

# Detail

Repository: origin github.com/hyperdxio/hyperdx; last commit on origin/main: 2026-12-21.

## Estimate: changes landed since 2026-09-21 until 2026-12-20

Line of history: origin/main (first-parent commits).

425 changes (by size: S 115, M 163, L 138, XL 9).

3 change(s) are larger than any measured change (marked *). Their hours are held at the largest calibrated value, not extrapolated, so the totals may be low for them.

| | Unadjusted | Adjusted for code health |
|---|---|---|
| Full MSL run, clean (h) | 959.7 to 2992.1 | 959.2 to 2984.2 |
| Implementation, agent compute (h) | 236.8 to 994.9 | 235.1 to 986.4 |
| Calendar days, sequential | 697.5 to 1759 | not adjusted |

The adjustment changes implementation hours only, by -3% to +5% by the debt of the touched code, as measured task times show. Code health mostly tells where risk sits, not how many hours a change takes. Analysis confidence: high.

| Commit | Size | Debt of touched code | Multiplier | MSL run h | Adjusted h | Subject |
|---|---|---|---|---|---|---|
| e8e76d1ea9 | M | 50 (moderate) | 0.99 | 2 to 6.3 | 2 to 6.3 | refactor: switch Mantine Hovercard for click-ui's HoverCard (#3999) |
| 23fe86113f | S | 60 (elevated) | 1.01 | 1.9 to 5.6 | 1.9 to 5.6 | feat(app): add DaemonSet and StatefulSet filters to Kubernetes dashboa |
| cac4448ef7 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(e2e): fix the five most flaky Playwright tests (#3997) |
| f3c2bd4148 | M | 40 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | refactor: switch mantine Radio for click-ui RadioGroup (#3995) |
| f143b57de2 | XL | 44 (moderate) | 0.99 | 3.5 to 11.8 | 3.5 to 11.7 | feat(dashboards): filter data source and connection variable options b |
| d20abb5a85 | M | 60 (elevated) | 1.01 | 2 to 6.1 | 2 to 6.1 | feat(dashboard): compact granularity picker labels (#3981) |
| 70822105ae | M | 46 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | feat: expose the default select on dashboard data source variables (#3 |
| b83a9bbd43 | S | 55 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | feat: rewrite IN to work with a text index (#3988) |
| cacd4bb408 | M | 46 (moderate) | 0.99 | 2 to 6.3 | 2 to 6.3 | refactor: fix newly added badges and separators since last change (#39 |
| 0df9354778 | M | 25 (low) | 0.97 | 2.3 to 7.1 | 2.3 to 7 | feat(api): silence and unsilence alerts via MCP (#3961) |
| a1fb51ba96 | M | 53 (elevated) | 1.01 | 2.1 to 6.6 | 2.1 to 6.6 | fix: block tiles when "All" on a SQL query filter has no options (#395 |
| 73ef9c60b9 | L | 57 (elevated) | 1.01 | 2.5 to 8 | 2.5 to 8 | feat(app): option to show log severity as a color bar (#3969) |
| cb769db439 | M | 60 (elevated) | 1.01 | 2 to 6 | 2 to 6 | Sort data sources and connections in dashboard import (#3956) |
| e2875a7597 | S | 32 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | refactor: switch out Mantine Label for click-ui Label (#3972) |
| 77e99a18c3 | M | 59 (elevated) | 1.01 | 2 to 6 | 2 to 6 | refactor: switch out Mantine Avatar for click-ui Avatar (#3968) |
| 15224c6879 | L | 58 (elevated) | 1.01 | 2.5 to 8 | 2.5 to 8 | refactor: change mantine title for click-ui title (#3960) |
| 1cd2e994ce | S | 39 (moderate) | 0.99 | 1.9 to 5.7 | 1.9 to 5.7 | feat(api): add CHECK_ALERTS_MAX_OPEN_CONNECTIONS for the alert ClickHo |
| 31fea62fa1 | L | 28 (low) | 0.97 | 2.5 to 7.8 | 2.5 to 7.7 | fix(mcp): teach OTel semconv keys and fix broken query examples (#3946 |
| 3bbef7c46a | L | 28 (low) | 0.97 | 2.9 to 9.5 | 2.9 to 9.4 | refactor(app): move the search page's URL state, submit, and source-ch |
| dd5e65a81c | S | 55 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(common-utils): parse Distributed engine args when engine_full has  |
| 15efc05959 | M | 54 (elevated) | 1.01 | 2.3 to 7.3 | 2.3 to 7.3 | fix: escape values and field names in generated Lucene filters (#3955) |
| 7327754616 | XL | 28 (low) | 0.97 | 3.5 to 11.8 | 3.4 to 11.6 | refactor(app): move the search form, mode views, and time/live-tail/di |
| 05a6a14dc9 | L | 27 (low) | 0.97 | 3.1 to 10.4 | 3.1 to 10.2 | refactor(app): move the saved-search header, error panel, and source p |
| 8f667e7f41 | L | 17 (low) | 0.97 | 2.6 to 8.4 | 2.6 to 8.3 | refactor(app): decide how search clauses are stored in one place (#393 |
| 4da03e8e6a | S | 39 (moderate) | 0.99 | 1.9 to 5.8 | 1.9 to 5.8 | feat: let downstream builds add favorite resource types (#3950) |
| c0e00548f3 | M | 51 (elevated) | 1.01 | 2 to 6.1 | 2 to 6.1 | feat: add a session source setting to disable rrweb's virtual DOM in r |
| 616d0ef1d5 | M | 44 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | feat(mcp): return column comments and materialized expressions from cl |
| 1d607a0f82 | L | 40 (moderate) | 0.99 | 2.4 to 7.7 | 2.4 to 7.7 | fix(mcp): keep PromQL results with many series under the response size |
| 9b96252b29 | L | 60 (elevated) | 1.01 | 2.4 to 7.7 | 2.4 to 7.7 | feat(app): add service map and other missing pages to the Cmd+K menu ( |
| 934b0b62aa | M | 50 (moderate) | 0.99 | 2.1 to 6.6 | 2.1 to 6.6 | fix: malformed query error due to string escape logic (#3944) |
| fe37295184 | M | 40 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | fix(mcp): apply the top-level where to items filtered in another langu |
| b61b04f059 | M | 46 (moderate) | 0.99 | 2.1 to 6.6 | 2.1 to 6.6 | fix(mcp): return rollup-backed column values from clickstack_describe_ |
| a45061e646 | M | 26 (low) | 0.97 | 2.3 to 7.1 | 2.3 to 7 | feat(mcp): add clickstack_delete_alert and clickstack_delete_saved_sea |
| 40b97841d4 | L | 27 (low) | 0.97 | 3.2 to 10.8 | 3.2 to 10.6 | refactor(app): move self-contained pieces out of DBSearchPage (#3932) |
| a8d9e72650 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): show the service map beta badge on the page (#3931) |
| 255b441e45 | L | 37 (moderate) | 0.99 | 3.1 to 10.2 | 3.1 to 10.1 | Mount Columns and Sort on the search page (#3432) |
| a78c6962d3 | M | 12 (low) | 0.97 | 2.2 to 6.8 | 2.2 to 6.7 | feat(app): add an extension point for onboarding checklist tasks (#392 |
| e4bd7fa197 | S | 60 (elevated) | 1.01 | 1.9 to 5.6 | 1.9 to 5.6 | fix(app): load careers page jobs from the Ashby job board (#3925) |
| 416261963f | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(api): fix flaky checkAlerts integration tests (#3858) |
| c0c57b3955 | S | 33 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(lint): restore the parent-relative import rule (#3924) |
| acc706a2bc | M | 50 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix(common-utils): search with a quoted value after > or < (#3919) |
| 2c9d09ecf7 | S | 50 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix: keep ClickHouse credentials out of the URL in same-origin local m |
| c6e7cf6089 | S | 50 (moderate) | 0.99 | 1.9 to 5.8 | 1.9 to 5.8 | fix(api): keep the re-notify interval when a firing alert drops to PEN |
| 7857849770 | L | 18 (low) | 0.97 | 2.6 to 8.2 | 2.6 to 8.1 | feat: Filter pie chart slices and bar chart bars into adhoc dashboard  |
| 174af8f641 | S | 5 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | chore(e2e): bump @playwright/test to 1.61.1 for Ubuntu 26.04 support ( |
| a4b270b027 | M | 35 (moderate) | 0.99 | 2 to 6 | 2 to 6 | feat: show the SQL query filter's full values query and group the "All |
| 226654f2bb | S | 60 (elevated) | 1.01 | 1.9 to 5.7 | 1.9 to 5.7 | feat(app): add effect, disabled, "All" and caution hooks to DashboardF |
| 37e7be075c | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | feat: only use cache for row lookups if cache is available (#3816) |
| 0e99abaf98 | L | 19 (low) | 0.97 | 2.4 to 7.5 | 2.4 to 7.4 | fix(mcp): share one time budget across chained tool queries (#3912) |
| 74c9e06595 | S | 45 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(api): cap the result size of PromQL table-function queries (#3846) |
| b8f82d3769 | M | 40 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | fix: filter correctly on a dotted search column alias (#3911) |
| c3c0f6bbc9 | M | 41 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | perf(api): read only the last evaluation for grouped alerts that a val |
| 9bfa730462 | M | 49 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | fix: Prevent windowing on multi-key sort states w/o leading timestamp  |
| b1f431b6d6 | L | 47 (moderate) | 0.99 | 3.1 to 10.4 | 3.1 to 10.3 | feat: expand SQL query filter "All" in dependent filters, disable loop |
| 4bd3cf51db | S | 45 (moderate) | 0.99 | 1.9 to 5.7 | 1.9 to 5.7 | fix: refetch SQL query "All" options on every dashboard refresh (#3862 |
| eff6716551 | L | 50 (moderate) | 0.99 | 3.1 to 10.2 | 3.1 to 10.1 | feat: add an "All" option to SQL query dashboard filters (#3861) |
| e60b350ccb | L | 38 (moderate) | 0.99 | 2.7 to 8.7 | 2.7 to 8.7 | feat: add an "All" option to static list dashboard filters (#3847) |
| 23076e52b0 | L | 50 (moderate) | 0.99 | 2.4 to 7.6 | 2.4 to 7.6 | feat: add groundwork for an "All" option on dashboard filters (#3830) |
| f23d776361 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test: Fix flaky dashboard E2E (#3904) |
| 192c58323e | M | 15 (low) | 0.97 | 2 to 6 | 2 to 6 | feat: extend filter value truncation to all dashboard filter types (#3 |
| 6a9755cf61 | M | 37 (moderate) | 0.99 | 2.2 to 6.8 | 2.2 to 6.8 | feat: Reference data source and connection dashboard variables in text |
| 3ffcbcb0e2 | L | 54 (elevated) | 1.01 | 2.5 to 8.1 | 2.5 to 8.1 | feat(mcp): Expand data source and connection variable references in ti |
| a691254599 | L | 33 (moderate) | 0.99 | 2.5 to 8 | 2.5 to 8 | perf(dashboard): limit stacked bar series by bar count (#3898) |
| 325ae6315b | M | 55 (elevated) | 1.01 | 2.1 to 6.7 | 2.1 to 6.7 | fix(common-utils): run at most four filter value reads at once per con |
| bf8b8cde23 | L | 60 (elevated) | 1.01 | 2.5 to 7.9 | 2.5 to 7.9 | feat(app): shareable fullscreen dashboard tile via URL param (#3871) |
| 25af11238c | M | 50 (moderate) | 0.99 | 2.1 to 6.5 | 2.1 to 6.5 | fix(app): open the alert panel from a dashboard tile's alert button (# |
| e9b9e50825 | L | 46 (moderate) | 0.99 | 2.4 to 7.7 | 2.4 to 7.7 | feat: Block alerts on tiles whose text references a data source or con |
| f6d716cb64 | L | 50 (moderate) | 0.99 | 2.9 to 9.4 | 2.9 to 9.4 | feat: Add field references to data source and connection variables (#3 |
| 57baeaff30 | L | 51 (elevated) | 1.01 | 2.5 to 8.1 | 2.5 to 8.1 | fix(common-utils): apply Map KV items rewrite to SQL filters in $__fil |
| 7c67187d58 | M | 55 (elevated) | 1.01 | 2 to 6 | 2 to 6 | fix(mcp): let fetched dashboard filters and tiles be saved and patched |
| 1d17024cff | M | 29 (low) | 0.97 | 2 to 6.1 | 2 to 6.1 | fix(api): prevent Slack notification failures when alert message excee |
| 210ba59a70 | M | 46 (moderate) | 0.99 | 2.2 to 6.9 | 2.2 to 6.9 | feat(mcp): report the ClickHouse cost of event_patterns, emerging_sign |
| 2c0e20fe5b | L | 41 (moderate) | 0.99 | 2.7 to 8.8 | 2.7 to 8.8 | feat: open saved searches with a saved default time range (#3593) |
| 2a5652c50d | M | 50 (moderate) | 0.99 | 2 to 6 | 2 to 6 | feat: Add button to remove stale dashboard URL filter params (#3874) |
| 0eafee27ed | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Remove ENABLE_ALERT_DETAILS flag, enabling alert details everywhere (# |
| 247b3db9d3 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): percent-encode chart and dashboard URL state (#3842) |
| 92aa9c362c | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): show dates on x-axis ticks over multi-day ranges below daily |
| db34d7981b | M | 41 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | feat(app): reorder dashboard filters with up/down controls (#3876) |
| 19e1c48e08 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(app): raise DashboardFiltersModal test timeout to 15s (#3841) |
| 08cec6ad85 | S | 41 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix: rename handlebar helper "date" to "formatDate" (#3873) |
| dceb21d140 | L | 46 (moderate) | 0.99 | 2.9 to 9.5 | 2.9 to 9.5 | feat: more global vars for dashboard links (#3726) |
| 96dedb14f7 | M | 33 (moderate) | 0.99 | 2.3 to 7.2 | 2.3 to 7.2 | feat(app): double-click a column's resize handle to fit it to its cont |
| 4d26b57a6a | L | 47 (moderate) | 0.99 | 2.4 to 7.8 | 2.4 to 7.8 | feat(alerts): add an opt-in re-notify interval for firing alerts (#386 |
| c64f403866 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): open the discard confirm above the edit alert modal (#3870) |
| 73ec0d5736 | L | 26 (low) | 0.97 | 2.5 to 8 | 2.5 to 7.9 | feat: let org API keys be restricted to MCP or the External API (#3869 |
| e7bf95e31e | M | 37 (moderate) | 0.99 | 2 to 6 | 2 to 6 | chore(api): steer MCP agents to builder tools over raw SQL (#3853) |
| 29d2af0482 | M | 60 (elevated) | 1.01 | 2.3 to 7.1 | 2.3 to 7.1 | fix(app): tighten the search results row (#3855) |
| 3bdf617a31 | S | 10 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): raise onboarding checklist contrast and drop active step hig |
| 1a44007bcc | S | 46 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(api): return only the team fields the app reads from GET /me (#386 |
| b0a9803313 | S | 40 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix: name the collapsed side nav's Help button for screen readers (#38 |
| a1a5eacde4 | L | 39 (moderate) | 0.99 | 2.7 to 8.7 | 2.7 to 8.7 | feat(mcp): emerging_signals compares both windows in one Drain tree an |
| f874e34142 | M | 55 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | feat(api): record ClickHouse version on proxy spans (#3843) |
| 48fcaf5baf | M | 35 (moderate) | 0.99 | 2.1 to 6.7 | 2.1 to 6.7 | fix(api): parse request bodies after auth (#3833) |
| 4fce2f616e | S | 40 (moderate) | 0.99 | 1.9 to 5.7 | 1.9 to 5.7 | fix: name the collapsed side nav's links for screen readers (#3845) |
| dd3e6de376 | M | 41 (moderate) | 0.99 | 2 to 6 | 2 to 6 | chore(dev-portal): show ClickHouse version, add expand/collapse all, i |
| 58a59e3664 | M | 52 (elevated) | 1.01 | 2.1 to 6.5 | 2.1 to 6.5 | feat(mcp): report each tile's wall time and read counts in query_tiles |
| 2e233f768a | L | 48 (moderate) | 0.99 | 2.4 to 7.7 | 2.4 to 7.7 | feat(api): accept exemplar settings on API- and agent-authored tiles ( |
| 4188b80fe5 | XL* | 25 (low) | 0.97 | 3.7 to 12.7 | 3.6 to 12.5 | feat(app): exemplar overlay for metric and PromQL time charts (#2808) |
| 5e6978f628 | S | 35 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): close the time picker on an outside click and Escape (#3818) |
| 099aa089e2 | S | 51 (elevated) | 1.01 | 1.9 to 5.8 | 1.9 to 5.8 | fix: pass return_columns to timeSeriesSelector on ClickHouse 26.11 (#3 |
| c04a7786fa | L | 33 (moderate) | 0.99 | 3.1 to 10.3 | 3.1 to 10.2 | feat(app): team settings sidebar with search and one page per setting  |
| 5581b950f1 | L | 55 (elevated) | 1.01 | 2.4 to 7.7 | 2.4 to 7.7 | feat(app): pick the dashboard live mode refresh interval (#3745) |
| 5f8d22df08 | XL* | 26 (low) | 0.97 | 3.7 to 12.7 | 3.6 to 12.5 | refactor(app): split the two largest chart files into directories (#28 |
| 6569e326d2 | S | 22 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix: default Anthropic assistant to Claude Sonnet 5.5 (#3821) |
| 3bdbf7f20c | L | 43 (moderate) | 0.99 | 2.4 to 7.6 | 2.4 to 7.6 | feat: show generated SQL in the SQL query filter preview (#3823) |
| d6280844a9 | S | 55 (elevated) | 1.01 | 1.9 to 5.6 | 1.9 to 5.6 | fix(common-utils): apply Map KV items rewrite to toString()-wrapped fi |
| f36e6788fc | M | 58 (elevated) | 1.01 | 2.1 to 6.4 | 2.1 to 6.4 | fix: prevent unnecessary histogram rerender (#3749) |
| ed85201197 | S | 5 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(mcp): reject unknown tool arguments instead of ignoring them (#378 |
| 6a7164c9c9 | M | 40 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | feat(mcp): maxBodyChars mines only the start of each body in event_pat |
| 0ae26e4d0c | M | 42 (moderate) | 0.99 | 2 to 6 | 2 to 6 | refactor(api): route MCP PromQL connection lookups through the MCP hel |
| 3be2ea1ba5 | M | 44 (moderate) | 0.99 | 2.2 to 7 | 2.2 to 7 | fix(mcp): list PromQL catalog names from the tags table, without a tim |
| b362d339a7 | M | 60 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | fix(app): show dates on x-axis ticks at daily granularity (#3779) |
| 210f3e2c47 | M | 42 (moderate) | 0.99 | 2.2 to 6.9 | 2.2 to 6.9 | chore(deps): move to the zod 4 package and keep the v3 API via zod/v3  |
| 5c3e35193d | M | 16 (low) | 0.97 | 2 to 6.1 | 2 to 6.1 | refactor(api): look up MCP connections through one helper (#3776) |
| 8eb4641ad4 | M | 28 (low) | 0.97 | 2.2 to 6.8 | 2.2 to 6.7 | refactor(api): resolve MCP sources through one helper (#3771) |
| cae0d09601 | L | 34 (moderate) | 0.99 | 2.6 to 8.2 | 2.6 to 8.2 | refactor(api): build MCP ClickHouse clients through one helper (#3752) |
| b51ddb9d53 | M | 49 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix: apply source query settings to metric metadata lookups (#3766) |
| e4fe80a6dc | M | 20 (low) | 0.97 | 2 to 6.3 | 2 to 6.3 | fix(api): limit failed password logins per email (#3759) |
| 13e4269895 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | chore: Fix more lint warnings (#3770) |
| c3928c77dc | M | 39 (moderate) | 0.99 | 2.3 to 7.2 | 2.3 to 7.2 | fix: Fix table sorting for formula, group by, and multi-series metric  |
| 272a461015 | S | 20 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(api): send a ClickStack User-Agent on generic alert webhooks (#376 |
| c499769a38 | S | 30 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(api): require INGESTION_API_KEY on the app image before any team e |
| a57cd9d5f3 | S | 47 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | chore: Fix more test file lint warnings (#3758) |
| 83ba7ea524 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | chore: More test file lint fixes (#3757) |
| e5c9197b3e | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(app): replace jest.Mock casts with jest.mocked (#3755) |
| fe4c0341ff | M | 53 (elevated) | 1.01 | 2 to 6.1 | 2 to 6.1 | chore: Fix trivial lint warnings (#3754) |
| 54d9d51ef9 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(api): pin the alert history index in the query shape test (#3764) |
| ef81fe6d84 | S | 31 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | feat(api): add ENABLE_INGESTION_API_KEY to honor INGESTION_API_KEY on  |
| f9164c6115 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(app): replace unsafe mock assertions with shoehorn (#2980) |
| 3029ea7434 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(common-utils): cover mixed query operator generation (#3131) |
| 6e7c77247b | M | 49 (moderate) | 0.99 | 2 to 6 | 2 to 6 | fix: run an edited Order By on a chart table instead of the last colum |
| 7afa31c716 | M | 36 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | feat: add team setting to change default filters behavior (#3747) |
| 25eb70498a | M | 30 (low) | 0.97 | 2.2 to 6.8 | 2.2 to 6.7 | ci: Migrate from prettier to oxfmt (#3732) |
| caebb7965f | S | 56 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | ci: Migrate from eslint to oxlint (#3731) |
| 67e2eb36e3 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): use sidebar layout icons for show/hide filters (#3730) |
| a8cfdf6013 | S | 22 (low) | 0.97 | 1.9 to 5.6 | 1.9 to 5.6 | chore(dev): run local dev, integration and e2e on DocumentDB (#3375) |
| b129ec1ace | L | 55 (elevated) | 1.01 | 2.6 to 8.4 | 2.6 to 8.4 | feat(api): classify failed ClickHouse proxy requests (#3705) |
| a0732b175d | M | 60 (elevated) | 1.01 | 2.2 to 6.8 | 2.2 to 6.8 | feat(app): save a temporary dashboard with its content intact (#3729) |
| d99be76507 | L | 21 (low) | 0.97 | 2.3 to 7.4 | 2.3 to 7.3 | fix(patterns): mask dates before Drain (#3551) |
| 7905721bc1 | L | 49 (moderate) | 0.99 | 2.5 to 8 | 2.5 to 8 | feat(api): silence and unsilence alerts in the external API (#3504) |
| 254f26f794 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | test(e2e): only click a filter group header when it is closed (#3700) |
| 64a55d5b7e | M | 55 (elevated) | 1.01 | 2 to 6 | 2 to 6 | fix(common-utils): allow grouping gauge and sum metrics by a time expr |
| e8d1d9add7 | M | 55 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | fix(common-utils): return timestamps for min/max on date and time colu |
| e58329c874 | M | 51 (elevated) | 1.01 | 2.1 to 6.6 | 2.1 to 6.6 | fix: require the password when changing a connection's host (#3716) |
| e80fc1ba28 | M | 40 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | fix(mcp): explain hasToken() separator errors in query tools (#3721) |
| 1a4c116b26 | L | 50 (moderate) | 0.99 | 2.4 to 7.5 | 2.4 to 7.5 | feat: speed up exact filters (#3695) |
| 351f19400f | S | 48 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | feat: allow up to 10,000 filter keys per column in team settings (#365 |
| f11b9f58bd | L | 51 (elevated) | 1.01 | 2.5 to 8.1 | 2.5 to 8.1 | perf: show the most frequent text index values, in batches of 10 keys  |
| 86acf27c03 | L | 50 (moderate) | 0.99 | 2.6 to 8.4 | 2.6 to 8.4 | perf: read a configurable set of parts for text index key and value lo |
| e36cec3a20 | M | 55 (elevated) | 1.01 | 2.1 to 6.5 | 2.1 to 6.5 | perf: share one Map key read between concurrent callers (#3611) |
| 0c77d52a3e | M | 47 (moderate) | 0.99 | 2.1 to 6.5 | 2.1 to 6.5 | feat: SQL query filter follow-ups: table autocomplete, type rename, ty |
| 22377dfcfc | L | 45 (moderate) | 0.99 | 2.8 to 9 | 2.8 to 9 | perf(api): bound check-alerts history lookup by alert interval (#3702) |
| 6e7ee8366b | S | 20 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | feat: Remove adhoc filters feature toggle (#3727) |
| 2cec94f7d8 | L | 44 (moderate) | 0.99 | 3 to 10.1 | 3 to 10 | feat: let SQL query dashboard filters use an optional source (#3691) |
| 2f61137e2a | L | 43 (moderate) | 0.99 | 2.8 to 9.1 | 2.8 to 9.1 | fix(mcp): return partial rows from clickstack_search instead of timing |
| 661a5a1394 | M | 60 (elevated) | 1.01 | 2.2 to 6.8 | 2.2 to 6.8 | fix(app): address JSON array elements by index in row-panel filters (# |
| 81000d0ce2 | L | 41 (moderate) | 0.99 | 2.5 to 7.9 | 2.5 to 7.9 | feat(app): add a duration heatmap view to trace search (#3184) |
| c6657aa0c9 | L | 41 (moderate) | 0.99 | 3 to 10 | 3 to 9.9 | feat(app): show RED metrics on the trace search results view (#3183) |
| 3d12509efa | M | 35 (moderate) | 0.99 | 2.1 to 6.7 | 2.1 to 6.7 | fix(app): keep JSON-column filter keys in JSON form when another filte |
| f1a2101b80 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | ci: point at the new warnings when an ESLint ceiling is exceeded (#360 |
| cf4b70bec8 | L | 13 (low) | 0.97 | 2.5 to 8 | 2.5 to 7.9 | fix: update Node dependencies flagged as vulnerable in the app image ( |
| 3a196eb566 | M | 60 (elevated) | 1.01 | 1.9 to 5.8 | 1.9 to 5.8 | Fix blank panel when leaving Event Deltas for a log source (#3713) |
| 272c51486d | M | 50 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | fix(common-utils): support numeric range searches on String attributes |
| cac14ebc89 | S | 46 (moderate) | 0.99 | 1.9 to 5.8 | 1.9 to 5.8 | feat: name PromQL source types Time Series or Prometheus by connection |
| 3acd5ba1ad | L | 40 (moderate) | 0.99 | 3 to 9.8 | 3 to 9.7 | feat: create SQL query dashboard filters and fill their dropdowns (#36 |
| 2ee64d8f4d | M | 37 (moderate) | 0.99 | 2.1 to 6.7 | 2.1 to 6.7 | feat: Accept source and connection names for source and connection var |
| 832c11ca26 | M | 5 (low) | 0.97 | 2.2 to 7.1 | 2.2 to 7 | fix(app): offer Claude Code and Codex setup commands next to the CLI i |
| 0e9fb1bf11 | L | 59 (elevated) | 1.01 | 2.5 to 8.1 | 2.5 to 8.1 | feat(app): find settings and preferences from the Cmd+K menu (#3707) |
| ca4ceae900 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix: make org API keys empty state full width (#3706) |
| 1556317ead | M | 54 (elevated) | 1.01 | 2.2 to 6.8 | 2.2 to 6.8 | feat(app): hidden CRT mode, unlocked by the secret code in preferences |
| 3419ab0ae2 | S | 30 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): size the app shell to the small viewport on mobile (#3703) |
| 5542742667 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | feat(ci): grade review findings P0-P3 and fold P3 out of the inline th |
| ca4855d97b | L | 28 (low) | 0.97 | 2.6 to 8.4 | 2.6 to 8.3 | feat(app): filter for or exclude a pattern from Event Patterns (#3665) |
| fe96b722b3 | M | 20 (low) | 0.97 | 2.1 to 6.7 | 2.1 to 6.6 | feat(common-utils): add a compact form of the pattern predicate (#3664 |
| 8dc1aa791a | S | 40 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | refactor(mcp): use the shared pattern predicate for drill-downs (#3663 |
| d311d82e27 | M | 20 (low) | 0.97 | 2.3 to 7.3 | 2.3 to 7.2 | feat(common-utils): share the Event Patterns drill-down predicate (#36 |
| a7744e82ab | XL* | 50 (moderate) | 0.99 | 3.7 to 12.7 | 3.7 to 12.6 | feat: add data source and connection variable types to dashboards (#36 |
| 3c8794f2ca | M | 60 (elevated) | 1.01 | 2 to 5.9 | 2 to 5.9 | fix(app): dedupe Y-axis tick labels on stacked time charts (#3699) |
| 6256667e11 | S | 33 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(mcp): shorten trace_top_time_consuming_operations to trace_top_tim |
| 3a10f625f1 | M | 46 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | fix(app): select the source selector label on click so typing replaces |
| 50129d13d4 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix: keep time chart series colors stable across refreshes (#3646) |
| bfb5c834ff | S | 41 (moderate) | 0.99 | 1.9 to 5.6 | 1.9 to 5.6 | fix(api): use log body fallback in MCP and alert queries (#3681) |
| b681cec85c | L | 52 (elevated) | 1.01 | 2.5 to 8 | 2.5 to 8 | feat(mcp): support ad hoc dashboard filters in the MCP dashboard tools |
| 6705e505de | L | 51 (elevated) | 1.01 | 2.7 to 8.5 | 2.7 to 8.5 | feat(api): support ad hoc dashboard filters in the external API (#3659 |
| f15b849dab | L | 32 (moderate) | 0.99 | 2.5 to 8 | 2.5 to 8 | feat: ad hoc filter finishing touches (#3658) |
| 02a40929df | M | 33 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | feat(mcp): accept note and numConsecutiveWindows in clickstack_save_al |
| a4f68568ee | S | 30 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | feat: allow tile alerts to use 1m as an interval option (#3327) |
| fa3a5649e0 | L | 50 (moderate) | 0.99 | 2.5 to 8.1 | 2.5 to 8.1 | feat: accept SQL_QUERY dashboard filters in the API, external API, and |
| 5b50c31c91 | L | 56 (elevated) | 1.01 | 2.5 to 7.9 | 2.5 to 7.9 | feat: add SQL_QUERY dashboard filter type to the schema (#3672) |
| 8952972c98 | M | 50 (moderate) | 0.99 | 2 to 6 | 2 to 6 | fix(api): give each alert only its own history map in check-alerts (#3 |
| 743c3c1a6f | M | 53 (elevated) | 1.01 | 2.2 to 6.9 | 2.2 to 6.9 | feat: add per-source row key override for the side-panel row lookup (# |
| a25e945e79 | L | 15 (low) | 0.97 | 2.7 to 8.6 | 2.7 to 8.5 | feat(cli): name, team and agent choices for hdx mcp install (#3670) |
| c17fc16a2f | S | 50 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(api): fill {{note}} in webhook bodies when an alert fires (#3645) |
| b3cbd02606 | L | 43 (moderate) | 0.99 | 2.8 to 9 | 2.8 to 9 | feat(app): split the service map by extra group-by expressions (#3632) |
| 1fba1c381a | S | 6 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(mcp): mark save_webhook and save_alert as open-world (#3639) |
| 7cfd333ea7 | M | 15 (low) | 0.97 | 2 to 6.1 | 2 to 6.1 | fix(mcp): drop the health verdict from clickstack_service_health (#363 |
| 7b03880eb1 | M | 45 (moderate) | 0.99 | 2 to 6 | 2 to 6 | feat(mcp): read PromQL label catalog from ClickHouse's Prometheus HTTP |
| 2d17de5d7d | L | 49 (moderate) | 0.99 | 2.4 to 7.8 | 2.4 to 7.8 | feat(api): serve PromQL label lookups from ClickHouse's Prometheus HTT |
| ac913ceb3f | L | 48 (moderate) | 0.99 | 2.6 to 8.5 | 2.6 to 8.5 | feat: Add a PromQL backend setting to ClickHouse PromQL sources (#3601 |
| db4e7ba67a | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | chore: upgrade ClickHouse to 26.10 (#3624) |
| 81b6b605ec | S | 33 (moderate) | 0.99 | 1.9 to 5.6 | 1.9 to 5.6 | refactor: replace last simple Mantine Dividers with click-ui Separator |
| df737d8aa5 | S | 48 (moderate) | 0.99 | 1.9 to 5.7 | 1.9 to 5.7 | refactor: replace mantine divider with click-ui separator in chart pag |
| 9269f7784c | L | 42 (moderate) | 0.99 | 2.7 to 8.8 | 2.7 to 8.8 | fix: make "Denoise results" remove noise reliably (#3621) |
| 4b8df6d8ad | M | 51 (elevated) | 1.01 | 2.2 to 6.9 | 2.2 to 6.9 | fix: loading states unified across the app (#3608) |
| 38f58cff21 | S | 47 (moderate) | 0.99 | 1.9 to 5.7 | 1.9 to 5.7 | refactor(sources): replace mantine divider with click-ui separator (#3 |
| 642533255a | M | 53 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | perf(api): read only the matched metrics' tags rows in PromQL label lo |
| 7935c64bc4 | L | 17 (low) | 0.97 | 2.8 to 9.3 | 2.8 to 9.2 | feat(cli): add hdx mcp install to connect AI agents without pasting a  |
| ba7d0066f4 | M | 25 (low) | 0.97 | 2.2 to 6.8 | 2.2 to 6.7 | fix(app): keep the heatmap tooltip from overflowing its tile (#3618) |
| ef56bd726f | S | 10 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(api): load connection passwords in the usage stats job (#3613) |
| 6310023742 | M | 34 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | fix(mcp): type every top-level tool parameter and set annotations.titl |
| 0b7926d1df | L | 39 (moderate) | 0.99 | 3.2 to 10.8 | 3.2 to 10.7 | feat: team-owned API keys (#3435) |
| 6468dadcfb | M | 47 (moderate) | 0.99 | 2.2 to 7 | 2.2 to 7 | fix(app): keep replay chunks from different page loads apart (#3600) |
| 467c16792d | M | 60 (elevated) | 1.01 | 2.2 to 7.1 | 2.2 to 7.1 | feat(app): remember collapsed pinned filters (#3227) (#3605) |
| 82b2104bbd | M | 60 (elevated) | 1.01 | 2 to 5.9 | 2 to 5.9 | fix: add loading spinners when loading panels and overviews (#3604) |
| 30b1494d87 | L | 49 (moderate) | 0.99 | 2.6 to 8.5 | 2.6 to 8.5 | feat(api): add an alert evaluator extension point (#3576) |
| 48c83790a0 | S | 50 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | docs(api): document minAutoGranularity on metric and PromQL sources in |
| 2bad9af172 | S | 25 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | refactor(team settings): replace mantine divider with click-ui separat |
| 9093282e52 | M | 51 (elevated) | 1.01 | 2 to 6.3 | 2 to 6.3 | fix: refuse Prometheus endpoint responses over 8 MB (#3541) |
| 7e8522914d | L | 33 (moderate) | 0.99 | 2.5 to 7.9 | 2.5 to 7.9 | feat: Add the clickstack_promql MCP tool and PromQL prompt docs (#3531 |
| 53bf540965 | L | 52 (elevated) | 1.01 | 2.9 to 9.7 | 2.9 to 9.7 | refactor: Share PromQL chart planning and rows between app and MCP (#3 |
| 66e3941366 | L | 44 (moderate) | 0.99 | 3.2 to 10.6 | 3.2 to 10.5 | feat: Run PromQL tiles from MCP query_tile (#3528) |
| eb2439ed00 | M | 55 (elevated) | 1.01 | 2 to 6 | 2 to 6 | fix(common-utils): skip metric points that have no recorded value (#35 |
| dc58efde2d | S | 5 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): don't crash on POSIX-style browser locales (#3595) |
| 90302c7733 | M | 43 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix: harden dns lookups for webhooks (#3588) |
| 142c9cc87e | L | 19 (low) | 0.97 | 2.7 to 8.7 | 2.7 to 8.6 | feat: add dependent adhoc filters (#3585) |
| b1d4e60f84 | M | 41 (moderate) | 0.99 | 2.2 to 7 | 2.2 to 7 | fix(api): support TimeSeries time ranges tables (schema version 8) in  |
| 0262822da3 | L | 51 (elevated) | 1.01 | 2.7 to 8.7 | 2.7 to 8.7 | fix(mcp): shorten instead of replacing when trimming tool responses, o |
| a1acac6ae4 | S | 5 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | test(e2e): raise app webServer startup timeout to 6 minutes (#3592) |
| 5b0d07441a | L | 27 (low) | 0.97 | 3 to 10.1 | 3 to 9.9 | feat: self-instrument with the ClickStack browser and Node SDKs (#3575 |
| d7df729e6c | S | 43 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | chore: point the repo at ClickHouse/ClickStack ahead of the transfer ( |
| 4e93ae500e | M | 0 (low) | 0.97 | 2 to 5.9 | 2 to 5.9 | fix(app): show the ClickStack name as text and update the favicon (#35 |
| 78143c81a0 | S | 55 (elevated) | 1.01 | 1.9 to 5.8 | 1.9 to 5.8 | feat(app): prefer shared MergeTree settings (#3570) |
| 3a412e4f8d | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): run the row side panel query once per opened row (#3568) |
| f56d4ad5b0 | L | 33 (moderate) | 0.99 | 2.4 to 7.5 | 2.4 to 7.5 | fix(app): open the full nav over the page on compact viewports (#3574) |
| 62d76c0739 | S | 49 (moderate) | 0.99 | 1.9 to 5.6 | 1.9 to 5.6 | fix(app): read leftover product names from the brand hook (#3572) |
| af17e8ff86 | L | 25 (low) | 0.97 | 2.5 to 7.9 | 2.5 to 7.8 | [HDX-5662] feat(app): always use the ClickStack brand (#3545) |
| ec0db7ac93 | L | 60 (elevated) | 1.01 | 2.4 to 7.5 | 2.4 to 7.5 | fix(app): ask for one name when alerting a new saved search (#3563) |
| 5abf27ed38 | M | 60 (elevated) | 1.01 | 2 to 5.9 | 2 to 5.9 | fix(app): open a newly saved search without reloading the page (#3565) |
| 86cd38b7e1 | S | 60 (elevated) | 1.01 | 1.9 to 5.6 | 1.9 to 5.6 | fix(app): require both block columns for the key-only row details look |
| 702181002a | M | 18 (low) | 0.97 | 2.2 to 7 | 2.2 to 6.9 | feat: session ID columns, session.id from rum.sessionId, severity text |
| 349fc21416 | L | 45 (moderate) | 0.99 | 3.1 to 10.5 | 3.1 to 10.4 | feat(mcp): add clickstack_describe_table tool (#3523) |
| 5584f84bbf | L | 39 (moderate) | 0.99 | 2.9 to 9.4 | 2.9 to 9.4 | fix(mcp): make event_patterns drill-down snippets executable (#3426) |
| a13c80efe4 | M | 40 (moderate) | 0.99 | 2.1 to 6.5 | 2.1 to 6.5 | feat(mcp): limit, having and a default order for clickstack_table (#35 |
| 7de661b6af | L | 54 (elevated) | 1.01 | 2.6 to 8.3 | 2.6 to 8.3 | feat: browser event summary in row side panel (#3442) |
| 04f55d12cb | L | 42 (moderate) | 0.99 | 3.1 to 10.3 | 3.1 to 10.2 | feat: parse JavaScript stack traces in the exception panel (HDX-5888)  |
| af75b2b59d | L | 33 (moderate) | 0.99 | 3.3 to 11 | 3.3 to 10.9 | feat: browser events in trace waterfall (#3443) |
| 253a690d49 | S | 34 (moderate) | 0.99 | 1.9 to 5.8 | 1.9 to 5.8 | docs(mcp): recommend quoted Lucene values for exact matches and bare t |
| 513b237968 | M | 48 (moderate) | 0.99 | 2.2 to 6.7 | 2.2 to 6.7 | fix(trace-panel): start the waterfall higher in the trace side panel ( |
| 0f659fdc1a | S | 15 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(hdx-eval): reject invalid MCP evidence content (#3532) |
| dd8c2e4b65 | L | 53 (elevated) | 1.01 | 2.8 to 9.2 | 2.8 to 9.2 | feat: override the time zone on the search and dashboard pages (#3495) |
| 22f824c6ea | M | 55 (elevated) | 1.01 | 2 to 6 | 2 to 6 | fix: selecting an at-prefixed JSON key no longer breaks row details (# |
| d08b2fa737 | L | 37 (moderate) | 0.99 | 2.8 to 9.2 | 2.8 to 9.2 | feat(mcp): run multiple clickstack_sql queries in parallel (#3421) |
| 95fa36412f | L | 55 (elevated) | 1.01 | 2.3 to 7.3 | 2.3 to 7.3 | feat(mcp): support savedFilterValues in dashboard tools (#3533) |
| 769c0def3f | M | 42 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix: ignore `team` and `createdBy` in dashboard and saved search PATCH |
| 917c9ca495 | L | 55 (elevated) | 1.01 | 2.6 to 8.5 | 2.6 to 8.5 | feat: read and write PromQL tiles and label filters in MCP (#3516) |
| 0eec5e1405 | L | 41 (moderate) | 0.99 | 2.8 to 9 | 2.8 to 9 | feat: describe PromQL sources in MCP (#3496) |
| d0dd06fe81 | M | 47 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | fix: count legacy STATUS_CODE_ERROR spans as errors (#3527) |
| 0453aa1343 | M | 38 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | fix(api): resolve a vanished alert group with its values (#3507) |
| c792850fd2 | M | 47 (moderate) | 0.99 | 2.3 to 7.1 | 2.3 to 7.1 | feat(api): filter v2 list alerts by tag, search, source and state (#35 |
| 41b2b742a7 | M | 56 (elevated) | 1.01 | 2.2 to 7 | 2.2 to 7 | feat(app): fall back to server MergeTree settings for block columns (# |
| e2754d203e | M | 44 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix: replace MD5 with SHA256 for FIPS compatibility (#3409) |
| 8384fe6752 | L | 15 (low) | 0.97 | 2.5 to 7.9 | 2.5 to 7.8 | perf: compress the seed schemas with ZSTD(3) instead of ZSTD(1) (#3514 |
| 0a5237e6c5 | M | 49 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix: reject alerts on PromQL dashboard tiles (#3515) |
| cd0e9edfa8 | M | 45 (moderate) | 0.99 | 2.3 to 7.3 | 2.3 to 7.3 | feat: add optional titleEmoji webhook setting to drop the emoji prefix |
| 442d6dfd9f | S | 55 (elevated) | 1.01 | 1.9 to 5.8 | 1.9 to 5.8 | fix(common-utils): expire cached table columns after 5 minutes (#3481) |
| f2b898684a | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | fix: pin bundled ClickHouse to 26.8.36.3 for security fix (#3497) |
| 5a3ad91c71 | L | 39 (moderate) | 0.99 | 3.1 to 10.4 | 3.1 to 10.3 | feat: browser events in session replay (#3440) |
| 7d23f79224 | L | 52 (elevated) | 1.01 | 2.9 to 9.5 | 2.9 to 9.5 | feat: session replay reads OTel session.id (HDX-5736) (#3438) |
| e88f716958 | M | 44 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | fix: keep backtick-quoted column names with commas intact when togglin |
| 0212c7bd34 | S | 38 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | [HDX-5837] Expose alert tags as a webhook template variable (#3492) |
| 00768bbc12 | S | 40 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): use sentence case for sidebar nav labels (#3489) |
| 4ea523a1b1 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): highlight region above threshold for "above" alerts (#3488) |
| e5ba5dfde9 | S | 55 (elevated) | 1.01 | 1.9 to 5.7 | 1.9 to 5.7 | fix(common-utils): keep string literals verbatim in KV items rewrite ( |
| bb382175a0 | S | 42 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | chore: Make common-utils type checking faster (#3486) |
| 7a656a87e2 | M | 50 (moderate) | 0.99 | 2.2 to 6.8 | 2.2 to 6.8 | refactor: Relocate external API source conversion functions (#3450) |
| 7eea0fd355 | L | 60 (elevated) | 1.01 | 2.4 to 7.6 | 2.4 to 7.6 | feat: add a time zone selector to user preferences (#3449) |
| ce6654dd9b | M | 58 (elevated) | 1.01 | 2.3 to 7.2 | 2.3 to 7.2 | refactor: store the time display setting as a time zone (#3447) |
| dab6eb898f | L | 45 (moderate) | 0.99 | 2.5 to 8.1 | 2.5 to 8.1 | fix: read time picker ranges in the display time zone (#3445) |
| 89ad276026 | L | 7 (low) | 0.97 | 3.2 to 10.6 | 3.2 to 10.4 | Add the column and sort editors (#3431) |
| 0b1e0784ae | L | 43 (moderate) | 0.99 | 3.1 to 10.3 | 3.1 to 10.2 | [HDX-4003] [HDX-4004] feat(cli): dashboard list/export/create/import a |
| 0444e3ea70 | M | 60 (elevated) | 1.01 | 2 to 5.9 | 2 to 5.9 | fix: point the Connect to Demo Server connection at the new demo Click |
| f41027f2bf | M | 34 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | refactor: replace last holdout mantine badges with click-ui badges (#3 |
| 27cccf7acd | L | 50 (moderate) | 0.99 | 2.8 to 9 | 2.8 to 9 | feat: Document PromQL tiles and reject PromQL sources when PromQL is d |
| 8d064df4b9 | M | 47 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix: Validate PromQL tile sources and keep PromQL tiles on MCP saves ( |
| d1cecf8b90 | L | 51 (elevated) | 1.01 | 2.5 to 7.8 | 2.5 to 7.8 | fix: Stale waterfall selection when opening another span (#3285) |
| 95aef70f7b | M | 48 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | feat: EventName column on Logs Source (#3436) |
| 5253b861b9 | M | 48 (moderate) | 0.99 | 2 to 6.3 | 2 to 6.3 | fix: stop abbreviating 500-999 as 0.5k/0.8k on chart axes (#3434) |
| bc47e48544 | M | 48 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | feat: SeverityNumber column on Logs Source (#3425) |
| eb72cfa11f | XL | 16 (low) | 0.97 | 3.6 to 12.3 | 3.5 to 12.1 | feat(mcp): add clickstack_service_health tool (#3411) |
| 96a0861f9e | L | 0 (low) | 0.97 | 2.5 to 7.8 | 2.5 to 7.7 | Share the Group by split button (#3430) |
| f078e6be9e | L | 18 (low) | 0.97 | 3 to 9.9 | 3 to 9.7 | feat: Add group-by to the search page histogram (#3407) |
| 9c2c7031ec | L | 50 (moderate) | 0.99 | 2.7 to 8.7 | 2.7 to 8.7 | feat: Support PromQL dashboard tiles in the external API (#3379) |
| cfa865bd05 | S | 39 (moderate) | 0.99 | 1.9 to 5.6 | 1.9 to 5.6 | feat: expose group-by values to webhook bodies as {{var.<column>}} (#3 |
| b9f61708eb | S | 45 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | chore: upgrade React Query to 5.90 and keep cancelled streams out of t |
| e7b38c2a7a | M | 51 (elevated) | 1.01 | 2.2 to 6.8 | 2.2 to 6.8 | fix: show OTel exceptions in the side panel and trace waterfall (#3412 |
| 7db73cff9d | L | 33 (moderate) | 0.99 | 2.4 to 7.8 | 2.4 to 7.8 | feat: Filter time chart series into adhoc dashboard filters (#3405) |
| 097cb7c024 | XL | 44 (moderate) | 0.99 | 3.5 to 11.8 | 3.5 to 11.7 | fix: HTTP Panel follows OTel Semantic conventions (#3410) |
| 4d74bd5bd4 | L | 38 (moderate) | 0.99 | 2.6 to 8.2 | 2.6 to 8.2 | fix(app): keep saved search usable on a phone (#3376) |
| 938494d8d8 | M | 30 (low) | 0.97 | 2.1 to 6.4 | 2.1 to 6.3 | refactor: switch out last normal mantine badges for click-ui (#3417) |
| 180a1f1dd2 | L | 48 (moderate) | 0.99 | 2.7 to 8.9 | 2.7 to 8.9 | feat: Add click-to-adhoc-filter to table charts (#3389) |
| be5304ddca | M | 52 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | fix(api): forward parsed ClickHouse proxy bodies (#3383) |
| ee9f84b29d | M | 5 (low) | 0.97 | 2 to 5.9 | 2 to 5.9 | feat(mcp): record response size of each tool call (#3408) |
| 0000fa4b94 | L | 54 (elevated) | 1.01 | 2.4 to 7.8 | 2.4 to 7.8 | feat: Add a line interpolation display setting (smooth, linear, step)  |
| 24d324c2a4 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(mcp): default whereLanguage to lucene when creating a saved search |
| e494a46d1c | M | 23 (low) | 0.97 | 2.2 to 6.9 | 2.2 to 6.8 | feat(mcp): declare all four behavior hints on every tool (#3395) |
| 03f9fd5a12 | XL | 47 (moderate) | 0.99 | 3.5 to 11.9 | 3.5 to 11.8 | fix(mcp): tighten tool and input descriptions (#3396) |
| d3e6f96990 | M | 36 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | refactor: switch out mantine badges for click-ui badges in tags and ex |
| a89b324174 | S | 44 (moderate) | 0.99 | 1.9 to 5.8 | 1.9 to 5.8 | feat: fetch key limit now applies per map (#3392) |
| e3f24b94fc | M | 41 (moderate) | 0.99 | 2 to 6 | 2 to 6 | fix(dashboards): preserve multi-line SQL when replaying a search (#338 |
| 8b92b7ac81 | S | 29 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | fix: sort filter keys alphabetically (#3397) |
| af6e7f6b38 | M | 48 (moderate) | 0.99 | 2.2 to 6.8 | 2.2 to 6.8 | feat: add a description field to the tile editor (#3403) |
| f1bdd8fa1f | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | Fix #3370: row details overwrote the WHERE-clause id when the table ha |
| ca8e3fda26 | S | 30 (low) | 0.97 | 1.9 to 5.6 | 1.9 to 5.6 | fix: support https for the PromQL remote-write and scrape endpoint (#3 |
| 3e9185d18a | L | 42 (moderate) | 0.99 | 2.7 to 8.8 | 2.7 to 8.8 | feat: Support click-to-adhoc-filter on search tiles (#3380) |
| 02080f20fb | S | 56 (elevated) | 1.01 | 1.9 to 5.7 | 1.9 to 5.7 | feat: show an optional tile description as a tooltip (#3352) |
| a4b63953de | M | 53 (elevated) | 1.01 | 2.1 to 6.6 | 2.1 to 6.6 | fix: render percentile aggFns as quantile with a level (#3357) |
| 748315d7af | S | 0 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | feat(mcp): advertise server title, description, website, and icon (#33 |
| 85675fc855 | L | 45 (moderate) | 0.99 | 2.7 to 8.8 | 2.7 to 8.8 | feat: stream filter keys and value results to UI (#3348) |
| 685f465003 | M | 10 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | fix: wrap long values in release marker tooltips (#3391) |
| 1773c11942 | L | 47 (moderate) | 0.99 | 2.4 to 7.8 | 2.4 to 7.8 | feat(app): make content font size configurable (#3166) |
| 9205823637 | L | 48 (moderate) | 0.99 | 2.8 to 9.1 | 2.8 to 9.1 | feat: Broadcast adhoc dashboard filter conditions (#3366) |
| fe59feb9ee | L | 50 (moderate) | 0.99 | 3.2 to 10.9 | 3.2 to 10.8 | feat(app): edit chart alerts in a docked side panel (#3222) |
| 3ff761b688 | S | 60 (elevated) | 1.01 | 1.9 to 5.8 | 1.9 to 5.8 | feat: Keep service map sampling factor in local storage (#3388) |
| f56d760d9d | S | 40 (moderate) | 0.99 | 1.9 to 5.7 | 1.9 to 5.7 | refactor: update AppNav to use click-ui badges (#3378) |
| 28168ae6cb | M | 52 (elevated) | 1.01 | 2.1 to 6.5 | 2.1 to 6.5 | fix: v2 search drops rows after a sub-second startTime; make maxResult |
| e8f0f9487b | M | 18 (low) | 0.97 | 2.2 to 6.9 | 2.2 to 6.8 | fix(app): keep dashboard tile menu on screen with many groups (#3360) |
| a682ce130f | L | 19 (low) | 0.97 | 3.2 to 10.7 | 3.2 to 10.5 | feat: Render adhoc dashboard filter inputs (#3343) |
| 43b09a7d6a | L | 36 (moderate) | 0.99 | 2.5 to 8 | 2.5 to 8 | feat: Add UI for configuring adhoc dashboard filters (#3341) |
| f21bdb852a | M | 41 (moderate) | 0.99 | 2.1 to 6.6 | 2.1 to 6.6 | fix: persist filter expand state upon scrolling (#3377) |
| 30debf929d | M | 60 (elevated) | 1.01 | 2.2 to 6.9 | 2.2 to 6.9 | perf(app): scope the sessions trace scan to RUM services (#3358) |
| ecddea2a04 | L | 52 (elevated) | 1.01 | 2.7 to 8.5 | 2.7 to 8.5 | fix(api): reject webhook body templates that don't compile, add /api/v |
| 807cd9a5ab | M | 42 (moderate) | 0.99 | 2.2 to 6.8 | 2.2 to 6.8 | fix(app): show webhook body template compile errors in the editor (#33 |
| ab563d2873 | S | 0 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(otel-collector): stop logging ParseJSON errors for non-JSON log bo |
| 7d77d276ec | S | 33 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix: multi-column ORDER BY with no explicit direction causes query err |
| 3db148a074 | S | 5 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | refactor: replace Mantine badges in LLM components with click-ui badge |
| c94d12c3bf | L | 50 (moderate) | 0.99 | 2.3 to 7.4 | 2.3 to 7.4 | fix: resolve PromQL queries through their source (#3372) |
| 0840b8b85c | L | 60 (elevated) | 1.01 | 2.5 to 7.9 | 2.5 to 7.9 | feat: Support source remapping during ad hoc filter import (#3367) |
| 2c2295fd5c | S | 60 (elevated) | 1.01 | 1.9 to 5.7 | 1.9 to 5.7 | refactor: change KubernetesDashboardPage to use click-ui badges (#3363 |
| b000bbbac7 | M | 30 (low) | 0.97 | 2 to 6.3 | 2 to 6.3 | feat: search bar for keys in nested filter groups (#3368) |
| 80329571e6 | M | 39 (moderate) | 0.99 | 2 to 6 | 2 to 6 | fix(app): only show the year in time picker range text when needed (#3 |
| f33fc83ca4 | S | 41 (moderate) | 0.99 | 1.9 to 5.8 | 1.9 to 5.8 | fix(app): count legacy STATUS_CODE_ERROR spans as errors (#3181) |
| 3bedfab3c5 | L | 32 (moderate) | 0.99 | 3 to 9.9 | 3 to 9.8 | feat: Support heatmaps on prometheus histograms (#3332) |
| 5cabc11559 | L | 31 (moderate) | 0.99 | 2.9 to 9.6 | 2.9 to 9.6 | feat: Add distribution heatmaps calculated from PromQL values (#3326) |
| b00d410066 | M | 40 (moderate) | 0.99 | 2 to 6 | 2 to 6 | feat(mcp): accept sourceId in clickstack_sql so $__sourceTable resolve |
| a06b17fb63 | M | 41 (moderate) | 0.99 | 2 to 6 | 2 to 6 | fix(mcp): stop clickstack_sql callers guessing table and timestamp nam |
| c0af58bc9b | M | 60 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | fix(app): let the Database query drawer use the span attribute skip in |
| d341ba0f58 | S | 60 (elevated) | 1.01 | 1.9 to 5.7 | 1.9 to 5.7 | fix(app): resolve row details with PK + whichever block column the tab |
| cdfae457a4 | S | 40 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(mcp): bind interval params in clickstack_sql (#3353) |
| 9891a79117 | L | 52 (elevated) | 1.01 | 2.6 to 8.2 | 2.6 to 8.2 | feat: Add schemas and types for adhoc dashboard filters (#3335) |
| bc0a1e47e8 | M | 45 (moderate) | 0.99 | 2 to 6.3 | 2 to 6.3 | refactor: Look up every source in useMultipleGetKeyValues and keep par |
| 07de6134b8 | M | 45 (moderate) | 0.99 | 2.3 to 7.2 | 2.3 to 7.2 | refactor: useMultipleAllFields returns each table connection's fields, |
| 72ed406211 | S | 49 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): keep selected year when applying a date range in the time pi |
| 7aeb621526 | L | 32 (moderate) | 0.99 | 2.4 to 7.6 | 2.4 to 7.6 | refactor(mcp): share execution timeout handling across tools (#3338) |
| 0846f3b2a9 | S | 55 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(common-utils): isolate metadata Map-key caches by limit (#3339) |
| a986a03bc3 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | chore: convert AlertStateBadge to use click-ui badge (#3314) |
| 01ea7f32d2 | M | 60 (elevated) | 1.01 | 2.1 to 6.6 | 2.1 to 6.6 | feat(app): let the row side panel choose property key order (#3126) |
| cf5b831fe1 | L | 44 (moderate) | 0.99 | 3 to 10 | 3 to 9.9 | perf(mcp): speed up list_metrics and give metric discovery tools a 30s |
| 1be9de8ffb | M | 48 (moderate) | 0.99 | 2.1 to 6.4 | 2.1 to 6.4 | feat: Add promql var format for flexible escaping (#3297) |
| eeabaebe6e | M | 41 (moderate) | 0.99 | 2.2 to 6.9 | 2.2 to 6.9 | feat: Support PromQL heatmaps (series-mode) (#3313) |
| 01fdc5d4e1 | L | 2 (low) | 0.97 | 3.2 to 10.8 | 3.2 to 10.6 | ui: Extract FilterPill, add filter editor components (#3317) |
| 3e34efa0d2 | M | 35 (moderate) | 0.99 | 2.3 to 7.1 | 2.3 to 7.1 | fix: Respect explicit granularity on heatmaps (#3305) |
| 0d2425d595 | M | 43 (moderate) | 0.99 | 2.3 to 7.2 | 2.3 to 7.2 | feat: Support single-select dashboard filters (#3295) |
| 6ea5f52c9c | S | 35 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | feat: provision a PromQL source in the dev default sources (#3311) |
| e61461beda | M | 58 (elevated) | 1.01 | 2.3 to 7.2 | 2.3 to 7.2 | feat: auto-detect a PromQL source during onboarding (#3310) |
| 68082b679a | L | 51 (elevated) | 1.01 | 2.7 to 8.6 | 2.7 to 8.6 | feat: Support stacked line charts (#3290) |
| 0c1dd8667d | M | 42 (moderate) | 0.99 | 2.3 to 7.3 | 2.3 to 7.3 | feat: add optional NEXT_PUBLIC_INSTANCE_LABEL suffix to brand name (#3 |
| d8b1cdfa87 | L | 49 (moderate) | 0.99 | 2.4 to 7.7 | 2.4 to 7.7 | Promql query attribution (#3300) |
| 46ff1fc44e | M | 60 (elevated) | 1.01 | 1.9 to 5.8 | 1.9 to 5.8 | feat(app): let users permanently dismiss the metric drill-down warning |
| 837c6837f1 | L | 49 (moderate) | 0.99 | 2.5 to 8 | 2.5 to 8 | feat: Support series-mode heatmap in API and MCP (#3298) |
| 1ce8b88eaf | S | 55 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix(common-utils): rank text-index Map keys by frequency (#3254) |
| 76e5cf78f7 | M | 33 (moderate) | 0.99 | 2 to 6 | 2 to 6 | feat: Support series limit on PromQL time charts (#3294) |
| 6873416d31 | L | 33 (moderate) | 0.99 | 3.3 to 11 | 3.3 to 10.9 | feat: Support series mode on builder heatmaps (#3291) |
| 5e207941f3 | M | 25 (low) | 0.97 | 2 to 5.9 | 2 to 5.9 | chore(dev-portal): group routes by path (#3302) |
| 766a3b08f4 | M | 17 (low) | 0.97 | 2.2 to 6.9 | 2.2 to 6.8 | feat: add click-ui; change bug report anchor to use Link component (#3 |
| 51e47b12c9 | L | 11 (low) | 0.97 | 2.8 to 9 | 2.8 to 8.9 | feat(app): add InlineNameInput as the one way to name objects (#3278) |
| 14003f0850 | M | 46 (moderate) | 0.99 | 2.1 to 6.7 | 2.1 to 6.7 | feat(api): upgrade AI SDK to v7 and trace AI calls with GenAI semantic |
| 07c936564a | M | 50 (moderate) | 0.99 | 2 to 6.2 | 2 to 6.2 | fix: cast FixedString haystacks before implicit hasToken search (#3271 |
| 76d33d73f9 | M | 46 (moderate) | 0.99 | 2 to 6 | 2 to 6 | fix(api): stop signing sessions with a public default secret (#3129) |
| c372a71c6f | M | 60 (elevated) | 1.01 | 2 to 6 | 2 to 6 | fix(app): pulse the list-bar and histogram charts while they refresh ( |
| e88cf3d548 | L | 35 (moderate) | 0.99 | 2.6 to 8.2 | 2.6 to 8.2 | fix(mcp): time-limit the trace top-operations tool and explain timeout |
| ff5befa875 | L | 47 (moderate) | 0.99 | 2.4 to 7.8 | 2.4 to 7.8 | feat: Support minimum auto granularity on PromQL sources (#3292) |
| bd0da16c28 | L | 43 (moderate) | 0.99 | 2.4 to 7.5 | 2.4 to 7.5 | feat: Move heatmap inputs to editor form (#3277) |
| 4477f304b6 | M | 60 (elevated) | 1.01 | 2.3 to 7.3 | 2.3 to 7.3 | feat(app): surface trace total duration and span count in the trace wa |
| ab70324361 | L | 51 (elevated) | 1.01 | 3.1 to 10.2 | 3.1 to 10.3 | feat: attribute ClickHouse queries to the surface that issued them (#3 |
| 2ace22dd65 | L | 28 (low) | 0.97 | 2.6 to 8.4 | 2.6 to 8.3 | refactor: Decompose heatmap query and view builders (#3276) |
| c2e21cf561 | L | 45 (moderate) | 0.99 | 2.4 to 7.7 | 2.4 to 7.7 | fix(mcp): return partial describe_source results on timeout (#3259) |
| 0ddfe7d76c | M | 49 (moderate) | 0.99 | 2 to 5.9 | 2 to 5.9 | fix(app): use plural source kind labels and OTel spelling (#3257) |
| 3615f12225 | M | 25 (low) | 0.97 | 2.1 to 6.7 | 2.1 to 6.6 | fix(app): Improve heatmap hover state alignment and reliability (#3273 |
| 0b8555345f | M | 54 (elevated) | 1.01 | 2 to 6 | 2 to 6 | [HDX-5598] fix(common-utils): fall through to mapKeys scan when text i |
| a5e7841cfb | L | 35 (moderate) | 0.99 | 2.7 to 8.6 | 2.7 to 8.6 | fix(mcp): time-bound trace waterfall queries so they prune partitions  |
| 51d35da643 | XL | 25 (low) | 0.97 | 3.6 to 12.3 | 3.5 to 12.1 | refactor: Split up DBHeatmap into smaller, focused files; Add tests (# |
| 4570d5eed9 | M | 45 (moderate) | 0.99 | 2.1 to 6.6 | 2.1 to 6.6 | feat: Support PromQL pie/bar charts (#3253) |
| 5bdb68dbfa | L | 52 (elevated) | 1.01 | 2.4 to 7.6 | 2.4 to 7.6 | feat(app): add an option to show MATERIALIZED and ALIAS columns in the |
| 8a9fcd2f5b | L | 31 (moderate) | 0.99 | 2.7 to 8.6 | 2.7 to 8.6 | feat: Support PromQL Macros (#3244) |
| e1c9dddc12 | S | 15 (low) | 0.97 | 1.9 to 5.7 | 1.9 to 5.7 | refactor(scripts): compute worktree slots and ports in one place (#324 |
| 793fe19eb0 | L | 50 (moderate) | 0.99 | 2.5 to 7.9 | 2.5 to 7.9 | feat: Substitute variables in markdown tiles (#3246) |
| fb2aebc902 | S | 15 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(app): set viewport initial-scale to 1 (#3249) |
| 19182e7e21 | M | 55 (elevated) | 1.01 | 2 to 5.9 | 2 to 5.9 | fix: only split a query at a standalone SETTINGS keyword (#3216) |
| f800b090b5 | M | 54 (elevated) | 1.01 | 2.3 to 7.2 | 2.3 to 7.2 | feat(app): add a row-click preference to expand result rows inline (#3 |
| 6452baaff5 | M | 35 (moderate) | 0.99 | 2 to 6.1 | 2 to 6.1 | fix(time-picker): enable live tail for 3h-1d, rename switch, add disa... |
| 78ed5921e9 | L | 42 (moderate) | 0.99 | 2.3 to 7.4 | 2.3 to 7.4 | feat: Support PromQL table charts (#3238) |
| 23423c130c | M | 60 (elevated) | 1.01 | 2 to 6 | 2 to 6 | fix(app): only show distribution labels the data backs (#3230) |
| ec25b813e6 | L | 45 (moderate) | 0.99 | 2.4 to 7.5 | 2.4 to 7.5 | feat: Filter and select sources by language and display type (#3185) |
| 0c93eab0bf | M | 59 (elevated) | 1.01 | 2.3 to 7.2 | 2.3 to 7.2 | fix: label Map attribute columns by their key instead of arrayElement( |
| 1e355ac450 | M | 52 (elevated) | 1.01 | 2.2 to 7 | 2.2 to 7 | fix: don't scan the whole table to discover Map keys (#3082) |
| bd40e3cb7e | M | 60 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | fix(app): stop event deltas selection failing on distributed tables (# |
| 8cfb26723e | L | 58 (elevated) | 1.01 | 2.4 to 7.5 | 2.4 to 7.5 | feat: Support sparkline on promql number charts (#3178) |
| 9647ad3d36 | S | 60 (elevated) | 1.01 | 1.9 to 5.5 | 1.9 to 5.5 | fix: Apply source query settings to the row side panel's row lookup (# |
| 517ffd90fb | M | 60 (elevated) | 1.01 | 2 to 6.1 | 2 to 6.1 | fix(app): keep heatmap tiles on screen while a dashboard refreshes (#3 |
| e24acf73ae | L | 58 (elevated) | 1.01 | 2.9 to 9.4 | 2.9 to 9.4 | fix: keep Y-axis ticks evenly spaced when Recharts thins them for over |
| 1edc042a08 | M | 54 (elevated) | 1.01 | 2 to 6.2 | 2 to 6.2 | fix(app): keep table tile rows on screen while a dashboard refreshes ( |
| 5e3031da70 | M | 54 (elevated) | 1.01 | 2 to 5.9 | 2 to 5.9 | fix(app): pulse number, bar and pie tiles while a dashboard refreshes  |
| c47b9b9e6c | L | 20 (low) | 0.97 | 2.8 to 9.1 | 2.8 to 9 | fix(app): rework the dashboards list with tabs, sort, and tag filters  |
| 6767349849 | S | 30 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | fix(app): stop Search editors leaking CSS rules on live tail (#3193) |
| d91e66b89d | S | 39 (moderate) | 0.99 | 1.9 to 5.5 | 1.9 to 5.5 | Allow Overriding the rate limit for external apis using an env var (#3 |
| ec4f508743 | L | 55 (elevated) | 1.01 | 2.4 to 7.5 | 2.4 to 7.5 | fix: allow grouping gauge and sum metric charts by materialized column |
| a8a72c11af | L | 39 (moderate) | 0.99 | 3.1 to 10.3 | 3.1 to 10.2 | feat: Support instant- & range-based PromQL number tiles (#3169) |
| 416c92a03f | L | 48 (moderate) | 0.99 | 2.3 to 7.4 | 2.3 to 7.4 | fix: stop discarding chart axis-tick decimals for large numbers (#3162 |
| 4fa3c37629 | L | 60 (elevated) | 1.01 | 2.3 to 7.4 | 2.3 to 7.4 | fix(app): stop expanded rows corrupting virtualized row heights (#3171 |
| d76cb7ed9e | L | 59 (elevated) | 1.01 | 2.5 to 8.1 | 2.5 to 8.1 | feat: Add a trace logs tab to the event side panel (#3127) |
| d9e2c58b9d | L | 52 (elevated) | 1.01 | 2.4 to 7.8 | 2.4 to 7.8 | Add a per-source floor for Auto Granularity (#3149) |
| 08d9a90899 | L | 48 (moderate) | 0.99 | 2.9 to 9.4 | 2.9 to 9.4 | feat: Plot several PromQL expressions on one chart (#3146) |
| 4c4792f5b6 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | [HDX-5307] Drop the search bar WHERE label and / keycap (#3168) |
| 16c7a6c3e5 | M | 50 (moderate) | 0.99 | 2.2 to 6.8 | 2.2 to 6.8 | [HDX-5307] Top-align toolbars next to growing query fields (#3151) |
| c2c26093cd | S | 28 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | feat(app): reveal search row-selection checkboxes on hover (#3164) |

## Code health

Confidence: **high** (method: partial). Tools used: scc, lizard, jscpd.

| Score | Value | Band |
|---|---|---|
| System change risk (0-100) | 78 | high |
| Human Intervention Index (0-100) | 66 | moderate (partial: coverage_gap not measured) |
| Average composite risk (0-100) | 39.1 | |
| Hotspot directories (change risk above 70) | 31 | |

Composite risk terms not measured by this tool: security, api_exposure, integrations, test_gap.

Size: 234753 code lines in 1307 files, 195 directories, 836 test files.
History: 1195 days, 95 contributors and 1258 commits in the last 12 months.
Languages: TypeScript 98%, JavaScript 1%. Frameworks: Express, Next.js, React.

| Debt category | Critical | High | Medium | Low |
|---|---|---|---|---|
| complexity | 19 | 63 | 175 | 241 |
| coupling | 0 | 21 | 18 | 12 |
| ownership | 0 | 4 | 16 | 21 |
| duplication | 4 | 1 | 1 | 8 |
| size | 0 | 29 | 56 | 0 |

Top directories by change risk:

| Directory | Code lines | Change risk | Level |
|---|---|---|---|
| packages/app/src | 27121 | 97 (critical) | critical |
| packages/app/src/components | 29010 | 96 (critical) | critical |
| packages/api/src/mcp/tools/dashboards | 4778 | 93 (critical) | critical |
| packages/api/src/utils | 4298 | 93 (critical) | critical |
| packages/common-utils/src | 10410 | 92 (critical) | critical |
| packages/common-utils/src/core | 12860 | 92 (critical) | critical |
| packages/app/src/hooks | 8810 | 91 (critical) | critical |
| packages/api/src/routers/api | 3667 | 90 (critical) | critical |
| packages/api/src/mcp/tools/sources | 4008 | 89 (critical) | critical |
| packages/api/src/mcp/tools/query | 4926 | 88 (critical) | critical |

## How to read this

- The estimate is model-free: change size from git, mapped to calibrated ranges of measured AI-MSL runs. Ranges are provisional.
- Implementation hours grow smoothly with the code lines of a change, between calibrated anchor points; the size label (S, M, L, XL) is for reading only and does not set the hours. Calendar days still follow the size label.
- The code-health adjustment scales the implementation hours of a change by the debt score of the code it touches (absolute thresholds for complexity, duplication, coupling, ownership and file size, 0-100). Calibrated on measured task times, it is small: -3% to +5% of implementation hours, at most about 2 to 3 percent of a full run. Read the health scores as a map of where risk sits, not as a source of hours.
- Scores use the same 0-100 scales as the AI-MSL assessment. A term that was not measured is left out and the weights of the others are spread; it is never counted as zero.
