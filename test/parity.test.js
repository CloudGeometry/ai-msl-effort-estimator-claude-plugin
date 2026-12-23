// Parity: this tool must give the same numbers as the reference implementation.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildFixture, RECIPE } from "./parity/build-fixture.js";
import { probe, tshirt, classify } from "../plugin/src/size.js";
import { sizeLabel } from "../plugin/src/outlook.js";
import { estimate, loadCoefficients } from "../plugin/src/estimate.js";
import { estimatePeriod } from "../plugin/src/period.js";

const EXPECTED = JSON.parse(fs.readFileSync(new URL("./parity/expected.json", import.meta.url), "utf8"));
const coeff = loadCoefficients();
let repo;

before(() => { repo = buildFixture(); });
after(() => { if (repo) fs.rmSync(repo, { recursive: true, force: true }); });

test("size thresholds", () => {
  for (const [loc, size] of Object.entries(EXPECTED.tshirt_by_loc)) {
    assert.equal(tshirt(Number(loc), coeff), size, `loc ${loc}`);
  }
});

test("estimate per size", () => {
  for (const [size, exp] of Object.entries(EXPECTED.estimate_by_size)) {
    const { disclaimer, ...got } = estimate(size, null, coeff);
    assert.ok(disclaimer);
    assert.deepEqual(got, exp, size);
  }
});

test("estimate by code lines, on a grid across all sizes", () => {
  for (const [loc, exp] of Object.entries(EXPECTED.estimate_by_loc)) {
    const n = Number(loc);
    const { disclaimer, ...got } = estimate(tshirt(n, coeff), n, coeff);
    assert.ok(disclaimer);
    assert.deepEqual(got, exp, `loc ${loc}`);
  }
});

test("probe on fixture ranges", () => {
  for (const range of RECIPE.probes) {
    const { repo: _r, sizing_warning, ...got } = probe(repo, range, { coeff });
    got.has_warning = Boolean(sizing_warning);
    assert.deepEqual(got, EXPECTED.probes[range], range);
  }
});

test("period totals and per-change rows", () => {
  for (const per of EXPECTED.periods) {
    const res = estimatePeriod(repo, per.since, per.until, coeff);
    for (const c of res.changes) delete c.commit;
    assert.deepEqual(res, per.result, `since ${per.since}`);
  }
});

// The same cases are checked by the website (v1) against its own copy of the rules.
test("shared cases with the website: classes, sizes and hours", () => {
  const cases = JSON.parse(fs.readFileSync(new URL("./parity/shared-cases.json", import.meta.url), "utf8"));
  for (const [p, klass] of Object.entries(cases.classify)) assert.equal(classify(p), klass, p);
  for (const c of cases.hours) {
    const s = tshirt(c.code_lines, coeff);
    const e = estimate(s, c.code_lines, coeff);
    assert.equal(sizeLabel(s), c.size, `${c.code_lines} lines`);
    assert.deepEqual(e.ai_msl_full_run_hours_clean, c.full_run_h, `${c.code_lines} lines`);
    assert.equal(e.outside_calibration, c.outside, `${c.code_lines} lines`);
  }
});

// The client summary: src/summary.cjs here is the same file as web/summary.js on the
// website; both render these cases to exactly this HTML and Markdown.
test("shared summary cases: the same blocks, scores and words as the website", async () => {
  const { createRequire } = await import("node:module");
  const S = createRequire(import.meta.url)("../plugin/src/summary.cjs");
  const fs = await import("node:fs");
  const all = JSON.parse(fs.readFileSync(new URL("./parity/summary-cases.json", import.meta.url), "utf8"));
  for (const [k, d] of Object.entries(all.cases)) {
    assert.equal(S.html(d), all.expected[k].html, `${k} html`);
    assert.equal(S.md(d), all.expected[k].md, `${k} md`);
    assert.deepEqual(S.complexity(d.profile), all.expected[k].complexity, `${k} complexity`);
    assert.deepEqual(S.readiness(d.profile), all.expected[k].readiness, `${k} readiness`);
  }
});

test("a range whose ends are equal is shown as one figure", async () => {
  const { createRequire } = await import("node:module");
  const S = createRequire(import.meta.url)("../plugin/src/summary.cjs");
  const fs = await import("node:fs");
  const all = JSON.parse(fs.readFileSync(new URL("./parity/summary-cases.json", import.meta.url), "utf8"));
  const d = structuredClone(Object.values(all.cases)[0]);
  d.msl.range = [2, 2.2]; d.msl.full = [2, 2];
  d.supervisors = d.supervisors.map((s) => ({ ...s, hours: [2, 2] }));
  for (const text of [S.md(d), S.html(d)]) {
    assert.doesNotMatch(text, /\b(\d[\d,]*) to \1\b/);
    assert.match(text, /\b2 hours\b|\b2 h\b|>2</);
  }
  const { fmtRange } = await import("../plugin/src/outlook.js");
  assert.equal(fmtRange([2, 2.4]), "2");
  assert.equal(fmtRange([2, 3]), "2 to 3");
});

test("the cost: the hours range times the rate, shown only when given; the rate is never shown", async () => {
  const { createRequire } = await import("node:module");
  const S = createRequire(import.meta.url)("../plugin/src/summary.cjs");
  const fs = await import("node:fs");
  const all = JSON.parse(fs.readFileSync(new URL("./parity/summary-cases.json", import.meta.url), "utf8"));
  const base = Object.values(all.cases)[0];
  assert.doesNotMatch(S.md(base) + S.html(base), /\$\d/, "no cost without msl.cost");
  const d = structuredClone(base);
  d.msl.range = [139, 166]; d.msl.cost = [5560, 6640];
  for (const text of [S.md(d), S.html(d)]) {
    assert.match(text, /\$5,560 to \$6,640/);
    assert.match(text, /139 to 166 hours at Pro Plan pricing/);
    assert.doesNotMatch(text, /\$40|an hour/);
  }
  const { outlook, OUTLOOK } = await import("../plugin/src/outlook.js");
  const o = outlook({ changes: [{ full_run_h: [100, 144], tshirt: "S", code_loc: 50 }], totals: { full_run_h: [100, 144] }, since: "2026-01-01", until: "2026-01-31" });
  assert.equal(OUTLOOK.RATE_USD, 40);
  assert.deepEqual(o.msl_cost_usd, o.msl_estimate.range_h.map((h) => h * 40));
  assert.ok(!("rate_usd_per_hour" in o), "report.json does not carry the rate");
});

test("supervisor bars share one scale: no bar wider than its cell, the team's included", async () => {
  const { createRequire } = await import("node:module");
  const S = createRequire(import.meta.url)("../plugin/src/summary.cjs");
  const all = JSON.parse(fs.readFileSync(new URL("./parity/summary-cases.json", import.meta.url), "utf8"));
  const d = structuredClone(Object.values(all.cases)[0]);
  // A short window: the team took 4 weeks, every supervisor row is 0.1 week.
  d.team.weeks = 4;
  d.supervisors = d.supervisors.map((x) => ({ ...x, weeks: [0.1, 0.1] }));
  const widths = [...S.html(d).matchAll(/<i (?:class="team" )?style="width:(\d+)%"><\/i>/g)].map((m) => +m[1]);
  assert.ok(widths.length >= 2, "bars found");
  assert.ok(widths.every((w) => w <= 100), `widths ${widths}`);
  assert.equal(widths[widths.length - 1], 100, "the team, the longest, is full width");
});
