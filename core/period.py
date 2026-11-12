#!/usr/bin/env python3
"""Period mode - estimate every change landed in a time window.

A month of commits is NOT one change; it is many, each with its own AI-MSL
pipeline overhead. So we walk the first-parent history (each first-parent commit
is one landed PR / squashed change), size and estimate each, and aggregate.

estimate_period(repo, since, until) -> {changes: [...], totals: {...}}

Usage:
    python period.py <repo> "1 month ago" [until]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from size_probe import probe              # noqa: E402
from estimate import estimate, load_coefficients, rng  # noqa: E402


def list_landed_changes(repo, since, until=None, ref=None):
    """First-parent commits in the window: each is one landed change (PR/squash).

    ref selects the line of history to walk (default HEAD); point it at the
    mainline (e.g. origin/master) for a clean per-PR view.
    """
    args = ["git", "-C", repo, "log", "--first-parent", f"--since={since}",
            "--pretty=%H%x09%s"]
    if until:
        args.append(f"--until={until}")
    if ref:
        args.append(ref)
    out = subprocess.run(args, capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(out.stderr.strip() or "git log failed")
    changes = []
    for line in out.stdout.splitlines():
        if "\t" in line:
            h, subj = line.split("\t", 1)
            changes.append((h.strip(), subj.strip()))
    return changes


def estimate_period(repo, since, until=None, coeff=None, ref=None):
    coeff = coeff or load_coefficients()
    changes = []
    for h, subj in list_landed_changes(repo, since, until, ref):
        try:
            size = probe(repo, f"{h}^1..{h}", warn=False)   # first-parent diff = this change
        except RuntimeError:
            continue  # root commit (no parent)
        if size["code_loc"] == 0 and size["test_loc"] == 0:
            continue  # no-op / non-code change
        est = estimate(size["tshirt"], size["code_loc"], coeff)
        changes.append({
            "commit": h[:10], "subject": subj[:70],
            "tshirt": size["tshirt"], "code_loc": size["code_loc"],
            "full_run_h": est["ai_msl_full_run_hours_clean"],
            "agent_compute_h": est["ai_msl_actual_agent_compute_hours"],
            "calendar_days": est["ai_msl_calendar_days"],
        })

    def s(key, i):
        return round(sum(c[key][i] for c in changes), 1)

    dist = {}
    for c in changes:
        dist[c["tshirt"]] = dist.get(c["tshirt"], 0) + 1

    totals = {
        "changes": len(changes),
        "by_size": dist,
        "full_run_h": [s("full_run_h", 0), s("full_run_h", 1)],
        "agent_compute_h": [s("agent_compute_h", 0), s("agent_compute_h", 1)],
        "calendar_days_sequential": [s("calendar_days", 0), s("calendar_days", 1)],
    }
    return {"changes": changes, "totals": totals}


def render(result, since, until):
    t = result["totals"]
    lines = [f"Landed changes {('since ' + since) + (' until ' + until if until else '')}: "
             f"{t['changes']}  (by size: " +
             ", ".join(f"{k} {v}" for k, v in sorted(t['by_size'].items())) + ")", ""]
    lines.append(f"{'commit':<12}{'size':<5}{'MSL run h':<12}{'days':<10}subject")
    for c in result["changes"]:
        lines.append(f"{c['commit']:<12}{c['tshirt']:<5}"
                     f"{rng(c['full_run_h']):<12}{rng(c['calendar_days']):<10}{c['subject']}")
    lines += ["",
              "TOTAL for the window (AI-MSL, provisional):",
              f"  Full MSL run (clean):          {rng(t['full_run_h'])} h",
              f"  Agent compute (measured-like): {rng(t['agent_compute_h'])} h",
              f"  Calendar days (sequential):    {rng(t['calendar_days_sequential'])} days",
              "  (sequential days are an upper bound - parallel work lands sooner; "
              "each change carries its own fixed pipeline)"]
    return "\n".join(lines)


def main():
    if len(sys.argv) < 3:
        sys.stderr.write(__doc__)
        sys.exit(2)
    repo, since = sys.argv[1], sys.argv[2]
    until = sys.argv[3] if len(sys.argv) > 3 else None
    try:
        res = estimate_period(repo, since, until)
    except RuntimeError as e:
        sys.stderr.write(f"error: {e}\n")
        sys.exit(1)
    if "--json" in sys.argv:
        print(json.dumps(res, indent=2))
    else:
        print(render(res, since, until))


if __name__ == "__main__":
    main()
