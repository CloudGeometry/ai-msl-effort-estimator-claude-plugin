// Builds the synthetic repository described in fixture-repo.json.
// Keep in step with the reference builder that produced expected.json.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { baseEnv } from "../git-env.js";

export const RECIPE = JSON.parse(fs.readFileSync(new URL("./fixture-repo.json", import.meta.url), "utf8"));

function content(p, n) {
  let s = "";
  for (let i = 0; i < n; i++) s += `line ${i} of ${p}\n`;
  return s;
}

// recipe.ops[].files values: a line count, "binary", or literal file text.
// recipe.ops[].author: optional author name for that commit.
export function buildFixture(recipe = RECIPE) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "est-fixture-"));
  // Isolate from the user's git config: an empty file works on every OS.
  const emptyConfig = path.join(dir, ".git-empty-config");
  fs.writeFileSync(emptyConfig, "");
  const env = {
    ...baseEnv(),
    GIT_AUTHOR_NAME: "Fixture", GIT_AUTHOR_EMAIL: "fixture@example.com",
    GIT_COMMITTER_NAME: "Fixture", GIT_COMMITTER_EMAIL: "fixture@example.com",
    GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: emptyConfig,
  };
  const g = (args, extra = {}) =>
    execFileSync("git", ["-C", dir, ...args], { env: { ...env, ...extra }, stdio: ["ignore", "pipe", "pipe"] });
  g(["init", "-q", "-b", "main"]);
  g(["config", "core.autocrlf", "false"]);
  fs.writeFileSync(path.join(dir, ".git", "info", "exclude"), ".git-empty-config\n");
  for (const op of recipe.ops) {
    const dates = op.date ? { GIT_AUTHOR_DATE: op.date, GIT_COMMITTER_DATE: op.date } : {};
    if (op.author) Object.assign(dates, { GIT_AUTHOR_NAME: op.author, GIT_AUTHOR_EMAIL: `${op.author}@example.com` });
    if (op.op === "commit") {
      for (const [p, n] of Object.entries(op.files)) {
        const full = path.join(dir, p);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        if (n === "binary") fs.writeFileSync(full, Buffer.from([0, 1, 2, 3, 0, 255]));
        else if (typeof n === "string") fs.writeFileSync(full, n);
        else fs.writeFileSync(full, content(p, n));
      }
      g(["add", "-A"]);
      g(["commit", "-q", "-m", op.msg], dates);
    } else if (op.op === "branch") {
      g(["checkout", "-q", "-b", op.name]);
    } else if (op.op === "checkout") {
      g(["checkout", "-q", op.name]);
    } else if (op.op === "merge") {
      g(["merge", "-q", "--no-ff", "-m", op.msg, op.name], dates);
    }
  }
  return dir;
}
