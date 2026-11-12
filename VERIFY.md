# How to verify

Everything here runs with no token, no network, and no model.

## One command

```
bash scripts/verify.sh
```

Runs the unit tests and smoke-checks every mode (unit tests, Tier 1 T-shirt lookup for all bands, machine-readable output). Prints `ALL CHECKS PASSED`. CI runs the same on every push.

## Install (optional)

```
pip install -e .
msl-estimate --tshirt S
```

Editable install so the bundled data files resolve against the source tree.

## By hand

```
python test/test_estimator.py                        # unit tests
python cli/msl_estimate.py --tshirt M                 # direct size -> estimate
python cli/msl_estimate.py <repo> --range <a>..<b>    # size from a diff -> estimate
python cli/msl_estimate.py <repo> --since "1 month ago" --ref origin/master   # window
python cli/msl_estimate.py <repo> --range <a>..<b> --json                     # machine-readable
```

## Web pages

Open `web/report.html` from any static host (or a local server) and run it against a public GitHub repository with a date range; it reads the merged changes live from the GitHub API. `web/calculator.html` is fully static and needs nothing.
