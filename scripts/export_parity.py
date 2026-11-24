#!/usr/bin/env python3
"""Export reference results from the Python core for the Node local tool.

Builds the synthetic repo from local-tool/test/parity/fixture-repo.json, runs
the Python core on it and writes local-tool/test/parity/expected.json.
The Node tests rebuild the same repo and must produce the same numbers.

Usage: python scripts/export_parity.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
sys.path.insert(0, os.path.join(ROOT, "core"))
from size_probe import probe, tshirt          # noqa: E402
from estimate import estimate, load_coefficients  # noqa: E402
from period import estimate_period            # noqa: E402
import size_probe                             # noqa: E402

# Known fix in the Node tool: directory markers also match at the repository root
# (tests/x.py, dist/app.js). Apply the same rule to the reference so parity holds.
size_probe.is_test = lambda p: any(m in "/" + p.lower() for m in size_probe.TEST_MARKERS)
size_probe.is_skip = lambda p: any(m in "/" + p.lower() for m in size_probe.SKIP_MARKERS)

# Known fix in the Node tool: the merge warning checks only where a range ends, and
# HEAD counts as main line only when the checked-out branch is main line.
def _merge_warning(repo, rng):
    if not rng:
        return None
    parts = rng.replace("...", "..").split("..")
    end = parts[-1].strip().split("@")[0]
    if not end or end.upper() == "HEAD":
        r = subprocess.run(["git", "-C", repo, "symbolic-ref", "--quiet", "--short", "HEAD"],
                           capture_output=True, text=True)
        end = r.stdout.strip() if r.returncode == 0 else ""
    n = end.lower()
    mainline = n in (size_probe.MAINLINE_REFS - {"head"}) or n.endswith("/main") or n.endswith("/master")
    merges = subprocess.run(["git", "-C", repo, "rev-list", "--merges", rng], capture_output=True, text=True).stdout.strip()
    count = subprocess.run(["git", "-C", repo, "rev-list", "--count", rng], capture_output=True, text=True).stdout.strip()
    flagged = mainline or bool(merges) or (count.isdigit() and int(count) > 5)
    return "merged branch" if flagged else None


size_probe.merge_warning = _merge_warning

PARITY = os.path.join(ROOT, "local-tool", "test", "parity")


def content(p, n):
    return "".join(f"line {i} of {p}\n" for i in range(n))


def build(recipe):
    d = tempfile.mkdtemp(prefix="est-fixture-")
    env = dict(os.environ, GIT_AUTHOR_NAME="Fixture", GIT_AUTHOR_EMAIL="fixture@example.com",
               GIT_COMMITTER_NAME="Fixture", GIT_COMMITTER_EMAIL="fixture@example.com",
               GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull)

    def g(args, extra=None):
        subprocess.run(["git", "-C", d] + args, env=dict(env, **(extra or {})),
                       check=True, capture_output=True)

    g(["init", "-q", "-b", "main"])
    g(["config", "core.autocrlf", "false"])
    for op in recipe["ops"]:
        dates = {"GIT_AUTHOR_DATE": op["date"], "GIT_COMMITTER_DATE": op["date"]} if op.get("date") else {}
        if op["op"] == "commit":
            for p, n in op["files"].items():
                full = os.path.join(d, p)
                os.makedirs(os.path.dirname(full), exist_ok=True)
                if n == "binary":
                    open(full, "wb").write(bytes([0, 1, 2, 3, 0, 255]))
                else:
                    open(full, "w", newline="\n").write(content(p, n))
            g(["add", "-A"])
            g(["commit", "-q", "-m", op["msg"]], dates)
        elif op["op"] == "branch":
            g(["checkout", "-q", "-b", op["name"]])
        elif op["op"] == "checkout":
            g(["checkout", "-q", op["name"]])
        elif op["op"] == "merge":
            g(["merge", "-q", "--no-ff", "-m", op["msg"], op["name"]], dates)
    return d


def strip_period(res):
    for c in res["changes"]:
        c.pop("commit", None)
    return res


def main():
    recipe = json.load(open(os.path.join(PARITY, "fixture-repo.json"), encoding="utf-8"))
    coeff = load_coefficients()
    d = build(recipe)
    try:
        out = {
            "_about": "Reference results. Generated, do not edit by hand.",
            "tshirt_by_loc": {str(n): tshirt(n) for n in
                              [0, 1, 29, 30, 31, 149, 150, 151, 999, 1000, 1001, 50000]},
            "estimate_by_size": {s: estimate(s, None, coeff) for s in ["XS", "S", "M", "L"]},
            "probes": {},
            "periods": [],
        }
        for rng in recipe["probes"]:
            p = probe(d, rng)
            p.pop("repo")
            p["has_warning"] = bool(p.pop("sizing_warning"))
            out["probes"][rng] = p
        for per in recipe["periods"]:
            res = estimate_period(d, per["since"], per["until"], coeff)
            out["periods"].append({"since": per["since"], "until": per["until"],
                                   "result": strip_period(res)})
    finally:
        shutil.rmtree(d, ignore_errors=True)
    for s in out["estimate_by_size"].values():
        s.pop("disclaimer")
    with open(os.path.join(PARITY, "expected.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, indent=2)
        f.write("\n")
    print("wrote", os.path.join(PARITY, "expected.json"))


if __name__ == "__main__":
    main()
