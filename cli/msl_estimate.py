#!/usr/bin/env python3
"""msl-estimate - model-free AI-MSL effort estimate (Tier 1).

Back-estimate from a repo diff, a time window, or a direct T-shirt lookup.
No AI model, no API key, no network.

Usage:
    msl-estimate <repo> [--range base..head]           # size from the diff -> estimate
    msl-estimate <repo> --since "1 month ago"           # every change landed in a window
    msl-estimate --tshirt S                             # direct size -> estimate
    msl-estimate <repo> --json                          # machine-readable output

Examples:
    msl-estimate ./superset --range HEAD~1..HEAD
    msl-estimate ./superset --since "1 month ago" --ref origin/master
    msl-estimate --tshirt M
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "core"))
from size_probe import probe              # noqa: E402
from estimate import estimate, load_coefficients, rng  # noqa: E402
from period import estimate_period, render as render_period  # noqa: E402


def report(size, est):
    lines = []
    if size:
        lines.append(f"Change size: {size['tshirt']}  "
                     f"({size['code_loc']} code LOC, {size['test_loc']} test LOC, "
                     f"{size['files_changed']} files)")
    else:
        lines.append(f"Change size: {est['tshirt']} (given)")
    lines.append("")
    lines.append("AI-MSL estimate (provisional):")
    if est.get("ai_msl_full_run_hours_clean"):
        lines.append(f"  Full MSL run (clean):          {rng(est['ai_msl_full_run_hours_clean'])} h")
    lines.append(f"  Agent compute (measured-like): {rng(est['ai_msl_actual_agent_compute_hours'])} h")
    lines.append(f"  Calendar time:                 {rng(est['ai_msl_calendar_days'])} days")
    lines.append(f"  Typical tasks:                 {rng(est['typical_tasks'])}")
    lines.append("")
    lines.append(f"Human team (with AI), reference: {rng(est['human_team_days_with_ai'])} days")
    lines.append("")
    lines.append(f"Confidence: {est['confidence']}. {est['disclaimer']}")
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser(description="Model-free AI-MSL effort estimate (Tier 1).")
    ap.add_argument("repo", nargs="?", help="path to a git repo (back-estimate from its diff)")
    ap.add_argument("--range", dest="rng", help="commit range base..head (default: working tree vs HEAD)")
    ap.add_argument("--since", help="estimate every change landed since this date "
                                    "(e.g. \"1 month ago\", \"2026-10-01\") - per-change, summed")
    ap.add_argument("--until", help="upper bound for --since (optional)")
    ap.add_argument("--ref", help="branch/ref to walk for --since (default HEAD; "
                                  "use e.g. origin/master for a clean per-PR view)")
    ap.add_argument("--tshirt", choices=["XS", "S", "M", "L"], help="skip sizing, estimate this band")
    ap.add_argument("--coefficients")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    a = ap.parse_args()

    coeff = load_coefficients(a.coefficients) if a.coefficients else load_coefficients()

    if a.since:
        if not a.repo:
            sys.stderr.write("--since needs a <repo> path\n")
            sys.exit(2)
        try:
            res = estimate_period(a.repo, a.since, a.until, coeff, a.ref)
        except Exception as e:  # noqa: BLE001
            sys.stderr.write(f"error: {e}\n")
            sys.exit(1)
        print(json.dumps(res, indent=2) if a.json else render_period(res, a.since, a.until))
        return

    size = None
    if a.repo:
        try:
            size = probe(a.repo, a.rng)
        except RuntimeError as e:
            sys.stderr.write(f"error: {e}\n")
            sys.exit(1)
        if size.get("sizing_warning"):
            sys.stderr.write(f"WARNING: {size['sizing_warning']}\n")
        est = estimate(size["tshirt"], size["code_loc"], coeff)
    elif a.tshirt:
        est = estimate(a.tshirt, None, coeff)
    else:
        ap.print_help()
        sys.exit(2)

    if a.json:
        print(json.dumps({"size": size, "estimate": est}, indent=2))
    else:
        print(report(size, est))


if __name__ == "__main__":
    main()
