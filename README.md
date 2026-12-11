# AI-MSL effort estimator (local)

Estimate how much AI-MSL effort your recent changes would have taken, and get a code-health profile of your repository. Everything runs on your own machine. The tool reads a local git repository, writes its results to local files, and sends nothing over the network.

There is no AI model in the scoring. Sizes come from git, estimates come from calibrated ranges of measured AI-MSL runs, and health scores come from open-source analysis tools and git history. The same repository always gives the same numbers, whether you run the command line tool or the Claude Code plugin.

Security reviewers: see [SECURITY.md](SECURITY.md) for exactly what the tool reads, writes and runs.

## Install

Requirements: Node.js 20 or newer and git. Optional, for higher confidence: [scc](https://github.com/boyter/scc), [lizard](https://github.com/terryyin/lizard) and [jscpd](https://github.com/kucherenko/jscpd).

```
git clone <this repository> ai-msl-estimator
cd ai-msl-estimator
./setup.sh
```

`setup.sh` checks what is installed and prints the install command for anything missing. It installs nothing unless you run `./setup.sh --install`, and then only the three optional tools, through your own package managers.

Supported: macOS and Linux.

## Run

```
node cli/msl-estimate.js report /path/to/your/repo
```

By default this looks at the changes landed in the last 6 months. Options:

| Option | Meaning |
|---|---|
| `--since <date>`, `--until <date>` | the time window, any git date ("2026-01-01", "3 months ago"); a bare date covers the whole day in UTC |
| `--range base..head` | estimate one change instead of a window |
| `--ref <ref>` | the line of history to walk, for example `origin/main`. Default: the remote default branch, else `main` or `master`, else `HEAD`, so a checked-out feature branch does not change the result |
| `--out <dir>` | where to write the results (default `./msl-estimate-out`) |
| `--no-tools` | git only, skip scc, lizard and jscpd |
| `--no-exclude` | do not add the output directory to `.git/info/exclude` (see below) |
| `--name <text>` | add a repository name to the shareable profile (left out by default) |
| `--json` | print JSON instead of the markdown report |

Other commands:

```
node cli/msl-estimate.js doctor            which tools are installed
node cli/msl-estimate.js doctor <repo>     also: shallow clone or full history, origin, last commit (add --json for JSON)
node cli/msl-estimate.js --tshirt M        the estimate for one size, no repository needed
node cli/msl-estimate.js <repo> --since "1 month ago"   estimate only, no health analysis
```

## What you get

Five files in the output directory:

| File | For | Contents |
|---|---|---|
| `report.html` | you | the report as one page to open in a browser: the summary for a client (see below), every change with its date and a link to its pull request, health scores, the riskiest directories. It loads nothing from the network |
| `report.md`, `report.json` | you | the same summary, every change in the window with its size and estimate, the totals unadjusted and adjusted for code health, health scores, the riskiest directories by name |
| `msl-profile.json`, `msl-profile.md` | you to share, if you choose | counts and scores only (see below) |

When the output directory is inside a git repository (the default `./msl-estimate-out` usually is), the tool adds it to that clone's `.git/info/exclude`, once. The results then stay out of `git status`, so they are not committed by mistake. The exclude file is local to the clone: no tracked file changes and nothing is pushed. To undo, delete the line from `.git/info/exclude`; to skip it, pass `--no-exclude`.

### The summary

The summary is the same on the website and in the Claude Code plugin: one file renders it in both (`src/summary.cjs` here, `web/summary.js` on the website), and both test it against the same cases. It has seven numbered blocks under six cards. Every figure says its basis: **Measured** (counted from git or GitHub) or **Estimated** (calculated). A figure a tool cannot measure is left out (no card, row or block for it) and never guessed; the blocks that remain are numbered in order.

| Block | What it shows |
|---|---|
| Cards | project complexity and readiness for AI development (1 to 10), changes in the period by size, your team (weeks, contributors, reviewers), the MSL estimate, the weeks with 8 MSL supervisors |
| 1. Project complexity | 1 to 10, the mean of three dimensions. Size: code files on a log scale (10 files 1, 100 files 4, 1,000 files 7, 10,000 files 10). Code complexity: the share of high and critical complexity findings (10 at 30%). Coupling: the share of high and critical coupling findings (10 at 60%) |
| 2. Readiness for AI development | 1 to 10, the mean of four factors. Hotspots: directories with change risk above 70 (0 at 30% of directories). Technical debt: high and critical findings (0 at 40%). Tests: test files per code file (10 at one each). Ownership: high and critical ownership findings (0 at 30%). Dependencies are listed, not scored |
| 3. Project history | contributors (the authors of the counted changes, for a merged branch of its commits; bots left out, one person with several emails counted once), reviewers (distinct people who reviewed their pull requests), changes merged, and the average days from opening a pull request to its merge, by size |
| 4. Changes by size | changes and median code lines for S, M, L and XL |
| 5. MSL estimate | one range for all changes: the midpoint of each change's calibrated range (geometric mean, as the calibration is on a log scale), summed, plus or minus 9%. Max minus min stays under 20% of min |
| 6. MSL supervisors | hours and calendar weeks with 1, 2, 4 and 8 supervisors. One supervisor equals the MSL estimate; each doubling cuts the time by 45%, a working assumption that is not measured yet. Weeks are hours over 40 (8 hours a day, 5 days a week), next to the team's weeks |
| 7. Notes | what the figures can and cannot see |

The 1 to 10 formulas are working formulas, not calibrated yet. What each tool can measure:

| | Website | Plugin |
|---|---|---|
| Changes, sizes, hours, supervisors, contributors | yes | yes, the same figures |
| Size and tests (from the file list) | yes | yes, the same figures |
| Code complexity, coupling, hotspots, debt, ownership, frameworks: so the two scores | no: they need the code analysis of the plugin | yes |
| Reviewers, days from pull request to merge | with a token | no: the plugin reads only the local clone |

### The estimate

Run it on a full clone. On a shallow clone the tool warns: history is cut off, so the window may miss changes and churn, ownership and coupling come out too low. `doctor <repo>` shows this before a run; `git fetch --unshallow` fixes it.

The report starts with where the history comes from: the origin (shown without any user name, password or token) and the date of the last commit on the main line. If that commit is more than 30 days old, the tool warns that the folder may be a fork or an old clone that is behind. The tool reads this from the local clone; it does not contact the origin.

Each landed change (each first-parent commit) is sized by the code lines it added, tests and generated files excluded, and labelled with a size: S (under 30 lines), M (30 to 150), L (150 to 1000), XL (1000 or more). Hours grow smoothly with the line count, so two changes of 994 and 1037 lines get nearly the same estimate even though one is L and the other XL. Calendar days still follow the size label. The ranges are provisional: they come from a small set of measured runs and firm up as more runs are measured.

The health adjustment scales the implementation hours of each change by the debt score of the code it touches. The debt score uses absolute thresholds for function complexity, duplication, temporal coupling, ownership and file size. The fixed pipeline hours and calendar days are not adjusted. The unadjusted estimate is always shown next to the adjusted one.

### The health scores

Scores use the same 0 to 100 scales as the AI-MSL assessment:

- **Change risk score** per directory: churn, complexity, coupling, ownership, duplication and size, each ranked across the repository's directories and combined with fixed weights (0.30, 0.25, 0.15, 0.15, 0.10, 0.05). Bands: low up to 30, moderate up to 50, elevated up to 70, high up to 85, critical above.
- **System change risk**: the change risk score averaged over directories, weighted by code lines.
- **Composite risk** per directory: change risk 0.40 and test gap 0.25, plus security, API exposure and integrations, which this tool does not measure.
- **Human Intervention Index**: 0.35 complexity, 0.35 risk and 0.30 coverage gap. Bands: low under 40, moderate under 70, high from 70.

A term that was not measured is left out and the weights of the others are spread over it. It is never counted as zero. The report says which terms were left out.

**Confidence** follows from what ran: high with scc, lizard and jscpd plus git history; medium with function complexity but not everything; low with git only.

### The shareable profile

`msl-profile.json` holds technology (languages and main frameworks from a fixed list), size, history length, the number of contributors, the health scores, debt counts by category and severity, the confidence and the tool version.

It never holds source code, file or directory names, function names, commit messages, names or emails of people, dependency names with versions, vulnerability identifiers, or the repository name (unless you add it with `--name`). It is built from an allowlist of fields and checked again before it is written: any text that is not a known label stops the run.

The tool never sends the profile anywhere. Read it, and share it only if you decide to.

## Claude Code plugin

The estimator is also a Claude Code plugin, `ai-msl-estimator`. The plugin runs the same command line tool and quotes its numbers, so the results are identical. Claude does not compute, round or change any estimate.

### Requirements

- Claude Code in the terminal, in the Claude desktop app (a local session) or in VS Code.
- Node.js 20 or newer on the machine. Claude Code does not install it.
- Optional, for higher confidence: scc, lizard and jscpd. Without them the estimate still runs, with lower stated confidence.
- A local git clone of the repository to estimate, with its full history (not a shallow clone).

The estimate reads a git repository, so it runs in a Claude Code session: local, or in the cloud on claude.ai/code. A cloud session clones without full history, so run `git fetch --unshallow` there first. It does not run in a claude.ai chat, which has no repository.

### Install in Claude Code (terminal)

Once the plugin is listed in the Claude plugin directory: run `/plugin`, open the **Discover** tab, search for `ai-msl-estimator` and press Enter.

From this repository, which is itself a plugin marketplace:

```
/plugin marketplace add CloudGeometry/ai-msl-effort-estimator-claude-plugin
/plugin install ai-msl-estimator@ai-msl-estimator
```

Either way, the plugin page opens. Choose a scope:

| Scope | Where the plugin is on |
|---|---|
| **Install for you (user scope)** | every project on this machine |
| **Install for all collaborators on this repository (project scope)** | this repository, for everyone who works in it (written to `.claude/settings.json`) |
| **Install for you, in this repo only (local scope)** | this repository, for you only |

Closing the panel turns the plugin on. In a session that was already open, run `/reload-plugins`. Claude Code shows a trust warning for third-party plugins: this one runs `node` on its own scripts, and `git fetch --unshallow` only when you agree to it.

### Install on claude.ai or in the Claude desktop app

1. Open **Customize**, then **Plugins** (on the web: https://claude.ai/customize/plugins).
2. Find `ai-msl-estimator` in **Discover** once it is listed. Before that: select **Add**, then **Add marketplace**, and enter `CloudGeometry/ai-msl-effort-estimator-claude-plugin`.
3. Add and turn on `ai-msl-estimator`.
4. The plugin reaches Claude Code the next time you start a session signed in to the same account. In a session that is already open, run `/reload-plugins`.

In a Claude Code session of the desktop app you can also select **+** next to the prompt box, then **Add plugins**, and choose a scope as above.

To try the plugin without installing anything, clone this repository and start Claude Code with `claude --plugin-dir /path/to/the/clone`. The plugin is on for that session only.

### Use

Open Claude Code in the repository you want to estimate (in the desktop app, start a local session in that folder; on claude.ai/code, start a session on that repository), then run the command:

```
/ai-msl-estimator:estimate . --since 2026-01-01 --until 2026-03-31
```

| Argument | Meaning |
|---|---|
| repository path | the repository to estimate; default: the current folder |
| `--since <date>`, `--until <date>` | the time window; default: the last 6 months. A bare date covers the whole day in UTC |
| `--range base..head` | estimate one change instead of a window |
| `--out <dir>` | where to write the results; default `./msl-estimate-out` |
| `--no-tools` | git only, skip scc, lizard and jscpd |
| `--no-exclude` | do not add the output folder to `.git/info/exclude` |
| `--name <text>` | add a repository name to the shareable profile |

Or ask in plain words, for example: "How many hours would the changes merged in this repository in the last 3 months take through AI-MSL?" The plugin's skill picks the question up and runs the same tool.

Claude first checks the clone. If it is shallow, as in a cloud session, Claude asks whether to download the full history with `git fetch --unshallow`; it runs that only after you say yes, and it is the plugin's only step that contacts the network. If scc, lizard or jscpd is missing, Claude shows how to install them; the hours do not depend on them.

The first time, Claude asks for permission to run `node`: allow it. Claude then reports, quoting the tool:

1. the origin and the date of the last commit on the main line;
2. the changes found in the window and their sizes;
3. the full AI-MSL run hours, unadjusted and adjusted for code health, and calendar days;
4. system change risk, Human Intervention Index, confidence and the tools that ran;
5. where the files were written: `report.html`, `report.md`, `report.json`, `msl-profile.json`, `msl-profile.md`.

Open `report.html` in a browser for the full report. In a cloud session on claude.ai/code, ask Claude to open `msl-estimate-out/report.html` in the side panel, and download it from there; it does not need to be committed or pushed.

The plugin never commits or pushes. If a session asks to commit the new `msl-estimate-out/` files, decline: the report names your directories and commits, and publishing it is your decision.

`report.html`, `report.md` and `report.json` name your directories and commits and are for you only. `msl-profile.json` holds counts and scores only; it is never sent anywhere, and sharing it is your decision. If a required tool is missing, the plugin runs `doctor` and shows what to install.

### Update and remove

- Updates from a third-party marketplace are off by default. To get a new version: `/plugin marketplace update ai-msl-estimator`.
- To remove: `/plugin uninstall ai-msl-estimator@ai-msl-estimator`, then `/plugin marketplace remove ai-msl-estimator`. On claude.ai: open the plugin, open its menu and select **Remove**, or turn it off with **Disable plugin**.

### For a team

To offer the plugin to everyone who works in a repository, commit this to its `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "ai-msl-estimator": {
      "source": { "source": "github", "repo": "CloudGeometry/ai-msl-effort-estimator-claude-plugin" }
    }
  },
  "enabledPlugins": { "ai-msl-estimator@ai-msl-estimator": true }
}
```

Claude Code then offers to install the plugin when the repository is opened. Organization admins can block third-party marketplaces.

## Tests

```
npm test                      unit, parity, profile-guard and no-network tests
scripts/offline-check.sh      tests and a full report in a container with networking disabled (needs docker)
```

## License

Apache License 2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).
