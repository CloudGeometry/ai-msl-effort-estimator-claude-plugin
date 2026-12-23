// report.pdf: printed by an installed Chrome, Edge or Chromium with the network
// blocked; skipped, never failed, when there is none, and never with --no-pdf.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildFixture } from "./parity/build-fixture.js";
import { BROWSER_ARGS, findBrowser } from "../plugin/src/pdf.js";

const BIN = fileURLToPath(new URL("../plugin/cli/msl-estimate.js", import.meta.url));
let repo, tmp;
const report = (out, ...extra) => spawnSync(process.execPath, [BIN, "report", repo, "--since", "2020-01-01", "--out", out, "--no-exclude", "--no-tools", "-q", ...extra], { encoding: "utf8" });

before(() => { repo = buildFixture(); tmp = fs.mkdtempSync(path.join(os.tmpdir(), "est-pdf-")); });
after(() => {
  if (repo) fs.rmSync(repo, { recursive: true, force: true });
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
});

test("the browser runs headless, with a fresh profile and the network blocked", () => {
  for (const a of ["--headless=new", "--disable-background-networking", "--disable-component-update", "--host-resolver-rules=MAP * ~NOTFOUND", "--proxy-server=http://127.0.0.1:9"]) {
    assert.ok(BROWSER_ARGS.includes(a), a);
  }
  const src = fs.readFileSync(new URL("../plugin/src/pdf.js", import.meta.url), "utf8");
  assert.match(src, /--user-data-dir=\$\{profile\}/);
  assert.doesNotMatch(src, /child_process/, "runs the browser only through run.js");
});

test("MSL_BROWSER pointing nowhere means no browser", () => {
  const before = process.env.MSL_BROWSER;
  process.env.MSL_BROWSER = path.join(tmp, "no-such-browser");
  try { assert.equal(findBrowser(), null); } finally {
    if (before === undefined) delete process.env.MSL_BROWSER; else process.env.MSL_BROWSER = before;
  }
});

test("--no-pdf writes no report.pdf", () => {
  const out = path.join(tmp, "no-pdf");
  assert.equal(report(out, "--no-pdf").status, 0);
  assert.ok(!fs.existsSync(path.join(out, "report.pdf")));
  assert.ok(fs.existsSync(path.join(out, "report.html")));
  assert.doesNotMatch(fs.readFileSync(path.join(out, "report.html"), "utf8"), /"pdf":true/, "no report.pdf button");
});

test("with no browser the run still succeeds, without report.pdf", () => {
  const out = path.join(tmp, "no-browser");
  const r = spawnSync(process.execPath, [BIN, "report", repo, "--since", "2020-01-01", "--out", out, "--no-exclude", "--no-tools"], {
    encoding: "utf8", env: { ...process.env, MSL_BROWSER: path.join(tmp, "no-such-browser") },
  });
  assert.equal(r.status, 0);
  assert.ok(!fs.existsSync(path.join(out, "report.pdf")));
  assert.match(r.stderr, /report\.pdf not written: no Chrome, Edge or Chromium found/);
  assert.doesNotMatch(fs.readFileSync(path.join(out, "report.html"), "utf8"), /"pdf":true/, "no report.pdf button");
});

test("with a browser, report.pdf is written next to report.html", { skip: findBrowser() ? false : "no Chrome, Edge or Chromium on this machine" }, () => {
  const out = path.join(tmp, "pdf");
  assert.equal(report(out).status, 0);
  const pdf = fs.readFileSync(path.join(out, "report.pdf"));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.length > 1000);
  const html = fs.readFileSync(path.join(out, "report.html"), "utf8");
  if (html.includes('<script id="data"')) assert.match(html, /"pdf":true/, "the page offers report.pdf");
});
