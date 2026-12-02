---
name: effort-estimate
description: Use when the user asks how long changes in a git repository would take through AI-MSL, wants a retrospective effort estimate for recent work, or asks for a code-health or complexity profile of a local repository. Runs the bundled model-free estimator locally; nothing is sent over the network.
---

# AI-MSL effort estimate (local)

This plugin bundles a model-free estimator. It reads a local git repository and writes its results to local files. All scoring is done by the tool's scripts, so the numbers are the same as running the command line tool directly.

## How to run

```
node "${CLAUDE_PLUGIN_ROOT}/bin/msl-estimate.js" report <repo> [--since <date> | --range base..head] [--no-tools] [--name <text>] [--out <dir>] -q
node "${CLAUDE_PLUGIN_ROOT}/bin/msl-estimate.js" doctor
node "${CLAUDE_PLUGIN_ROOT}/bin/msl-estimate.js" --tshirt <XS|S|M|L>
```

- `report` estimates every change landed in the window (default: the last 6 months), analyzes code health, and writes report.html, report.md, report.json, msl-profile.json and msl-profile.md (default directory: ./msl-estimate-out). report.html is the full report as one page to open in a browser.
- `doctor` lists which optional analysis tools (scc, lizard, jscpd) are installed. Without them the estimate still runs, with lower stated confidence.

## Rules

- Quote the tool's numbers as printed. Never compute, round or adjust estimates yourself.
- The local report can name the user's directories; it is for them only.
- msl-profile.json is the shareable profile: counts and scores, no code, file names, people or commit messages. It is never sent anywhere by the tool. Do not send, upload or paste it anywhere; sharing it is the user's decision.
