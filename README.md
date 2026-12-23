# AI-MSL Savings Estimator

Check in 5 minutes how much you might save if your team's changes ran through AI-MSL.

Estimate how much AI-MSL effort your recent changes would have taken, and get a code-health profile of your repository. Everything runs on your own machine. The tool reads a local git repository, writes its results to local files, and sends nothing over the network.

There is no AI model in the scoring. Sizes come from git, estimates come from calibrated ranges of measured AI-MSL runs, and health scores come from open-source analysis tools and git history. The same repository always gives the same numbers, whether you run the command line tool or the Claude Code plugin.

Security reviewers: see [SECURITY.md](SECURITY.md) for exactly what the tool reads, writes and runs.

## CloudGeometry's own offers in the report

The estimator is made by CloudGeometry, and its report promotes CloudGeometry's AI-MSL service. Besides the estimate, report.html and report.pdf include:

- the cost at AI-MSL Pro Plan pricing;
- an offer of a complimentary Optimization and Roadmap Assessment, and a link to schedule a meeting with CloudGeometry;
- short descriptions of AI-MSL services, with links to cloudgeometry.com;
- Free Sign Up and Contact Us links.

report.md ends with a section on what AI-MSL targets, and the summary the plugin gives in Claude Code can mention these offers. The links open only when you click them: the report loads nothing from the network and sends nothing.

## Install

Requirements: Node.js 20 or newer and git. Optional, for higher confidence: [scc](https://github.com/boyter/scc), [lizard](https://github.com/terryyin/lizard) and [jscpd](https://github.com/kucherenko/jscpd). Optional, for report.pdf: Chrome, Edge or Chromium.

Get a copy of this repository, then, in its folder, check what is installed:

```
./setup.sh
```

`setup.sh` checks what is installed and, for anything missing, points to that tool's own install instructions. It installs nothing.

Supported: macOS and Linux.

## Run

```
node plugin/cli/msl-estimate.js report /path/to/your/repo
```

By default this looks at the changes landed in the last 6 months. Options:

| Option | Meaning |
|---|---|
| `--since <date>`, `--until <date>` | the time window, any git date ("2026-01-01", "3 months ago"); a bare date covers the whole day in UTC |
| `--range base..head` | estimate one change instead of a window |
| `--ref <ref>` | the line of history to walk, for example `origin/main`. Default: the remote default branch, else `main` or `master`, else `HEAD`, so a checked-out feature branch does not change the result |
| `--out <dir>` | where to write the results (default `./msl-estimate-out`) |
| `--no-tools` | git only, skip scc, lizard and jscpd |
| `--no-pdf` | do not write report.pdf |
| `--no-exclude` | do not add the output directory to `.git/info/exclude` (see below) |
| `--service` | for a hosted service: the reports say the repository was cloned and analysed by the service, not on this machine |
| `--name <text>` | add a repository name to the shareable profile (left out by default) |
| `--json` | print JSON instead of the markdown report |

Other commands:

```
node plugin/cli/msl-estimate.js doctor            which tools are installed
node plugin/cli/msl-estimate.js doctor <repo>     also: shallow clone or full history, origin, last commit (add --json for JSON)
node plugin/cli/msl-estimate.js --tshirt M        the estimate for one size, no repository needed
node plugin/cli/msl-estimate.js <repo> --since "1 month ago"   estimate only, no health analysis
```

## What you get

Five files in the output directory, and a sixth, report.pdf, when a browser for it is installed:

| File | For | Contents |
|---|---|---|
| `report.html` | you | the report as one page to open in a browser: complexity and readiness scores, the business case with a savings calculator, what the team shipped, the method, every change with a link to its commit. Everything is inside the file; it loads nothing from the network |
| `report.pdf` | you | the same page printed to PDF, A4, written when Chrome, Edge or Chromium is installed (`--no-pdf` turns it off). The browser runs headless with the network blocked |
| `report.md`, `report.json` | you | the same summary, every change in the window with its size and estimate, the totals unadjusted and adjusted for code health, health scores, the riskiest directories by name |
| `msl-profile.json`, `msl-profile.md` | you to share, if you choose | counts and scores only (see below) |

When the output directory is inside a git repository (the default `./msl-estimate-out` usually is), the tool adds it to that clone's `.git/info/exclude`, once. The results then stay out of `git status`, so they are not committed by mistake. The exclude file is local to the clone: no tracked file changes and nothing is pushed. To undo, delete the line from `.git/info/exclude`; to skip it, pass `--no-exclude`.

### The summary

The summary is the same on the website and in the Claude Code plugin: one file renders it in both (`plugin/src/summary.cjs` here, `web/summary.js` on the website), and both test it against the same cases. It has seven numbered blocks under six cards. Every figure says its basis: **Measured** (counted from git or GitHub) or **Estimated** (calculated). A figure a tool cannot measure is left out (no card, row or block for it) and never guessed; the blocks that remain are numbered in order.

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

The estimator is also a Claude Code plugin, `ai-msl-estimator`, in the `plugin/` folder: the command line tool together with a command and a skill for Claude. The plugin runs the same tool and quotes its numbers, so the results are identical.

```
/plugin marketplace add CloudGeometry/ai-msl-effort-estimator-claude-plugin
/plugin install ai-msl-estimator@ai-msl-estimator
```

Requirements, install on claude.ai and in the desktop app, use, update and team setup: [plugin/README.md](plugin/README.md).

## Tests

```
node --test test/*.test.js    unit, parity, profile-guard and no-network tests
scripts/offline-check.sh      tests and a full report in a container with networking disabled (needs docker)
```

## License

Apache License 2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).
