// Health adjustment: a change that lands in unhealthy code costs more.
// The risk of a change is the mean debt score of the directories it touches,
// weighted by lines added. The debt score uses absolute thresholds (complexity,
// duplication, coupling, ownership, file size), not ranks: ranks are relative
// within one repository, and changed code always ranks high on activity. The band
// picks a multiplier, shrunk toward 1.0 when the analysis confidence is lower.
import { round1 } from "./estimate.js";
import { crsBand } from "./health/score.js";
import { dirOf } from "./health/files.js";

const DEFAULT = {
  multiplier_by_band: { low: 0.9, moderate: 1.0, elevated: 1.1, high: 1.25, critical: 1.4, unknown: 1.0 },
  confidence_shrink: { high: 1.0, medium: 0.75, low: 0.5 },
};

export function crsByDir(health) {
  return new Map(health.directories.map((d) => [d.path, d.debt_score]));
}

// files: [[path, linesAdded]]
export function changeRiskOf(files, dirScores) {
  let w = 0, s = 0;
  for (const [p, added] of files) {
    const crs = dirScores.get(dirOf(p));
    if (crs == null || !added) continue;
    w += added; s += added * crs;
  }
  return w > 0 ? Math.round(s / w) : null;
}

export function multiplierFor(crs, confidenceLevel, coeff) {
  const cfg = (coeff && coeff.health_adjustment) || DEFAULT;
  const band = crsBand(crs);
  const raw = cfg.multiplier_by_band[band] ?? 1.0;
  const shrink = cfg.confidence_shrink[confidenceLevel] ?? 0.5;
  return { band, multiplier: Math.round((1 + (raw - 1) * shrink) * 100) / 100 };
}

const scale = (range, m) => [round1(range[0] * m), round1(range[1] * m)];

export function adjustPeriod(period, health, coeff) {
  const dirScores = crsByDir(health);
  const level = health.confidence.level;
  const changes = period.changes.map((c) => {
    const crs = changeRiskOf(c.files || [], dirScores);
    const { band, multiplier } = multiplierFor(crs, level, coeff);
    const { files, ...rest } = c;
    void files;
    return {
      ...rest,
      touched_debt: crs,
      touched_debt_band: band,
      health_multiplier: multiplier,
      adjusted_full_run_h: scale(c.full_run_h, multiplier),
      adjusted_agent_compute_h: scale(c.agent_compute_h, multiplier),
      adjusted_calendar_days: scale(c.calendar_days, multiplier),
    };
  });
  const sum = (key, i) => round1(changes.reduce((a, c) => a + c[key][i], 0));
  const pair = (key) => [sum(key, 0), sum(key, 1)];
  return {
    changes,
    totals: {
      ...period.totals,
      adjusted_full_run_h: pair("adjusted_full_run_h"),
      adjusted_agent_compute_h: pair("adjusted_agent_compute_h"),
      adjusted_calendar_days_sequential: pair("adjusted_calendar_days"),
      by_touched_debt_band: changes.reduce((a, c) => { a[c.touched_debt_band] = (a[c.touched_debt_band] || 0) + 1; return a; }, {}),
    },
    adjustment: {
      confidence: level,
      note: "Provisional multipliers, not yet calibrated against measured runs. The unadjusted estimate is shown next to it.",
    },
  };
}

export function adjustSingle(size, est, health, coeff) {
  const files = size.by_file.filter((f) => f.class === "code").map((f) => [f.path, f.added]);
  const crs = changeRiskOf(files, crsByDir(health));
  const { band, multiplier } = multiplierFor(crs, health.confidence.level, coeff);
  return {
    touched_debt: crs,
    touched_debt_band: band,
    health_multiplier: multiplier,
    adjusted_full_run_h: est.ai_msl_full_run_hours_clean ? scale(est.ai_msl_full_run_hours_clean, multiplier) : null,
    adjusted_agent_compute_h: scale(est.ai_msl_actual_agent_compute_hours, multiplier),
    adjusted_calendar_days: scale(est.ai_msl_calendar_days, multiplier),
  };
}
