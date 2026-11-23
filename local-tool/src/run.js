// Runs a local analysis program. Only programs found on this machine are run;
// nothing is downloaded.
import { execFileSync } from "node:child_process";

export function runTool(cmd, args, { cwd, timeoutMs = 15 * 60 * 1000 } = {}) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
    timeout: timeoutMs,
    shell: process.platform === "win32" && cmd.endsWith(".cmd"),
  });
}
