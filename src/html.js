// report.html: the same report as report.md, as one self-contained page.
// It loads nothing: no scripts, fonts or images from anywhere, so opening it
// makes no network request. Links to pull requests are plain links.
import { showBound } from "./period.js";
import path from "node:path";
import { tryGit } from "./git.js";
import { wk, sizeLabel, NOTES, fmt, fmtRange } from "./outlook.js";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rng = (a) => (a ? `${a[0]} to ${a[1]}` : "n/a");
const num = (x) => (x == null ? "not measured" : String(x));
const SIZES = ["XS", "S", "M", "L"];

// https://github.com/owner/repo for a GitHub origin, else null. Read from the
// local git config only.
export function webUrl(repo) {
  const r = tryGit(repo, ["config", "--get", "remote.origin.url"]);
  if (!r.ok) return null;
  const m = r.out.trim().match(/github\.com[:/]+([^/\s]+)\/([^/\s]+?)(\.git)?\/?$/);
  return m ? `https://github.com/${m[1]}/${m[2]}` : null;
}

// Merge date and full subject of each commit, in one local git call.
function commitInfo(repo, hashes) {
  const info = new Map();
  if (!hashes.length) return info;
  const r = tryGit(repo, ["show", "-s", "--format=%H%x09%cs%x09%s", ...hashes]);
  if (!r.ok) return info;
  for (const line of r.out.split("\n")) {
    const [full, date, ...rest] = line.split("\t");
    if (full) info.set(full.slice(0, 10), { date, subject: rest.join("\t") });
  }
  return info;
}

function prCell(subject, commit, url) {
  const m = subject.match(/\(#(\d+)\)\s*$/);
  if (!m) return { title: subject, ref: `<code>${esc(commit)}</code>` };
  const title = subject.slice(0, m.index).trim();
  return { title, ref: url ? `<a href="${url}/pull/${m[1]}">#${m[1]}</a>` : `#${m[1]}` };
}

function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}
const r1 = (x) => Math.round(x * 10) / 10;

function windowSection(repo, est, url) {
  const t = est.totals;
  const info = commitInfo(repo, est.changes.map((c) => c.commit));
  const sizes = SIZES.filter((k) => t.by_size[k]);
  const kpis = `<div class="kpis">
  <div class="kpi"><div class="label">Changes</div><div class="value">${t.changes}</div><div class="sub">${sizes.map((k) => `${sizeLabel(k)} ${t.by_size[k]}`).join(", ") || "none"}</div></div>
  <div class="kpi"><div class="label">Full MSL run, clean</div><div class="value">${rng(t.full_run_h)} h</div><div class="sub">adjusted for code health: ${rng(t.adjusted_full_run_h)} h</div></div>
  <div class="kpi"><div class="label">Implementation, agent compute</div><div class="value">${rng(t.agent_compute_h)} h</div><div class="sub">adjusted: ${rng(t.adjusted_agent_compute_h)} h</div></div>
  <div class="kpi"><div class="label">Calendar days, one at a time</div><div class="value">${rng(t.calendar_days_sequential)}</div><div class="sub">not adjusted</div></div>
</div>`;
  const outside = t.outside_calibration
    ? `<div class="warn"><b>${t.outside_calibration} change(s) larger than any measured change</b> (marked *). Their hours are held at the largest calibrated value, not extrapolated, so the totals may be low for them.</div>`
    : "";
  const bySize = sizes.map((k) => {
    const cs = est.changes.filter((c) => c.tshirt === k);
    return `<tr><td><span class="pill">${sizeLabel(k)}</span></td><td class="num">${cs.length}</td><td class="num">${median(cs.map((c) => c.code_loc))}</td>`
      + `<td class="num">${rng([r1(cs.reduce((a, c) => a + c.full_run_h[0], 0)), r1(cs.reduce((a, c) => a + c.full_run_h[1], 0))])}</td></tr>`;
  }).join("\n");
  const rows = est.changes.map((c) => {
    const i = info.get(c.commit) || { date: "", subject: c.subject };
    const { title, ref } = prCell(i.subject, c.commit, url);
    const debt = c.touched_debt == null ? "n/a" : `${c.touched_debt} <span class="muted">${esc(c.touched_debt_band)}</span>`;
    return `<tr><td class="num">${esc(i.date)}</td><td>${ref}</td><td>${esc(title)}</td><td><span class="pill">${sizeLabel(c.tshirt)}${c.outside_calibration ? "*" : ""}</span></td>`
      + `<td class="num">${c.code_loc}</td><td class="num">${rng(c.full_run_h)}</td><td class="num">${rng(c.adjusted_full_run_h)}</td><td class="num">${debt}</td></tr>`;
  }).join("\n");
  return `${est.outlook ? outlookHtml(est.outlook) : ""}
<h2>Estimate detail</h2>
${kpis}
${outside}
<h2>By size</h2>
<div class="card"><div class="tablewrap"><table>
<tr><th>Size</th><th>Changes</th><th>Median code lines</th><th>MSL run h</th></tr>
${bySize}
</table></div></div>
<h2>All changes</h2>
<div class="card"><div class="tablewrap"><table>
<tr><th>Merged</th><th>PR</th><th>Title</th><th>Size</th><th>Code lines</th><th>MSL run h</th><th>Adjusted h</th><th>Debt of touched code</th></tr>
${rows}
</table></div></div>`;
}

const basis = (b) => `<span class="basis">${b}</span>`;

function outlookHtml(o) {
  const total = o.sizes.reduce((a, s) => a + s.changes, 0);
  const s8 = o.supervisors[o.supervisors.length - 1];
  return `<p class="muted">Every figure carries its basis: ${basis("Measured")} counted from git, ${basis("Estimated")} calculated by the estimator.</p>
<div class="kpis">
  <div class="kpi"><div class="label">Changes in the window</div><div class="value">${total}</div><div class="sub">${o.sizes.map((s) => `${s.size} ${s.changes}`).join(", ")} ${basis("Measured")}</div></div>
  <div class="kpi"><div class="label">Your team</div><div class="value">${o.window_weeks ?? "n/a"} weeks</div><div class="sub">${o.contributors} contributor${o.contributors === 1 ? "" : "s"} ${basis("Measured")}</div></div>
  <div class="kpi hl"><div class="label">With MSL</div><div class="value">${fmtRange(o.msl_estimate.range_h)} h</div><div class="sub">MSL time plus supervisor time ${basis("Estimated")}</div></div>
  <div class="kpi hl"><div class="label">With ${s8.supervisors} MSL supervisors</div><div class="value">${wk(s8.calendar_weeks)} weeks</div><div class="sub">${fmtRange(s8.hours)} hours ${basis("Estimated")}</div></div>
</div>
<h2>Project history in the window</h2>
<div class="card"><div class="tablewrap"><table>
<tr><th></th><th>Value</th><th>Basis</th></tr>
<tr><td>Contributors (authors of the changes, bots left out)</td><td class="num">${o.contributors}</td><td>${basis("Measured")}</td></tr>
<tr><td>Reviewers</td><td class="muted">not measured: needs pull request data from GitHub; this tool reads only the local clone</td><td></td></tr>
<tr><td>Average time from pull request to acceptance, by size</td><td class="muted">not measured: needs pull request data from GitHub</td><td></td></tr>
<tr><td>Changes merged</td><td class="num">${total}</td><td>${basis("Measured")}</td></tr>
</table></div></div>
<h2>Changes in the window, by size</h2>
<div class="card"><div class="tablewrap"><table>
<tr><th>Size</th><th>Changes</th><th>Median code lines</th><th>Basis</th></tr>
${o.sizes.map((s) => `<tr><td><span class="pill">${s.size}</span></td><td class="num">${s.changes}</td><td class="num">${s.median_code_lines == null ? "" : fmt(s.median_code_lines)}</td><td>${basis("Measured")}</td></tr>`).join("\n")}
<tr><td><b>Total</b></td><td class="num"><b>${total}</b></td><td></td><td></td></tr>
</table></div></div>
<h2>MSL estimate</h2>
<div class="card"><p>If those changes were developed with MSL, that would take</p><p class="big num">${fmtRange(o.msl_estimate.range_h)} hours</p><p class="muted">MSL time plus supervisor time. ${basis("Estimated")}</p></div>
<h2>MSL supervisors</h2>
<div class="card"><div class="tablewrap"><table>
<tr><th>MSL supervisors</th><th>Hours</th><th>Calendar weeks</th><th>Basis</th></tr>
${o.supervisors.map((r) => `<tr><td class="num">${r.supervisors}</td><td class="num">${fmtRange(r.hours)}</td><td class="num">${wk(r.calendar_weeks)}</td><td>${basis("Estimated")}</td></tr>`).join("\n")}
<tr><td>Your team</td><td></td><td class="num">${o.window_weeks ?? "n/a"}</td><td>${basis("Measured")}</td></tr>
</table></div>
<p class="muted">Calendar weeks assume ${o.hours_per_week / 5} hours a day, 5 days a week. Adding supervisors does not scale linearly.</p></div>
<h2>Notes</h2>
<div class="card"><ul>${NOTES(o).map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`;
}

function rangeSection(est) {
  const e = est.estimate, a = est.adjusted, s = est.size;
  return `<h2>Estimate: one change</h2>
<div class="kpis">
  <div class="kpi"><div class="label">Size</div><div class="value">${esc(sizeLabel(s.tshirt))}</div><div class="sub">${s.code_loc} code lines</div></div>
  <div class="kpi"><div class="label">Full MSL run, clean</div><div class="value">${rng(e.ai_msl_full_run_hours_clean)} h</div><div class="sub">adjusted for code health: ${rng(a.adjusted_full_run_h)} h</div></div>
  <div class="kpi"><div class="label">Implementation, agent compute</div><div class="value">${rng(e.ai_msl_actual_agent_compute_hours)} h</div><div class="sub">adjusted: ${rng(a.adjusted_agent_compute_h)} h</div></div>
  <div class="kpi"><div class="label">Calendar days</div><div class="value">${rng(e.ai_msl_calendar_days)}</div><div class="sub">not adjusted</div></div>
</div>`;
}

function healthSection(h) {
  const s = h.scores;
  const top = h.directories.filter((d) => d.change_risk_score != null)
    .sort((a, b) => b.change_risk_score - a.change_risk_score || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)).slice(0, 10)
    .map((d) => `<tr><td><code>${esc(d.path)}</code></td><td class="num">${d.loc}</td><td class="num">${d.change_risk_score} <span class="muted">${esc(d.crs_interpretation)}</span></td><td>${esc(d.risk_level)}</td></tr>`).join("\n");
  const debt = Object.entries(h.debt).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${v.critical}</td><td class="num">${v.high}</td><td class="num">${v.medium}</td><td class="num">${v.low}</td></tr>`).join("\n");
  const notes = [
    ...(h.confidence.crs_dimensions_unscored.length ? [`Not scored: ${h.confidence.crs_dimensions_unscored.join(", ")}; their weight is spread over the scored dimensions.`] : []),
    ...h.notes,
  ].map((n) => `<li>${esc(n)}</li>`).join("");
  return `<h2>Code health</h2>
<div class="kpis">
  <div class="kpi"><div class="label">System change risk</div><div class="value">${num(s.system_change_risk)}</div><div class="sub">${esc(s.system_change_risk_band)}, 0 to 100</div></div>
  <div class="kpi"><div class="label">Human Intervention Index</div><div class="value">${num(s.hii.value)}</div><div class="sub">${esc(s.hii.band)}${s.hii.degraded.length ? `, ${esc(s.hii.degraded.join(", "))} not measured` : ""}</div></div>
  <div class="kpi"><div class="label">Hotspot directories</div><div class="value">${s.hotspots}</div><div class="sub">change risk above 70</div></div>
  <div class="kpi"><div class="label">Average composite risk</div><div class="value">${num(s.average_composite_risk)}</div><div class="sub">0 to 100</div></div>
</div>
<p class="muted">Confidence: ${esc(h.confidence.level)} (method: ${esc(h.confidence.method)}). Tools used: ${esc(h.tools_used.length ? h.tools_used.join(", ") : "git only")}. Size: ${h.size.code_loc} code lines in ${h.size.code_files} files, ${h.size.directories} directories, ${h.size.test_files} test files. History: ${h.history.contributors_12mo} contributors and ${h.history.commits_12mo} commits in the last 12 months. Languages: ${esc(h.technology.languages.map((l) => `${l.name} ${l.share_pct}%`).join(", ") || "none detected")}. Frameworks: ${esc(h.technology.frameworks.join(", ") || "none detected")}. Not measured by this tool: ${esc(s.composite_terms_not_measured.join(", "))}.</p>
${notes ? `<div class="card"><ul>${notes}</ul></div>` : ""}
${top ? `<div class="card"><div class="tablewrap"><table>
<tr><th>Top directories by change risk</th><th>Code lines</th><th>Change risk</th><th>Level</th></tr>
${top}
</table></div></div>` : ""}
${debt ? `<div class="card"><div class="tablewrap"><table>
<tr><th>Debt category</th><th>Critical</th><th>High</th><th>Medium</th><th>Low</th></tr>
${debt}
</table></div></div>` : ""}`;
}

const STYLE = `<style>
  :root{
    --bg:#fafafa; --surface:#ffffff; --surface-2:#f5f5f5; --ink:#171717; --muted:#525252; --line:#e5e5e5; --navy:#0c2340;
    --accent:#c2410c; --accent-soft:#fff7ed; --accent-soft-line:#fed7aa; --warn:#b45309; --warn-soft:#fffbeb;
    --shadow:0 1px 2px rgba(3,19,40,.05),0 6px 20px rgba(3,19,40,.06);
  }
  @media (prefers-color-scheme: dark){
    :root:not([data-theme="light"]){
      --bg:#031328; --surface:#0c2340; --surface-2:#163456; --ink:#ffffff; --muted:#94a3b8; --line:#163456; --navy:#ffffff;
      --accent:#ff9900; --accent-soft:#163456; --accent-soft-line:#3d6a90; --warn:#fbbf24; --warn-soft:#2a2112;
      --shadow:0 1px 2px rgba(0,0,0,.3),0 8px 26px rgba(0,0,0,.35);
    }
  }
  :root[data-theme="dark"]{
    --bg:#031328; --surface:#0c2340; --surface-2:#163456; --ink:#ffffff; --muted:#94a3b8; --line:#163456; --navy:#ffffff;
    --accent:#ff9900; --accent-soft:#163456; --accent-soft-line:#3d6a90; --warn:#fbbf24; --warn-soft:#2a2112;
    --shadow:0 1px 2px rgba(0,0,0,.3),0 8px 26px rgba(0,0,0,.35);
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
  main{max-width:1040px;margin:0 auto;padding:32px 16px 64px}
  .brand{display:inline-flex;align-items:center;gap:10px;margin-bottom:16px}
  .brand svg{width:28px;height:28px;display:block;flex:none}
  .brand .name{font-size:18px;font-weight:700;color:var(--navy)}
  h1{font-size:clamp(22px,4.5vw,30px);line-height:1.2;margin:0 0 10px;color:var(--navy)}
  .lede{color:var(--muted);margin:0 0 22px;max-width:70ch}
  h2{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:34px 0 12px}
  .card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:12px 0;box-shadow:var(--shadow)}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:12px 0}
  .kpi{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:var(--shadow)}
  .kpi .label{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.04em;font-weight:600}
  .kpi .value{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;font-size:21px;font-weight:600;color:var(--navy);margin-top:4px}
  .kpi .sub{color:var(--muted);font-size:13px}
  .tablewrap{overflow-x:auto}
  table{border-collapse:collapse;width:100%;font-size:14px}
  th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
  th{color:var(--muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  tr:last-child td{border-bottom:0}
  .meta td:first-child{color:var(--muted);width:30%}
  .num{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap}
  code{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;font-size:.9em;background:var(--surface-2);padding:1px 5px;border-radius:5px}
  .pill{display:inline-block;font-family:ui-monospace,monospace;font-size:12px;font-weight:600;padding:1px 8px;border-radius:999px;background:var(--accent-soft);border:1px solid var(--accent-soft-line);color:var(--accent)}
  .warn{background:var(--warn-soft);border-left:4px solid var(--warn);border-radius:10px;padding:12px 16px;margin:14px 0}
  .warn b{color:var(--warn)}
  a{color:var(--accent);font-weight:600}
  .muted{color:var(--muted);font-size:13.5px}
  .kpi.hl{background:var(--accent-soft);border-color:var(--accent-soft-line)}
  .big{font-size:26px;font-weight:700;color:var(--navy);margin:6px 0}
  .basis{display:inline-block;font-size:11px;font-weight:600;padding:0 6px;border-radius:6px;border:1px solid var(--line);color:var(--muted);background:var(--surface-2);white-space:nowrap}
  ul{padding-left:22px;margin:4px 0}
  footer{margin-top:36px;color:var(--muted);font-size:13px}
</style>`;

const LOGO = `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M22.9414 13.6185C22.7909 12.0248 22.9414 10.2623 22.5086 8.74363C21.6996 5.8937 18.708 4 15.7917 4C12.9319 4 10.2978 5.81871 9.20651 8.51864C8.98074 9.17487 9.056 10.4123 9.43229 10.6373C10.5236 11.3686 10.8246 10.4123 11.2573 9.47486C11.6901 8.0874 12.8002 7.07492 14.0984 6.56869C15.4154 6.06245 16.9394 6.21245 18.1812 6.86868C19.423 7.52491 20.3073 8.68738 20.6648 10.0749C20.9658 11.3873 20.74 12.8498 19.931 14.0123C18.2565 16.5622 15.1144 16.9184 12.5556 15.0247C11.4643 14.1435 10.2978 13.4873 9.056 12.981C7.23095 12.4748 5.33065 12.681 3.65612 13.5623C2.05686 14.406 0.890335 15.9435 0.363518 17.6872C-0.878264 21.3996 1.17256 25.337 4.82265 26.5744C8.47273 27.8869 12.4991 26.0682 13.8162 22.4308C14.0419 21.8496 13.9667 20.7621 13.5904 20.4621C12.3486 19.5809 12.1981 20.6871 11.8406 21.5496C11.4079 22.937 10.2978 24.0245 8.99955 24.5307C7.60725 25.037 6.1585 24.887 4.91672 24.1745C3.59968 23.5933 2.71538 22.4308 2.3579 21.0433C2.00041 19.7309 2.28264 18.2684 3.01642 17.1059C4.7662 14.556 7.90829 14.1247 10.4671 16.0935C15.4342 19.8059 19.2348 19.0746 22.6027 13.8435C22.6592 13.6748 22.8661 13.6748 22.9414 13.6185ZM22.9414 13.6185C23.2989 14.4247 24.1079 14.931 24.9169 14.781C27.3252 14.781 29.3761 16.5247 29.7336 18.8496C30.091 21.0246 28.9998 23.2183 27.0242 24.1558C24.9734 25.0932 22.6403 24.662 21.0975 23.0683C20.74 22.712 20.2132 22.412 19.7805 22.1871C19.3477 23.0683 18.614 23.7245 19.7052 24.737C21.756 26.7807 24.8229 27.3619 27.5322 26.3307C30.3168 25.1682 32.1419 22.3933 31.9913 19.3371C31.8596 16.3747 29.8088 13.7498 26.9678 12.8873C25.5755 12.306 23.9762 12.5873 22.9414 13.6185Z" fill="#F89900"/></svg>`;

export function reportHtml(repo, { estimate, health, warnings = [], toolVersion = "0", repository = null }) {
  const url = webUrl(repo);
  const name = url ? url.replace("https://github.com/", "") : path.basename(path.resolve(repo));
  const isWindow = estimate.mode === "window";
  const what = isWindow ? `${showBound(estimate.since)} to ${estimate.until ? showBound(estimate.until) : "now"}${/\+0000$/.test(estimate.since) ? ", whole days in UTC" : ""}` : `range ${estimate.range}`;
  const shortWhat = isWindow ? `${String(estimate.since).slice(0, 10)} to ${String(estimate.until || "now").slice(0, 10)}` : "one change";
  const meta = [
    ["Repository", url ? `<a href="${url}">${esc(name)}</a>` : esc(name)],
    ...(repository ? [["Origin", esc(repository.origin || "not set")],
      ["Last commit", `${esc(repository.last_commit || "n/a")} on <code>${esc(repository.line)}</code>${repository.shallow ? ", shallow clone" : ""}`]] : []),
    ...(isWindow ? [["Line of history", `<code>${esc(estimate.ref)}</code>, first-parent commits`]] : []),
    [isWindow ? "Window" : "Change", esc(what)],
    ["Analysis confidence", `${esc(health.confidence.level)}; tools used: ${esc(health.tools_used.length ? health.tools_used.join(", ") : "git only")}`],
  ].map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("\n");
  const warn = warnings.map((w) => `<div class="warn"><b>Warning.</b> ${esc(w)}</div>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI-MSL Effort Estimate</title>
${STYLE}
</head>
<body>
<main>
<header>
  <span class="brand">${LOGO}<span class="name">CloudGeometry</span></span>
  <h1>AI-MSL effort estimate: ${esc(name)}, ${esc(shortWhat)}</h1>
  <p class="lede">What the changes in this window would take with AI-MSL, next to what they took your team, with every change estimated as a clean AI-MSL run and the code health of the repository. Generated on this machine by msl-estimate. Nothing was sent anywhere.</p>
</header>
${warn}
<div class="card"><div class="tablewrap"><table class="meta">
${meta}
</table></div></div>
${isWindow ? windowSection(repo, estimate, url) : rangeSection(estimate)}
${healthSection(health)}
<h2>How to read this</h2>
<div class="card"><ul>
<li>The estimate is model-free: change size from git, mapped to calibrated ranges of measured AI-MSL runs. Ranges are provisional.</li>
<li>Implementation hours grow smoothly with the code lines of a change; the size label (S, M, L, XL) is for reading only. Calendar days still follow the size label.</li>
<li>The code-health adjustment changes implementation hours only, by -3% to +5% by the debt of the touched code. Read the health scores as a map of where risk sits, not as a source of hours.</li>
<li>Changes without code or tests, such as dependency bumps or documentation, are not counted.</li>
<li>Scores use the same 0 to 100 scales as the AI-MSL assessment. A term that was not measured is left out, never counted as zero.</li>
</ul></div>
<footer>Generated on this machine by msl-estimate ${esc(toolVersion)}. This page loads nothing from the network. It names your repository, directories and commits: it is for you, not for sharing. The shareable profile is msl-profile.json.</footer>
</main>
</body>
</html>
`;
}
