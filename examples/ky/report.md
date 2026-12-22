# AI-MSL project estimate: sindresorhus/ky

What your last 3 months of changes would take with AI-MSL, next to what they took your team. Window 2026-09-21 to 2026-12-20, line of history `origin/main`. Generated on this machine by msl-estimate. Nothing was sent anywhere.

> **Basis.** Every figure carries its basis: **Measured**, counted from git or GitHub; **Estimated**, calculated by the estimator.

| | Value | Detail | Basis |
|---|---|---|---|
| Project complexity | **3 / 10** | size, code complexity, coupling | Estimated |
| Changes in 3 months | **44** | S 22, M 19, L 3, XL 0 | Measured |
| Your team | **13 weeks** | 1 contributor | Measured |
| With MSL | **139 to 166 h** | MSL time plus supervisor time | Estimated |
| Cost with MSL | **$5,560 to $6,640** | 139 to 166 hours at Pro Plan pricing | Estimated |
| With 8 MSL supervisors | **0.6 to 0.7 weeks** | 23 to 28 hours | Estimated |

## 1. Project complexity

**3 / 10** (Estimated)

| Dimension | Score | Based on | Basis (data, score) |
|---|---|---|---|
| Size | 3 / 10 | 52 code files and 47 test files in 8 directories, 1 language (TypeScript) | Measured, Estimated |
| Code complexity | 5 / 10 | 1 high or critical complexity findings out of 7 | Measured, Estimated |
| Coupling | 1 / 10 | 0 high or critical coupling findings out of 5 | Measured, Estimated |

For more detail, run our Optimization Discovery.

## 2. Readiness for AI development

| Factor | Finding | Basis |
|---|---|---|
| Hotspots | 2 directories with change risk above 70 of 100, out of 6 | Measured |
| Technical debt | 1 critical and 1 high findings out of 13 (complexity, coupling, ownership, duplication, size) | Measured |
| Tests | 47 test files among 52 code files | Measured |
| Dependencies | TypeScript stack (Express); end of life versions not checked, not scored | Measured |

Check more in our optimization assessment.

## 3. Project history, last 3 months

| | Value | Basis |
|---|---|---|
| Contributors (authors of the changes, bots left out) | 1 | Measured |
| Changes merged | 44 | Measured |

## 4. Changes in the last 3 months, by size

| Size | Changes | Median code lines | Basis |
|---|---|---|---|
| S | 22 | 11 | Measured |
| M | 19 | 48 | Measured |
| L | 3 | 320 | Measured |
| XL | 0 |  | Measured |
| **Total** | **44** | | |

## 5. MSL estimate

If those changes were developed with MSL, that would take

**139 to 166 hours**

MSL time plus supervisor time. (Estimated)

and would cost

**$5,560 to $6,640**

139 to 166 hours at Pro Plan pricing, the AI-MSL service rate. (Estimated)

## 6. MSL supervisors

| MSL supervisors | Hours | Calendar weeks | Basis |
|---|---|---|---|
| 1 | 139 to 166 | 3 to 4 | Estimated |
| 2 | 76 to 91 | 2 | Estimated |
| 4 | 42 to 50 | 1 | Estimated |
| 8 | 23 to 28 | 0.6 to 0.7 | Estimated |
| Your team | | 13 | Measured |

Calendar weeks assume 8 hours a day, 5 days a week. Adding supervisors does not scale linearly.

## 7. Notes

- We cannot see the time your team spent before the first pull request (planning, discussion with a product manager, working out the task). Time from pull request to acceptance is therefore a lower bound of your team's time.
- The estimate treats every change as one of the first changes MSL makes in this project. MSL tunes itself to the project after every change, so later changes take less effort.
- Range: the midpoint of each change's calibrated range, plus or minus 9%. The full calibrated range, 88 to 264 hours, is in the estimate detail below and in report.json, next to the hours adjusted for code health.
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

Repository: origin github.com/sindresorhus/ky; last commit on origin/main: 2026-12-09.

## Estimate: changes landed since 2026-09-21 until 2026-12-20

Line of history: origin/main (first-parent commits).

44 changes (by size: S 22, M 19, L 3).

| | Unadjusted | Adjusted for code health |
|---|---|---|
| Full MSL run, clean (h) | 88 to 263.7 | 88 to 263.2 |
| Implementation, agent compute (h) | 13.1 to 57 | 12.8 to 55.8 |
| Calendar days, sequential | 39 to 100 | not adjusted |

The adjustment changes implementation hours only, by -3% to +5% by the debt of the touched code, as measured task times show. Code health mostly tells where risk sits, not how many hours a change takes. Analysis confidence: high.

| Commit | Size | Debt of touched code | Multiplier | MSL run h | Adjusted h | Subject |
|---|---|---|---|---|---|---|
| 1feef4d077 | S | n/a | 1 | 1.9 to 5.5 | 1.9 to 5.5 | Fix flaky retry timeout tests |
| 7b7dab8ea1 | M | 25 (low) | 0.97 | 2 to 5.9 | 2 to 5.9 | Accept a `Request` that is not an instance of a subclassed global `Req |
| e75f7fc0e8 | L | 25 (low) | 0.97 | 2.5 to 7.9 | 2.5 to 7.8 | Simplify state |
| 242c32728a | M | 9 (low) | 0.97 | 2.3 to 7.1 | 2.3 to 7 | Let a `beforeRetry` hook change per-attempt options |
| d9ddb03b44 | S | 0 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Fix CI |
| a5ed57b189 | L | 24 (low) | 0.97 | 2.9 to 9.4 | 2.9 to 9.3 | Refactor |
| 7f0137dc42 | M | 20 (low) | 0.97 | 2 to 6 | 2 to 6 | Report the sent request for a hook's response, and finish the cross-re |
| 13c8da559c | S | 20 (low) | 0.97 | 1.9 to 5.7 | 1.9 to 5.7 | Stop surfacing progress callback errors |
| 55599c8980 | M | 23 (low) | 0.97 | 2 to 6 | 2 to 6 | Run `beforeError` for a `beforeRetry` abort and share the body-wrappin |
| 3ded2aad45 | L | 22 (low) | 0.97 | 2.6 to 8.4 | 2.6 to 8.3 | Tweaks |
| 692c435754 | M | 25 (low) | 0.97 | 2.1 to 6.6 | 2.1 to 6.5 | Restore the retry-only marker condition and cover the remaining cases |
| 58233f1320 | M | 8 (low) | 0.97 | 2 to 5.9 | 2 to 5.9 | Explain both causes of a missing response and document the new validat |
| 33462fcbf8 | S | 22 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Reject a nullish hook list instead of treating it as absent |
| 4cc6698cf3 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Recognise a cross-realm `beforeRetry` error and keep the retried error |
| deb5a331d0 | M | 25 (low) | 0.97 | 2 to 6.2 | 2 to 6.2 | Release the body when a predicate throws, an abort wins, or a response |
| 6e275943bf | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Type-check `onDownloadProgress` before the request is sent |
| d4ce7b12c5 | M | 8 (low) | 0.97 | 2 to 6 | 2 to 6 | Fix docs |
| 16b5936d6a | S | 24 (low) | 0.97 | 1.9 to 5.6 | 1.9 to 5.6 | Check the callbacks before the constructor uses them and reject an arr |
| 74224d8b27 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Make a non-Error progress-callback throw non-retriable too |
| 619c42765f | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Name the request that was sent on every `TimeoutError` |
| 8a3a9cfecc | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Advertise the shortcut media type on the attempt that produced the res |
| 6b6756935c | M | 25 (low) | 0.97 | 2 to 6.1 | 2 to 6.1 | Validate the callbacks and the input |
| 01b0839916 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Recognise another copy of Ky: the stop symbol and the retry marker |
| 0b1f462c6d | M | 23 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | Progress from a declared content-length, and a throwing callback is ne |
| bd0e26f27c | S | 20 (low) | 0.97 | 1.9 to 5.7 | 1.9 to 5.7 | Accept a cross-realm `beforeError` error and validate a `ky.retry({del |
| 0a9cbb1a3f | S | 25 (low) | 0.97 | 1.9 to 5.6 | 1.9 to 5.6 | Report a `hooks` option that is not an object |
| 3f0e330dba | S | 25 (low) | 0.97 | 1.9 to 5.6 | 1.9 to 5.6 | Honour a late abort, count a no-op `content-encoding`, and keep wrappe |
| a0eeae216e | M | 25 (low) | 0.97 | 2 to 6.2 | 2 to 6.2 | Resolve leftover `replaceOption()` wrappers, name the request behind a |
| 23ca56439a | S | 23 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Skip wrapping a body a hook read, and read a past reset epoch as a tim |
| d89c8c8d70 | M | 24 (low) | 0.97 | 2 to 6.2 | 2 to 6.2 | Count a compressed response as unknown, deep-copy context, and isolate |
| 5b7080a135 | S | 18 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Explain a missing response and give `extend(fn)` a deep copy of the pa |
| f3b1f7d9c6 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Skip upload progress wrapping for Request-like results and use the cro |
| 38bbe4ede3 | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Treat a null `searchParams` assigned by an `init` hook as absent |
| d9774cf8d5 | M | 25 (low) | 0.97 | 1.9 to 5.8 | 1.9 to 5.8 | Validate the retry options and forward every fetch-only extension |
| f44674586a | S | 25 (low) | 0.97 | 1.9 to 5.6 | 1.9 to 5.6 | Reject invalid `timeout` and `totalTimeout` values |
| 8d8e7a4db6 | M | 23 (low) | 0.97 | 2 to 6.2 | 2 to 6.2 | Harden |
| ff0155d6e9 | M | 18 (low) | 0.97 | 2 to 6 | 2 to 6 | Normalize mutable init hook options |
| 8778439c9f | S | 12 (low) | 0.97 | 1.9 to 5.7 | 1.9 to 5.7 | Improve docs |
| fa0eac4cee | M | 25 (low) | 0.97 | 2 to 5.9 | 2 to 5.9 | Skip a needless request rebuild, report an unknown total as zero, and  |
| a2dfbd7ec1 | M | 25 (low) | 0.97 | 2 to 6.1 | 2 to 6.1 | Surface progress callback errors instead of a NetworkError |
| 83c711cb7f | S | 25 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Detect request stream support in Bun and Deno, and cover the pipeline  |
| de278ae6e0 | M | 24 (low) | 0.97 | 2 to 6 | 2 to 6 | Preserve a user cancellation across retry decisions and report the byt |
| ec3d17f909 | M | 25 (low) | 0.97 | 2 to 6 | 2 to 6 | Release the bodies a caller cannot reach and stop sharing search param |
| d1c921f3b8 | S | 18 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | Honour a server retry-timing header when `shouldRetry` allows the retr |

## Code health

Confidence: **high** (method: partial). Tools used: scc, lizard, jscpd.

| Score | Value | Band |
|---|---|---|
| System change risk (0-100) | 64 | elevated |
| Human Intervention Index (0-100) | 51 | moderate (partial: coverage_gap not measured) |
| Average composite risk (0-100) | 44.5 | |
| Hotspot directories (change risk above 70) | 2 | |

Composite risk terms not measured by this tool: security, api_exposure, integrations, test_gap.

Size: 3155 code lines in 52 files, 6 directories, 48 test files.
History: 3018 days, 10 contributors and 147 commits in the last 12 months.
Languages: TypeScript 100%. Frameworks: Express.

| Debt category | Critical | High | Medium | Low |
|---|---|---|---|---|
| complexity | 1 | 0 | 2 | 4 |
| coupling | 0 | 0 | 0 | 5 |
| size | 0 | 1 | 0 | 0 |

Top directories by change risk:

| Directory | Code lines | Change risk | Level |
|---|---|---|---|
| source/utils | 775 | 79 (high) | high |
| source/core | 1573 | 73 (high) | high |
| source/types | 223 | 44 (moderate) | medium |
| test-d | 374 | 30 (low) | low |
| source/errors | 122 | 28 (low) | low |
| source | 88 | 13 (low) | low |

## How to read this

- The estimate is model-free: change size from git, mapped to calibrated ranges of measured AI-MSL runs. Ranges are provisional.
- Implementation hours grow smoothly with the code lines of a change, between calibrated anchor points; the size label (S, M, L, XL) is for reading only and does not set the hours. Calendar days still follow the size label.
- The code-health adjustment scales the implementation hours of a change by the debt score of the code it touches (absolute thresholds for complexity, duplication, coupling, ownership and file size, 0-100). Calibrated on measured task times, it is small: -3% to +5% of implementation hours, at most about 2 to 3 percent of a full run. Read the health scores as a map of where risk sits, not as a source of hours.
- Scores use the same 0-100 scales as the AI-MSL assessment. A term that was not measured is left out and the weights of the others are spread; it is never counted as zero.
