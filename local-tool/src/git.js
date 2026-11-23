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

export function tryGit(repo, args) {
  try {
    return { ok: true, out: git(repo, args) };
  } catch {
    return { ok: false, out: "" };
  }
}
