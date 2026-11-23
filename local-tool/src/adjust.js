// Health adjustment: how much the condition of the touched code changes the
// implementation hours of a change.
// The debt of a change is the mean debt score of the directories it touches,
// weighted by lines added. The debt score uses absolute thresholds (complexity,
// duplication, coupling, ownership, file size), not ranks: ranks are relative
// within one repository, and changed code always ranks high on activity. The band
// picks a multiplier, shrunk toward 1.0 when the analysis confidence is lower.
// The multiplier applies to implementation hours only. The fixed pipeline hours
// (requirements, specs, QA) and calendar days are not adjusted. Measured task
// times show the effect is small, so the multipliers stay close to 1.0.
import { round1 } from "./estimate.js";
import { crsBand } from "./health/score.js";
import { dirOf } from "./health/files.js";

const DEFAULT = {
  multiplier_by_band: { low: 0.97, moderate: 0.99, elevated: 1.01, high: 1.03, critical: 1.05, unknown: 1.0 },
  confidence_shrink: { high: 1.0, medium: 0.75, low: 0.5 },
};

export const ADJUSTMENT_NOTE = "The adjustment changes implementation hours only, by -3% to +5% by the debt of the touched code, " +
  "as measured task times show. Code health mostly tells where risk sits, not how many hours a change takes.";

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
  return { band, multiplier: Math.round((1 + (raw - 1) * shrink) * 1000) / 1000 };
}

// impl: implementation hours [lo, hi]; full: full run hours [lo, hi] that include impl.
export const scaleImpl = (impl, m) => [round1(impl[0] * m), round1(impl[1] * m)];
export const scaleFull = (full, impl, m) => [round1(full[0] + impl[0] * (m - 1)), round1(full[1] + impl[1] * (m - 1))];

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
      adjusted_full_run_h: scaleFull(c.full_run_h, c.agent_compute_h, multiplier),
      adjusted_agent_compute_h: scaleImpl(c.agent_compute_h, multiplier),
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
      by_touched_debt_band: changes.reduce((a, c) => { a[c.touched_debt_band] = (a[c.touched_debt_band] || 0) + 1; return a; }, {}),
    },
    adjustment: { confidence: level, note: ADJUSTMENT_NOTE },
  };
}

export function adjustSingle(size, est, health, coeff) {
  const files = size.by_file.filter((f) => f.class === "code").map((f) => [f.path, f.added]);
  const crs = changeRiskOf(files, crsByDir(health));
  const { band, multiplier } = multiplierFor(crs, health.confidence.level, coeff);
  const impl = est.ai_msl_actual_agent_compute_hours;
  return {
    touched_debt: crs,
    touched_debt_band: band,
    health_multiplier: multiplier,
    adjusted_full_run_h: est.ai_msl_full_run_hours_clean ? scaleFull(est.ai_msl_full_run_hours_clean, impl, multiplier) : null,
    adjusted_agent_compute_h: scaleImpl(impl, multiplier),
    note: ADJUSTMENT_NOTE,
  };
}
