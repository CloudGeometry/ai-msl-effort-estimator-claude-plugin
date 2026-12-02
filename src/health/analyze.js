// Code-health analysis of a local repository. Uses scc, lizard and jscpd when
// they are installed, git history always. States its confidence from what ran.
import { detectTools } from "../tools.js";
import { trackedFiles, codeFiles, testFiles, dirOf } from "./files.js";
import { sizeWithScc, sizeWithoutScc } from "./scc.js";
import { functionsWithLizard } from "./lizard.js";
import { duplicationWithJscpd, ownRootsOf } from "./jscpd.js";
import { readHistory, historyLengthDays } from "./history.js";
import { readCoverage } from "./coverage.js";
import { detectFrameworks } from "./frameworks.js";
import { ownModuleRules, ownModuleGlobs } from "../size.js";
import {
  changeRisk, systemChangeRisk, crsBand, testGapScore, compositeRisk, surfaceComplexity,
  humanInterventionIndex, coverageLabel, debtSeverity,
} from "./score.js";

function confidence(measured, sizeSource, hasCoverage, hasHistory) {
  const all6 = ["churn", "complexity", "coupling", "ownership", "duplication", "size"].every((d) => measured.has(d));
  let level, method;
  if (!hasHistory) { level = "low"; method = "minimal"; }
  else if (all6 && sizeSource === "scc") { level = "high"; method = hasCoverage ? "full" : "partial"; }
  else if (measured.has("complexity")) { level = "medium"; method = "partial"; }
  else { level = "low"; method = "fallback"; }
  return { level, method };
}

export function analyzeHealth(repo, { tools = detectTools(), useTools = true, now = null, log = () => {} } = {}) {
  const has = (n) => useTools && tools.find((t) => t.name === n && t.found);
  const cmd = (n) => tools.find((t) => t.name === n).cmd;

  const tracked = trackedFiles(repo);
  const code = codeFiles(repo, tracked);
  const codeSet = new Set(code);
  const tests = testFiles(tracked, ownModuleRules(repo));
  const used = [];
  const notes = [];

  // Size
  let size, sizeSource;
  if (has("scc")) {
    log("measuring size with scc");
    try { size = sizeWithScc(repo, cmd("scc"), codeSet); sizeSource = "scc"; used.push("scc"); }
    catch (e) { notes.push(`scc failed (${e.message.split("\n")[0]}), used a plain line count`); }
  }
  if (!size) { size = sizeWithoutScc(repo, code); sizeSource = "line-count"; }
  const sizedFiles = [...size.files.keys()];

  // Complexity
  let functions = null;
  if (has("lizard")) {
    log("measuring function complexity with lizard");
    try { functions = functionsWithLizard(repo, cmd("lizard"), sizedFiles); used.push("lizard"); }
    catch (e) { notes.push(`lizard failed (${e.message.split("\n")[0]})`); }
  }

  // Duplication
  let dup = null;
  if (has("jscpd")) {
    log("measuring duplication with jscpd");
    try { dup = duplicationWithJscpd(repo, cmd("jscpd"), sizedFiles, ownRootsOf(ownModuleGlobs(repo))); used.push("jscpd"); }
    catch (e) { notes.push(`jscpd failed (${e.message.split("\n")[0]})`); }
  }

  // History
  log("reading git history");
  const hist = readHistory(repo, { codeSet, now });
  const hasHistory = hist.commits_in_window > 0;

  // Per-directory rows
  const dirs = new Map();
  const dirRow = (d) => {
    if (!dirs.has(d)) dirs.set(d, { path: d, loc: 0, files: 0, max_cc: 0, max_file_loc: 0, dup_lines: 0, cov_found: 0, cov_hit: 0 });
    return dirs.get(d);
  };
  for (const [f, s] of size.files) {
    const r = dirRow(dirOf(f));
    r.loc += s.loc; r.files += 1; r.max_file_loc = Math.max(r.max_file_loc, s.loc);
    if (functions) for (const fn of functions.get(f) || []) r.max_cc = Math.max(r.max_cc, fn.ccn);
    if (dup) r.dup_lines += dup.get(f) || 0;
  }

  // Debt score per directory, 0-100, on absolute thresholds (not a rank): the mean
  // severity of its measured debt signals (none 0, low 25, medium 50, high 75, critical 100).
  const SEV_POINTS = { low: 25, medium: 50, high: 75, critical: 100 };
  const debtScore = (d, p) => {
    const signals = [debtSeverity("size", d.max_file_loc)];
    if (functions) signals.push(debtSeverity("complexity", d.max_cc));
    if (dup && d.loc) signals.push(debtSeverity("duplication", (100 * d.dup_lines) / d.loc));
    const h = hist.byDir.get(p);
    if (hist.commits_in_window > 0) signals.push(debtSeverity("coupling", hist.dirCouplingMax.get(p) || 0));
    if (h && h.commits >= 5) signals.push(debtSeverity("ownership", h.primary_owner_pct));
    return Math.round(signals.reduce((a, x) => a + (x ? SEV_POINTS[x] : 0), 0) / signals.length);
  };

  const coverage = readCoverage(repo);
  if (coverage) {
    used.push(`coverage report (${coverage.source})`);
    for (const [f, c] of coverage.files) {
      if (!dirs.has(dirOf(f))) continue;
      const r = dirs.get(dirOf(f));
      r.cov_found += c.found; r.cov_hit += c.hit;
    }
  }

  const measured = new Set(["size"]);
  if (hasHistory) { measured.add("churn"); measured.add("ownership"); measured.add("coupling"); }
  if (functions) measured.add("complexity");
  if (dup) measured.add("duplication");

  // Sorted by path so every run writes the directories in the same order.
  const rows = [...dirs.values()].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)).map((r) => {
    const h = hist.byDir.get(r.path);
    return {
      path: r.path,
      loc: r.loc,
      raw: {
        churn: h ? h.churn_recent : 0,
        complexity: r.max_cc,
        coupling: hist.dirCouplingMax.get(r.path) || 0,
        ownership: h ? 100 - h.primary_owner_pct : 0,
        duplication: r.loc ? (100 * r.dup_lines) / r.loc : 0,
        size: r.loc,
      },
    };
  });
  const crs = changeRisk(rows, measured);
  const systemCrs = systemChangeRisk(crs.rows);

  // Composite risk per directory (security, API exposure and integrations are not measured here).
  const noTestsAtAll = tests.length === 0;
  const composite = crs.rows.map((r) => {
    const d = dirs.get(r.path);
    const covPct = d.cov_found ? (100 * d.cov_hit) / d.cov_found : null;
    const tg = testGapScore(covPct, noTestsAtAll ? false : null);
    const c = compositeRisk({ change_risk: r.change_risk_score, test_gap: tg.score, security: null, api_exposure: null, integrations: null }, r.interpretation);
    return { path: r.path, loc: r.loc, change_risk_score: r.change_risk_score, crs_interpretation: r.interpretation, debt_score: debtScore(d, r.path),
      test_gap_score: tg.score, test_gap_basis: tg.basis, coverage_pct: covPct == null ? null : Math.round(covPct), ...c };
  });
  const scoredComposite = composite.filter((c) => c.composite_risk != null);
  const avgComposite = scoredComposite.length
    ? scoredComposite.reduce((a, c) => a + c.composite_risk, 0) / scoredComposite.length : null;

  // Coverage label mean for HII (good 80, warning 50, critical 20 per measured directory)
  let covLabelMean = null;
  if (noTestsAtAll) covLabelMean = 20;
  else if (coverage) {
    const labels = composite.map((c) => coverageLabel(c.coverage_pct)).filter((x) => x != null);
    if (labels.length) covLabelMean = labels.reduce((a, b) => a + b, 0) / labels.length;
  }
  const totalLoc = rows.reduce((a, r) => a + r.loc, 0);
  const hii = humanInterventionIndex({
    complexity: totalLoc ? surfaceComplexity({ totalLoc, fileCount: sizedFiles.length, changeRisk: systemCrs }) : null,
    risk: avgComposite,
    coverageLabelMean: covLabelMean,
  });

  // Technical debt counts by category and severity
  const debt = {};
  const addDebt = (cat, sev) => {
    if (!sev) return;
    debt[cat] ??= { critical: 0, high: 0, medium: 0, low: 0 };
    debt[cat][sev] += 1;
  };
  if (functions) for (const fns of functions.values()) for (const fn of fns) addDebt("complexity", debtSeverity("complexity", fn.ccn));
  for (const r of rows) {
    if (dup && r.loc) addDebt("duplication", debtSeverity("duplication", r.raw.duplication));
    if (hasHistory && hist.dirCouplingMax.get(r.path)) addDebt("coupling", debtSeverity("coupling", hist.dirCouplingMax.get(r.path)));
    const h = hist.byDir.get(r.path);
    if (h && h.commits >= 5) addDebt("ownership", debtSeverity("ownership", h.primary_owner_pct));
  }
  for (const s of size.files.values()) addDebt("size", debtSeverity("size", s.loc));

  // Knowledge concentration: directories changed by one person only (with real activity)
  const singleOwnerDirs = [...hist.byDir.values()].filter((h) => h.commits >= 5 && h.author_count === 1).length;

  const conf = confidence(measured, sizeSource, Boolean(coverage), hasHistory);
  const unscored = crs.unscored.map((d) => (measured.has(d) ? `${d} (same value everywhere)` : `${d} (not measured)`));

  const langTotal = Object.values(size.languages).reduce((a, b) => a + b, 0) || 1;
  return {
    tools_used: used,
    notes,
    confidence: { ...conf, crs_dimensions_scored: crs.scored, crs_dimensions_unscored: unscored, crs_scored_weight: crs.scored_weight },
    technology: {
      languages: Object.entries(size.languages).sort((a, b) => b[1] - a[1])
        .map(([name, loc]) => ({ name, share_pct: Math.round((100 * loc) / langTotal) })).filter((l) => l.share_pct > 0),
      frameworks: detectFrameworks(repo, tracked),
    },
    size: { code_files: sizedFiles.length, code_loc: totalLoc, test_files: tests.length, directories: rows.length, size_source: sizeSource },
    history: { history_days: historyLengthDays(repo), contributors_12mo: hist.contributors, commits_12mo: hist.commits_in_window, coupled_file_pairs: hist.coupledPairs },
    scores: {
      system_change_risk: systemCrs,
      system_change_risk_band: crsBand(systemCrs),
      average_composite_risk: avgComposite == null ? null : Math.round(avgComposite * 10) / 10,
      hii,
      hotspots: crs.rows.filter((r) => r.change_risk_score != null && r.change_risk_score > 70).length,
      risk_levels: composite.reduce((a, c) => { a[c.risk_level] = (a[c.risk_level] || 0) + 1; return a; }, {}),
      composite_terms_not_measured: ["security", "api_exposure", "integrations"].concat(composite.every((c) => c.test_gap_score == null) ? ["test_gap"] : []),
    },
    debt,
    single_owner_directories: singleOwnerDirs,
    directories: composite, // local detail for the report only, never in the profile
  };
}
