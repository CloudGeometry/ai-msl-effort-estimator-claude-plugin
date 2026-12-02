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
// own: rules from ownModuleRules(); paths they match are the project's own code
// even though they sit under node_modules.
export const isSkip = (p, own = []) => {
  const mine = own.some((re) => re.test(p));
  return SKIP_MARKERS.some((m) => !(mine && m === "/node_modules/") && norm(p).includes(m));
};
export const isCode = (p) => CODE_EXT.has(path.extname(p).toLowerCase());

// Some projects keep their own packages under node_modules and put them back into
// git with a negated ignore rule, for example "!packages/node_modules". Those
// rules, read from the committed .gitignore at the repository root, turn into
// path patterns; everything else under node_modules stays excluded.
const ownRulesCache = new Map();
export function globToRegex(glob) {
  const g = glob.replace(/^\//, "").replace(/\/+$/, "");
  let re = "";
  for (let i = 0; i < g.length; i++) {
    if (g.startsWith("**/", i)) { re += "(?:.*/)?"; i += 2; }
    else if (g.startsWith("**", i)) { re += ".*"; i += 1; }
    else if (g[i] === "*") re += "[^/]*";
    else if (g[i] === "?") re += "[^/]";
    else re += g[i].replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}(?:/|$)`);
}
export function ownModuleGlobs(repo) {
  const r = tryGit(repo, ["show", "HEAD:.gitignore"]);
  if (!r.ok) return [];
  return r.out.split(/\r?\n/).map((l) => l.trim())
    .filter((l) => l.startsWith("!") && l.includes("node_modules")).map((l) => l.slice(1));
}
export function ownModuleRules(repo) {
  if (!ownRulesCache.has(repo)) ownRulesCache.set(repo, ownModuleGlobs(repo).map(globToRegex));
  return ownRulesCache.get(repo);
}

export function classify(p, own = []) {
  if (isSkip(p, own)) return "skip";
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
  "upstream/main", "upstream/master"]);

export const isMainlineName = (name) => {
  const n = name.toLowerCase();
  return MAINLINE_REFS.has(n) || n.endsWith("/main") || n.endsWith("/master");
};

// The ref a range ends at, as a branch name: "HEAD" resolves to the checked-out
// branch (a detached HEAD resolves to nothing). The base of a range is not looked
// at: main..feature is the normal way to size a branch.
function headEndpoint(repo, range) {
  const parts = range.replace("...", "..").split("..");
  const end = (parts.length > 1 ? parts[parts.length - 1] : parts[0]).trim().split("@")[0];
  if (!end || end.toUpperCase() === "HEAD") {
    const r = tryGit(repo, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
    return r.ok ? r.out.trim() : "";
  }
  return end;
}

// A merged branch diff also carries the human review rounds that happened
// after the agent's run, so its size overshoots the agent's slice.
export function mergeWarning(repo, range) {
  if (!range) return null;
  const reasons = [];
  const end = headEndpoint(repo, range);
  if (end && isMainlineName(end)) reasons.push(`the range ends on the main line ('${end}')`);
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
  const own = ownModuleRules(repo);
  for (const line of numstat(repo, range).split("\n")) {
    const parts = line.split("\t");
    if (parts.length !== 3) continue;
    const [addedS, , p] = parts;
    if (addedS === "-") continue; // binary
    const added = parseInt(addedS, 10);
    const klass = classify(p, own);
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
