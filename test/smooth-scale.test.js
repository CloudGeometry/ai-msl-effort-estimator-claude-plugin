// Hours grow smoothly with code lines: no jumps at the size borders, the
// calibrated band values at the anchors, nothing extrapolated past the last one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate, loadCoefficients } from "../plugin/src/estimate.js";
import { tshirt } from "../plugin/src/size.js";

const coeff = loadCoefficients();
const at = (n) => estimate(tshirt(n, coeff), n, coeff);
const full = (n) => at(n).ai_msl_full_run_hours_clean;

test("at each anchor the hours equal the calibrated band", () => {
  for (const [lines, lo, hi] of coeff.full_run_model.impl_anchors.points) {
    const size = tshirt(lines, coeff);
    assert.deepEqual(at(lines).ai_msl_actual_agent_compute_hours, [lo, hi], `${lines} lines`);
    assert.deepEqual(full(lines), coeff.full_run_model.full_run_hours_by_tshirt[size], `${lines} lines`);
  }
});

test("more lines never give fewer hours", () => {
  let prev = [0, 0];
  for (let n = 1; n <= 5000; n++) {
    const h = at(n).ai_msl_actual_agent_compute_hours;
    assert.ok(h[0] >= prev[0] && h[1] >= prev[1], `${n} lines: ${h} after ${prev}`);
    prev = h;
  }
});

test("no jump at the size borders", () => {
  for (const [a, b] of [[29, 31], [149, 151], [999, 1001]]) {
    assert.notEqual(tshirt(a, coeff), tshirt(b, coeff));
    for (const i of [0, 1]) assert.ok(Math.abs(full(b)[i] - full(a)[i]) < 0.2, `${a}/${b}: ${full(a)} vs ${full(b)}`);
  }
});

test("expected full runs", () => {
  const expected = {
    29: [1.9, 5.8], 31: [1.9, 5.8], 149: [2.3, 7.3], 151: [2.3, 7.4], 934: [3.2, 10.8],
    994: [3.3, 11.0], 1037: [3.3, 11.1], 1819: [3.6, 12.5], 5616: [3.7, 12.7],
  };
  for (const [n, exp] of Object.entries(expected)) assert.deepEqual(full(Number(n)), exp, `${n} lines`);
});

test("past the last anchor the hours hold and the change is flagged", () => {
  assert.equal(at(2000).outside_calibration, false);
  assert.equal(at(5616).outside_calibration, true);
  assert.deepEqual(full(50000), full(2000));
  assert.equal(at(10).outside_calibration, false);
  assert.deepEqual(full(1), full(15));
});

test("a size label alone still gives the band value", () => {
  const e = estimate("M", null, coeff);
  assert.deepEqual(e.ai_msl_full_run_hours_clean, [2.7, 8.7]);
  assert.equal(e.outside_calibration, false);
});
