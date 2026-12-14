// The plugin is a thin wrapper: it must call the same CLI, so results match.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const at = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => fs.readFileSync(at(p), "utf8");
const pkg = JSON.parse(read("plugin/package.json"));
const plugin = JSON.parse(read("plugin/.claude-plugin/plugin.json"));
const market = JSON.parse(read(".claude-plugin/marketplace.json"));

test("manifests agree on name; the version is in plugin.json only", () => {
  assert.equal(plugin.version, pkg.version);
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(market.plugins[0].version, undefined, "the version is set once, in plugin.json");
  assert.equal(market.plugins[0].source, "./plugin", "the plugin is the plugin/ folder: tests, hooks and dev scripts stay out of it");
});

test("only fields the plugin directory accepts", () => {
  assert.equal(plugin.network, undefined);
  const allowed = ["name", "displayName", "version", "description", "keywords", "homepage", "bugs", "license", "author", "contributors", "maintainers", "funding", "repository", "private", "type", "files", "engines", "$schema"];
  for (const k of Object.keys(pkg)) assert.ok(allowed.includes(k), `package.json field ${k}`);
});

test("the plugin folder holds only the plugin", () => {
  const top = fs.readdirSync(at("plugin")).sort();
  assert.deepEqual(top, [".claude-plugin", "LICENSE", "NOTICE", "README.md", "cli", "commands", "data", "package.json", "skills", "src"].sort());
  assert.equal(fs.existsSync(at("plugin/bin")), false, "no bin directory, so claude.ai and Cowork can install the plugin");
});

test("command and skill call the bundled CLI and pre-approve nothing", () => {
  for (const f of ["plugin/commands/estimate.md", "plugin/skills/effort-estimate/SKILL.md"]) {
    const text = read(f);
    assert.match(text, /\$\{CLAUDE_PLUGIN_ROOT\}\/cli\/msl-estimate\.js/);
    assert.ok(!text.includes("://"), `${f} must not name any address`);
    assert.doesNotMatch(text, /^allowed-?tools:/mi, `${f}: Claude asks before every command it runs`);
  }
  assert.ok(fs.existsSync(at("plugin/cli/msl-estimate.js")));
});

test("the skill runs the tool once per question and never turns a period into one change", () => {
  const text = read("plugin/skills/effort-estimate/SKILL.md");
  assert.match(text, /run `report` exactly once/);
  assert.match(text, /Never estimate a whole period as one change/);
  assert.match(text, /pass it with `--out` exactly as given/);
});
