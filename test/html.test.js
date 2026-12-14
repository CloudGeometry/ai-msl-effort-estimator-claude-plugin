// report.html: written next to the other files, self-contained (loads nothing),
// links pull requests of a GitHub origin and escapes everything from git.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { runReport, writeReport } from "../plugin/src/commands/report.js";
import { loadCoefficients } from "../plugin/src/estimate.js";
import { webUrl } from "../plugin/src/html.js";
import { baseEnv } from "./git-env.js";

let tmp, repo;
const cfg = () => path.join(tmp, "empty.gitconfig");
const env = (date) => ({ ...baseEnv(), GIT_CONFIG_GLOBAL: cfg(), GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "a", GIT_AUTHOR_EMAIL: "a@example.com", GIT_COMMITTER_NAME: "a", GIT_COMMITTER_EMAIL: "a@example.com",
  GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
const g = (args, date = "2026-02-01T10:00:00Z") => execFileSync("git", args, { cwd: repo, env: env(date), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const write = (rel, n) => {
  fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
  fs.writeFileSync(path.join(repo, rel), Array.from({ length: n }, (_, i) => `x${i} = ${i}`).join("\n") + "\n");
};
const run = () => runReport(repo, { since: "2026-01-01", until: "2026-02-28", coeff: loadCoefficients(), useTools: false, now: new Date("2026-03-01T00:00:00Z"), toolVersion: "test" });

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "est-html-"));
  fs.writeFileSync(cfg(), "");
  repo = path.join(tmp, "repo");
  fs.mkdirSync(repo);
  g(["init", "-q", "-b", "main"]);
  write("src/a.py", 10); g(["add", "."]); g(["commit", "-q", "-m", "start"], "2026-01-10T10:00:00Z");
  write("src/b.py", 40); g(["add", "."]); g(["commit", "-q", "-m", "Add <b>bold</b> & more (#12)"], "2026-02-03T10:00:00Z");
  write("src/c.py", 20); g(["add", "."]); g(["commit", "-q", "-m", "No pull request number"], "2026-02-05T10:00:00Z");
  g(["remote", "add", "origin", "https://github.com/acme/widgets.git"]);
});
after(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

test("report.html is written with the other files", () => {
  const out = path.join(tmp, "out");
  const written = writeReport(out, run()).map((f) => path.basename(f)).sort();
  assert.deepEqual(written, ["msl-profile.json", "msl-profile.md", "report.html", "report.json", "report.md"]);
});

test("the page loads nothing from anywhere", () => {
  const { html } = run();
  assert.match(html, /^<!doctype html>/);
  for (const re of [/<script/i, /\ssrc=/i, /<link/i, /@import/i, /url\(/i, /<img/i, /<iframe/i]) assert.doesNotMatch(html, re);
});

test("pull requests link to the GitHub origin; git text is escaped", () => {
  const { html } = run();
  assert.equal(webUrl(repo), "https://github.com/acme/widgets");
  assert.match(html, /<a href="https:\/\/github\.com\/acme\/widgets\/pull\/12">#12<\/a>/);
  assert.ok(html.includes("Add &lt;b&gt;bold&lt;/b&gt; &amp; more"));
  assert.ok(!html.includes("<b>bold</b>"));
  assert.ok(html.includes("2026-02-03"), "merge date of the change");
  assert.ok(html.includes("No pull request number"));
});

test("the page is the same on every run", () => {
  assert.equal(run().html, run().html);
});
