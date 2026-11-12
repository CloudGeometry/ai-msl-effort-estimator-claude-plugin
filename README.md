# AI-MSL Effort Estimator

Given a repository and a change, estimate what that change would take through AI-MSL: how long a clean run takes, with a human-team comparison. The point is to size a change, or a whole window of merged changes, without running it end to end.

This is the model-free (Tier 1) estimator: pure arithmetic on calibrated coefficients. No AI model, no API key, no network for the core; the hosted web page reads public GitHub data live.

## What it does

- **Size a change** from a commit range (code LOC added, tests excluded) and map it to a T-shirt band (XS/S/M/L).
- **Estimate a clean AI-MSL run** for that size: active agent time for requirements, specs, code and QA, as a range.
- **Estimate a whole window**: walk the merged changes landed in a date range, size and estimate each, and aggregate.
- **Compare** with how long a human team takes, for framing.

Direction is back-estimate: the code already exists, so the size is known. No model needed.

## Web pages (hostable, no model)

- `web/report.html` - paste a public GitHub repository and a date range; it reads the merged changes in that window live from the GitHub API and estimates each. Real changes, computed in the browser.
- `web/calculator.html` - pick a change size and see the AI-MSL run time next to the human-team time. Fully static.

Host either as a static page (any static host) to share by one link. The repo is ready for GitHub Pages: `index.html` at the root redirects to the report, so once Pages is enabled (source: `main` / root) the tool is served at `https://cloudgeometry.github.io/ai-msl-effort-estimator/`.

## Quickstart (command line)

```
# back-estimate from a repo diff
python cli/msl_estimate.py <repo> --range <base>..<head>

# direct size lookup
python cli/msl_estimate.py --tshirt S

# every change landed in a time window (per-change, summed)
python cli/msl_estimate.py <repo> --since "1 month ago" --ref origin/master

# machine-readable
python cli/msl_estimate.py <repo> --range <base>..<head> --json
```

Example:

```
$ python cli/msl_estimate.py ./grafana --range HEAD~1..HEAD
Change size: XS  (5 code LOC, 60 test LOC, 2 files)

AI-MSL estimate (provisional):
  Full MSL run (clean):          1.9 to 5.5 h
  Agent compute (measured-like): 0.2 to 0.8 h
  Calendar time:                 0.5 to 1 days
  Typical tasks:                 1 to 3

Human team (with AI), reference: 1 to 3 days
```

## Layout

```
core/size_probe.py     diff -> code LOC (tests excluded) -> T-shirt
core/estimate.py       size + coefficients -> effort ranges
core/period.py         estimate every change landed in a time window (per-change, summed)
cli/msl_estimate.py    one command tying size + estimate
data/coefficients.json derived bands and the clean full-run model (provisional)
web/report.html        live repo + period report (reads GitHub)
web/calculator.html    static size calculator
docs/MODEL.md          the estimation method and findings
docs/ALGORITHM.md      language-neutral spec
examples/              a worked run
```

## Verify

```
bash scripts/verify.sh      # unit tests + every mode, no token/network/model
pip install -e . && msl-estimate --tshirt S   # optional: install as a command
```

CI runs `verify.sh` on every push. See `VERIFY.md`.

## Dependencies

Git (required); `scc` and `lizard` optional for richer sizing. Nothing else.

## Status

Numbers are provisional, calibrated on a small set of finished staging changes. They firm up as more runs are measured. See `docs/MODEL.md`.
