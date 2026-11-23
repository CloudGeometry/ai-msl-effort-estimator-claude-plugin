// Function-level cyclomatic complexity from lizard's CSV output.
import { runTool } from "../run.js";

// Minimal CSV line parser (double-quoted fields may contain commas).
export function parseCsvLine(line) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

// Returns Map file -> [{ccn, nloc}]
export function functionsWithLizard(repo, cmd, codeList) {
  const functions = new Map();
  if (!codeList.length) return functions;
  // Pass the file list on stdin-free argv in chunks to stay under OS limits.
  const CHUNK = 400;
  for (let i = 0; i < codeList.length; i += CHUNK) {
    const part = codeList.slice(i, i + CHUNK);
    let out;
    try {
      out = runTool(cmd, ["--csv", ...part], { cwd: repo });
    } catch (e) {
      out = e.stdout ? e.stdout.toString() : ""; // lizard exits non-zero on warnings
    }
    for (const line of out.split("\n")) {
      if (!line.trim()) continue;
      const c = parseCsvLine(line.trim());
      if (c.length < 7) continue;
      const nloc = Number(c[0]), ccn = Number(c[1]);
      if (!Number.isFinite(ccn)) continue;
      const file = c[6].replace(/\\/g, "/").replace(/^\.\//, "");
      if (!functions.has(file)) functions.set(file, []);
      functions.get(file).push({ ccn, nloc });
    }
  }
  return functions;
}
