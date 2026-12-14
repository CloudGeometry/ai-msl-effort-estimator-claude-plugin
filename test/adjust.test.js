import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { changeRiskOf, multiplierFor, adjustPeriod } from "../plugin/src/adjust.js";
import { loadCoefficients } from "../plugin/src/estimate.js";
import { buildFixture } from "./parity/build-fixture.js";
import { HEALTH_RECIPE } from "./parity/health-recipe.js";

const coeff = loadCoefficients();
const BIN = fileURLToPath(new URL("../plugin/cli/msl-estimate.js", import.meta.url));
let repo;
before(() => { repo = buildFixture(HEALTH_RECIPE); });
after(() => { if (repo) fs.rmSync(repo, { recursive: true, force: true }); });

test("touched-code score is weighted by lines added", () => {
  const scores = new Map([["a", 80], ["b", 20]]);
  assert.equal(changeRiskOf([["a/x.py", 30], ["b/y.py", 10]], scores), 65);
  assert.equal(changeRiskOf([["c/z.py", 10]], scores), null);
});

test("multiplier by band, shrunk by confidence", () => {
  assert.deepEqual(multiplierFor(90, "high", coeff), { band: "critical", multiplier: 1.05 });
  assert.deepEqual(multiplierFor(90, "low", coeff), { band: "critical", multiplier: 1.025 });
  assert.deepEqual(multiplierFor(10, "high", coeff), { band: "low", multiplier: 0.97 });
  assert.deepEqual(multiplierFor(null, "high", coeff), { band: "unknown", multiplier: 1 });
});

test("calibrated multipliers stay within the measured effect", () => {
  for (const [band, m] of Object.entries(coeff.health_adjustment.multiplier_by_band)) {
    assert.ok(m >= 0.95 && m <= 1.06, `${band} multiplier ${m} outside the measured range`);
  }
});

test("period adjustment scales implementation hours only", () => {
  const period = {
    changes: [{ commit: "x", subject: "s", tshirt: "S", code_loc: 50, full_run_h: [2, 6.2], agent_compute_h: [0.3, 1.5], calendar_days: [1, 3], files: [["a/x.py", 50]] }],
    totals: { changes: 1, by_size: { S: 1 }, full_run_h: [2, 6.2], agent_compute_h: [0.3, 1.5], calendar_days_sequential: [1, 3] },
  };
  const health = { confidence: { level: "high" }, directories: [{ path: "a", debt_score: 90 }] };
  const adj = adjustPeriod(period, health, coeff);
  // critical, high confidence: 1.05 on implementation [0.3, 1.5]; fixed part unchanged
  assert.deepEqual(adj.changes[0].adjusted_agent_compute_h, [0.3, 1.6]);
  assert.deepEqual(adj.changes[0].adjusted_full_run_h, [2, 6.3]);
  assert.equal(adj.changes[0].adjusted_calendar_days, undefined, "calendar days are not adjusted");
  assert.equal(adj.changes[0].files, undefined, "file paths are not carried into the result");
  assert.deepEqual(adj.totals.adjusted_full_run_h, [2, 6.3]);
});

test("report command writes the report files", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "est-rep-"));
  const r = spawnSync(process.execPath, [BIN, "report", repo, "--since", "2026-01-01", "--out", out, "--no-tools", "-q"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Adjusted for code health/);
  const j = JSON.parse(fs.readFileSync(path.join(out, "report.json"), "utf8"));
  assert.equal(j.estimate.mode, "window");
  assert.equal(j.health.confidence.level, "low");
  fs.rmSync(out, { recursive: true, force: true });
});
