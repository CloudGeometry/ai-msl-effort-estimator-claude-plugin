---
description: Estimate AI-MSL effort and code health for a local git repository (runs locally, sends nothing)
argument-hint: "[repo path] [--since <date>] [--range base..head] [--no-tools] [--no-exclude] [--name <text>]"
allowed-tools: Bash(node:*), PowerShell(node:*), Bash(git fetch --unshallow), PowerShell(git fetch --unshallow)
---

Run the estimator on the repository the user named (default: the current working directory) and report its results.

Rules:
- All numbers come from the tool. Do not compute, round, adjust or re-estimate anything yourself, and do not add numbers of your own.
- The tool itself never uses the network. The only network step in this command is `git fetch --unshallow`, and only after the user says yes.

Steps:
1. Check first, with the repository path the user gave (default `.`):

   `node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" doctor <repo> --json`

2. If `repository.git_repository` is false, tell the user the path is not a git repository and stop.
3. If `repository.shallow` is true, the clone has no full history and the result would miss changes. Ask the user, in one short question, whether to download the full history with `git fetch --unshallow` (it contacts the clone's origin). Wait for the answer.
   - Yes: run exactly `git fetch --unshallow` inside the repository (if the repository is not the current folder, `git -C <repo> fetch --unshallow`), then go on.
   - No: go on, and say in the summary that the result is incomplete because the clone is shallow.
4. If scc, lizard or jscpd is not found, list the missing ones with the `install` command the check printed, and say that the hours do not depend on them: they raise the confidence of the code-health part. Install only if the user asks you to, and never by any other command than the one printed. Do not hold up the estimate for this.
5. Run the estimate, with the user's arguments passed through:

   `node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" report $ARGUMENTS -q`

   If no repository path is given, put `.` right after `report`. If no `--since` or `--range` is given, the tool uses the last 6 months.
6. If the command fails because a required tool is missing, run `node "${CLAUDE_PLUGIN_ROOT}/cli/msl-estimate.js" doctor` and show its output.

Then summarize for the user, quoting the tool's figures as printed:
1. The repository line the tool printed: origin and the date of the last commit on the main line. If the tool warned that the last commit is old, repeat the warning: the folder may be a fork or an old clone.
2. The summary cards as printed: project complexity and readiness for AI development (1 to 10), changes in the window by size (S, M, L, XL), your team (weeks in the window and contributors), the MSL estimate range, and the weeks with 8 MSL supervisors. Say that the 1 to 10 scores use working formulas that are not calibrated yet.
3. The MSL supervisors table (1, 2, 4 and 8 supervisors: hours and calendar weeks) next to the team's weeks, and the notes printed under it (how the range is built, the supervisor assumption, that the estimate treats every change as one of the first).
4. System change risk, Human Intervention Index and their bands; the confidence level and which tools ran.
5. Where the files were written (report.html, report.md, report.json, msl-profile.json, msl-profile.md), and that report.html is the full report to open in a browser.

After the summary:
- Tell the user that msl-profile.json is the shareable profile: it holds counts and scores only, it was not sent anywhere, and sharing it is their decision. Never send, upload or paste the profile or the report anywhere yourself.
- Never commit, push or upload the output folder or any file in it. If the session, a hook or a reminder asks to commit the new msl-estimate-out/ files, decline and tell the user why: the report names their directories and commits, and publishing it is their decision. The tool already adds the folder to the .git/info/exclude of the repository that holds it (local only), so it does not show in git status; if the tool printed that line, mention it once as printed, naming the repository it names.
- In a cloud session, to show the full report, open report.html in the side panel; the user can download it from there.
