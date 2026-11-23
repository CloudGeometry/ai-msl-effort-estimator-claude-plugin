// Scores on the AI-MSL assessment scales.
//
// Change Risk Score (CRS), 0-100 per directory: each of six dimensions is
// ranked across all directories (rank = 100 x share of other directories with
// a strictly lower raw value), then combined with fixed weights. A dimension
// that was not measured, or holds the same value everywhere, drops out and its
// weight is spread over the others (scored_weight records what was scored).
//
// System Change Risk: LOC-weighted mean of directory CRS.
// Composite risk per directory: change risk 0.40, test gap 0.25, security 0.15,
// API exposure 0.10, integrations 0.10, over the terms that were measured.
// Human Intervention Index (HII), 0-100: 0.35 complexity + 0.35 risk + 0.30
// coverage gap, over the terms that were measured.

export const CRS_WEIGHTS = { churn: 0.30, complexity: 0.25, coupling: 0.15, ownership: 0.15, duplication: 0.10, size: 0.05 };
export const COMPOSITE_WEIGHTS = { change_risk: 0.40, test_gap: 0.25, security: 0.15, api_exposure: 0.10, integrations: 0.10 };
export const HII_WEIGHTS = { complexity: 0.35, risk: 0.35, coverage_gap: 0.30 };

const roundHalfUp = (x) => Math.floor(x + 0.5);
const round1 = (x) => Math.round(x * 10) / 10;

export function crsBand(score) {
  if (score == null) return "unknown";
  if (score <= 30) return "low";
  if (score <= 50) return "moderate";
  if (score <= 70) return "elevated";
  if (score <= 85) return "high";
  return "critical";
}

export function compositeBand(score) {
  if (score == null) return "unknown";
  if (score > 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 40) return "medium";
  return "low";
}

export function hiiBand(score) {
  if (score == null) return "unknown";
  if (score >= 70) return "high";
  if (score >= 40) return "moderate";
  return "low";
}

// rows: [{path, loc, raw: {churn, complexity, coupling, ownership, duplication, size}}]
// measured: Set of dimension names that were measured
export function changeRisk(rows, measured) {
  const n = rows.length;
  const dims = Object.keys(CRS_WEIGHTS).filter((d) => measured.has(d));
  const scored = dims.filter((d) => new Set(rows.map((r) => r.raw[d] ?? 0)).size > 1);
  const scoredWeight = Math.round(scored.reduce((a, d) => a + CRS_WEIGHTS[d], 0) * 100) / 100;
  const sorted = {};
  for (const d of dims) sorted[d] = rows.map((r) => r.raw[d] ?? 0).sort((a, b) => a - b);
  const lowerCount = (arr, x) => { // count of values strictly lower than x
    let lo = 0, hi = arr.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < x) lo = mid + 1; else hi = mid; }
    return lo;
  };
  const out = rows.map((r) => {
    const ranks = {};
    for (const d of Object.keys(CRS_WEIGHTS)) {
      if (!dims.includes(d)) ranks[d] = null;
      else ranks[d] = n < 2 ? 0 : Math.round((100 * lowerCount(sorted[d], r.raw[d] ?? 0)) / (n - 1));
    }
    const crs = scoredWeight > 0
      ? Math.round(scored.reduce((a, d) => a + CRS_WEIGHTS[d] * ranks[d], 0) / scoredWeight)
      : null;
    return { path: r.path, loc: r.loc, ranks, scored_weight: scoredWeight, change_risk_score: crs, interpretation: crsBand(crs) };
  });
  return { rows: out, scored, unscored: Object.keys(CRS_WEIGHTS).filter((d) => !scored.includes(d)), scored_weight: scoredWeight };
}

export function systemChangeRisk(crsRows) {
  let w = 0, s = 0;
  for (const r of crsRows) {
    if (r.change_risk_score == null || !r.loc) continue;
    w += r.loc; s += r.loc * r.change_risk_score;
  }
  return w > 0 ? roundHalfUp(s / w) : null;
}

export function testGapScore(coveragePct, hasTests) {
  if (hasTests === false) return { score: 100, basis: "no_tests" };
  if (coveragePct == null) return { score: null, basis: "unmeasured" };
  if (coveragePct >= 80) return { score: 0, basis: "measured" };
  if (coveragePct >= 60) return { score: 25, basis: "measured" };
  if (coveragePct >= 40) return { score: 50, basis: "measured" };
  if (coveragePct > 0) return { score: 75, basis: "measured" };
  return { score: 100, basis: "measured" };
}

const LEVEL_ORDER = ["low", "medium", "high", "critical"];

// terms: {change_risk, test_gap, security, api_exposure, integrations} each 0-100 or null
export function compositeRisk(terms, crsInterpretation) {
  const scored = Object.keys(COMPOSITE_WEIGHTS).filter((k) => terms[k] != null);
  const sw = scored.reduce((a, k) => a + COMPOSITE_WEIGHTS[k], 0);
  const value = sw > 0 ? round1(scored.reduce((a, k) => a + COMPOSITE_WEIGHTS[k] * terms[k], 0) / sw) : null;
  let level = compositeBand(value);
  let basis = "composite";
  if (["high", "critical"].includes(crsInterpretation) && level !== "unknown") {
    if (LEVEL_ORDER.indexOf(crsInterpretation) > LEVEL_ORDER.indexOf(level)) {
      level = crsInterpretation; basis = "crs_floor";
    }
  }
  return { composite_risk: value, scored_weight: Math.round(sw * 100) / 100, risk_level: level, risk_level_basis: basis };
}

// Complexity term of HII for one surface (the whole repository here):
// weighted mean of size (LOC / 200), file count (2 x files) and change risk, each capped at 100.
export function surfaceComplexity({ totalLoc, fileCount, changeRisk: cr }) {
  const terms = [[0.25, Math.min(100, totalLoc / 200)]];
  if (cr != null) terms.push([0.20, cr]);
  if (fileCount != null) terms.push([0.20, Math.min(100, 2 * fileCount)]);
  const w = terms.reduce((a, [x]) => a + x, 0);
  return terms.reduce((a, [x, v]) => a + x * v, 0) / w;
}

// coverageLabelMean: 0-100 (80 good, 50 warning, 20 critical averaged), or null
export function humanInterventionIndex({ complexity, risk, coverageLabelMean }) {
  const terms = { complexity, risk, coverage_gap: coverageLabelMean == null ? null : 100 - coverageLabelMean };
  const scored = Object.keys(HII_WEIGHTS).filter((k) => terms[k] != null);
  const sw = scored.reduce((a, k) => a + HII_WEIGHTS[k], 0);
  if (sw === 0) return { value: null, band: "unknown", terms, degraded: Object.keys(HII_WEIGHTS) };
  const value = Math.round(scored.reduce((a, k) => a + HII_WEIGHTS[k] * terms[k], 0) / sw);
  return {
    value,
    band: hiiBand(value),
    terms: Object.fromEntries(Object.entries(terms).map(([k, v]) => [k, v == null ? null : Math.round(v)])),
    degraded: Object.keys(HII_WEIGHTS).filter((k) => terms[k] == null),
  };
}

export function coverageLabel(pct) {
  if (pct == null) return null;
  if (pct >= 80) return 80; // good
  if (pct >= 50) return 50; // warning
  return 20;               // critical
}

// Technical debt items: severity by threshold per category.
export function debtSeverity(category, v) {
  switch (category) {
    case "complexity": return v > 50 ? "critical" : v > 25 ? "high" : v > 15 ? "medium" : v > 10 ? "low" : null;
    case "duplication": return v > 20 ? "critical" : v > 15 ? "high" : v > 10 ? "medium" : v > 5 ? "low" : null;
    case "coupling": return v > 70 ? "high" : v > 50 ? "medium" : v >= 30 ? "low" : null;
    case "ownership": return v < 20 ? "high" : v < 30 ? "medium" : v < 40 ? "low" : null;
    case "size": return v > 1000 ? "high" : v > 500 ? "medium" : null;
    default: return null;
  }
}
