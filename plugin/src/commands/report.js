// "report": the full run for a repository. Estimate for a time window (or one
// range), code-health analysis, health-adjusted estimate, written to local files.
import fs from "node:fs";
import path from "node:path";
import { estimatePeriod, contributorsOfChanges } from "../period.js";
import { outlook } from "../outlook.js";
import { probe } from "../size.js";
import { estimate, rng } from "../estimate.js";
import { analyzeHealth } from "../health/analyze.js";
import { adjustPeriod, adjustSingle } from "../adjust.js";
import { healthSection, periodSection, fullReport } from "../report.js";
import { renderChange } from "../render.js";
import { buildProfile, profileMarkdown } from "../profile.js";
import { mainline, isShallow, SHALLOW_WARNING, repoInfo, staleWarning } from "../git.js";
import { reportHtml, webUrl } from "../html.js";
import { summary, summaryData, filesAt } from "../client.js";
import { sourceText } from "../source.js";

export function runReport(repo, { since, until = null, ref = null, range = null, coeff, useTools = true, now = null, log = () => {}, toolVersion = "0", name = null, service = false }) {
  const source = sourceText(service, toolVersion).line;
  const repository = repoInfo(repo, range ? null : ref || mainline(repo));
  const stale = staleWarning(repository, now || new Date());
  const warnings = [...(repository.shallow ? [SHALLOW_WARNING] : []), ...(stale ? [stale] : [])];
  for (const w of warnings) log(`WARNING: ${w}`);
  log("analyzing code health");
  const health = analyzeHealth(repo, { useTools, now, log });
  let estimateJson, periodMd, summaryMd = null;
  if (range) {
    const size = probe(repo, range, { coeff });
    const est = estimate(size.tshirt, size.code_loc, coeff);
    const adj = adjustSingle(size, est, health, coeff);
    const { by_file, repo: _r, ...sizeSummary } = size;
    void by_file;
    estimateJson = { mode: "range", range, size: sizeSummary, estimate: est, adjusted: adj };
    periodMd = ["## Estimate: one change", "", "```", renderChange(size, est), "```", "",
      `Debt score of the touched code: ${adj.touched_debt == null ? "n/a" : `${adj.touched_debt} (${adj.touched_debt_band})`}, multiplier ${adj.health_multiplier}.`,
      `Adjusted full MSL run: ${adj.adjusted_full_run_h ? rng(adj.adjusted_full_run_h) : "n/a"} h; implementation ${rng(adj.adjusted_agent_compute_h)} h. Calendar days are not adjusted.`,
      adj.note, ""].join("\n");
  } else {
    const line = ref || mainline(repo);
    log(`estimating every change in the window on ${line}`);
    const period = estimatePeriod(repo, since, until, coeff, line, { keepFiles: true });
    const adj = adjustPeriod(period, health, coeff);
    estimateJson = { mode: "window", since, until, ref: line, ...adj };
    estimateJson.outlook = outlook(estimateJson, { contributors: contributorsOfChanges(repo, adj.changes.map((c) => c.commit)), now: now || new Date() });
    const url = webUrl(repo);
    const repoName = url ? url.replace("https://github.com/", "") : path.basename(path.resolve(repo));
    estimateJson.summary = summaryData({ name: repoName, est: estimateJson, health, files: filesAt(repo, line), source });
    estimateJson.outlook.complexity = summary.complexity(estimateJson.summary.profile);
    estimateJson.outlook.readiness = summary.readiness(estimateJson.summary.profile);
    summaryMd = summary.md(estimateJson.summary);
    periodMd = periodSection(adj, since, until, line);
  }
  const repoMd = `Repository: origin ${repository.origin || "not set"}; last commit on ${repository.line}: ${repository.last_commit || "n/a"}${repository.shallow ? "; shallow clone" : ""}.\n\n`;
  const warnMd = repoMd + warnings.map((w) => `> WARNING: ${w}\n\n`).join("");
  const md = fullReport({ title: "AI-MSL effort estimate and code health", summaryMd, periodMd: warnMd + periodMd, healthMd: healthSection(health), source });
  const profile = buildProfile({ health, estimate: estimateJson, toolVersion, name });
  const html = reportHtml(repo, { estimate: estimateJson, health, warnings, toolVersion, repository, service, md });
  return { estimate: estimateJson, health, repository, md, html, profile, warnings };
}

export function writeReport(outDir, result, extra = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const files = {
    "report.md": result.md,
    "report.html": result.html,
    "report.json": JSON.stringify({ repository: result.repository, estimate: result.estimate, health: result.health }, null, 2) + "\n",
    "msl-profile.json": JSON.stringify(result.profile, null, 2) + "\n",
    "msl-profile.md": profileMarkdown(result.profile),
    ...extra,
  };
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(outDir, name), content);
  return Object.keys(files).map((f) => path.join(outDir, f));
}
