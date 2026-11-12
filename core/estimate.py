#!/usr/bin/env python3
"""Model-free estimate (Tier 1): size -> AI-MSL effort ranges.

Usage:
    python estimate.py --tshirt S
    python estimate.py --size size.json
    (optional) --coefficients <path>   default: ../data/coefficients.json
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_COEFF = os.path.join(HERE, "..", "data", "coefficients.json")


def load_coefficients(path=DEFAULT_COEFF):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def estimate(tshirt, code_loc=None, coeff=None):
    """Return an estimate dict for a T-shirt size. Importable entry point."""
    coeff = coeff or load_coefficients()
    b = coeff["bands_by_tshirt"][tshirt]
    human = coeff["human_team_reference_days"][tshirt]
    full_run = None
    frm = coeff.get("full_run_model")
    if frm:
        fp = frm["fixed_pipeline_hours"]
        ic = frm["impl_compute_hours_by_tshirt"][tshirt]
        full_run = [round(fp[0] + ic[0], 1), round(fp[1] + ic[1], 1)]
    return {
        "tshirt": tshirt,
        "code_loc": code_loc,
        "ai_msl_full_run_hours_clean": full_run,
        "ai_msl_actual_agent_compute_hours": b["actual_agent_compute_h"],
        "ai_msl_calendar_days": b["calendar_days"],
        "typical_tasks": b["tasks"],
        "human_team_days_with_ai": human,
        "confidence": "low" if tshirt == "M" else "provisional",
        "disclaimer": "Provisional ranges from a small set of finished staging changes "
                      "(clean full-run model, failed retries excluded). Not a quote.",
    }


def rng(x):
    return f"{x[0]} to {x[1]}" if x[0] != x[1] else str(x[0])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tshirt", choices=["XS", "S", "M", "L"])
    ap.add_argument("--size", help="size.json from size_probe.py")
    ap.add_argument("--coefficients", default=DEFAULT_COEFF)
    a = ap.parse_args()

    coeff = load_coefficients(a.coefficients)
    if a.size:
        with open(a.size, encoding="utf-8") as f:
            s = json.load(f)
        out = estimate(s["tshirt"], s.get("code_loc"), coeff)
    elif a.tshirt:
        out = estimate(a.tshirt, None, coeff)
    else:
        sys.stderr.write("need --tshirt or --size\n")
        sys.exit(2)

    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
