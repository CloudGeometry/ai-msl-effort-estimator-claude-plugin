// Period mode: estimate every change landed in a time window.
// A month of commits is many changes, each with its own fixed pipeline cost,
// so we walk first-parent history (one first-parent commit = one landed change).
import { git, GitError } from "./git.js";
import { probe } from "./size.js";
import { estimate, loadCoefficients, round1 } from "./estimate.js";

// A bare date ("2026-08-11") means the whole day: git would otherwise take the
// current time of day, so the same window would give different changes by run time.
// A date alone is a whole day in UTC, so a window means the same on any computer and
// the same as on the website (v1).
export function windowBound(value, end = false) {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return `${value.trim()} ${end ? "23:59:59" : "00:00:00"} +0000`;
  return value;
}

// A whole-day bound back to its date, for the report: "2026-09-07 00:00:00 +0000" -> "2026-09-07".
export const showBound = (v) => String(v ?? "").replace(/ (00:00:00|23:59:59) \+0000$/, "");

export function listLandedChanges(repo, since, until = null, ref = null) {
  since = windowBound(since);
  until = windowBound(until, true);
  const args = ["log", "--first-parent", `--since=${since}`, "--pretty=%H%x09%s"];
  if (until) args.push(`--until=${until}`);
  if (ref) args.push(ref);
  const changes = [];
  for (const line of git(repo, args).split("\n")) {
    const i = line.indexOf("\t");
    if (i < 0) continue;
    changes.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
  }
  return changes;
}

const sum = (arr, key, i) => round1(arr.reduce((a, c) => a + c[key][i], 0));

// keepFiles: also return the code files each change touched (lines added per file),
// for the health adjustment. Off by default so the output matches the reference.
export function estimatePeriod(repo, since, until = null, coeff = loadCoefficients(), ref = null, { keepFiles = false } = {}) {
  const changes = [];
  for (const [h, subj] of listLandedChanges(repo, since, until, ref)) {
    let size;
    try {
      size = probe(repo, `${h}^1..${h}`, { warn: false, coeff });
    } catch (e) {
      if (e instanceof GitError) continue; // root commit
      throw e;
    }
    if (size.code_loc === 0 && size.test_loc === 0) continue;
    const est = estimate(size.tshirt, size.code_loc, coeff);
    changes.push({
      commit: h.slice(0, 10),
      subject: subj.slice(0, 70),
      tshirt: size.tshirt,
      code_loc: size.code_loc,
      outside_calibration: est.outside_calibration,
      full_run_h: est.ai_msl_full_run_hours_clean,
      agent_compute_h: est.ai_msl_actual_agent_compute_hours,
      calendar_days: est.ai_msl_calendar_days,
      ...(keepFiles ? { files: size.by_file.filter((f) => f.class === "code").map((f) => [f.path, f.added]) } : {}),
    });
  }
  const bySize = {};
  for (const c of changes) bySize[c.tshirt] = (bySize[c.tshirt] || 0) + 1;
  return {
    changes,
    totals: {
      changes: changes.length,
      by_size: bySize,
      outside_calibration: changes.filter((c) => c.outside_calibration).length,
      full_run_h: [sum(changes, "full_run_h", 0), sum(changes, "full_run_h", 1)],
      agent_compute_h: [sum(changes, "agent_compute_h", 0), sum(changes, "agent_compute_h", 1)],
      calendar_days_sequential: [sum(changes, "calendar_days", 0), sum(changes, "calendar_days", 1)],
    },
  };
}

// People who wrote the counted changes: for each change, the authors of the
// non-merge commits it brings (h^1..h: the commit itself, or the commits of a merged
// branch). Counted, never named. Bots are left out, and one person with several emails
// counts once: emails that share an author name, or a GitHub noreply address with the
// same login, are one person. The website (v1) counts the same way.
export function contributorsOfChanges(repo, commits) {
  const pairs = [];
  for (const h of commits) {
    let out = "";
    try { out = git(repo, ["log", "--no-merges", "--pretty=%ae%x09%an", `${h}^1..${h}`]); }
    catch { out = git(repo, ["log", "-1", "--pretty=%ae%x09%an", h]); }   // the first commit of a repository
    for (const l of out.split("\n")) if (l.trim()) pairs.push(l.split("\t"));
  }
  return countPeople(pairs);
}

const isBot = (email, name) => /\[bot\]|^bot@|-bot@|\bbot\b/i.test(`${email} ${name}`);
const noreplyLogin = (email) => { const m = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i); return m ? m[1] : null; };

export function countPeople(pairs) {
  const parent = new Map();
  const find = (k) => { while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); } return k; };
  const add = (k) => { if (!parent.has(k)) parent.set(k, k); return k; };
  const join = (a, b) => { parent.set(find(add(a)), find(add(b))); };
  for (const [email = "", name = ""] of pairs) {
    const e = email.trim().toLowerCase(), n = name.trim().toLowerCase();
    if (!e || isBot(e, n)) continue;
    const keys = [`e:${e}`];
    if (n) keys.push(`n:${n}`);
    const login = noreplyLogin(e);
    if (login) keys.push(`n:${login}`);
    add(keys[0]);
    for (const k of keys.slice(1)) join(keys[0], k);
  }
  const roots = new Set();
  for (const k of parent.keys()) if (k.startsWith("e:")) roots.add(find(k));
  return roots.size;
}
