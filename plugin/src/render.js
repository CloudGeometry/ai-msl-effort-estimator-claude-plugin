// Plain-text and markdown rendering of results.
import { rng } from "./estimate.js";
import { sizeLabel, SIZE_ORDER } from "./outlook.js";

export function renderChange(size, est) {
  const lines = [];
  if (size) {
    lines.push(`Change size: ${sizeLabel(size.tshirt)}  (${size.code_loc} code LOC, ${size.test_loc} test LOC, ${size.files_changed} files)`);
  } else {
    lines.push(`Change size: ${sizeLabel(est.tshirt)} (given as ${est.tshirt})`);
  }
  lines.push("", "AI-MSL estimate (provisional):");
  if (est.outside_calibration) lines.push(`  ${OUTSIDE_NOTE}`);
  if (est.ai_msl_full_run_hours_clean) lines.push(`  Full MSL run (clean):          ${rng(est.ai_msl_full_run_hours_clean)} h`);
  lines.push(`  Agent compute (measured-like): ${rng(est.ai_msl_actual_agent_compute_hours)} h`);
  lines.push(`  Calendar time:                 ${rng(est.ai_msl_calendar_days)} days`);
  lines.push(`  Typical tasks:                 ${rng(est.typical_tasks)}`);
  lines.push("", `Human team (with AI), reference: ${rng(est.human_team_days_with_ai)} days`);
  lines.push("", `Confidence: ${est.confidence}. ${est.disclaimer}`);
  return lines.join("\n");
}

const pad = (s, n) => String(s).padEnd(n);

export const OUTSIDE_NOTE = "Outside calibration: larger than any measured change; hours are held at the largest calibrated value, not extrapolated.";
const mark = (c) => (c.outside_calibration ? "*" : "");

export function renderPeriod(result, since, until) {
  const t = result.totals;
  const bySize = SIZE_ORDER.filter((k) => t.by_size[k]).map((k) => `${sizeLabel(k)} ${t.by_size[k]}`).join(", ");
  const lines = [`Landed changes since ${since}${until ? ` until ${until}` : ""}: ${t.changes}  (by size: ${bySize})`, ""];
  lines.push(`${pad("commit", 12)}${pad("size", 5)}${pad("MSL run h", 12)}${pad("days", 10)}subject`);
  for (const c of result.changes) {
    lines.push(`${pad(c.commit, 12)}${pad(sizeLabel(c.tshirt) + mark(c), 5)}${pad(rng(c.full_run_h), 12)}${pad(rng(c.calendar_days), 10)}${c.subject}`);
  }
  if (t.outside_calibration) lines.push("", `* ${t.outside_calibration} change(s) outside calibration: larger than any measured change; hours held at the largest calibrated value.`);
  lines.push("", "TOTAL for the window (AI-MSL, provisional):",
    `  Full MSL run (clean):          ${rng(t.full_run_h)} h`,
    `  Agent compute (measured-like): ${rng(t.agent_compute_h)} h`,
    `  Calendar days (sequential):    ${rng(t.calendar_days_sequential)} days`,
    "  (sequential days are an upper bound: parallel work lands sooner; each change carries its own fixed pipeline)");
  return lines.join("\n");
}
