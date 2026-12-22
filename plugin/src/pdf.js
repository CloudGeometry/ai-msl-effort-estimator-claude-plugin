// report.pdf: report.html printed by a Chrome, Edge or Chromium already installed on
// this machine, the way the browser's own "Save as PDF" prints it. Optional: with no
// such browser, no PDF. Nothing is downloaded or installed. The browser runs headless
// with a fresh empty profile that is deleted afterwards, and with every host name
// mapped to nothing and a proxy that goes nowhere, so it cannot reach the network;
// the page itself loads nothing either.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { runTool } from "./run.js";

// Where the usual installers put the browser. MSL_BROWSER points to another one.
function candidates() {
  const env = process.env;
  if (process.platform === "win32") {
    const roots = [env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA].filter(Boolean);
    return roots.flatMap((r) => [
      path.join(r, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(r, "Microsoft", "Edge", "Application", "msedge.exe"),
      path.join(r, "Chromium", "Application", "chrome.exe"),
    ]);
  }
  if (process.platform === "darwin") {
    return ["Google Chrome.app/Contents/MacOS/Google Chrome", "Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "Chromium.app/Contents/MacOS/Chromium"]
      .flatMap((a) => ["/Applications", path.join(os.homedir(), "Applications")].map((d) => path.join(d, a)));
  }
  const dirs = (env.PATH || "").split(path.delimiter).filter(Boolean);
  return ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable"]
    .flatMap((n) => dirs.map((d) => path.join(d, n)));
}

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };

export function findBrowser() {
  const own = process.env.MSL_BROWSER;
  if (own) return isFile(own) ? own : null;
  return candidates().find(isFile) || null;
}

export const BROWSER_ARGS = [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--disable-background-networking", "--disable-component-update", "--disable-sync",
  "--disable-extensions", "--disable-default-apps", "--disable-domain-reliability",
  "--metrics-recording-only", "--no-pings", "--no-pdf-header-footer",
  "--host-resolver-rules=MAP * ~NOTFOUND", "--proxy-server=http://127.0.0.1:9", "--proxy-bypass-list=<-loopback>",
];

// Prints htmlFile to pdfFile. Returns pdfFile, or null when it could not.
export function writePdf(htmlFile, pdfFile, cmd = findBrowser(), { timeoutMs = 120000 } = {}) {
  if (!cmd) return null;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "msl-pdf-"));
  const out = path.resolve(pdfFile);
  try {
    fs.rmSync(out, { force: true });
    runTool(cmd, [...BROWSER_ARGS, `--user-data-dir=${profile}`, `--print-to-pdf=${out}`, pathToFileURL(path.resolve(htmlFile)).href], { cwd: profile, timeoutMs });
  } catch {
    /* checked below */
  } finally {
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* the browser may still hold a file */ }
  }
  return isFile(out) && fs.statSync(out).size > 1000 ? out : null;
}
