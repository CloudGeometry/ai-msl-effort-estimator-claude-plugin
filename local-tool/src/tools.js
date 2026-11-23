// Detects the optional analysis tools. Nothing is installed or downloaded here.
import { execFileSync } from "node:child_process";

export const TOOLS = [
  {
    name: "git", required: true, args: ["--version"],
    why: "reads the change history",
    install: { macos: "xcode-select --install  (or: brew install git)", linux: "sudo apt-get install -y git" },
  },
  {
    name: "scc", required: false, args: ["--version"],
    why: "languages, size and complexity per file",
    install: { macos: "brew install scc", linux: "go install github.com/boyter/scc/v3@latest  (or a release binary from github.com/boyter/scc)" },
  },
  {
    name: "lizard", required: false, args: ["--version"],
    why: "function-level cyclomatic complexity",
    install: { macos: "pipx install lizard  (or: pip3 install --user lizard)", linux: "pipx install lizard  (or: pip3 install --user lizard)" },
  },
  {
    name: "jscpd", required: false, args: ["--version"],
    why: "duplicated code",
    install: { macos: "npm install -g jscpd", linux: "npm install -g jscpd" },
  },
];

function tryRun(cmd, args) {
  const candidates = process.platform === "win32" ? [cmd, `${cmd}.cmd`, `${cmd}.exe`] : [cmd];
  for (const c of candidates) {
    try {
      const out = execFileSync(c, args, {
        encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 20000,
        shell: process.platform === "win32" && c.endsWith(".cmd"),
      });
      return { cmd: c, out: out.trim() };
    } catch { /* try next */ }
  }
  return null;
}

export function detectTools() {
  return TOOLS.map((t) => {
    const r = tryRun(t.name, t.args);
    const version = r ? (r.out.match(/\d+\.\d+(\.\d+)?/) || [r.out.split("\n")[0]])[0] : null;
    return { name: t.name, required: t.required, found: Boolean(r), cmd: r ? r.cmd : null, version, why: t.why, install: t.install };
  });
}

export function platformKey() {
  return process.platform === "darwin" ? "macos" : "linux";
}

export function doctorText(found = detectTools()) {
  const key = platformKey();
  const lines = [`Node.js ${process.versions.node}: ok`];
  for (const t of found) {
    if (t.found) lines.push(`${t.name} ${t.version || ""}: ok`.replace(" :", ":"));
    else {
      lines.push(`${t.name}: MISSING (${t.required ? "required" : "optional"}, ${t.why})`);
      lines.push(`  install: ${t.install[key]}`);
    }
  }
  const optionalMissing = found.filter((t) => !t.required && !t.found).length;
  const requiredMissing = found.filter((t) => t.required && !t.found).length;
  if (requiredMissing) lines.push("", "Cannot run: a required tool is missing.");
  else if (optionalMissing) lines.push("", `Ready. ${optionalMissing} optional tool(s) missing: the estimate still runs, with lower stated confidence.`);
  else lines.push("", "Ready. All analysis tools found.");
  return { text: lines.join("\n"), ok: requiredMissing === 0 };
}
