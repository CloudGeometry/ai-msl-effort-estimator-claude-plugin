// The set of files the health analysis looks at: tracked source files,
// tests and generated or vendored files excluded.
import fs from "node:fs";
import path from "node:path";
import { git } from "../git.js";
import { classify, isTest, isSkip, ownModuleRules } from "../size.js";

export const dirOf = (p) => {
  const d = path.posix.dirname(p);
  return d === "" ? "." : d;
};

export function trackedFiles(repo) {
  return git(repo, ["ls-files", "-z"]).split("\0").filter(Boolean);
}

export function codeFiles(repo, tracked = trackedFiles(repo)) {
  const own = ownModuleRules(repo);
  return tracked.filter((p) => classify(p, own) === "code");
}

export function testFiles(tracked, own = []) {
  return tracked.filter((p) => !isSkip(p, own) && isTest(p) && classify(p, own) === "test");
}

// Line count without scc: plain non-blank lines.
export function countLines(repo, rel) {
  try {
    const s = fs.readFileSync(path.join(repo, rel), "utf8");
    let n = 0;
    for (const line of s.split("\n")) if (line.trim()) n++;
    return n;
  } catch {
    return 0;
  }
}
