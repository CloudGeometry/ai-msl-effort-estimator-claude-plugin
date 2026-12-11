// The plugin is a thin wrapper: it must call the same CLI, so results match.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const pkg = JSON.parse(read("package.json"));
const plugin = JSON.parse(read(".claude-plugin/plugin.json"));
const market = JSON.parse(read(".claude-plugin/marketplace.json"));

test("manifests agree on name; the version is in plugin.json only", () => {
  assert.equal(plugin.version, pkg.version);
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(market.plugins[0].version, undefined, "the version is set once, in plugin.json");
  assert.equal(market.plugins[0].source, "./", "the repository itself is the plugin, so the engine ships with it");
});

test("only fields the plugin directory accepts; the icon where it reads it", () => {
  assert.equal(plugin.network, undefined, "only fields the plugin directory accepts");
  assert.equal(plugin.icon, "./.claude-plugin/icon.png");
  assert.ok(fs.existsSync(new URL("../.claude-plugin/icon.png", import.meta.url)));
});

test("command and skill call the bundled CLI, nothing else", () => {
  for (const f of ["commands/estimate.md", "skills/effort-estimate/SKILL.md"]) {
    const text = read(f);
    assert.match(text, /\$\{CLAUDE_PLUGIN_ROOT\}\/cli\/msl-estimate\.js/);
    assert.doesNotMatch(text, /curl|wget|https?:\/\//, `${f} must not fetch anything`);
  }
  // node for the bundled CLI; the one other command is the exact git fetch --unshallow,
  // run only after the user agrees (the CLI itself never uses the network)
  assert.match(read("commands/estimate.md"), /^allowed-tools: Bash\(node:\*\), PowerShell\(node:\*\), Bash\(git fetch --unshallow\), PowerShell\(git fetch --unshallow\)$/m);
  assert.ok(fs.existsSync(new URL("../cli/msl-estimate.js", import.meta.url)));
});

test("no top-level bin directory, so claude.ai and Cowork can install the plugin", () => {
  assert.equal(fs.existsSync(new URL("../bin", import.meta.url)), false);
});

test("the skill runs the tool once per question and never turns a period into one change", () => {
  const text = read("skills/effort-estimate/SKILL.md");
  assert.match(text, /run `report` exactly once/);
  assert.match(text, /Never estimate a whole period as one change/);
  assert.match(text, /pass it with `--out` exactly as given/);
});
