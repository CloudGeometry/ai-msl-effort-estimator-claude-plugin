import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { classify, globToRegex, ownModuleRules, probe } from "../plugin/src/size.js";
import { codeFiles, trackedFiles } from "../plugin/src/health/files.js";
import { ownRootsOf } from "../plugin/src/health/jscpd.js";
import { baseEnv } from "./git-env.js";

let tmp, repo;
const env = () => ({ ...baseEnv(), GIT_CONFIG_GLOBAL: path.join(tmp, "empty.gitconfig"), GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "a", GIT_AUTHOR_EMAIL: "a@example.com", GIT_COMMITTER_NAME: "a", GIT_COMMITTER_EMAIL: "a@example.com" });
const g = (args) => execFileSync("git", args, { cwd: repo, env: env(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const write = (rel, text) => {
  fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
  fs.writeFileSync(path.join(repo, rel), text);
};
const lines = (n) => Array.from({ length: n }, (_, i) => `const x${i} = ${i};`).join("\n") + "\n";

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "est-own-"));
  fs.writeFileSync(path.join(tmp, "empty.gitconfig"), "");
  repo = path.join(tmp, "repo");
  fs.mkdirSync(repo);
  g(["init", "-q", "-b", "main"]);
  write(".gitignore", "node_modules\n!packages/node_modules\n");
  write("src/a.js", lines(10));
  g(["add", "."]); g(["commit", "-q", "-m", "base"]);
  write("packages/node_modules/@app/core/index.js", lines(40));
  g(["add", "-f", "."]); g(["commit", "-q", "-m", "own package"]);
  write("node_modules/dep/index.js", lines(500));
  g(["add", "-f", "."]); g(["commit", "-q", "-m", "vendored dependency"]);
});
after(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

test("glob rules match a directory and everything below it", () => {
  assert.ok(globToRegex("packages/node_modules").test("packages/node_modules/@app/core/index.js"));
  assert.ok(globToRegex("test/**/node_modules").test("test/unit/node_modules/x.js"));
  assert.ok(!globToRegex("packages/node_modules").test("packages/node_modules_old/x.js"));
});

test("node_modules stays excluded unless the project re-includes it", () => {
  const own = ownModuleRules(repo);
  assert.equal(own.length, 1);
  assert.equal(classify("packages/node_modules/@app/core/index.js", own), "code");
  assert.equal(classify("node_modules/dep/index.js", own), "skip");
  assert.equal(classify("packages/node_modules/@app/core/index.js"), "skip", "without rules nothing changes");
  assert.equal(classify("packages/node_modules/@app/core/dist/x.js", own), "skip", "other markers still apply");
});

test("changes to own packages are sized, vendored dependencies are not", () => {
  assert.equal(probe(repo, "HEAD~2..HEAD~1", { warn: false }).code_loc, 40);
  assert.equal(probe(repo, "HEAD~1..HEAD", { warn: false }).code_loc, 0);
  const code = codeFiles(repo, trackedFiles(repo));
  assert.ok(code.includes("packages/node_modules/@app/core/index.js"));
  assert.ok(!code.includes("node_modules/dep/index.js"));
});

test("jscpd gets an extra pass only for plain own roots", () => {
  assert.deepEqual(ownRootsOf(["packages/node_modules", "test/**/node_modules", "packages/node_modules/**/docs"]), ["packages/node_modules"]);
});
