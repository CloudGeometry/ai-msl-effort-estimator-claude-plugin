#!/usr/bin/env node
// msl-estimate: model-free AI-MSL effort estimate, run on your own machine.
// Reads a local git repository. Sends nothing over the network.
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { probe } from "../src/size.js";
import { estimate, loadCoefficients } from "../src/estimate.js";
import { estimatePeriod, windowBound } from "../src/period.js";
import { renderChange, renderPeriod } from "../src/render.js";
import { doctorText, detectTools, platformKey } from "../src/tools.js";
import { runReport, writeReport } from "../src/commands/report.js";
import { findBrowser, writePdf } from "../src/pdf.js";
import { withPdfButton } from "../src/html.js";
import { mainline, isShallow, SHALLOW_WARNING, excludeFromGit, exclusionNote, repoInfo, staleWarning } from "../src/git.js";

const VERSION = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;

const HELP = `msl-estimate ${VERSION}: model-free AI-MSL effort estimate.
Reads a local git repository. No AI model, no API key, no network.

Usage:
  msl-estimate report <repo> [--since "6 months ago"] [--out dir]
                                                full run: estimate for a window, code health,
                                                health-adjusted estimate, written to local files
  msl-estimate <repo> [--range base..head]      size one change from its diff
  msl-estimate <repo> --since "3 months ago"    every change landed in a window
  msl-estimate --tshirt S                       look up one size directly
  msl-estimate doctor [<repo>] [--json]         check which tools are installed and, for a
                                                repository, whether its clone is complete

Options:
  --range <base..head>   commit range (default: working tree against HEAD)
  --since <date>         start of the window, any git date ("2026-01-01", "1 month ago")
  --until <date>         end of the window (optional)
  --ref <ref>            line of history to walk for --since (default: the main
                         branch, origin default, else main or master, else HEAD)
  --tshirt <XS|S|M|L>    skip sizing and estimate this calibrated band (shown in reports
                         as S, M, L, XL: XS is S, S is M, M is L, L is XL)
  --coefficients <file>  use another coefficients file
  --json                 machine-readable output on stdout
  --out <dir>            write results to this directory (report default: ./msl-estimate-out)
  --no-tools             report: skip scc, lizard and jscpd even when installed (git only)
  --name <text>          report: put this repository name into the shareable profile
                         (left out by default)
  --no-exclude           report: when --out is inside a git repository, do not add it to
                         that repository's .git/info/exclude (added by default, so the
                         results stay out of git status; local to the clone, nothing pushed)
  --no-pdf               report: do not write report.pdf (written by default when Chrome,
                         Edge or Chromium is installed; see SECURITY.md)
  --service              report: the reports say they were made by a hosted service
                         that cloned the repository, not on this machine
  -q, --quiet            report: no progress lines
  --version, --help
`;

function doctorWarnings(repository) {
  const stale = staleWarning(repository);
  return [...(repository.shallow ? [SHALLOW_WARNING] : []), ...(stale ? [stale] : [])];
}

function fail(msg, code = 1) {
  process.stderr.write(`error: ${msg}\n`);
  process.exit(code);
}

function writeOut(dir, json, text) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "estimate.json"), JSON.stringify(json, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "estimate.md"), "```\n" + text + "\n```\n");
  process.stderr.write(`wrote ${path.join(dir, "estimate.json")} and estimate.md\n`);
}

function main(argv) {
  let a;
  try {
    a = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        range: { type: "string" }, since: { type: "string" }, until: { type: "string" },
        ref: { type: "string" }, tshirt: { type: "string" }, coefficients: { type: "string" },
        json: { type: "boolean" }, out: { type: "string" }, "no-tools": { type: "boolean" },
        "no-exclude": { type: "boolean" }, "no-pdf": { type: "boolean" }, quiet: { type: "boolean", short: "q" }, name: { type: "string" }, service: { type: "boolean" },
        version: { type: "boolean" }, help: { type: "boolean", short: "h" },
      },
    });
  } catch (e) {
    fail(`${e.message}\n\n${HELP}`, 2);
  }
  const o = a.values;
  const [first] = a.positionals;

  if (o.help) return process.stdout.write(HELP);
  if (o.version) return process.stdout.write(VERSION + "\n");
  if (first === "doctor") {
    const target = a.positionals[1] || null;
    const found = detectTools();
    const d = doctorText(found);
    const repository = target ? repoInfo(target) : null;
    if (o.json) {
      const key = platformKey();
      process.stdout.write(JSON.stringify({
        ok: d.ok, node: process.versions.node,
        tools: found.map((t) => ({ name: t.name, required: t.required, found: t.found, version: t.version, install: t.found ? null : t.install[key] })),
        pdf_browser: findBrowser(),
        repository, warnings: repository ? doctorWarnings(repository) : [],
      }, null, 2) + "\n");
    } else {
      process.stdout.write(d.text + "\n");
      const browser = findBrowser();
      process.stdout.write(browser ? `report.pdf: ${browser}\n` : "report.pdf: no Chrome, Edge or Chromium found (optional, only for report.pdf)\n");
      if (repository && !repository.git_repository) process.stdout.write(`\nNot a git repository: ${target}\n`);
      else if (repository) {
        process.stdout.write(`\nRepository: origin ${repository.origin || "not set"}; last commit on ${repository.line}: ${repository.last_commit || "n/a"}; ` +
          `${repository.shallow ? "shallow clone" : "full history"}.\n`);
        for (const w of doctorWarnings(repository)) process.stdout.write(`WARNING: ${w}\n`);
      }
    }
    return process.exit(d.ok ? 0 : 1);
  }
  if (o.tshirt && !["XS", "S", "M", "L"].includes(o.tshirt)) fail("--tshirt must be XS, S, M or L", 2);

  if (first === "report") {
    const repo = a.positionals[1];
    if (!repo) fail("report needs a <repo> path", 2);
    const coeff = o.coefficients ? loadCoefficients(o.coefficients) : loadCoefficients();
    const since = windowBound(o.since || "6 months ago");
    const log = o.quiet ? () => {} : (m) => process.stderr.write(`.. ${m}\n`);
    const result = runReport(repo, { since, until: windowBound(o.until, true) || null, ref: o.ref || null, range: o.range || null, coeff, useTools: !o["no-tools"], log, toolVersion: VERSION, name: o.name || null, service: !!o.service });
    const outDir = o.out || "msl-estimate-out";
    const written = writeReport(outDir, result);
    if (!o["no-pdf"]) {
      const browser = findBrowser();
      const pdf = browser ? writePdf(path.join(outDir, "report.html"), path.join(outDir, "report.pdf"), browser) : null;
      if (pdf) {
        written.push(pdf);
        const htmlFile = path.join(outDir, "report.html");
        fs.writeFileSync(htmlFile, withPdfButton(fs.readFileSync(htmlFile, "utf8")));
      }
      else log(browser ? `report.pdf not written: ${browser} did not print the page` : "report.pdf not written: no Chrome, Edge or Chromium found (optional)");
    }
    const excluded = o["no-exclude"] ? null : excludeFromGit(outDir);
    if (o.json) process.stdout.write(JSON.stringify({ repository: result.repository, estimate: result.estimate, health: result.health }, null, 2) + "\n");
    else process.stdout.write(result.md + "\n");
    process.stderr.write(`wrote ${written.join(", ")}\n`);
    if (excluded) process.stderr.write(exclusionNote(excluded, repo) + "\n");
    process.stderr.write("\nThe shareable profile is msl-profile.json (readable copy: msl-profile.md).\n" +
      "Read it first. It was not sent anywhere; sharing it is your decision.\n");
    return;
  }

  const coeff = o.coefficients ? loadCoefficients(o.coefficients) : loadCoefficients();
  const repo = first;
  let json, text;

  if (o.since) {
    if (!repo) fail("--since needs a <repo> path", 2);
    if (isShallow(repo)) process.stderr.write(`WARNING: ${SHALLOW_WARNING}\n`);
    const since = windowBound(o.since), until = windowBound(o.until, true) || null;
    const res = estimatePeriod(repo, since, until, coeff, o.ref || mainline(repo));
    json = res;
    text = renderPeriod(res, since, until);
  } else if (repo) {
    const size = probe(repo, o.range || null, { coeff });
    if (size.sizing_warning) process.stderr.write(`WARNING: ${size.sizing_warning}\n`);
    const est = estimate(size.tshirt, size.code_loc, coeff);
    json = { size, estimate: est };
    text = renderChange(size, est);
  } else if (o.tshirt) {
    const est = estimate(o.tshirt, null, coeff);
    json = { size: null, estimate: est };
    text = renderChange(null, est);
  } else {
    process.stdout.write(HELP);
    return process.exit(2);
  }

  process.stdout.write((o.json ? JSON.stringify(json, null, 2) : text) + "\n");
  if (o.out) writeOut(o.out, json, text);
}

try {
  main(process.argv.slice(2));
} catch (e) {
  fail(e.message);
}
