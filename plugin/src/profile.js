// The shareable profile. Built field by field from an allowlist: anything not
// listed here cannot reach it. It carries no code, no file or directory names,
// no function names, no commit messages, no people, no dependency versions and
// no vulnerability identifiers. The repository name appears only when the user
// passes it explicitly.
import { KNOWN_FRAMEWORK_NAMES } from "./health/frameworks.js";
import { sizeLabel } from "./outlook.js";

export const PROFILE_VERSION = "2";

const BANDS = new Set(["low", "moderate", "elevated", "high", "critical", "medium", "unknown"]);
const LEVELS = new Set(["high", "medium", "low"]);
const METHODS = new Set(["full", "partial", "fallback", "minimal"]);
const DIMENSIONS = new Set(["churn", "complexity", "coupling", "ownership", "duplication", "size"]);
const DEBT_CATEGORIES = new Set(["complexity", "duplication", "coupling", "ownership", "size"]);
const SEVERITIES = ["critical", "high", "medium", "low"];
const TOOLS = new Set(["scc", "lizard", "jscpd", "coverage report"]);
const HII_TERMS = new Set(["complexity", "risk", "coverage_gap"]);
const COMPOSITE_TERMS = new Set(["security", "api_exposure", "integrations", "test_gap"]);
const SIZES = new Set(["XS", "S", "M", "L"]);
// Language names come from a closed list too (scc's names are generic labels).
const LANGUAGE_NAME = /^[A-Za-z][A-Za-z0-9+#. -]{0,30}$/;

const num = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const pick = (set, x) => (set.has(x) ? x : null);
const range = (r) => (Array.isArray(r) && r.length === 2 ? [num(r[0]), num(r[1])] : null);

export function buildProfile({ health, estimate, toolVersion, name = null, today = new Date() }) {
  const s = health.scores;
  const debt = {};
  for (const [cat, sev] of Object.entries(health.debt || {})) {
    if (!DEBT_CATEGORIES.has(cat)) continue;
    debt[cat] = Object.fromEntries(SEVERITIES.map((k) => [k, num(sev[k]) ?? 0]));
  }
  const riskLevels = {};
  for (const [k, v] of Object.entries(s.risk_levels || {})) if (BANDS.has(k)) riskLevels[k] = num(v);

  const profile = {
    profile_version: PROFILE_VERSION,
    tool_version: String(toolVersion).replace(/[^0-9.]/g, ""),
    generated_on: today.toISOString().slice(0, 10),
    repository_name: name ? String(name).slice(0, 100) : null,
    technology: {
      languages: health.technology.languages
        .filter((l) => LANGUAGE_NAME.test(l.name))
        .map((l) => ({ name: l.name, share_pct: num(l.share_pct) })),
      frameworks: health.technology.frameworks.filter((f) => KNOWN_FRAMEWORK_NAMES.has(f)),
    },
    size: {
      code_lines: num(health.size.code_loc),
      code_files: num(health.size.code_files),
      test_files: num(health.size.test_files),
      directories: num(health.size.directories),
    },
    history: {
      history_days: num(health.history.history_days),
      contributors_last_12_months: num(health.history.contributors_12mo),
      commits_last_12_months: num(health.history.commits_12mo),
    },
    scores: {
      system_change_risk: num(s.system_change_risk),
      system_change_risk_band: pick(BANDS, s.system_change_risk_band),
      human_intervention_index: num(s.hii.value),
      human_intervention_index_band: pick(BANDS, s.hii.band),
      human_intervention_index_terms: Object.fromEntries(
        Object.entries(s.hii.terms).filter(([k]) => HII_TERMS.has(k)).map(([k, v]) => [k, num(v)])),
      human_intervention_index_not_measured: s.hii.degraded.filter((t) => HII_TERMS.has(t)),
      average_composite_risk: num(s.average_composite_risk),
      directories_by_risk_level: riskLevels,
      hotspot_directories: num(s.hotspots),
      composite_terms_not_measured: s.composite_terms_not_measured.filter((t) => COMPOSITE_TERMS.has(t)),
    },
    risks: {
      debt_items: debt,
      single_owner_directories: num(health.single_owner_directories),
      coupled_file_pairs: num(health.history.coupled_file_pairs),
    },
    confidence: {
      level: pick(LEVELS, health.confidence.level),
      method: pick(METHODS, health.confidence.method),
      dimensions_scored: health.confidence.crs_dimensions_scored.filter((d) => DIMENSIONS.has(d)),
      tools_used: health.tools_used.map((t) => t.replace(/ \(.*\)$/, "")).filter((t) => TOOLS.has(t)),
    },
    estimate: estimate && estimate.mode === "window" ? {
      changes: num(estimate.totals.changes),
      changes_by_size: Object.fromEntries(Object.entries(estimate.totals.by_size).filter(([k]) => SIZES.has(k)).map(([k, v]) => [sizeLabel(k), num(v)])),
      msl_estimate_hours: estimate.outlook ? range(estimate.outlook.msl_estimate.range_h) : null,
      full_run_hours: range(estimate.totals.full_run_h),
      adjusted_full_run_hours: range(estimate.totals.adjusted_full_run_h),
      changes_by_touched_debt_band: Object.fromEntries(Object.entries(estimate.totals.by_touched_debt_band || {}).filter(([k]) => BANDS.has(k)).map(([k, v]) => [k, num(v)])),
    } : null,
  };
  assertSafe(profile, name);
  return profile;
}

// Second line of defense: every string in the profile must be a known label,
// a language name, a framework from the fixed list, a date or the version.
export function assertSafe(profile, name) {
  const allowedStrings = new Set([
    ...BANDS, ...LEVELS, ...METHODS, ...DIMENSIONS, ...TOOLS, ...HII_TERMS, ...COMPOSITE_TERMS,
    ...KNOWN_FRAMEWORK_NAMES, PROFILE_VERSION, profile.tool_version, profile.generated_on,
    ...profile.technology.languages.map((l) => l.name),
  ]);
  if (name) allowedStrings.add(profile.repository_name);
  const walk = (v, where) => {
    if (typeof v === "string" && !allowedStrings.has(v)) throw new Error(`profile check: unexpected text at ${where}`);
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`);
  };
  walk(profile, "profile");
}

export function profileMarkdown(p) {
  const L = [
    "# Shareable code profile",
    "",
    "This file and msl-profile.json were written on this machine. Nothing was sent.",
    "Read them first. Share them only if you decide to: they hold counts and scores,",
    "no code, no file or directory names, no commit messages and no people.",
    "",
    `Profile version ${p.profile_version}, tool version ${p.tool_version}, generated ${p.generated_on}.`,
    p.repository_name ? `Repository name (added by you): ${p.repository_name}` : "Repository name: not included.",
    "",
    "| Field | Value |",
    "|---|---|",
    `| Languages | ${p.technology.languages.map((l) => `${l.name} ${l.share_pct}%`).join(", ") || "none"} |`,
    `| Frameworks | ${p.technology.frameworks.join(", ") || "none detected"} |`,
    `| Code lines / files / test files / directories | ${p.size.code_lines} / ${p.size.code_files} / ${p.size.test_files} / ${p.size.directories} |`,
    `| History (days) | ${p.history.history_days} |`,
    `| Contributors, last 12 months (count only) | ${p.history.contributors_last_12_months} |`,
    `| Commits, last 12 months | ${p.history.commits_last_12_months} |`,
    `| System change risk | ${p.scores.system_change_risk} (${p.scores.system_change_risk_band}) |`,
    `| Human Intervention Index | ${p.scores.human_intervention_index} (${p.scores.human_intervention_index_band}) |`,
    `| Average composite risk | ${p.scores.average_composite_risk} |`,
    `| Hotspot directories (count) | ${p.scores.hotspot_directories} |`,
    `| Single-owner directories (count) | ${p.risks.single_owner_directories} |`,
    `| Coupled file pairs (count) | ${p.risks.coupled_file_pairs} |`,
    `| Confidence | ${p.confidence.level} (${p.confidence.method}); tools: ${p.confidence.tools_used.join(", ") || "git only"} |`,
  ];
  if (p.estimate) {
    L.push(`| Changes in the window | ${p.estimate.changes} (${Object.entries(p.estimate.changes_by_size).map(([k, v]) => `${k} ${v}`).join(", ")}) |`);
    if (p.estimate.msl_estimate_hours) L.push(`| MSL estimate, hours | ${p.estimate.msl_estimate_hours.join(" to ")} |`);
    L.push(`| Full MSL run hours, unadjusted / adjusted | ${p.estimate.full_run_hours.join(" to ")} / ${p.estimate.adjusted_full_run_hours.join(" to ")} |`);
  }
  L.push("", "Debt items by category and severity (counts):", "", "| Category | Critical | High | Medium | Low |", "|---|---|---|---|---|");
  for (const [c, d] of Object.entries(p.risks.debt_items)) L.push(`| ${c} | ${d.critical} | ${d.high} | ${d.medium} | ${d.low} |`);
  L.push("");
  return L.join("\n");
}
