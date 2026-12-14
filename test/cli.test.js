import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildFixture } from "./parity/build-fixture.js";

const BIN = fileURLToPath(new URL("../plugin/cli/msl-estimate.js", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [BIN, ...args], { encoding: "utf8" });
let repo;

before(() => { repo = buildFixture(); });
after(() => { if (repo) fs.rmSync(repo, { recursive: true, force: true }); });

test("--tshirt prints the band", () => {
  const r = run("--tshirt", "S");
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Full MSL run \(clean\): +2 to 6\.2 h/);
});

test("--json is valid and complete", () => {
  const r = run("--tshirt", "L", "--json");
  const j = JSON.parse(r.stdout);
  assert.equal(j.estimate.tshirt, "L");
  assert.deepEqual(j.estimate.ai_msl_full_run_hours_clean, [3.7, 12.7]);
});

test("bad --tshirt exits 2", () => {
  assert.equal(run("--tshirt", "XL").status, 2);
});

test("repo range sizes the change", () => {
  const r = run(repo, "--range", "HEAD~4..HEAD~3", "--json");
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).size.tshirt, "M");
});

test("period over a window", () => {
  const r = run(repo, "--since", "2026-01-01", "--json");
  assert.equal(JSON.parse(r.stdout).totals.changes, 5);
});

test("--out writes both files", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "est-out-"));
  const r = run(repo, "--since", "2026-01-01", "--out", out);
  assert.equal(r.status, 0);
  assert.ok(fs.existsSync(path.join(out, "estimate.json")));
  assert.ok(fs.existsSync(path.join(out, "estimate.md")));
  fs.rmSync(out, { recursive: true, force: true });
});

test("doctor reports git", () => {
  const r = run("doctor");
  assert.match(r.stdout, /git .*ok/);
});

test("not a repo is a clean error", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "est-norepo-"));
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^error: /);
  fs.rmSync(dir, { recursive: true, force: true });
});
