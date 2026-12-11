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
// added, or null when the directory is outside any repository, is the work tree
// root, or is already ignored.
export function excludeFromGit(dir) {
  let abs;
  try { abs = fs.realpathSync(path.resolve(dir)); } catch { return null; }
  const top = tryGit(abs, ["rev-parse", "--show-toplevel"]);
  if (!top.ok || !top.out.trim()) return null;
  const root = fs.realpathSync(top.out.trim());
  const rel = path.relative(root, abs);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  const line = "/" + rel.split(path.sep).join("/") + "/";
  if (tryGit(root, ["check-ignore", "-q", "--no-index", line.slice(1)]).ok) return null;
  const ex = tryGit(root, ["rev-parse", "--git-path", "info/exclude"]);
  if (!ex.ok || !ex.out.trim()) return null;
  const file = path.resolve(root, ex.out.trim());
  let text = "";
  try { text = fs.readFileSync(file, "utf8"); } catch { /* no exclude file yet */ }
  if (text.split(/\r?\n/).includes(line)) return null;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, (text && !text.endsWith("\n") ? "\n" : "") + line + "\n");
  return line;
}
