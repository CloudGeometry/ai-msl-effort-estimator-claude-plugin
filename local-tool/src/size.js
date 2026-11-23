// Change size from a git diff: code lines added, tests and generated files
// excluded, mapped to a T-shirt size. No AI model, only git.
import path from "node:path";
import { git, tryGit } from "./git.js";

export const CODE_EXT = new Set([
  ".py", ".ts", ".tsx", ".js", ".jsx", ".go", ".java", ".cs", ".rb", ".php",
  ".c", ".cc", ".cpp", ".h", ".hpp", ".scala", ".kt", ".rs", ".sql", ".swift",
  ".m", ".mm", ".vue", ".svelte",
]);
export const TEST_MARKERS = [".test.", ".spec.", "_test.", "test_", "/tests/", "/test/",
  "/__tests__/", "spec/", ".tests."];
export const SKIP_MARKERS = ["lock", ".min.", "/dist/", "/build/", "/vendor/", "/node_modules/",
  ".snap", ".map", "generated", ".pb."];

const FALLBACK_BANDS = [["XS", 0, 30], ["S", 30, 150], ["M", 150, 1000], ["L", 1000, Infinity]];

// A leading "/" lets directory markers match at the repository root too (tests/x.py, dist/app.js).
const norm = (p) => "/" + p.toLowerCase();
export const isTest = (p) => TEST_MARKERS.some((m) => norm(p).includes(m));
export const isSkip = (p) => SKIP_MARKERS.some((m) => norm(p).includes(m));
export const isCode = (p) => CODE_EXT.has(path.extname(p).toLowerCase());

export function classify(p) {
  if (isSkip(p)) return "skip";
  if (isTest(p)) return "test";
  if (isCode(p)) return "code";
  return "other";
}

function bandsFrom(coeff) {
  const t = coeff && coeff.loc_to_tshirt;
  if (!t) return FALLBACK_BANDS;
  return ["XS", "S", "M", "L"].map((k) => [k, t[k].min ?? 0, t[k].max ?? Infinity]);
}

export function tshirt(codeLoc, coeff) {
  for (const [name, lo, hi] of bandsFrom(coeff)) {
    if (codeLoc >= lo && codeLoc < hi) return name;
  }
  return "L";
}

const MAINLINE_REFS = new Set(["main", "master", "origin/main", "origin/master", "origin/head",
  "upstream/main", "upstream/master", "head"]);

// A merged branch diff also carries the human review rounds that happened
// after the agent's run, so its size overshoots the agent's slice.
export function mergeWarning(repo, range) {
  if (!range) return null;
  const reasons = [];
  for (const e of range.replace("...", "..").split("..")) {
    const name = e.trim().split("@")[0].toLowerCase();
    if (MAINLINE_REFS.has(name) || name.endsWith("/main") || name.endsWith("/master")) {
      reasons.push(`endpoint '${e.trim()}' is a mainline ref`);
      break;
    }
  }
  const m = tryGit(repo, ["rev-list", "--merges", range]);
  if (m.ok && m.out.trim()) {
    reasons.push(`${m.out.trim().split("\n").length} merge commit(s) in range`);
  }
  const c = tryGit(repo, ["rev-list", "--count", range]);
  const n = c.ok ? c.out.trim() : "";
  if (/^\d+$/.test(n) && Number(n) > 5) reasons.push(`${n} commits in range`);
  if (!reasons.length) return null;
  return "this range looks like a merged branch (" + reasons.join("; ") +
    "). Its size measures human and AI work together, so the estimate overshoots. " +
    "Size the first commit on the change branch for the agent-only slice.";
}

export function numstat(repo, range) {
  const args = ["diff", "--numstat"];
  if (range) args.push(range);
  return git(repo, args);
}

export function probe(repo, range = null, { warn = true, coeff = null } = {}) {
  let codeLoc = 0, testLoc = 0, otherLoc = 0;
  const byFile = [];
  for (const line of numstat(repo, range).split("\n")) {
    const parts = line.split("\t");
    if (parts.length !== 3) continue;
    const [addedS, , p] = parts;
    if (addedS === "-") continue; // binary
    const added = parseInt(addedS, 10);
    const klass = classify(p);
    if (klass === "test") testLoc += added;
    else if (klass === "code") codeLoc += added;
    else if (klass === "other") otherLoc += added;
    byFile.push({ path: p, added, class: klass });
  }
  return {
    repo,
    range: range || "working-tree-vs-HEAD",
    code_loc: codeLoc,
    test_loc: testLoc,
    other_loc: otherLoc,
    files_changed: byFile.length,
    tshirt: tshirt(codeLoc, coeff),
    sizing_warning: warn ? mergeWarning(repo, range) : null,
    by_file: byFile,
  };
}
