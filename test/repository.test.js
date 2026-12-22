// Where the analyzed history comes from: doctor <repo> says whether the clone is
// shallow, and the report names the origin (never its credentials) and the date
// of the last commit on the main line, with a warning when that is old.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { displayOrigin, repoInfo, staleWarning } from "../plugin/src/git.js";
import { runReport, writeReport } from "../plugin/src/commands/report.js";
import { loadCoefficients } from "../plugin/src/estimate.js";
import { renderTemplate } from "../plugin/src/html.js";
import { baseEnv } from "./git-env.js";

const BIN = fileURLToPath(new URL("../plugin/cli/msl-estimate.js", import.meta.url));
const TOKEN = "YOUR_TOKEN_DO_NOT_PRINT";
const ORIGIN_WITH_TOKEN = "https://x-access-token:YOUR_TOKEN_DO_NOT_PRINT@github.com/acme/widgets.git";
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
const report = (now) => runReport(repo, { since: "2026-01-01", coeff: loadCoefficients(), useTools: false, now: new Date(now), toolVersion: "test" });

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "est-repo-"));
  fs.writeFileSync(cfg(), "");
  repo = path.join(tmp, "repo");
  fs.mkdirSync(repo);
  g(repo, ["init", "-q", "-b", "main"]);
  write("src/a.py", 40); g(repo, ["add", "."]); g(repo, ["commit", "-q", "-m", "one"]);
  write("src/b.py", 40); g(repo, ["add", "."]); g(repo, ["commit", "-q", "-m", "two"]);
  shallow = path.join(tmp, "shallow");
  g(tmp, ["clone", "-q", "--depth", "1", "--branch", "main", `file://${repo.replace(/\\/g, "/")}`, shallow]);
  g(repo, ["remote", "add", "origin", ORIGIN_WITH_TOKEN]);
});
after(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

test("origin is shown without user, password, token or query", () => {
  assert.equal(displayOrigin(ORIGIN_WITH_TOKEN), "github.com/acme/widgets");
  assert.equal(displayOrigin("git@github.com:acme/widgets.git"), "github.com/acme/widgets");
  assert.equal(displayOrigin("https://user:secret@gitlab.example.com/group/sub/repo.git?private_token=x"), "gitlab.example.com/group/sub/repo");
  assert.equal(displayOrigin("ssh://git@host.example.com:2222/team/repo.git"), "host.example.com/team/repo");
  assert.equal(displayOrigin("git@gitlab.example.com:team/repo.git"), "gitlab.example.com/team/repo");
  assert.equal(displayOrigin("http://local_proxy@127.0.0.1:41234/git/acme/widgets"), "acme/widgets", "a local proxy shows as owner/repo");
  assert.equal(displayOrigin("/srv/git/widgets.git"), "widgets");
  assert.equal(displayOrigin("C:\\repos\\widgets"), "widgets");
  assert.equal(displayOrigin(""), null);
});

test("repository info: origin, main line, last commit, shallow", () => {
  assert.deepEqual(repoInfo(repo), { git_repository: true, origin: "github.com/acme/widgets", line: "main", last_commit: "2026-02-01", shallow: false });
  assert.equal(repoInfo(shallow).shallow, true);
  assert.equal(repoInfo(tmp).git_repository, false, "a folder that is not a repository says so");
});

test("an old last commit gives a warning, a recent one does not", () => {
  const info = { line: "main", last_commit: "2026-02-01" };
  assert.equal(staleWarning(info, new Date("2026-03-03T00:00:00Z")), null, "30 days is not stale");
  assert.match(staleWarning(info, new Date("2026-03-04T00:00:00Z")), /last commit on main is from 2026-02-01, 31 days ago.*fork or an old clone/);
  assert.equal(staleWarning({ line: "main", last_commit: null }), null);
});

test("the report names origin and last commit in md, json and html, never the token", () => {
  const r = report("2026-06-01T00:00:00Z");
  assert.match(r.md, /Repository: origin github\.com\/acme\/widgets; last commit on main: 2026-02-01\./);
  assert.match(r.md, /WARNING: The last commit on main is from 2026-02-01/);
  const page = renderTemplate(r.html);
  assert.match(page, /origin github\.com\/acme\/widgets, last commit 2026-02-01/);
  assert.match(page, /<b>Warning\.<\/b> The last commit on main is from 2026-02-01/);
  const out = path.join(tmp, "out");
  writeReport(out, r);
  const json = JSON.parse(fs.readFileSync(path.join(out, "report.json"), "utf8"));
  assert.deepEqual(json.repository, { git_repository: true, origin: "github.com/acme/widgets", line: "main", last_commit: "2026-02-01", shallow: false });
  for (const f of fs.readdirSync(out)) assert.ok(!fs.readFileSync(path.join(out, f), "utf8").includes(TOKEN), `${f} must not hold the token`);
  const profile = fs.readFileSync(path.join(out, "msl-profile.json"), "utf8");
  assert.ok(!profile.includes("acme") && !profile.includes("widgets"), "the shareable profile does not name the origin");
});

test("a recent main line gives no stale warning", () => {
  const r = report("2026-02-15T00:00:00Z");
  assert.equal(r.warnings.length, 0);
});

test("doctor <repo> --json reports a shallow clone and the install commands", () => {
  const r = spawnSync(process.execPath, [BIN, "doctor", shallow, "--json"], { encoding: "utf8" });
  const j = JSON.parse(r.stdout);
  assert.equal(j.repository.git_repository, true);
  assert.equal(j.repository.shallow, true);
  assert.ok(j.warnings.some((w) => /shallow clone/.test(w)));
  for (const t of j.tools) assert.equal(t.install === null, t.found, `${t.name}: an install command exactly when missing`);
  const full = JSON.parse(spawnSync(process.execPath, [BIN, "doctor", repo, "--json"], { encoding: "utf8" }).stdout);
  assert.equal(full.repository.shallow, false);
  assert.ok(!JSON.stringify(full).includes(TOKEN));
});

test("doctor <repo> in text says shallow clone or full history", () => {
  const r = spawnSync(process.execPath, [BIN, "doctor", shallow], { encoding: "utf8" });
  assert.match(r.stdout, /Repository: origin .*; shallow clone\./);
  assert.match(r.stdout, /WARNING: This is a shallow clone/);
});
