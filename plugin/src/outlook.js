// The client-facing view of a window estimate: size names S to XL, one narrow
// range for all changes, and how the time splits over 1, 2, 4 and 8 MSL
// supervisors. Arithmetic on the per-change estimate only; no new calibration.

// Size names in reports. The bands are the calibrated XS, S, M, L (same line
// borders and hours); reports show them as S, M, L, XL.
export const SIZE_LABEL = { XS: "S", S: "M", M: "L", L: "XL" };
export const SIZE_ORDER = ["XS", "S", "M", "L"];
export const sizeLabel = (k) => SIZE_LABEL[k] || k;

// Parameters. RANGE_PCT: the narrow range is the sum of per-change midpoints,
// plus or minus this share (9% keeps max - min under 20% of min).
// DOUBLING_CUT: each doubling of supervisors cuts the time by this share
// (working assumption, not measured). HOURS_PER_WEEK: 8 hours, 5 days.
// RATE_USD: the AI-MSL service price per hour (Pro Plan); the cost is the hours range
// times it. Reports show the cost, never the rate itself.
export const OUTLOOK = { RANGE_PCT: 0.09, DOUBLING_CUT: 0.45, HOURS_PER_WEEK: 40, SUPERVISORS: [1, 2, 4, 8], RATE_USD: 40 };

// The midpoint of a calibrated range: geometric mean, as the calibration is on a
// log scale.
const mid = ([lo, hi]) => Math.sqrt(lo * hi);

// Unadjusted hours, so the range is the same as the website (v1), which has no
// code-health data. The health-adjusted hours stay in the detail.
export function narrowRange(changes, key = "full_run_h", p = OUTLOOK) {
  const total = changes.reduce((a, c) => a + mid(c[key] || c.full_run_h), 0);
  return { midpoint_sum_h: Math.round(total), range_h: [Math.round(total * (1 - p.RANGE_PCT)), Math.round(total * (1 + p.RANGE_PCT))], range_pct: p.RANGE_PCT };
}

// Whole weeks; under one week, one decimal (never 0 for work that takes time).
export const weeks = (w) => (w >= 1 ? Math.round(w) : Math.max(0.1, Math.round(w * 10) / 10));

export function supervisorTable(range, p = OUTLOOK) {
  return p.SUPERVISORS.map((n) => {
    const f = Math.pow(1 - p.DOUBLING_CUT, Math.log2(n));
    const hours = [Math.round(range[0] * f), Math.round(range[1] * f)];
    return { supervisors: n, hours, calendar_weeks: hours.map((h) => weeks(h / p.HOURS_PER_WEEK)) };
  });
}

export function windowWeeks(since, until, now = new Date()) {
  const a = Date.parse(String(since).slice(0, 10) + "T00:00:00Z");
  const b = until ? Date.parse(String(until).slice(0, 10) + "T00:00:00Z") + 86400000 : now.getTime();
  if (!(b > a)) return null;
  return Math.round((b - a) / (7 * 86400000));
}

function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2);
}

export function bySize(changes) {
  return SIZE_ORDER.map((k) => {
    const cs = changes.filter((c) => c.tshirt === k);
    return { size: sizeLabel(k), changes: cs.length, median_code_lines: median(cs.map((c) => c.code_loc)) };
  });
}

// Everything the client-facing blocks need, from a window estimate.
export function outlook(est, { contributors = null, now = new Date(), p = OUTLOOK } = {}) {
  const narrow = narrowRange(est.changes, "full_run_h", p);
  return {
    sizes: bySize(est.changes),
    msl_estimate: narrow,
    msl_cost_usd: narrow.range_h.map((h) => h * p.RATE_USD),
    full_calibrated_range_h: est.totals.full_run_h,
    supervisors: supervisorTable(narrow.range_h, p),
    supervisor_doubling_cut: p.DOUBLING_CUT,
    hours_per_week: p.HOURS_PER_WEEK,
    window_weeks: windowWeeks(est.since, est.until, now),
    contributors,
    reviewers: null,
    pr_to_acceptance_days_by_size: null,
  };
}

export const NOTES = (o) => [
  "We cannot see the time your team spent before the first pull request (planning, discussion with a product manager, working out the task). Time from pull request to acceptance is therefore a lower bound of your team's time.",
  "The estimate treats every change as one of the first changes MSL makes in this project. MSL tunes itself to the project after every change, so later changes take less effort.",
  `Range: the midpoint of each change's calibrated range, plus or minus ${Math.round(o.msl_estimate.range_pct * 100)}%. The full calibrated range, ${fmt(o.full_calibrated_range_h[0])} to ${fmt(o.full_calibrated_range_h[1])} hours, is in the estimate detail and in report.json, next to the hours adjusted for code health.`,
  "Sizes follow the estimator's measured bands, renamed S to XL.",
  `Supervisor rows: one supervisor equals the MSL estimate, and each doubling of supervisors cuts the time by ${Math.round(o.supervisor_doubling_cut * 100)}%. The ${Math.round(o.supervisor_doubling_cut * 100)}% is our working assumption; it is not measured yet.`,
];

export const fmt = (x) => (x == null ? "n/a" : Math.round(x).toLocaleString("en-US"));
export const fmtRange = (r) => (fmt(r[0]) === fmt(r[1]) ? fmt(r[0]) : `${fmt(r[0])} to ${fmt(r[1])}`);
export const wk = (w) => (w[0] === w[1] ? String(w[0]) : `${w[0]} to ${w[1]}`);
