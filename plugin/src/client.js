// The figures for the client summary (src/summary.cjs, shared with the website) from a
// window estimate, the code health and the tracked files of the line of history.
import path from "node:path";
import { createRequire } from "node:module";
import { git } from "./git.js";
import { classify } from "./size.js";
import { showBound } from "./period.js";
import { sourceText } from "./source.js";

const S = createRequire(import.meta.url)("./summary.cjs");
export const summary = S;

const sumDebt = (debt) => Object.values(debt || {}).reduce((a, c) => ({
  critical: a.critical + c.critical, high: a.high + c.high, total: a.total + c.critical + c.high + c.medium + c.low,
}), { critical: 0, high: 0, total: 0 });

export function filesAt(repo, ref) {
  const paths = git(repo, ["ls-tree", "-r", "--name-only", ref]).split("\n").filter(Boolean);
  return S.filesProfile(paths, (p) => classify(p), (p) => path.extname(p).toLowerCase());
}

export function summaryData({ name, est, health, files, source = sourceText().line }) {
  const o = est.outlook, h = health;
  const levels = h.scores.risk_levels || {};
  const scored = Object.values(levels).reduce((a, b) => a + b, 0);
  const sizes = {};
  for (const s of o.sizes) sizes[s.size] = { n: s.changes, median: s.median_code_lines };
  return {
    repo: name, ref: est.ref, from: showBound(est.since), to: est.until ? showBound(est.until) : new Date().toISOString().slice(0, 10),
    source,
    profile: {
      ...files,
      frameworks: h.technology.frameworks || [],
      complexity: h.debt.complexity || null, coupling: h.debt.coupling || null, ownership: h.debt.ownership || null,
      debt: sumDebt(h.debt), hotspots: scored ? { count: h.scores.hotspots, of: scored } : null,
    },
    sizes,
    team: { weeks: o.window_weeks, contributors: o.contributors, reviewers: null, days: null,
      needs: "not measured: needs pull request data from GitHub; this tool reads only the local clone" },
    msl: { range: o.msl_estimate.range_h, full: o.full_calibrated_range_h, pct: o.msl_estimate.range_pct, cost: o.msl_cost_usd, rate: o.rate_usd_per_hour },
    supervisors: o.supervisors.map((r) => ({ n: r.supervisors, hours: r.hours, weeks: r.calendar_weeks })),
    doubling_cut: o.supervisor_doubling_cut, hours_per_day: o.hours_per_week / 5,
    full_range_where: "the estimate detail below and in report.json, next to the hours adjusted for code health",
    missing: "not measured",
  };
}
