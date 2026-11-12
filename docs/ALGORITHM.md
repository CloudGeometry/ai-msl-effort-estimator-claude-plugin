# Algorithm (language-neutral, Tier 1)

How the model-free estimator turns a change into ranges. Implement from this in any language; the data file (`coefficients.json`) is language-neutral.

## Size to T-shirt

Change size = code LOC added plus modified in the diff, tests excluded.

```
code_loc = sum over changed files that are code (not test, not lockfile, not generated)
           of (added_lines + modified_lines)
tshirt   = band from coefficients.loc_to_tshirt (XS <30, S 30-150, M 150-1000, L >1000)
```

Test detection: path or name matches a test convention (`*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go`, `*Tests.cs`, `/tests/`, `/__tests__/`).

## Estimate (back-estimate: the code exists)

Input: repo path plus commit range (base..head), or a chosen T-shirt.

```
1. If a range is given: code_loc = git diff --numstat base..head, classify, sum code lines.
   tshirt = loc_to_tshirt(code_loc). Else: tshirt is the user's pick.
2. band = coefficients.bands_by_tshirt[tshirt]
3. full_run      = coefficients.full_run_model.fixed_pipeline_hours
                   + coefficients.full_run_model.impl_compute_hours_by_tshirt[tshirt]   # [lo, hi]
   agent_compute = band.actual_agent_compute_h
   calendar_days = band.calendar_days
   tasks         = band.tasks
   human_days    = coefficients.human_team_reference_days[tshirt]
4. Output ranges + the human-team comparison + a confidence note from coefficients.confidence.
```

No AI model. Only git (plus scc/lizard optional). This is the sales path and the hostable web calculator.

## Period mode (a window of landed changes)

Input: repo path plus a date range.

```
1. Walk first-parent history in the window (each first-parent commit is one landed PR / squash).
2. For each: size the first-parent diff (h^1..h), skip no-op/non-code changes, estimate as above.
3. Aggregate: count, distribution by size, and summed full-run hours and calendar days.
```

## Honesty rules baked in

- Report ranges, never point values.
- The full-run hours are a clean run (failed retries excluded); keep them separate from calendar time (which includes human waits).
- Size the agent's own commit for the AI-MSL slice; a merged PR diff measures human-plus-AI total and overshoots.
- Blast radius is not cross-project comparable; use LOC-based size for the T-shirt.
