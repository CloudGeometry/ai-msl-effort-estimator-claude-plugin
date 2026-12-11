// The report for the person who ran the tool. It stays on their machine and may
// name their own directories; the shareable profile is a separate file.
import { showBound } from "./period.js";
import { rng } from "./estimate.js";
import { wk, sizeLabel, SIZE_ORDER, NOTES, fmt, fmtRange } from "./outlook.js";

const pct = (x) => (x == null ? "not measured" : String(x));

export function healthSection(h) {
  const s = h.scores;
  const lines = [
    "## Code health",
    "",
    `Confidence: **${h.confidence.level}** (method: ${h.confidence.method}). Tools used: ${h.tools_used.length ? h.tools_used.join(", ") : "git only"}.`,
  ];
  if (h.confidence.crs_dimensions_unscored.length) {
    lines.push(`Not scored: ${h.confidence.crs_dimensions_unscored.join(", ")}; their weight is spread over the scored dimensions (${h.confidence.crs_scored_weight} of the weight scored).`);
  }
  for (const n of h.notes) lines.push(`Note: ${n}`);
  lines.push("",
    "| Score | Value | Band |",
    "|---|---|---|",
    `| System change risk (0-100) | ${pct(s.system_change_risk)} | ${s.system_change_risk_band} |`,
    `| Human Intervention Index (0-100) | ${pct(s.hii.value)} | ${s.hii.band}${s.hii.degraded.length ? ` (partial: ${s.hii.degraded.join(", ")} not measured)` : ""} |`,
    `| Average composite risk (0-100) | ${pct(s.average_composite_risk)} | |`,
    `| Hotspot directories (change risk above 70) | ${s.hotspots} | |`,
    "",
    `Composite risk terms not measured by this tool: ${s.composite_terms_not_measured.join(", ")}.`,
    "",
    `Size: ${h.size.code_loc} code lines in ${h.size.code_files} files, ${h.size.directories} directories, ${h.size.test_files} test files.`,
    `History: ${h.history.history_days} days, ${h.history.contributors_12mo} contributors and ${h.history.commits_12mo} commits in the last 12 months.`,
    `Languages: ${h.technology.languages.map((l) => `${l.name} ${l.share_pct}%`).join(", ") || "none detected"}. Frameworks: ${h.technology.frameworks.join(", ") || "none detected"}.`,
    "");
  const cats = Object.keys(h.debt);
  if (cats.length) {
    lines.push("| Debt category | Critical | High | Medium | Low |", "|---|---|---|---|---|");
    for (const c of cats) {
      const d = h.debt[c];
      lines.push(`| ${c} | ${d.critical} | ${d.high} | ${d.medium} | ${d.low} |`);
    }
    lines.push("");
  }
  const top = h.directories.filter((d) => d.change_risk_score != null)
    .sort((a, b) => b.change_risk_score - a.change_risk_score || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)).slice(0, 10);
  if (top.length) {
    lines.push("Top directories by change risk:", "", "| Directory | Code lines | Change risk | Level |", "|---|---|---|---|");
    for (const d of top) lines.push(`| ${d.path} | ${d.loc} | ${d.change_risk_score} (${d.crs_interpretation}) | ${d.risk_level} |`);
    lines.push("");
  }
  return lines.join("\n");
}

// The client-facing blocks of a window estimate. Every figure says its basis:
// Measured (counted from git) or Estimated (calculated by the estimator).
export function outlookSection(o, since, until) {
  const total = o.sizes.reduce((a, s) => a + s.changes, 0);
  const s8 = o.supervisors[o.supervisors.length - 1];
  const L = [
    "## Summary",
    "",
    "| | Value | Detail | Basis |",
    "|---|---|---|---|",
    `| Changes in the window | **${total}** | ${o.sizes.map((s) => `${s.size} ${s.changes}`).join(", ")} | Measured |`,
    `| Your team | **${o.window_weeks ?? "n/a"} weeks** | ${o.contributors} contributor${o.contributors === 1 ? "" : "s"} | Measured |`,
    `| With MSL | **${fmtRange(o.msl_estimate.range_h)} h** | MSL time plus supervisor time | Estimated |`,
    `| With ${s8.supervisors} MSL supervisors | **${wk(s8.calendar_weeks)} weeks** | ${fmtRange(s8.hours)} hours | Estimated |`,
    "",
    "## Project history in the window",
    "",
    "| | Value | Basis |",
    "|---|---|---|",
    `| Contributors (authors of the changes, bots left out) | ${o.contributors} | Measured |`,
    "| Reviewers | not measured: needs pull request data from GitHub; this tool reads only the local clone | |",
    "| Average time from pull request to acceptance, by size | not measured: needs pull request data from GitHub | |",
    `| Changes merged | ${total} | Measured |`,
    "",
    "## Changes in the window, by size",
    "",
    "| Size | Changes | Median code lines | Basis |",
    "|---|---|---|---|",
    ...o.sizes.map((s) => `| ${s.size} | ${s.changes} | ${s.median_code_lines == null ? "" : fmt(s.median_code_lines)} | Measured |`),
    `| **Total** | **${total}** | | |`,
    "",
    "## MSL estimate",
    "",
    "If those changes were developed with MSL, that would take",
    "",
    `**${fmtRange(o.msl_estimate.range_h)} hours**`,
    "",
    "MSL time plus supervisor time. (Estimated)",
    "",
    "## MSL supervisors",
    "",
    "| MSL supervisors | Hours | Calendar weeks | Basis |",
    "|---|---|---|---|",
    ...o.supervisors.map((r) => `| ${r.supervisors} | ${fmtRange(r.hours)} | ${wk(r.calendar_weeks)} | Estimated |`),
    `| Your team | | ${o.window_weeks ?? "n/a"} | Measured |`,
    "",
    `Calendar weeks assume ${o.hours_per_week / 5} hours a day, 5 days a week. Adding supervisors does not scale linearly.`,
    "",
    "## Notes",
    "",
    ...NOTES(o).map((n) => `- ${n}`),
    "",
  ];
  void since; void until;
  return L.join("\n");
}

export function periodSection(adj, since, until, line = null) {
  const t = adj.totals;
  const lines = [
    `## Estimate: changes landed since ${showBound(since)}${until ? ` until ${showBound(until)}` : ""}`,
    "",
    ...(line ? [`Line of history: ${line} (first-parent commits).`, ""] : []),
    `${t.changes} changes (by size: ${SIZE_ORDER.filter((k) => t.by_size[k]).map((k) => `${sizeLabel(k)} ${t.by_size[k]}`).join(", ")}).`,
    "",
    ...(t.outside_calibration ? [`${t.outside_calibration} change(s) are larger than any measured change (marked *). Their hours are held at the largest calibrated value, not extrapolated, so the totals may be low for them.`, ""] : []),
    "| | Unadjusted | Adjusted for code health |",
    "|---|---|---|",
    `| Full MSL run, clean (h) | ${rng(t.full_run_h)} | ${rng(t.adjusted_full_run_h)} |`,
    `| Implementation, agent compute (h) | ${rng(t.agent_compute_h)} | ${rng(t.adjusted_agent_compute_h)} |`,
    `| Calendar days, sequential | ${rng(t.calendar_days_sequential)} | not adjusted |`,
    "",
    `${adj.adjustment.note} Analysis confidence: ${adj.adjustment.confidence}.`,
    "",
    "| Commit | Size | Debt of touched code | Multiplier | MSL run h | Adjusted h | Subject |",
    "|---|---|---|---|---|---|---|",
  ];
  for (const c of adj.changes) {
    lines.push(`| ${c.commit} | ${sizeLabel(c.tshirt)}${c.outside_calibration ? "*" : ""} | ${c.touched_debt == null ? "n/a" : `${c.touched_debt} (${c.touched_debt_band})`} | ${c.health_multiplier} | ${rng(c.full_run_h)} | ${rng(c.adjusted_full_run_h)} | ${c.subject.replace(/\|/g, "/")} |`);
  }
  lines.push("");
  return lines.join("\n");
}

export function fullReport({ title, periodMd, healthMd }) {
  return [`# ${title}`, "",
    "Generated on this machine by msl-estimate. Nothing was sent anywhere.", "",
    periodMd, healthMd,
    "## How to read this", "",
    "- The estimate is model-free: change size from git, mapped to calibrated ranges of measured AI-MSL runs. Ranges are provisional.",
    "- Implementation hours grow smoothly with the code lines of a change, between calibrated anchor points; the size label (S, M, L, XL) is for reading only and does not set the hours. Calendar days still follow the size label.",
    "- The code-health adjustment scales the implementation hours of a change by the debt score of the code it touches (absolute thresholds for complexity, duplication, coupling, ownership and file size, 0-100). Calibrated on measured task times, it is small: -3% to +5% of implementation hours, at most about 2 to 3 percent of a full run. Read the health scores as a map of where risk sits, not as a source of hours.",
    "- Scores use the same 0-100 scales as the AI-MSL assessment. A term that was not measured is left out and the weights of the others are spread; it is never counted as zero.",
    ""].join("\n");
}
