# AI-MSL project estimate: pmndrs/zustand

What your last 3 months of changes would take with AI-MSL, next to what they took your team. Window 2026-09-21 to 2026-12-20, line of history `origin/main`. Generated on this machine by msl-estimate. Nothing was sent anywhere.

> **Basis.** Every figure carries its basis: **Measured**, counted from git or GitHub; **Estimated**, calculated by the estimator.

| | Value | Detail | Basis |
|---|---|---|---|
| Readiness for AI development | **8 / 10** | hotspots, debt, tests, ownership | Estimated |
| Changes in 3 months | **6** | S 4, M 1, L 1, XL 0 | Measured |
| Your team | **13 weeks** | 1 contributor | Measured |
| With MSL | **19 to 23 h** | MSL time plus supervisor time | Estimated |
| Cost with MSL | **$760 to $920** | 19 to 23 hours at Pro Plan pricing | Estimated |
| With 8 MSL supervisors | **0.1 weeks** | 3 to 4 hours | Estimated |

## 1. Project complexity

| Dimension | Score | Based on | Basis (data, score) |
|---|---|---|---|
| Size | 3 / 10 | 33 code files and 16 test files in 14 directories, 2 languages (TypeScript, JavaScript) | Measured, Estimated |

For more detail, run our Optimization Discovery.

## 2. Readiness for AI development

**8 / 10** (Estimated)

| Factor | Finding | Basis |
|---|---|---|
| Hotspots | 1 directory with change risk above 70 of 100, out of 12 | Measured |
| Technical debt | 0 critical and 0 high findings out of 2 (complexity, coupling, ownership, duplication, size) | Measured |
| Tests | 16 test files among 33 code files | Measured |
| Ownership | 0 high or critical and 0 medium ownership findings out of 1 | Measured |
| Dependencies | TypeScript stack (React); end of life versions not checked, not scored | Measured |

Check more in our optimization assessment.

## 3. Project history, last 3 months

| | Value | Basis |
|---|---|---|
| Contributors (authors of the changes, bots left out) | 1 | Measured |
| Changes merged | 6 | Measured |

## 4. Changes in the last 3 months, by size

| Size | Changes | Median code lines | Basis |
|---|---|---|---|
| S | 4 | 5 | Measured |
| M | 1 | 41 | Measured |
| L | 1 | 338 | Measured |
| XL | 0 |  | Measured |
| **Total** | **6** | | |

## 5. MSL estimate

If those changes were developed with MSL, that would take

**19 to 23 hours**

MSL time plus supervisor time. (Estimated)

and would cost

**$760 to $920**

19 to 23 hours at Pro Plan pricing, the AI-MSL service rate. (Estimated)

## 6. MSL supervisors

| MSL supervisors | Hours | Calendar weeks | Basis |
|---|---|---|---|
| 1 | 19 to 23 | 0.5 to 0.6 | Estimated |
| 2 | 10 to 13 | 0.3 | Estimated |
| 4 | 6 to 7 | 0.2 | Estimated |
| 8 | 3 to 4 | 0.1 | Estimated |
| Your team | | 13 | Measured |

Calendar weeks assume 8 hours a day, 5 days a week. Adding supervisors does not scale linearly.

## 7. Notes

- We cannot see the time your team spent before the first pull request (planning, discussion with a product manager, working out the task). Time from pull request to acceptance is therefore a lower bound of your team's time.
- The estimate treats every change as one of the first changes MSL makes in this project. MSL tunes itself to the project after every change, so later changes take less effort.
- Range: the midpoint of each change's calibrated range, plus or minus 9%. The full calibrated range, 12 to 37 hours, is in the estimate detail below and in report.json, next to the hours adjusted for code health.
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

Repository: origin github.com/pmndrs/zustand; last commit on origin/main: 2026-12-03.

## Estimate: changes landed since 2026-09-21 until 2026-12-20

Line of history: origin/main (first-parent commits).

6 changes (by size: S 4, M 1, L 1).

| | Unadjusted | Adjusted for code health |
|---|---|---|
| Full MSL run, clean (h) | 12.2 to 36.5 | 12.2 to 36.4 |
| Implementation, agent compute (h) | 2 to 8.3 | 2 to 8.1 |
| Calendar days, sequential | 6 to 14 | not adjusted |

The adjustment changes implementation hours only, by -3% to +5% by the debt of the touched code, as measured task times show. Code health mostly tells where risk sits, not how many hours a change takes. Analysis confidence: high.

| Commit | Size | Debt of touched code | Multiplier | MSL run h | Adjusted h | Subject |
|---|---|---|---|---|---|---|
| bf6e60aa0f | L | 15 (low) | 0.97 | 2.6 to 8.5 | 2.6 to 8.4 | fix: devtools action dispatching (#3595) |
| e33b194cb2 | M | 15 (low) | 0.97 | 2 to 6 | 2 to 6 | fix(middleware): persist migration supporting promise-like (#3583) |
| da2706c3ed | S | 15 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(persist): preserve external devtools action arguments (#3592) |
| a1fea2e2a2 | S | 15 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(devtools): preserve shared connections during store cleanup (#3580 |
| d867e6f22a | S | 15 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | fix(devtools): apply serialize.reviver when parsing devtools messages  |
| dac22e1ca7 | S | 0 (low) | 0.97 | 1.9 to 5.5 | 1.9 to 5.5 | perf(react): don't memoize getServerSnapshot in useStore (#3563) |

## Code health

Confidence: **high** (method: partial). Tools used: scc, lizard, jscpd.
Not scored: coupling (same value everywhere), duplication (same value everywhere); their weight is spread over the scored dimensions (0.75 of the weight scored).

| Score | Value | Band |
|---|---|---|
| System change risk (0-100) | 69 | elevated |
| Human Intervention Index (0-100) | 36 | low (partial: coverage_gap not measured) |
| Average composite risk (0-100) | 25.5 | |
| Hotspot directories (change risk above 70) | 1 | |

Composite risk terms not measured by this tool: security, api_exposure, integrations, test_gap.

Size: 2115 code lines in 33 files, 12 directories, 16 test files.
History: 2795 days, 10 contributors and 18 commits in the last 12 months.
Languages: TypeScript 73%, JSX 21%, JavaScript 6%. Frameworks: React.

| Debt category | Critical | High | Medium | Low |
|---|---|---|---|---|
| ownership | 0 | 0 | 0 | 1 |
| size | 0 | 0 | 1 | 0 |

Top directories by change risk:

| Directory | Code lines | Change risk | Level |
|---|---|---|---|
| src/middleware | 1174 | 97 (critical) | critical |
| src | 234 | 66 (elevated) | high |
| src/vanilla | 67 | 38 (moderate) | low |
| examples/demo/src/components | 408 | 30 (low) | low |
| src/react | 11 | 23 (low) | low |
| examples/starter/src | 51 | 16 (low) | low |
| examples/demo/src | 38 | 14 (low) | low |
| examples/demo/src/utils | 3 | 12 (low) | low |
| examples/demo | 48 | 4 (low) | low |
| examples/demo/src/materials | 39 | 3 (low) | low |

## How to read this

- The estimate is model-free: change size from git, mapped to calibrated ranges of measured AI-MSL runs. Ranges are provisional.
- Implementation hours grow smoothly with the code lines of a change, between calibrated anchor points; the size label (S, M, L, XL) is for reading only and does not set the hours. Calendar days still follow the size label.
- The code-health adjustment scales the implementation hours of a change by the debt score of the code it touches (absolute thresholds for complexity, duplication, coupling, ownership and file size, 0-100). Calibrated on measured task times, it is small: -3% to +5% of implementation hours, at most about 2 to 3 percent of a full run. Read the health scores as a map of where risk sits, not as a source of hours.
- Scores use the same 0-100 scales as the AI-MSL assessment. A term that was not measured is left out and the weights of the others are spread; it is never counted as zero.
