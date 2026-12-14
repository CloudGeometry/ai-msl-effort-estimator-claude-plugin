import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { classify, probe } from "../plugin/src/size.js";
import { mainline, isShallow } from "../plugin/src/git.js";
import { runReport } from "../plugin/src/commands/report.js";
import { loadCoefficients } from "../plugin/src/estimate.js";
import { baseEnv } from "./git-env.js";

let tmp, repo, shallow;
const cfg = () => path.join(tmp, "empty.gitconfig");
const env = () => ({ ...baseEnv(), GIT_CONFIG_GLOBAL: cfg(), GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "a", GIT_AUTHOR_EMAIL: "a@example.com", GIT_COMMITTER_NAME: "a", GIT_COMMITTER_EMAIL: "a@example.com",
  GIT_AUTHOR_DATE: "2026-02-01T10:00:00Z", GIT_COMMITTER_DATE: "2026-02-01T10:00:00Z" });
const g = (cwd, args) => execFileSync("git", args, { cwd, env: env(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const write = (rel, n) => {
  fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
  fs.writeFileSync(path.join(repo, rel), Array.from({ length: n }, (_, i) => `x${i} = ${i}`).join("\n") + "\n");
};

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "est-line-"));
  fs.writeFileSync(cfg(), "");
  repo = path.join(tmp, "repo");
  fs.mkdirSync(repo);
  g(repo, ["init", "-q", "-b", "main"]);
  write("src/a.py", 40); g(repo, ["add", "."]); g(repo, ["commit", "-q", "-m", "one"]);
  write("src/b.py", 40); g(repo, ["add", "."]); g(repo, ["commit", "-q", "-m", "two"]);
  g(repo, ["checkout", "-q", "-b", "feature"]);
  write("src/c.py", 40); g(repo, ["add", "."]); g(repo, ["commit", "-q", "-m", "feature work"]);
  shallow = path.join(tmp, "shallow");
  g(tmp, ["clone", "-q", "--depth", "1", "--branch", "main", `file://${repo.replace(/\\/g, "/")}`, shallow]);
});
after(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

test("directory markers match at the repository root", () => {
  assert.equal(classify("tests/helpers.py"), "test");
  assert.equal(classify("test/helpers.js"), "test");
  assert.equal(classify("dist/app.js"), "skip");
  assert.equal(classify("build/out.js"), "skip");
  assert.equal(classify("src/app.js"), "code");
  assert.equal(classify("distance/calc.py"), "code");
});

test("the main line is used even when a feature branch is checked out", () => {
  assert.equal(mainline(repo), "main");
  const r = runReport(repo, { since: "2026-01-01", coeff: loadCoefficients(), useTools: false, now: new Date("2026-03-01T00:00:00Z") });
  assert.equal(r.estimate.ref, "main");
  // root commit has no parent and is skipped; the feature commit must not be counted
  assert.equal(r.estimate.totals.changes, 1, "the feature commit is not counted");
  const onHead = runReport(repo, { since: "2026-01-01", ref: "HEAD", coeff: loadCoefficients(), useTools: false, now: new Date("2026-03-01T00:00:00Z") });
  assert.equal(onHead.estimate.totals.changes, 2, "an explicit ref still wins");
  assert.match(r.md, /Line of history: main/);
});

test("a shallow clone is detected and reported", () => {
  assert.equal(isShallow(repo), false);
  assert.equal(isShallow(shallow), true);
  const r = runReport(shallow, { since: "2026-01-01", coeff: loadCoefficients(), useTools: false, now: new Date("2026-03-01T00:00:00Z") });
  assert.equal(r.warnings.length, 1);
  assert.match(r.md, /WARNING: This is a shallow clone/);
});

test("merge warning looks at where a range ends, not at HEAD as such", () => {
  // repo has a feature branch checked out
  assert.equal(probe(repo, "HEAD~1..HEAD").sizing_warning, null, "a feature-branch commit is not a merged branch");
  assert.equal(probe(repo, "main..feature").sizing_warning, null, "main as the base is the normal branch slice");
  assert.match(probe(repo, "main~1..main").sizing_warning, /ends on the main line/);
});
