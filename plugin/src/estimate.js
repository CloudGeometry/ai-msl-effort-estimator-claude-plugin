// Size -> effort ranges. Pure lookup over the calibrated coefficients.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export const DEFAULT_COEFF = fileURLToPath(new URL("../data/coefficients.json", import.meta.url));

export function loadCoefficients(file = DEFAULT_COEFF) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

// One decimal, rounded on the exact binary value (same result as Python round(x, 1)
// for the sums used here).
export const round1 = (x) => Number(x.toFixed(1));

export const DISCLAIMER = "Provisional ranges from a small set of measured runs " +
  "(clean full-run model, failed retries excluded). Not a quote.";

const round2 = (x) => Number(x.toFixed(2));

// Implementation hours by code lines: linear in ln(lines) between the anchors in
// coefficients (one per size band, at the log-midpoint of its line range), so the
// estimate grows smoothly instead of jumping at 30, 150 and 1000 lines. Above the
// last anchor the value holds and the change is outside the calibrated range.
export function implCompute(lines, anchors) {
  const first = anchors[0], last = anchors[anchors.length - 1];
  if (lines <= first[0]) return { hours: [first[1], first[2]], outside: false };
  if (lines >= last[0]) return { hours: [last[1], last[2]], outside: lines > last[0] };
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x0, a0, b0] = anchors[i], [x1, a1, b1] = anchors[i + 1];
    if (lines <= x1) {
      const t = Math.log(lines / x0) / Math.log(x1 / x0);
      return { hours: [a0 + t * (a1 - a0), b0 + t * (b1 - b0)], outside: false };
    }
  }
  return { hours: [last[1], last[2]], outside: false };
}

// codeLoc given: hours follow the line count. Only a size label given: the band value.
export function estimate(size, codeLoc = null, coeff = loadCoefficients()) {
  const b = coeff.bands_by_tshirt[size];
  if (!b) throw new Error(`unknown size '${size}' (expected XS, S, M or L)`);
  const frm = coeff.full_run_model;
  const anchors = frm && frm.impl_anchors && frm.impl_anchors.points;
  let impl = b.actual_agent_compute_h, outside = false;
  if (anchors && codeLoc != null) {
    const r = implCompute(codeLoc, anchors);
    impl = r.hours;
    outside = r.outside;
  }
  let fullRun = null;
  if (frm) {
    const fp = frm.fixed_pipeline_hours;
    fullRun = [round1(fp[0] + impl[0]), round1(fp[1] + impl[1])];
  }
  return {
    tshirt: size,
    code_loc: codeLoc,
    outside_calibration: outside,
    ai_msl_full_run_hours_clean: fullRun,
    ai_msl_actual_agent_compute_hours: [round2(impl[0]), round2(impl[1])],
    ai_msl_calendar_days: b.calendar_days,
    typical_tasks: b.tasks,
    human_team_days_with_ai: coeff.human_team_reference_days[size],
    confidence: size === "M" ? "low" : "provisional",
    disclaimer: DISCLAIMER,
  };
}

export const rng = (x) => (x[0] !== x[1] ? `${x[0]} to ${x[1]}` : String(x[0]));
