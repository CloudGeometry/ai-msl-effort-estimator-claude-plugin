// Duplicated lines per file from jscpd's JSON report.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runTool } from "../run.js";

function addRange(map, file, start, end) {
  if (!map.has(file)) map.set(file, new Set());
  const s = map.get(file);
  for (let i = start; i <= end; i++) s.add(i);
}

function relPath(repo, name) {
  let r = name.replace(/\\/g, "/");
  const root = path.resolve(repo).replace(/\\/g, "/").replace(/\/$/, "") + "/";
  if (r.toLowerCase().startsWith(root.toLowerCase())) r = r.slice(root.length);
  return r.replace(/^\.\//, "");
}

// Returns Map file -> duplicated line count
export function duplicationWithJscpd(repo, cmd, codeList) {
  const dup = new Map();
  if (!codeList.length) return dup;
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "est-jscpd-"));
  try {
    // Scan the repository root so reported paths are relative to it (absolute in older
    // versions; both are normalized). Only flags common to jscpd 3, 4 and 5 are used;
    // no option that loads a model or calls a service.
    try {
      runTool(cmd, ["--silent", "--reporters", "json", "--output", outDir,
        "--ignore", "**/node_modules/**,**/dist/**,**/build/**,**/vendor/**,**/*.min.*",
        "."], { cwd: repo });
    } catch { /* jscpd exits non-zero when it finds clones above a threshold */ }
    const report = path.join(outDir, "jscpd-report.json");
    if (!fs.existsSync(report)) return dup;
    const codeSet = new Set(codeList);
    const j = JSON.parse(fs.readFileSync(report, "utf8"));
    for (const d of j.duplicates || []) {
      for (const f of [d.firstFile, d.secondFile]) {
        const rel = relPath(repo, f.name);
        if (codeSet.has(rel)) addRange(dup, rel, f.start, f.end);
      }
    }
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  return new Map([...dup].map(([k, v]) => [k, v.size]));
}
