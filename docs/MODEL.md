# Estimation model (Tier 1, model-free)

How the estimator turns a change into a clean AI-MSL run time, with a human-team comparison. Pure arithmetic on calibrated bands; no AI model.

## 1. Sizing

Change size is code LOC added plus modified in the diff, tests excluded, mapped to a T-shirt band:

```
code_loc = sum over changed code files (not test, not lockfile, not generated) of added lines
tshirt   = loc_to_tshirt(code_loc)   # XS <30, S 30-150, M 150-1000, L >1000
```

Test files are detected by path or name (`*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go`, `*Tests.cs`, `/tests/`, `/__tests__/`) and kept out of the size, so a small behavior change is not inflated by a large test file.

## 2. The clean full-run model

The headline output is `ai_msl_full_run_hours_clean`: how long a clean run takes from requirements to code-complete, as active agent time.

```
full_run_clean = fixed_pipeline(reqs + specs + QA) + impl_compute(size)
```

Both terms are calibrated on successful phase attempts only. Failed retries seen in past runs are deliberately excluded: they are a fixable platform-reliability issue (timeouts, run-time caps), not part of a normal run. Human approval-gate waits (calendar time, not agent effort) are also out of scope.

| Size | Clean full MSL run |
|---|---|
| XS | 1.9 to 5.5 h |
| S | 2.0 to 6.2 h |
| M | 2.7 to 8.7 h |
| L | 3.7 to 12.7 h |

`fixed_pipeline_hours` is provisional (small clean-phase sample); `impl_compute` is the per-size band from the measured per-task actuals. See `data/coefficients.json` (`full_run_model`).

## 3. Sizing caveat - the AI-MSL slice vs the merged PR

A back-estimate is only as honest as the diff you feed it, and a merged pull request is not the change the AI-MSL agent produced. The merged diff also carries the human review rounds that happened after the run: reviewer-requested changes, rebases, squashed fixups. Sizing that diff measures total human-plus-AI effort, not the AI-MSL slice, so the estimate overshoots.

Rule of thumb:
- To estimate the **AI-MSL slice**, size the agent's own commit(s): the first commit on the change branch, before review.
- To estimate **total delivery including human review**, size the merged diff, but know that is a different, larger number.

The CLI prints a `WARNING` (on stderr, so `--json` stays clean) when a range looks like it spans a merge: a merge commit in the range, a mainline ref such as `origin/main` / `master` as an endpoint, or more than five commits in the range. Period mode suppresses it, since it walks first-parent merges on purpose.

## 4. Calendar time

Total change time is dominated by the fixed pipeline, not code size: on small changes the requirements and specs phases dwarf the implementation. The per-size `calendar_days` band reflects that. It is request-to-ready wall clock and includes human waits, so it is not effort-hours.

## 5. How Tier 1 produces a number

1. Determine size: from a chosen T-shirt band, or from the diff.
2. Look up the bands in `coefficients.json` for that size.
3. Report the clean full-run hours (primary), the measured agent-compute band, the calendar days, and the typical task count, as ranges.
4. Add the human-team reference for comparison, and a confidence note from the size-band sample.

## 6. Confidence

Numbers are provisional, calibrated on a small set of finished staging changes (25 measured task actuals across them). The M band is interpolated and is the least certain. Confidence firms up as more runs are measured and the bands are regenerated.
