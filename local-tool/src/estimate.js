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

export function estimate(size, codeLoc = null, coeff = loadCoefficients()) {
  const b = coeff.bands_by_tshirt[size];
  if (!b) throw new Error(`unknown size '${size}' (expected XS, S, M or L)`);
  let fullRun = null;
  const frm = coeff.full_run_model;
  if (frm) {
    const fp = frm.fixed_pipeline_hours;
    const ic = frm.impl_compute_hours_by_tshirt[size];
    fullRun = [round1(fp[0] + ic[0]), round1(fp[1] + ic[1])];
  }
  return {
    tshirt: size,
    code_loc: codeLoc,
    ai_msl_full_run_hours_clean: fullRun,
    ai_msl_actual_agent_compute_hours: b.actual_agent_compute_h,
    ai_msl_calendar_days: b.calendar_days,
    typical_tasks: b.tasks,
    human_team_days_with_ai: coeff.human_team_reference_days[size],
    confidence: size === "M" ? "low" : "provisional",
    disclaimer: DISCLAIMER,
  };
}

export const rng = (x) => (x[0] !== x[1] ? `${x[0]} to ${x[1]}` : String(x[0]));
