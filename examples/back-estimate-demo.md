# Model-free back-estimate demo (Tier 1)

Shows the size -> estimate pipeline running end to end with no AI model, on a real public repo (a local Grafana clone).

## Pipeline

```
python core/size_probe.py <repo> <base>..<head>   # diff -> code LOC, tests excluded -> T-shirt
python core/estimate.py --size size.json          # T-shirt -> AI-MSL effort ranges
```

## Example 1 - single clean commit

Commit: Grafana `3641b813` "Secrets: Allow access policies to resolve CanReference permissions (#135994)".

size_probe output:
- code_loc 5, test_loc 60 (correctly excluded from size), files 2 -> **tshirt XS**

estimate output:
- Full MSL run (clean): 1.9 to 5.5 h
- Calendar time: 0.5 to 1 days
- Human team (with AI), reference: 1 to 3 days

The 60 test LOC were classified as tests and kept out of the size band, so a 5-line behavior change lands XS, not inflated by its test file.

## Example 2 - merge range (sanity)

`HEAD~3..HEAD` spanned a merge: thousands of files, hundreds of thousands of code LOC -> L, and the CLI prints a merge WARNING. Correct behavior for a huge range; a real change is a single feature branch, not a merge span.

## Status

Tier 1 (model-free) runs with git only: `size_probe.py`, `estimate.py`, `coefficients.json`, and the `web/` front ends. Numbers are provisional; they firm up as more runs are measured.
