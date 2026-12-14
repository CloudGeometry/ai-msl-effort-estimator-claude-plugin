// report keeps its results out of `git status`: an --out directory inside a git
// work tree is added once to that clone's .git/info/exclude, and no tracked file
// changes. --no-exclude and an --out outside any repository write nothing.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildFixture } from "./parity/build-fixture.js";

const BIN = fileURLToPath(new URL("../plugin/cli/msl-estimate.js", import.meta.url));
let repo, outside;

const report = (out, ...extra) => {
  const r = spawnSync(process.execPath, [BIN, "report", repo, "--range", "HEAD~4..HEAD~3", "--no-tools", "--out", out, "-q", ...extra], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r;
};
const exclude = () => {
  try { return fs.readFileSync(path.join(repo, ".git", "info", "exclude"), "utf8"); } catch { return ""; }
};
const status = () => execFileSync("git", ["-C", repo, "status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" });

before(() => {
  repo = buildFixture();
  outside = fs.mkdtempSync(path.join(os.tmpdir(), "est-excl-"));
});
after(() => {
  for (const d of [repo, outside]) if (d) fs.rmSync(d, { recursive: true, force: true });
});

test("results inside the repository are excluded once and stay out of git status", () => {
  const before = status();
  const r = report(path.join(repo, "msl-estimate-out"));
  assert.match(r.stderr, /added \/msl-estimate-out\/ to this clone's \.git\/info\/exclude/);
  report(path.join(repo, "msl-estimate-out"));
  const lines = exclude().split(/\r?\n/).filter((l) => l === "/msl-estimate-out/");
  assert.equal(lines.length, 1, "the line is not duplicated by a second run");
  assert.equal(status(), before, "git status is unchanged and no tracked file changed");
});

test("a nested --out directory is excluded by its path from the root", () => {
  report(path.join(repo, "reports", "q3"));
  assert.ok(exclude().split(/\r?\n/).includes("/reports/q3/"));
});

test("--no-exclude leaves the exclude file alone", () => {
  const was = exclude();
  const r = report(path.join(repo, "kept-out"), "--no-exclude");
  assert.doesNotMatch(r.stderr, /info\/exclude/);
  assert.equal(exclude(), was);
  assert.match(status(), /kept-out\//);
});

test("an --out in another repository names that repository, not this clone", () => {
  const other = fs.mkdtempSync(path.join(os.tmpdir(), "est-other-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: other });
    const r = report(path.join(other, "results"));
    const root = fs.realpathSync(other);
    assert.ok(r.stderr.includes(`added /results/ to the .git/info/exclude of ${root} (the repository that holds the output folder, not the one analysed)`), r.stderr);
    assert.doesNotMatch(r.stderr, /this clone/);
    assert.ok(fs.readFileSync(path.join(other, ".git", "info", "exclude"), "utf8").split(/\r?\n/).includes("/results/"));
  } finally { fs.rmSync(other, { recursive: true, force: true }); }
});

test("an --out outside any repository writes no exclude line", () => {
  const was = exclude();
  const r = report(path.join(outside, "out"));
  assert.doesNotMatch(r.stderr, /info\/exclude/);
  assert.equal(exclude(), was);
  assert.ok(fs.existsSync(path.join(outside, "out", "report.html")));
});

test("blank CRLF lines in .gitignore do not count as ignoring the directory", () => {
  // a Windows checkout with core.autocrlf: a blank CRLF line matches a directory query
  fs.writeFileSync(path.join(repo, ".gitignore"), "# build output\r\n\r\nnode_modules/\r\n");
  report(path.join(repo, "after-blank"));
  assert.ok(exclude().split(/\r?\n/).includes("/after-blank/"));
  assert.doesNotMatch(status(), /after-blank/);
});

test("a directory the repository already ignores is not added again", () => {
  fs.writeFileSync(path.join(repo, ".gitignore"), "ignored-out/\n");
  const was = exclude();
  report(path.join(repo, "ignored-out"));
  assert.equal(exclude(), was);
});
