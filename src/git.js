// Thin wrapper around the local git binary. The only external process the
// core uses. No network: every command here reads the local repository; the
// only write is excludeFromGit below, to the clone's local exclude file.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export class GitError extends Error {}

export function git(repo, args) {
  try {
    return execFileSync("git", ["-C", repo, ...args], {
      encoding: "utf8",
      maxBuffer: 256 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (e) {
    const msg = (e.stderr && e.stderr.toString().trim()) || `git ${args[0]} failed`;
    throw new GitError(msg);
  }
}

// The main line of history: the remote default branch if known, else a local
// main or master, else HEAD. Feature branches checked out locally do not count.
export function mainline(repo) {
  const r = tryGit(repo, ["symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD"]);
  if (r.ok && r.out.trim()) return r.out.trim();
  for (const b of ["main", "master"]) {
    if (tryGit(repo, ["rev-parse", "--verify", "--quiet", `refs/heads/${b}`]).ok) return b;
  }
  return "HEAD";
}

export function isShallow(repo) {
  const r = tryGit(repo, ["rev-parse", "--is-shallow-repository"]);
  return r.ok && r.out.trim() === "true";
}

export const SHALLOW_WARNING = "This is a shallow clone: history is cut off, so the window may miss changes " +
  "and churn, ownership and coupling are underestimated. Run git fetch --unshallow first for a full result.";

export function tryGit(repo, args) {
  try {
    return { ok: true, out: git(repo, args) };
  } catch {
    return { ok: false, out: "" };
  }
}

// Keep a results directory that sits inside a git work tree out of `git status`,
// by adding it to that repository's .git/info/exclude. The exclude file is local
// to the clone: no tracked file changes and nothing is pushed. Returns the line
// added and the work tree it was added to (the repository that holds the output
// folder, which may not be the one analysed), or null when the directory is outside
// any repository, is the work tree root, or is already ignored.
export function excludeFromGit(dir) {
  let abs;
  try { abs = fs.realpathSync(path.resolve(dir)); } catch { return null; }
  const top = tryGit(abs, ["rev-parse", "--show-toplevel"]);
  if (!top.ok || !top.out.trim()) return null;
  const root = fs.realpathSync(top.out.trim());
  const rel = path.relative(root, abs);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  const line = "/" + rel.split(path.sep).join("/") + "/";
  // ask about a file inside: asked about the directory path itself, git counts a
  // blank CRLF line of .gitignore (a Windows checkout) as a match
  if (tryGit(root, ["check-ignore", "-q", "--no-index", line.slice(1) + "report.html"]).ok) return null;
  const ex = tryGit(root, ["rev-parse", "--git-path", "info/exclude"]);
  if (!ex.ok || !ex.out.trim()) return null;
  const file = path.resolve(root, ex.out.trim());
  let text = "";
  try { text = fs.readFileSync(file, "utf8"); } catch { /* no exclude file yet */ }
  if (text.split(/\r?\n/).includes(line)) return null;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, (text && !text.endsWith("\n") ? "\n" : "") + line + "\n");
  return { line, root };
}

// The line printed after an exclusion. It names the repository whose exclude file
// changed, so it is clear when that is not the repository that was analysed.
export function exclusionNote({ line, root }, analysed) {
  let same = false;
  try { const t = tryGit(fs.realpathSync(path.resolve(analysed)), ["rev-parse", "--show-toplevel"]); same = t.ok && fs.realpathSync(t.out.trim()) === root; } catch { /* not a repository */ }
  const where = same ? "this clone's .git/info/exclude" : `the .git/info/exclude of ${root} (the repository that holds the output folder, not the one analysed)`;
  return `added ${line} to ${where} so the results stay out of git status there (local, nothing is committed or pushed; --no-exclude skips this)`;
}

// The origin remote as text that is safe to print: no user name, password or
// token, no query. A local proxy URL (as in some cloud sessions) is shown as
// owner/repo. Read from the local git config only.
export function displayOrigin(url) {
  if (!url) return null;
  const u = url.trim();
  const gh = u.match(/github\.com[:/]+([^/\s]+)\/([^/\s?#]+?)(\.git)?\/?(?:[?#].*)?$/);
  if (gh) return `github.com/${gh[1]}/${gh[2]}`;
  if (/^[a-zA-Z]:[\\/]/.test(u)) return path.win32.basename(u).replace(/\.git$/, "") || null;
  // user@host:path (scp-like)
  const scp = !u.includes("://") && u.match(/^(?:[^@/\s]+@)?([^:/\s]{2,}):(.+?)(\.git)?\/?$/);
  if (scp) return `${scp[1]}/${scp[2]}`;
  let p;
  try { p = new URL(u); } catch { return path.basename(u).replace(/\.git$/, "") || null; }
  const parts = p.pathname.replace(/\.git\/?$/, "").split("/").filter(Boolean);
  if (/^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/.test(p.hostname)) return parts.slice(-2).join("/") || null;
  if (p.protocol === "file:") return parts.slice(-1).join("/") || null;
  return [p.hostname, ...parts].join("/");
}

// Where the analyzed history comes from: origin, the line of history, the date
// of its last commit, and whether the clone is shallow. Local git only.
export function repoInfo(repo, line = null) {
  if (!tryGit(repo, ["rev-parse", "--git-dir"]).ok) return { git_repository: false, origin: null, line: null, last_commit: null, shallow: false };
  const ref = line || mainline(repo);
  const o = tryGit(repo, ["config", "--get", "remote.origin.url"]);
  const d = tryGit(repo, ["log", "-1", "--format=%cs", ref, "--"]);
  return {
    git_repository: true,
    origin: o.ok ? displayOrigin(o.out) : null,
    line: ref,
    last_commit: d.ok && d.out.trim() ? d.out.trim() : null,
    shallow: isShallow(repo),
  };
}

export const STALE_DAYS = 30;

export function staleWarning(info, now = new Date()) {
  if (!info.last_commit) return null;
  const days = Math.floor((now.getTime() - Date.parse(info.last_commit + "T00:00:00Z")) / 86400000);
  if (days <= STALE_DAYS) return null;
  return `The last commit on ${info.line} is from ${info.last_commit}, ${days} days ago. If the project is still active, ` +
    "this may be a fork or an old clone that is behind: the window may miss changes. Check the origin above.";
}
