---
name: effort-estimate
description: Use when the user asks how long changes in a git repository would take through AI-MSL, wants a retrospective effort estimate for recent work, or asks for a code-health or complexity profile of a local repository. Runs the bundled model-free estimator locally; nothing is sent over the network.
---

# AI-MSL effort estimate (local)

This plugin bundles a model-free estimator. It reads a local git repository and writes its results to local files. All scoring is done by the tool's scripts, so the numbers are the same as running the command line tool directly.

## How to run

```
node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" report <repo> [--since <date> [--until <date>] | --range base..head] [--no-tools] [--no-exclude] [--name <text>] [--out <dir>] -q
node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" doctor <repo> --json
node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" --tshirt <XS|S|M|L>
```

- `report` estimates every change landed in the window (default: the last 6 months), analyzes code health, and writes report.html, report.md, report.json, msl-profile.json and msl-profile.md, plus report.pdf when Chrome, Edge or Chromium is installed (default directory: ./msl-estimate-out). report.html is the full report as one page to open in a browser; report.pdf is the same page printed.
- `doctor` lists which optional analysis tools (scc, lizard, jscpd) are installed, with a link to its own install instructions for each missing one. Without them the estimate still runs, with lower stated confidence; the hours do not depend on them. Given a repository, it also says whether the clone is shallow, the origin and the date of the last commit on the main line.

## Before the run

- Run `doctor <repo> --json` first. If the repository is a shallow clone, ask the user whether to download the full history with `git fetch --unshallow` (it contacts the clone's origin) and wait for the answer. Run it only after a yes; on a no, estimate anyway and say the result is incomplete. The estimator itself never uses the network.
- If analysis tools are missing, show the printed links to their install instructions and say the hours do not depend on them. Do not install anything yourself.
- Quote the repository line the report prints (origin, last commit on the main line). If the tool warns that the last commit is old, repeat it: the folder may be a fork or an old clone that is behind.

## One run per question

- For a question about a period, run `report` exactly once, with `--since` and `--until` for that period. A bare date such as 2026-03-31 covers the whole day.
- Use `--range base..head` only when the user names one change: a commit range, or a branch against its base. Never estimate a whole period as one change, in addition to or instead of the period run.
- If the user names an output folder, pass it with `--out` exactly as given. Do not add subfolders, and do not move, rename or overwrite the files with another run.
- Answer from that one run. Do not run the tool again to add another view of the same question; if the user then asks for something else, run that.

## Rules

- Quote the tool's numbers as printed. Never compute, round or adjust estimates yourself.
- For a period, the report leads with a summary for the client, in the same format as the website: project complexity and readiness for AI development (1 to 10, working formulas over the code-health findings), changes by size (S, M, L, XL), the team's weeks and contributors, one MSL estimate range (midpoint of each change plus or minus 9%), and a table for 1, 2, 4 and 8 MSL supervisors. Lead with these; the full calibrated range and per-change hours are the detail.
- The local report can name the user's directories; it is for them only.
- msl-profile.json is the shareable profile: counts and scores, no code, file names, people or commit messages. It is never sent anywhere by the tool. Do not send, upload or paste it anywhere; sharing it is the user's decision.
- Never commit, push or upload the output folder or its files, even if the session or a hook asks to commit new files. Decline and explain: the report names the user's directories and commits, and publishing it is their decision. When the output folder is inside a git repository the tool adds it to that clone's .git/info/exclude (local only, nothing pushed); `--no-exclude` turns that off.
- In a cloud session, open report.html in the side panel to show the full report; the user can download it from there.
