// Line coverage from coverage reports already present in the repository
// (lcov, Cobertura XML, Istanbul summary). Nothing is executed.
import fs from "node:fs";
import path from "node:path";

const CANDIDATES = [
  "coverage/lcov.info", "lcov.info", "coverage/coverage-summary.json",
  "coverage.xml", "coverage/cobertura-coverage.xml", "cobertura.xml",
];

function norm(repo, p) {
  let r = p.replace(/\\/g, "/");
  const root = repo.replace(/\\/g, "/").replace(/\/$/, "") + "/";
  if (r.startsWith(root)) r = r.slice(root.length);
  return r.replace(/^\.\//, "");
}

function parseLcov(repo, text, out) {
  let file = null, found = 0, hit = 0;
  for (const line of text.split("\n")) {
    if (line.startsWith("SF:")) { file = norm(repo, line.slice(3).trim()); found = hit = 0; }
    else if (line.startsWith("LF:")) found = Number(line.slice(3));
    else if (line.startsWith("LH:")) hit = Number(line.slice(3));
    else if (line.startsWith("end_of_record") && file) { out.set(file, { found, hit }); file = null; }
  }
}

function parseIstanbul(repo, text, out) {
  const j = JSON.parse(text);
  for (const [k, v] of Object.entries(j)) {
    if (k === "total" || !v.lines) continue;
    out.set(norm(repo, k), { found: v.lines.total, hit: v.lines.covered });
  }
}

function parseCobertura(repo, text, out) {
  const re = /<class\b[^>]*\bfilename="([^"]+)"[^>]*>([\s\S]*?)<\/class>/g;
  let m;
  while ((m = re.exec(text))) {
    const lines = [...m[2].matchAll(/<line\b[^>]*\bhits="(\d+)"/g)];
    const prev = out.get(norm(repo, m[1])) || { found: 0, hit: 0 };
    out.set(norm(repo, m[1]), {
      found: prev.found + lines.length,
      hit: prev.hit + lines.filter((l) => Number(l[1]) > 0).length,
    });
  }
}

// Returns { files: Map(file -> {found, hit}), source } or null when no report exists.
export function readCoverage(repo) {
  for (const rel of CANDIDATES) {
    const full = path.join(repo, rel);
    if (!fs.existsSync(full)) continue;
    const files = new Map();
    const text = fs.readFileSync(full, "utf8");
    try {
      if (rel.endsWith(".info")) parseLcov(repo, text, files);
      else if (rel.endsWith(".json")) parseIstanbul(repo, text, files);
      else parseCobertura(repo, text, files);
    } catch {
      continue;
    }
    if (files.size) return { files, source: rel.endsWith(".info") ? "lcov" : rel.endsWith(".json") ? "istanbul" : "cobertura" };
  }
  return null;
}
