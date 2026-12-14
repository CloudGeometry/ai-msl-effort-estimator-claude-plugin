// The few environment variables git needs to start, and nothing else: tests never
// hand the whole environment of the machine to a child process.
const KEEP = ["PATH", "Path", "SystemRoot", "SYSTEMROOT", "TEMP", "TMP", "TMPDIR"];

export function baseEnv() {
  const env = {};
  for (const k of KEEP) if (process.env[k] !== undefined) env[k] = process.env[k];
  return env;
}
