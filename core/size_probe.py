#!/usr/bin/env python3
"""Model-free change-size probe (Tier 1).

Compute code LOC added+modified in a change diff, tests excluded, and map to a
T-shirt band. No AI model. Only git.

Usage:
    python size_probe.py <repo_path> [<base>..<head>]
    python size_probe.py <repo_path>                 # staged+unstaged vs HEAD

Output: size JSON on stdout.
"""
import json
import subprocess
import sys
import os

CODE_EXT = {
    ".py", ".ts", ".tsx", ".js", ".jsx", ".go", ".java", ".cs", ".rb", ".php",
    ".c", ".cc", ".cpp", ".h", ".hpp", ".scala", ".kt", ".rs", ".sql", ".swift",
    ".m", ".mm", ".vue", ".svelte",
}
TEST_MARKERS = (".test.", ".spec.", "_test.", "test_", "/tests/", "/test/",
                "/__tests__/", "spec/", ".tests.")
SKIP_MARKERS = ("lock", ".min.", "/dist/", "/build/", "/vendor/", "/node_modules/",
                ".snap", ".map", "generated", ".pb.")

# code LOC thresholds -> T-shirt (tests excluded)
LOC_BANDS = [("XS", 0, 30), ("S", 30, 150), ("M", 150, 1000), ("L", 1000, 10**9)]


def is_test(path):
    p = path.lower()
    return any(m in p for m in TEST_MARKERS)


def is_skip(path):
    p = path.lower()
    return any(m in p for m in SKIP_MARKERS)


def is_code(path):
    return os.path.splitext(path)[1].lower() in CODE_EXT


def tshirt(code_loc):
    for name, lo, hi in LOC_BANDS:
        if lo <= code_loc < hi:
            return name
    return "L"


def run(repo, rng):
    args = ["git", "-C", repo, "diff", "--numstat"]
    if rng:
        args.append(rng)
    out = subprocess.run(args, capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(out.stderr.strip() or "git diff failed")
    return out.stdout


MAINLINE_REFS = {"main", "master", "origin/main", "origin/master", "origin/head",
                 "upstream/main", "upstream/master", "head"}


def merge_warning(repo, rng):
    """Warn when a range looks like a merged branch, not the AI-MSL slice.

    A merged OSS PR diff also carries the human review rounds that happened
    AFTER the AI-MSL run, so its size measures human+AI total, not the agent's
    slice. Returns a one-line warning string, or None. See docs/MODEL.md.
    """
    if not rng:
        return None
    reasons = []
    # 1. endpoint is a mainline ref (sizing integrated/merged history)
    for e in rng.replace("...", "..").split(".."):
        name = e.strip().split("@")[0].lower()
        if name in MAINLINE_REFS or name.endswith("/main") or name.endswith("/master"):
            reasons.append(f"endpoint '{e.strip()}' is a mainline ref")
            break
    # 2. merge commits inside the range
    m = subprocess.run(["git", "-C", repo, "rev-list", "--merges", rng],
                       capture_output=True, text=True)
    if m.returncode == 0 and m.stdout.strip():
        reasons.append(f"{len(m.stdout.strip().splitlines())} merge commit(s) in range")
    # 3. many commits = likely a full PR with review rounds
    c = subprocess.run(["git", "-C", repo, "rev-list", "--count", rng],
                       capture_output=True, text=True)
    if c.returncode == 0 and c.stdout.strip().isdigit() and int(c.stdout.strip()) > 5:
        reasons.append(f"{c.stdout.strip()} commits in range")
    if not reasons:
        return None
    return ("this range looks like a merged branch (" + "; ".join(reasons) +
            "). Its size measures human+AI total, not the AI-MSL slice, so the "
            "estimate overshoots. Size the agent's initial commit (the first "
            "commit on the change branch) for the AI-MSL slice. See docs/MODEL.md.")


def probe(repo, rng=None, warn=True):
    """Return a size dict for a repo diff. Importable entry point."""
    code_loc = test_loc = other_loc = 0
    by_file = []
    for line in run(repo, rng).splitlines():
        parts = line.split("\t")
        if len(parts) != 3:
            continue
        added_s, deleted_s, path = parts
        if added_s == "-":          # binary
            continue
        added = int(added_s)
        if is_skip(path):
            klass = "skip"
        elif is_test(path):
            klass = "test"; test_loc += added
        elif is_code(path):
            klass = "code"; code_loc += added
        else:
            klass = "other"; other_loc += added
        by_file.append({"path": path, "added": added, "class": klass})

    return {
        "repo": repo,
        "range": rng or "working-tree-vs-HEAD",
        "code_loc": code_loc,
        "test_loc": test_loc,
        "other_loc": other_loc,
        "files_changed": len(by_file),
        "tshirt": tshirt(code_loc),
        "sizing_warning": merge_warning(repo, rng) if warn else None,
        "by_file": by_file,
    }


def main():
    if len(sys.argv) < 2:
        sys.stderr.write(__doc__)
        sys.exit(2)
    repo = sys.argv[1]
    rng = sys.argv[2] if len(sys.argv) > 2 else None
    try:
        print(json.dumps(probe(repo, rng), indent=2))
    except RuntimeError as e:
        sys.stderr.write(str(e) + "\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
