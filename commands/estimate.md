---
description: Estimate AI-MSL effort and code health for a local git repository (runs locally, sends nothing)
argument-hint: "[repo path] [--since <date>] [--range base..head] [--no-tools] [--name <text>]"
allowed-tools: Bash(node:*), PowerShell(node:*)
---

Run the estimator on the repository the user named (default: the current working directory) and report its results.

Rules:
- All numbers come from the tool. Do not compute, round, adjust or re-estimate anything yourself, and do not add numbers of your own.
- Run exactly this, with the user's arguments passed through:

  `node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" report $ARGUMENTS -q`

  If no repository path is given, put `.` right after `report`. If no `--since` or `--range` is given, the tool uses the last 6 months.
- If the command fails because a required tool is missing, run `node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" doctor` and show its output.
- Then summarize for the user, quoting the tool's figures as printed:
  1. Changes found in the window and their sizes.
  2. Full MSL run hours, unadjusted and adjusted for code health, and calendar days.
  3. System change risk, Human Intervention Index and their bands; the confidence level and which tools ran.
  4. Where the files were written (report.html, report.md, report.json, msl-profile.json, msl-profile.md), and that report.html is the full report to open in a browser.
- Tell the user that msl-profile.json is the shareable profile: it holds counts and scores only, it was not sent anywhere, and sharing it is their decision. Never send, upload or paste the profile or the report anywhere yourself.
