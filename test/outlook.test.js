// The client-facing blocks: sizes S to XL, a narrow range (sum of per-change
// geometric midpoints, plus or minus 9%), supervisors 1/2/4/8 with 45% less time
// per doubling, calendar weeks at 40 hours, and contributors in the window.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { narrowRange, supervisorTable, windowWeeks, bySize, sizeLabel, OUTLOOK } from "../plugin/src/outlook.js";
import { runReport } from "../plugin/src/commands/report.js";
import { contributorsOfChanges, countPeople } from "../plugin/src/period.js";
import { loadCoefficients } from "../plugin/src/estimate.js";
import { baseEnv } from "./git-env.js";

test("sizes are shown as S, M, L, XL over the same bands", () => {
  assert.deepEqual(["XS", "S", "M", "L"].map(sizeLabel), ["S", "M", "L", "XL"]);
});

test("narrow range: geometric midpoints summed, plus or minus 9%, under 20% wide", () => {
  const changes = [{ full_run_h: [1, 4], adjusted_full_run_h: [1, 4] }, { full_run_h: [4, 9], adjusted_full_run_h: [4, 9] }];
  const r = narrowRange(changes);
  assert.equal(r.midpoint_sum_h, 8); // sqrt(4) + sqrt(36)
  assert.deepEqual(r.range_h, [7, 9]);
  const big = narrowRange([{ full_run_h: [900, 2900] }], "full_run_h");
  assert.ok((big.range_h[1] - big.range_h[0]) / big.range_h[0] <= 0.2);
});

test("the range uses the unadjusted hours, as the website does", () => {
  const r = narrowRange([{ full_run_h: [1, 1], adjusted_full_run_h: [4, 4] }]);
  assert.equal(r.midpoint_sum_h, 1);
});

test("supervisors: 45% less per doubling, weeks at 40 hours", () => {
  const t = supervisorTable([1476, 1768]);
  assert.deepEqual(t.map((r) => r.supervisors), [1, 2, 4, 8]);
  assert.deepEqual(t.map((r) => r.hours), [[1476, 1768], [812, 972], [446, 535], [246, 294]]);
  assert.deepEqual(t.map((r) => r.calendar_weeks), [[37, 44], [20, 24], [11, 13], [6, 7]]);
  assert.deepEqual(supervisorTable([45, 53])[3].calendar_weeks, [0.2, 0.2], "under a week: one decimal, not 0");
  const p = { ...OUTLOOK, DOUBLING_CUT: 0.35 };
  assert.deepEqual(supervisorTable([1000, 1000], p)[1].hours, [650, 650], "the share is a parameter");
});

test("window in weeks", () => {
  assert.equal(windowWeeks("2026-09-07 00:00:00", "2026-12-06 23:59:59"), 13);
  assert.equal(windowWeeks("2026-01-01", null, new Date("2026-01-15T00:00:00Z")), 2);
});

test("by size: counts and median code lines", () => {
  const s = bySize([{ tshirt: "XS", code_loc: 5 }, { tshirt: "XS", code_loc: 9 }, { tshirt: "L", code_loc: 1200 }]);
  assert.deepEqual(s, [
    { size: "S", changes: 2, median_code_lines: 7 }, { size: "M", changes: 0, median_code_lines: null },
    { size: "L", changes: 0, median_code_lines: null }, { size: "XL", changes: 1, median_code_lines: 1200 }]);
});

let tmp, repo;
const env = (who) => ({ ...baseEnv(), GIT_CONFIG_GLOBAL: path.join(tmp, "g"), GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: `${who}@example.com`, GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: `${who}@example.com`,
  GIT_AUTHOR_DATE: "2026-02-01T10:00:00Z", GIT_COMMITTER_DATE: "2026-02-01T10:00:00Z" });
const g = (args, who = "a") => execFileSync("git", args, { cwd: repo, env: env(who), stdio: ["ignore", "pipe", "pipe"] });
const write = (rel, n) => {
  fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
  fs.writeFileSync(path.join(repo, rel), Array.from({ length: n }, (_, i) => `x${i} = ${i}`).join("\n") + "\n");
};
before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "est-outlook-"));
  fs.writeFileSync(path.join(tmp, "g"), "");
  repo = path.join(tmp, "repo");
  fs.mkdirSync(repo);
  g(["init", "-q", "-b", "main"]);
  write("src/a.py", 10); g(["add", "."]); g(["commit", "-q", "-m", "start"]);
  write("src/b.py", 40); g(["add", "."]); g(["commit", "-q", "-m", "b"], "Bob");
  write("src/c.py", 200); g(["add", "."]); g(["commit", "-q", "-m", "c"], "carol");
  write("src/d.py", 20); g(["add", "."]); g(["commit", "-q", "-m", "d"], "Bob");
});
after(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

test("contributors: authors of the counted changes, counted not named", () => {
  const all = execFileSync("git", ["log", "--pretty=%H", "main"], { cwd: repo }).toString().trim().split("\n");
  assert.equal(contributorsOfChanges(repo, all), 3);
  assert.equal(contributorsOfChanges(repo, all.slice(0, 2)), 2, "d by Bob, c by carol");
  assert.equal(contributorsOfChanges(repo, [all[0], all[2]]), 1, "d and b, both by Bob");
  assert.equal(contributorsOfChanges(repo, []), 0);
});

test("the report leads with the client-facing blocks, sizes S to XL", () => {
  const r = runReport(repo, { since: "2026-01-01", until: "2026-02-28", coeff: loadCoefficients(), useTools: false, now: new Date("2026-03-01T00:00:00Z"), toolVersion: "test" });
  const o = r.estimate.outlook;
  assert.equal(o.contributors, 2, "the first commit of the repository has nothing to compare with and is not a change");
  assert.equal(o.window_weeks, 8);
  assert.deepEqual(o.supervisors.map((s) => s.supervisors), [1, 2, 4, 8]);
  const order = ["# AI-MSL project estimate:", "## 1. Project complexity", "## 2. Readiness for AI development", "## 3. Project history, last 2 months", "## 4. Changes in the last 2 months, by size", "## 5. MSL estimate", "## 6. MSL supervisors", "## 7. Notes", "# Detail", "## Estimate: changes landed"];
  const at = order.map((h) => r.md.indexOf(h));
  assert.ok(at.every((x, i) => x >= 0 && (i === 0 || x > at[i - 1])), `block order: ${at}`);
  assert.match(r.md, /\| With MSL \| \*\*[\d,]+ to [\d,]+ h\*\* \| MSL time plus supervisor time \| Estimated \|/);
  assert.doesNotMatch(r.md.split("\n# Detail")[0], /n\/a|not measured:/, "a figure that was not measured is left out");
  assert.match(r.md, /\| Size \| 1 \/ 10 \| 4 code files and 0 test files in 1 directory, 1 language \(Python\) \|/);
  assert.equal(o.complexity.size, 1);
  assert.doesNotMatch(r.md, /\bXS\b/);
  assert.match(r.html, /<h2>6\. MSL supervisors<\/h2>/);
  assert.match(r.html, /<div class="kpis">/, "four cards when the scores are not measured");
  assert.doesNotMatch(r.html, /class="pill">XS/);
  assert.match(r.profile ? JSON.stringify(r.profile) : "", /"msl_estimate_hours":\[\d+,\d+\]/);
});

test("contributors: bots left out, one person with several emails counts once", () => {
  assert.equal(countPeople([
    ["ann@corp.com", "Ann Lee"], ["123+annlee@users.noreply.github.com", "Ann Lee"],
    ["bob@corp.com", "bob"], ["456+bob@users.noreply.github.com", "Robert"],
    ["49699333+dependabot[bot]@users.noreply.github.com", "dependabot[bot]"],
    ["41898282+github-actions[bot]@users.noreply.github.com", "github-actions[bot]"],
    ["cy@corp.com", "Cy"],
  ]), 3);
});

test("scores 1 to 10: working formulas, a missing input leaves the score out", async () => {
  const { summary: S } = await import("../plugin/src/client.js");
  const f = (critical, high, medium, low) => ({ critical, high, medium, low });
  const p = { code_files: 1000, test_files: 500, directories: 100, languages: ["TypeScript"],
    complexity: f(10, 50, 100, 140), coupling: f(0, 30, 30, 40), ownership: f(0, 0, 10, 10),
    debt: { critical: 10, high: 80, total: 600 }, hotspots: { count: 15, of: 100 } };
  assert.deepEqual(S.complexity(p), { score: 7, size: 7, complexity: 7, coupling: 6 });
  assert.deepEqual(S.readiness(p), { score: 7, hotspots: 6, debt: 7, tests: 6, ownership: 10 });
  assert.deepEqual(S.complexity({ ...p, coupling: null }).score, null);
  assert.equal(S.complexity({ code_files: 10 }).size, 1);
  assert.equal(S.complexity({ code_files: 100000 }).size, 10);
  assert.equal(S.months("2026-09-07", "2026-12-06"), "3 months");
  assert.equal(S.months("2026-11-12", "2026-12-11"), "1 month");
  assert.equal(S.months("2026-11-01", "2026-11-20"), null);
});
