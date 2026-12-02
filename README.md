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
node bin/msl-estimate.js report /path/to/your/repo
```

By default this looks at the changes landed in the last 6 months. Options:

| Option | Meaning |
|---|---|
| `--since <date>`, `--until <date>` | the time window, any git date ("2026-01-01", "3 months ago"); a bare date covers the whole day |
| `--range base..head` | estimate one change instead of a window |
| `--ref <ref>` | the line of history to walk, for example `origin/main`. Default: the remote default branch, else `main` or `master`, else `HEAD`, so a checked-out feature branch does not change the result |
| `--out <dir>` | where to write the results (default `./msl-estimate-out`) |
| `--no-tools` | git only, skip scc, lizard and jscpd |
| `--name <text>` | add a repository name to the shareable profile (left out by default) |
| `--json` | print JSON instead of the markdown report |

Other commands:

```
node bin/msl-estimate.js doctor            which tools are installed
node bin/msl-estimate.js --tshirt M        the estimate for one size, no repository needed
node bin/msl-estimate.js <repo> --since "1 month ago"   estimate only, no health analysis
```

## What you get

Five files in the output directory:

| File | For | Contents |
|---|---|---|
| `report.html` | you | the report as one page to open in a browser: totals, every change with its date and a link to its pull request, health scores, the riskiest directories. It loads nothing from the network |
| `report.md`, `report.json` | you | every change in the window with its size and estimate, the totals unadjusted and adjusted for code health, health scores, the riskiest directories by name |
| `msl-profile.json`, `msl-profile.md` | you to share, if you choose | counts and scores only (see below) |

### The estimate

Run it on a full clone. On a shallow clone the tool warns: history is cut off, so the window may miss changes and churn, ownership and coupling come out too low.

Each landed change (each first-parent commit) is sized by the code lines it added, tests and generated files excluded, and labelled with a size: XS (under 30 lines), S (30 to 150), M (150 to 1000), L (1000 or more). Hours grow smoothly with the line count, so two changes of 994 and 1037 lines get nearly the same estimate even though one is M and the other L. Calendar days still follow the size label. The ranges are provisional: they come from a small set of measured runs and firm up as more runs are measured.

The health adjustment scales the implementation hours of each change by the debt score of the code it touches. The debt score uses absolute thresholds for function complexity, duplication, temporal coupling, ownership and file size. The fixed pipeline hours and calendar days are not adjusted. The unadjusted estimate is always shown next to the adjusted one.

### How the numbers were derived

All coefficients live in [`data/coefficients.json`](data/coefficients.json), in the open, with a note on where each comes from. Nothing is hidden: you can read every number the estimate uses and recompute it by hand.

- **Full run hours** = fixed pipeline hours (requirements, specs, QA: 1.7 to 4.7 h) + implementation hours for the code lines of the change. The hours are active agent time of successful attempts, measured on finished AI-MSL runs. Failed retries and waits for human approval are excluded.
- **Implementation hours by code lines.** Each size band was calibrated as one range: XS 0.2 to 0.8 h, S 0.3 to 1.5, M 1 to 4, L 2 to 8. Each range is placed at the middle of its band on a log scale (the geometric mean of its bounds): 15, 67, 387 and 2000 lines. Between these anchors the minimum and maximum grow linearly in the logarithm of the line count: `t = ln(lines / x0) / ln(x1 / x0)`, `hours = h0 + t * (h1 - h0)`. Below 15 lines the XS range holds. Above 2000 lines the L range holds and the change is marked as outside calibration: no change that large was measured, so the tool does not extrapolate, and the estimate for such a change may be low. Full runs at the anchors: XS 1.9 to 5.5, S 2.0 to 6.2, M 2.7 to 8.7, L 3.7 to 12.7 hours.
- **Why not fixed ranges per size.** With one range per size the estimate jumped at the borders: a change of 994 lines got 2.7 to 8.7 h and one of 1037 lines 3.7 to 12.7 h. With the smooth scale they get 3.3 to 11.0 and 3.3 to 11.1 h.
- **The calibrated ranges per size** follow the number of tasks a change splits into (XS 1 to 3, S 2 to 4, M 5 to 10, L 15 to 25) times the measured time per task (about 9 to 14 minutes). The M band has the fewest measurements and the lowest confidence.
- **Health multipliers**: low 0.97, moderate 0.99, elevated 1.01, high 1.03, critical 1.05, applied to implementation hours and moved toward 1.0 when the analysis confidence is medium (by a quarter) or low (by half). They come from 74 implementation tasks with measured agent time. Time per task barely depends on task size (correlation 0.09) and moderately on the task's risk level (median 8.5 minutes low, 10.5 medium, 14 high). Code health is one of the inputs to task risk, with weight 0.15, so worse code raises the share of high-risk tasks a little and the expected time per task by a few percent. On a full run the effect is at most about 2 to 3 percent.

What this means in practice: the size of the change history drives the estimate; code health mostly tells you where risk and review effort sit, not how many hours a change takes. Where unhealthy code probably does cost time, in stalled tasks and extra review, we do not have enough measurements yet, so the tool does not guess.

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

The estimate reads a repository on your machine, so it runs in a local Claude Code session. It does not run in a claude.ai chat or in a cloud session.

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

Closing the panel turns the plugin on. In a session that was already open, run `/reload-plugins`. Claude Code shows a trust warning for third-party plugins: this one runs only `node` on its own scripts.

### Install on claude.ai or in the Claude desktop app

1. Open **Customize**, then **Plugins** (on the web: https://claude.ai/customize/plugins).
2. Find `ai-msl-estimator` in **Discover** once it is listed. Before that: select **Add**, then **Add marketplace**, and enter `CloudGeometry/ai-msl-effort-estimator-claude-plugin`.
3. Add and turn on `ai-msl-estimator`.
4. The plugin reaches Claude Code the next time you start a session signed in to the same account. In a session that is already open, run `/reload-plugins`.

In a Claude Code session of the desktop app you can also select **+** next to the prompt box, then **Add plugins**, and choose a scope as above.

To try the plugin without installing anything, clone this repository and start Claude Code with `claude --plugin-dir /path/to/the/clone`. The plugin is on for that session only.

### Use

Open Claude Code in the repository you want to estimate (in the desktop app, start a local session in that folder), then run the command:

```
/ai-msl-estimator:estimate . --since 2026-01-01 --until 2026-03-31
```

| Argument | Meaning |
|---|---|
| repository path | the repository to estimate; default: the current folder |
| `--since <date>`, `--until <date>` | the time window; default: the last 6 months. A bare date covers the whole day |
| `--range base..head` | estimate one change instead of a window |
| `--out <dir>` | where to write the results; default `./msl-estimate-out` |
| `--no-tools` | git only, skip scc, lizard and jscpd |
| `--name <text>` | add a repository name to the shareable profile |

Or ask in plain words, for example: "How many hours would the changes merged in this repository in the last 3 months take through AI-MSL?" The plugin's skill picks the question up and runs the same tool.

The first time, Claude asks for permission to run `node`: allow it. Claude then reports, quoting the tool:

1. the changes found in the window and their sizes;
2. the full AI-MSL run hours, unadjusted and adjusted for code health, and calendar days;
3. system change risk, Human Intervention Index, confidence and the tools that ran;
4. where the files were written: `report.html`, `report.md`, `report.json`, `msl-profile.json`, `msl-profile.md`.

Open `report.html` in a browser for the full report.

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
