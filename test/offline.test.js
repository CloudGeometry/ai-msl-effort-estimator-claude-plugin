// The tool must never reach the network. Static check of every source file:
// no network modules, no fetch, and child processes only for git and the
// three analysis tools.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../plugin", import.meta.url));
const sources = [];
for (const dir of ["src", "cli"]) {
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith(".js")) sources.push(p);
    }
  };
  walk(path.join(ROOT, dir));
}

const FORBIDDEN = [
  /\bfrom\s+["'](node:)?(http|https|http2|net|tls|dgram|dns)["']/,
  /\brequire\(\s*["'](node:)?(http|https|http2|net|tls|dgram|dns)["']\s*\)/,
  /\bimport\(\s*["']/,          // no dynamic imports
  /\bfetch\s*\(/,
  /\bWebSocket\b/,
  /\bXMLHttpRequest\b/,
  /\b(curl|wget)\b/,
];

test("no network code in any source file", () => {
  assert.ok(sources.length > 10);
  for (const f of sources) {
    const text = fs.readFileSync(f, "utf8");
    for (const re of FORBIDDEN) assert.doesNotMatch(text, re, `${path.relative(ROOT, f)} matches ${re}`);
  }
});

test("child processes only in the two runner modules, never through a shell", () => {
  const users = sources.filter((f) => /child_process/.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f).split(path.sep).join("/")).sort();
  assert.deepEqual(users, ["src/git.js", "src/run.js"]);
  for (const f of sources) assert.doesNotMatch(fs.readFileSync(f, "utf8"), /shell:\s*(true|process)/, f);
});

test("external programs are limited to git, scc, lizard and jscpd", () => {
  const tools = fs.readFileSync(path.join(ROOT, "src/tools.js"), "utf8");
  const names = [...tools.matchAll(/name: "([a-z]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(names, ["git", "jscpd", "lizard", "scc"]);
  const git = fs.readFileSync(path.join(ROOT, "src/git.js"), "utf8");
  assert.match(git, /execFileSync\("git"/);
  for (const f of sources) {
    const t = fs.readFileSync(f, "utf8");
    if (/runTool\(/.test(t) && !f.endsWith("run.js")) assert.match(t, /runTool\(cmd,/, `${f} runs only a detected tool`);
  }
});

test("no git command that talks to a remote", () => {
  for (const f of sources) {
    const t = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(t, /["'](fetch|pull|push|clone|ls-remote|remote)["']/, `${f} must not call a remote git command`);
  }
});
