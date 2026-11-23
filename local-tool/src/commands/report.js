// "report": the full run for a repository. Estimate for a time window (or one
// range), code-health analysis, health-adjusted estimate, written to local files.
import fs from "node:fs";
import path from "node:path";
import { estimatePeriod } from "../period.js";
import { probe } from "../size.js";
import { estimate } from "../estimate.js";
import { analyzeHealth } from "../health/analyze.js";
import { adjustPeriod, adjustSingle } from "../adjust.js";
import { healthSection, periodSection, fullReport } from "../report.js";
import { renderChange } from "../render.js";
import { buildProfile, profileMarkdown } from "../profile.js";

export function runReport(repo, { since, until = null, ref = null, range = null, coeff, useTools = true, now = null, log = () => {}, toolVersion = "0", name = null }) {
  log("analyzing code health");
  const health = analyzeHealth(repo, { useTools, now, log });
  let estimateJson, periodMd;
  if (range) {
    const size = probe(repo, range, { coeff });
    const est = estimate(size.tshirt, size.code_loc, coeff);
    const adj = adjustSingle(size, est, health, coeff);
    const { by_file, repo: _r, ...sizeSummary } = size;
    void by_file;
    estimateJson = { mode: "range", range, size: sizeSummary, estimate: est, adjusted: adj };
    periodMd = ["## Estimate: one change", "", "```", renderChange(size, est), "```", "",
      `Debt score of the touched code: ${adj.touched_debt == null ? "n/a" : `${adj.touched_debt} (${adj.touched_debt_band})`}, multiplier ${adj.health_multiplier}.`,
      `Adjusted full MSL run: ${adj.adjusted_full_run_h ? adj.adjusted_full_run_h.join(" to ") : "n/a"} h; implementation ${adj.adjusted_agent_compute_h.join(" to ")} h. Calendar days are not adjusted.`,
      adj.note, ""].join("\n");
  } else {
    log("estimating every change in the window");
    const period = estimatePeriod(repo, since, until, coeff, ref, { keepFiles: true });
    const adj = adjustPeriod(period, health, coeff);
    estimateJson = { mode: "window", since, until, ...adj };
    periodMd = periodSection(adj, since, until);
  }
  const md = fullReport({ title: "AI-MSL effort estimate and code health", periodMd, healthMd: healthSection(health) });
  const profile = buildProfile({ health, estimate: estimateJson, toolVersion, name });
  return { estimate: estimateJson, health, md, profile };
}

export function writeReport(outDir, result, extra = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const files = {
    "report.md": result.md,
    "report.json": JSON.stringify({ estimate: result.estimate, health: result.health }, null, 2) + "\n",
    "msl-profile.json": JSON.stringify(result.profile, null, 2) + "\n",
    "msl-profile.md": profileMarkdown(result.profile),
    ...extra,
  };
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(outDir, name), content);
  return Object.keys(files).map((f) => path.join(outDir, f));
}
