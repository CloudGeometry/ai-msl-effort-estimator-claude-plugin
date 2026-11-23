// Churn, ownership and temporal coupling from git history.
// Author identities are only used as anonymous counters in memory: they are
// never written to any output.
import { git } from "../git.js";
import { dirOf } from "./files.js";

const COUPLING = { minDegree: 30, minRevs: 5, minSharedRevs: 5, maxChangesetSize: 30 };

export function readHistory(repo, { months = 12, churnMonths = 6, codeSet, now = null } = {}) {
  // "now" can be pinned (tests, reproducible reports); default is the current time.
  const nowSec = now ? Date.parse(now) / 1000 : Date.now() / 1000;
  const iso = (sec) => new Date(sec * 1000).toISOString();
  const since = nowSec - months * 30.44 * 86400;
  const churnCut = nowSec - churnMonths * 30.44 * 86400;
  const out = git(repo, ["log", "--no-merges", `--since=${iso(since)}`, `--until=${iso(nowSec)}`,
    "--format=@@%x09%ct%x09%aE", "--name-only"]);

  const authorIds = new Map();
  const commits = [];
  let cur = null;
  for (const line of out.split("\n")) {
    if (line.startsWith("@@\t")) {
      const [, ts, author] = line.split("\t");
      const key = author.toLowerCase();
      if (!authorIds.has(key)) authorIds.set(key, authorIds.size);
      cur = { ts: Number(ts), author: authorIds.get(key), files: [] };
      commits.push(cur);
    } else if (line.trim() && cur) {
      const f = line.trim();
      if (codeSet.has(f)) cur.files.push(f);
    }
  }
  authorIds.clear(); // identities are not kept past this point

  const fileRevs = new Map();
  const dirCommits = new Map();   // dir -> Set(commit index)
  const dirAuthors = new Map();   // dir -> Map(authorId -> commits)
  const dirChurn6 = new Map();    // dir -> commits in the churn window
  const pairShared = new Map();   // "a\0b" -> shared revs
  const authors = new Set();

  commits.forEach((c, idx) => {
    if (!c.files.length) return;
    authors.add(c.author);
    const dirs = new Set(c.files.map(dirOf));
    for (const d of dirs) {
      if (!dirCommits.has(d)) dirCommits.set(d, new Set());
      dirCommits.get(d).add(idx);
      if (!dirAuthors.has(d)) dirAuthors.set(d, new Map());
      const m = dirAuthors.get(d);
      m.set(c.author, (m.get(c.author) || 0) + 1);
      if (c.ts >= churnCut) dirChurn6.set(d, (dirChurn6.get(d) || 0) + 1);
    }
    if (c.files.length <= COUPLING.maxChangesetSize) {
      const fs = [...new Set(c.files)].sort();
      for (const f of fs) fileRevs.set(f, (fileRevs.get(f) || 0) + 1);
      for (let i = 0; i < fs.length; i++) {
        for (let j = i + 1; j < fs.length; j++) {
          const k = fs[i] + "\0" + fs[j];
          pairShared.set(k, (pairShared.get(k) || 0) + 1);
        }
      }
    }
  });

  // Temporal coupling: degree = shared revisions / mean revisions of the pair.
  const fileCouplingMax = new Map();
  let coupledPairs = 0;
  for (const [k, shared] of pairShared) {
    if (shared < COUPLING.minSharedRevs) continue;
    const [a, b] = k.split("\0");
    const avg = (fileRevs.get(a) + fileRevs.get(b)) / 2;
    if (avg < COUPLING.minRevs) continue;
    const degree = Math.round((100 * shared) / avg);
    if (degree < COUPLING.minDegree) continue;
    coupledPairs++;
    for (const f of [a, b]) fileCouplingMax.set(f, Math.max(fileCouplingMax.get(f) || 0, degree));
  }

  const byDir = new Map();
  for (const [d, set] of dirCommits) {
    const counts = [...dirAuthors.get(d).values()];
    const total = set.size;
    const top = Math.max(...counts);
    byDir.set(d, {
      commits: total,
      churn_recent: dirChurn6.get(d) || 0,
      author_count: counts.length,
      primary_owner_pct: Math.round((100 * top) / total),
    });
  }
  const dirCouplingMax = new Map();
  for (const [f, deg] of fileCouplingMax) {
    const d = dirOf(f);
    dirCouplingMax.set(d, Math.max(dirCouplingMax.get(d) || 0, deg));
  }

  const first = commits.length ? Math.min(...commits.map((c) => c.ts)) : null;
  return {
    commits_in_window: commits.filter((c) => c.files.length).length,
    contributors: authors.size,
    history_days: first ? Math.round((nowSec - first) / 86400) : 0,
    byDir,
    dirCouplingMax,
    coupledPairs,
  };
}

export function historyLengthDays(repo) {
  try {
    const out = git(repo, ["log", "--reverse", "--format=%ct", "--max-parents=0"]).trim().split("\n")[0];
    const last = git(repo, ["log", "-1", "--format=%ct"]).trim();
    return out ? Math.round((Number(last) - Number(out)) / 86400) : 0;
  } catch {
    return 0;
  }
}
