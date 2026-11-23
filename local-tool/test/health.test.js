import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildFixture } from "./parity/build-fixture.js";
import { analyzeHealth } from "../src/health/analyze.js";
import { detectTools } from "../src/tools.js";
import {
  changeRisk, systemChangeRisk, crsBand, compositeRisk, testGapScore,
  humanInterventionIndex, surfaceComplexity, debtSeverity,
} from "../src/health/score.js";

const branchy = (name, n) => {
  let s = `def ${name}(x):\n`;
  for (let i = 0; i < n; i++) s += `    if x == ${i}:\n        return ${i}\n`;
  return s + "    return -1\n";
};

export const HEALTH_RECIPE = {
  ops: [
    { op: "commit", date: "2026-03-01T10:00:00Z", author: "a1", msg: "start",
      files: { "core/engine.py": branchy("run", 30), "core/util.py": branchy("helper", 2), "ui/view.py": branchy("view", 3), "README.md": 3 } },
    ...Array.from({ length: 8 }, (_, i) => ({
      op: "commit", date: `2026-0${4 + Math.floor(i / 4)}-${10 + i}T10:00:00Z`, author: `a${(i % 4) + 1}`, msg: `engine change ${i}`,
      files: { "core/engine.py": branchy("run", 31 + i), "core/util.py": branchy("helper", 3 + i) },
    })),
    { op: "commit", date: "2026-06-01T10:00:00Z", author: "a1", msg: "view tweak", files: { "ui/view.py": branchy("view", 4) } },
    { op: "commit", date: "2026-06-02T10:00:00Z", author: "a1", msg: "tests", files: { "tests/test_engine.py": "def test_x():\n    assert True\n" } },
  ],
};

const NOW = "2026-07-01T00:00:00Z";
let repo;
before(() => { repo = buildFixture(HEALTH_RECIPE); });
after(() => { if (repo) fs.rmSync(repo, { recursive: true, force: true }); });

test("rank and weight redistribution", () => {
  const rows = [
    { path: "a", loc: 100, raw: { churn: 10, complexity: 0, coupling: 0, ownership: 0, duplication: 0, size: 100 } },
    { path: "b", loc: 300, raw: { churn: 1, complexity: 0, coupling: 0, ownership: 0, duplication: 0, size: 300 } },
  ];
  const r = changeRisk(rows, new Set(["churn", "size", "complexity"]));
  assert.deepEqual(r.scored, ["churn", "size"]); // complexity measured but flat
  assert.equal(r.scored_weight, 0.35);
  assert.equal(r.rows[0].change_risk_score, Math.round((0.30 * 100 + 0.05 * 0) / 0.35));
  assert.equal(r.rows[1].change_risk_score, Math.round((0.30 * 0 + 0.05 * 100) / 0.35));
  assert.equal(systemChangeRisk(r.rows), Math.floor((100 * 86 + 300 * 14) / 400 + 0.5));
});

test("no variance gives no score, never zero", () => {
  const rows = [{ path: "a", loc: 1, raw: { churn: 1 } }, { path: "b", loc: 1, raw: { churn: 1 } }];
  const r = changeRisk(rows, new Set(["churn"]));
  assert.equal(r.rows[0].change_risk_score, null);
  assert.equal(r.rows[0].interpretation, "unknown");
  assert.equal(systemChangeRisk(r.rows), null);
});

test("bands", () => {
  assert.equal(crsBand(30), "low");
  assert.equal(crsBand(31), "moderate");
  assert.equal(crsBand(70), "elevated");
  assert.equal(crsBand(85), "high");
  assert.equal(crsBand(86), "critical");
});

test("composite risk with CRS floor", () => {
  const c = compositeRisk({ change_risk: 75, test_gap: 0, security: null, api_exposure: null, integrations: null }, "high");
  assert.equal(c.composite_risk, Math.round(((0.40 * 75) / 0.65) * 10) / 10);
  assert.equal(c.risk_level, "high");
  assert.equal(c.risk_level_basis, "crs_floor");
});

test("test gap table", () => {
  assert.deepEqual(testGapScore(null, false), { score: 100, basis: "no_tests" });
  assert.deepEqual(testGapScore(85, null), { score: 0, basis: "measured" });
  assert.deepEqual(testGapScore(45, null), { score: 50, basis: "measured" });
  assert.deepEqual(testGapScore(null, null), { score: null, basis: "unmeasured" });
});

test("HII over measured terms", () => {
  const h = humanInterventionIndex({ complexity: 60, risk: 40, coverageLabelMean: null });
  assert.equal(h.value, 50);
  assert.equal(h.band, "moderate");
  assert.deepEqual(h.degraded, ["coverage_gap"]);
  assert.equal(humanInterventionIndex({ complexity: 100, risk: 100, coverageLabelMean: 20 }).band, "high");
  assert.equal(surfaceComplexity({ totalLoc: 40000, fileCount: null, changeRisk: 50 }), (0.25 * 100 + 0.20 * 50) / 0.45);
});

test("debt thresholds", () => {
  assert.equal(debtSeverity("complexity", 51), "critical");
  assert.equal(debtSeverity("complexity", 10), null);
  assert.equal(debtSeverity("ownership", 15), "high");
  assert.equal(debtSeverity("coupling", 30), "low");
});

test("analysis without external tools: git only, low confidence", () => {
  const h = analyzeHealth(repo, { useTools: false, now: NOW });
  assert.equal(h.confidence.level, "low");
  assert.equal(h.confidence.method, "fallback");
  assert.deepEqual(h.tools_used, []);
  assert.equal(h.size.size_source, "line-count");
  assert.equal(h.size.code_files, 3);
  assert.equal(h.history.contributors_12mo, 4);
  const core = h.directories.find((d) => d.path === "core");
  const ui = h.directories.find((d) => d.path === "ui");
  assert.ok(core.change_risk_score > ui.change_risk_score, "the busy directory scores higher");
  assert.ok(h.confidence.crs_dimensions_unscored.some((d) => d.startsWith("complexity")));
});

test("analysis with tools present raises confidence", { skip: !detectTools().find((t) => t.name === "lizard" && t.found) }, () => {
  const h = analyzeHealth(repo, { now: NOW });
  assert.ok(h.tools_used.includes("lizard"));
  assert.notEqual(h.confidence.level, "low");
  assert.ok(h.debt.complexity && h.debt.complexity.high >= 1, "the 30-branch function is a high complexity item");
});
