// Guard: the shareable profile must not carry names, paths, messages or people.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildFixture } from "./parity/build-fixture.js";
import { assertSafe } from "../plugin/src/profile.js";

const BIN = fileURLToPath(new URL("../plugin/cli/msl-estimate.js", import.meta.url));

const SECRETS = [
  "zebrapayments", "handler_quokka", "processRefundQuokka", "Jane Marblewood", "jane.marblewood",
  "Fix password leak", "CVE-2024-12345", "left-pad", "1.3.0", "internal-billing-core", "18.2.0",
];

const code = (fn) => `def ${fn}(x):\n    if x:\n        return 1\n    return 0\n`;

const RECIPE = {
  ops: [
    { op: "commit", date: "2026-03-01T10:00:00Z", author: "Jane Marblewood", msg: "Initial zebrapayments import",
      files: {
        "zebrapayments/handler_quokka.py": code("processRefundQuokka"),
        "zebrapayments/util.py": code("helper"),
        "web/app.js": "function a(){ return 1 }\n",
        "package.json": JSON.stringify({ name: "internal-billing-core", dependencies: { react: "18.2.0", "left-pad": "1.3.0" } }),
      } },
    { op: "commit", date: "2026-03-05T10:00:00Z", author: "jane.marblewood", msg: "Fix password leak CVE-2024-12345 in handler_quokka",
      files: { "zebrapayments/handler_quokka.py": code("processRefundQuokka") + code("other") } },
    { op: "commit", date: "2026-03-09T10:00:00Z", author: "Other Person", msg: "web tweak", files: { "web/app.js": "function a(){ return 2 }\n" } },
  ],
};

let repo, out;
before(() => {
  repo = buildFixture(RECIPE);
  out = fs.mkdtempSync(path.join(os.tmpdir(), "est-prof-"));
});
after(() => {
  for (const d of [repo, out]) if (d) fs.rmSync(d, { recursive: true, force: true });
});

function runReport(extra = []) {
  const r = spawnSync(process.execPath, [BIN, "report", repo, "--since", "2026-01-01", "--out", out, "-q", ...extra], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return {
    json: fs.readFileSync(path.join(out, "msl-profile.json"), "utf8"),
    md: fs.readFileSync(path.join(out, "msl-profile.md"), "utf8"),
  };
}

test("profile carries no names, paths, messages, people or versions", () => {
  const { json, md } = runReport();
  for (const text of [json, md]) {
    for (const s of SECRETS) assert.ok(!text.toLowerCase().includes(s.toLowerCase()), `profile leaks "${s}"`);
    assert.ok(!/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+/.test(text.replace(/https?:\/\/\S+/g, "")), "no path-like text");
  }
  const p = JSON.parse(json);
  assert.equal(p.repository_name, null);
  assert.deepEqual(p.technology.frameworks, ["React"]);
  assert.equal(p.history.contributors_last_12_months, 3, "authors are counted (one per email), never named");
});

test("the local report may name directories, the profile may not", () => {
  runReport();
  const report = fs.readFileSync(path.join(out, "report.md"), "utf8");
  assert.ok(report.includes("zebrapayments"), "report is for the user and can name their code");
});

test("repository name only when the user adds it", () => {
  const { json } = runReport(["--name", "my-service"]);
  assert.equal(JSON.parse(json).repository_name, "my-service");
});

test("the safety check rejects any unexpected text", () => {
  const p = {
    profile_version: "1", tool_version: "0.1.0", generated_on: "2026-01-01", repository_name: null,
    technology: { languages: [{ name: "Python", share_pct: 100 }], frameworks: [] },
    scores: { note: "zebrapayments/handler_quokka.py" },
  };
  assert.throws(() => assertSafe(p, null), /unexpected text/);
});
