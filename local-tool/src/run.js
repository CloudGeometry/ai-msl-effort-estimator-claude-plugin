// Runs a local analysis program. Only programs found on this machine are run;
// nothing is downloaded.
import { execFileSync } from "node:child_process";

// On Windows, npm installs command-line tools as .cmd scripts, which only cmd.exe
// can run. Call cmd.exe directly with every argument quoted, instead of the
// shell option, so arguments are never joined into a command line unquoted.
const quote = (a) => `"${String(a).replace(/"/g, '""')}"`;

export function execLocal(cmd, args, opts) {
  if (process.platform === "win32" && cmd.toLowerCase().endsWith(".cmd")) {
    const line = [cmd, ...args].map(quote).join(" ");
    return execFileSync(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${line}"`],
      { ...opts, windowsVerbatimArguments: true });
  }
  return execFileSync(cmd, args, opts);
}

export function runTool(cmd, args, { cwd, timeoutMs = 15 * 60 * 1000 } = {}) {
  return execLocal(cmd, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
    timeout: timeoutMs,
  });
}
