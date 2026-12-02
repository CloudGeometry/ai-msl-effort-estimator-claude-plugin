// Thin wrapper around the local git binary. The only external process the
// core uses. No network: every command here reads the local repository.
import { execFileSync } from "node:child_process";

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
