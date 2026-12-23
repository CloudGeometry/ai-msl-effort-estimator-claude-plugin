# AI-MSL Savings Estimator

Check in 5 minutes how much you might save if your team's changes ran through AI-MSL.

**See what the work your team already shipped would have taken, and cost, through AI-MSL.** Point the estimator at your own git repository and pick a period. It evaluates every change merged in that period and reports the time the same changes would take through AI-MSL and the cost of the AI-MSL service for them, in dollars.

You already know how long those changes took your development team and what your budget for them was. Now you can put the two side by side.

## Secure by design

- **It runs only on your machine.** The estimator reads your local git repository and writes its report to a local folder.
- **Nothing goes out.** It never sends your code, your history or its results anywhere.
- **Nothing comes in.** It never pulls logic, rules or updates from the internet while it runs. Everything it uses is in the package you installed: a completely closed environment.
- **You can inspect it.** The code is open source under Apache 2.0, in git: https://github.com/CloudGeometry/ai-msl-effort-estimator-claude-plugin. Your security team can read exactly what runs before you run it.

## What AI-MSL is

AI-MSL (AI Managed Software Lifecycle) is CloudGeometry's AI-powered, expert-supervised software lifecycle platform, run as a managed service on your existing repositories. AI agents take each change from requirements through specs, code and QA, and a senior engineer, the MSL Supervisor, governs every change. It is not another AI coding tool and not a staffing model.

The usual question is: "What would this do on our code, with our kind of changes?" The estimator answers it from your own history, before any conversation with us.

## What you get

Run it on a repository for a period, for example the last three months, and the report shows:

- **Your changes in the period**, counted and grouped by size.
- **The time through AI-MSL**: the effort for the same changes and the calendar weeks to deliver them, next to the weeks your team took.
- **The cost through AI-MSL**: a dollar figure for how much those changes would cost with the AI-MSL service.
- **A profile of your codebase**: product complexity, AI coding readiness and code health (see below).

With the time and the cost in hand, compare them with what you know from your side: the time those changes took your development team, and the budget you spent to get them.

## CloudGeometry's own offers in the report

The estimator is made by CloudGeometry, and its report promotes CloudGeometry's AI-MSL service. Besides the estimate, report.html and report.pdf include:

- the cost at AI-MSL Pro Plan pricing;
- an offer of a complimentary Optimization and Roadmap Assessment, and a link to schedule a meeting with CloudGeometry;
- short descriptions of AI-MSL services, with links to cloudgeometry.com;
- Free Sign Up and Contact Us links.

report.md ends with a section on what AI-MSL targets, and the summary the plugin gives in Claude Code can mention these offers. The links open only when you click them: the report loads nothing from the network and sends nothing.

## What the estimate is based on

The estimator uses a measured, repeatable method. It is calibrated on real AI-MSL runs, and no AI model computes the numbers: the same repository and period always give the same result. It has already been run on a number of well-known open-source projects.

The estimate depends on three things the estimator measures in your repository:

- **Product complexity.** How complex the product in the repository is.
- **AI coding readiness.** A dimension specific to AI-MSL: how ready the code is for AI-powered development, or in other words, how likely AI tools are to make mistakes in it.
- **Code health.** The condition of the code your changes touch.

## What comes next: Optimization Discovery

The estimator gives you the first picture. During onboarding, AI-MSL runs a full Optimization Discovery on your repository. It produces the full picture of the repository and a set of optimization projects: how to improve quality and reduce cost with AI-powered development. These modernization opportunities improve code health and AI coding readiness, which brings the estimates and the effort down.

## Examples

See the estimator run on well-known open-source projects (HyperDX, ky, zustand), with the full reports: https://github.com/CloudGeometry/ai-msl-effort-estimator-claude-plugin/tree/main/examples. More on the CloudGeometry blog: https://www.cloudgeometry.com/blog

## Quick start

In Claude Code, opened in the repository you want to evaluate:

```
/plugin marketplace add CloudGeometry/ai-msl-effort-estimator-claude-plugin
/plugin install ai-msl-estimator@ai-msl-estimator
/ai-msl-estimator:estimate . --since 2026-09-01 --until 2026-11-30
```

Or ask in plain words: "What would the changes merged in this repository in the last 3 months take and cost through AI-MSL?"

## Contact us

To talk about your result or about AI-MSL: [Contact Us](https://www.cloudgeometry.com/contact)

---

# For engineering managers: technical reference

The rest of this document covers how the estimator runs, what it reads and writes, and how to install and use it.

## How it runs

- All numbers are produced by the bundled scripts (Node.js). Claude only runs the command line tool and quotes its output; it does not compute, round or change any number.
- The plugin command, a plain question to Claude and the terminal tool give identical files on the same repository and period.
- A change is one change landed on the main line in the period: for a pull-request workflow, one merged pull request. Tests, lockfiles, generated, vendored and build output files do not count toward the size of a change.
- A bare date covers the whole day in UTC, so a period means the same on any machine.
- Code health uses git history, and scc, lizard and jscpd when they are installed. Without them the estimate still runs and the report states a lower confidence.
- The cost is the AI-MSL hours range at Pro Plan pricing.
- The result is an estimate, not a quote.
- Your team's side of the comparison is what the history shows, the calendar time of the period. The hours your team spent, and the time before the first pull request, are known to you, not to the tool.
- The estimator needs the full history. On a shallow clone it says so and asks before downloading the rest.

## What it reads, writes and runs

| | |
|---|---|
| **Reads** | The local git repository: history, diffs and the files in the working tree |
| **Runs** | `node` on its own scripts, `git` on the local repository, scc, lizard and jscpd if installed, and Chrome, Edge or Chromium if installed, headless with the network blocked, only to print report.pdf (`--no-pdf` turns it off) |
| **Writes** | `report.html`, `report.pdf` (when a browser for it is installed), `report.md`, `report.json`, `msl-profile.json`, `msl-profile.md` in the output folder (default `./msl-estimate-out`), and one line in that clone's `.git/info/exclude` so the folder stays out of `git status` (`--no-exclude` turns this off) |
| **Network** | None. The only network step is `git fetch --unshallow` on a shallow clone, run by Claude only after you say yes |
| **Never** | Commits, pushes, uploads, or installs anything |

Full detail for a security review: `SECURITY.md` in the repository, https://github.com/CloudGeometry/ai-msl-effort-estimator-claude-plugin.

**The two kinds of output**

- `report.html`, `report.pdf`, `report.md` and `report.json` are the full report. They name your directories and commits and are for you only. Open `report.html` in a browser; `report.pdf` is the same page, printed, and the page offers it with a report.pdf button next to report.md.
- `msl-profile.json` and `msl-profile.md` are a shareable profile: technology, size, length of history, the codebase profile and the estimate totals, as counts and scores only. It holds no code, no file, directory or function names, no commit messages, no people, no dependency versions and no vulnerability identifiers. The repository name appears only if you pass `--name`. The tool never sends it; sharing it with CloudGeometry for a pricing and fit conversation is your decision.

## Requirements

- Claude Code: in the terminal, in the Claude desktop app (a local session), in VS Code, or a cloud session on claude.ai/code. It does not run in a claude.ai chat, which has no repository.
- Node.js 20 or newer. Claude Code does not install it.
- A local git clone with its full history. A cloud session clones without full history, so run `git fetch --unshallow` there first.
- Optional, for higher confidence: scc, lizard and jscpd.
- Optional, for report.pdf: Chrome, Edge or Chromium.

## Install

**Claude Code, terminal.** Once the plugin is listed in the Claude plugin directory: run `/plugin`, open **Discover**, search for `ai-msl-estimator`. Before that, from the repository, which is also a plugin marketplace:

```
/plugin marketplace add CloudGeometry/ai-msl-effort-estimator-claude-plugin
/plugin install ai-msl-estimator@ai-msl-estimator
```

Choose a scope on the plugin page:

| Scope | Where the plugin is on |
|---|---|
| **Install for you (user scope)** | every project on this machine |
| **Install for all collaborators on this repository (project scope)** | this repository, for everyone who works in it (written to `.claude/settings.json`) |
| **Install for you, in this repo only (local scope)** | this repository, for you only |

In a session that was already open, run `/reload-plugins`. Claude Code shows a trust warning for third-party plugins: this one runs `node` on its own scripts, and `git fetch --unshallow` only when you agree to it.

**claude.ai or the Claude desktop app.** Open **Customize**, then **Plugins** (https://claude.ai/customize/plugins). Find `ai-msl-estimator` in **Discover** once it is listed; before that select **Add**, then **Add marketplace**, and enter `CloudGeometry/ai-msl-effort-estimator-claude-plugin`. Add and turn on `ai-msl-estimator`. It reaches Claude Code at the next session start on the same account.

**Without installing.** Clone the repository and start Claude Code with `claude --plugin-dir /path/to/the/clone/plugin`. The plugin is on for that session only.

## Run

```
/ai-msl-estimator:estimate . --since 2026-01-01 --until 2026-03-31
```

| Argument | Meaning |
|---|---|
| repository path | the repository to estimate; default: the current folder |
| `--since <date>`, `--until <date>` | the period; default: the last 6 months |
| `--range base..head` | estimate one change instead of a period |
| `--out <dir>` | where to write the results; default `./msl-estimate-out` |
| `--no-tools` | git only, skip scc, lizard and jscpd |
| `--no-pdf` | do not write report.pdf |
| `--no-exclude` | do not add the output folder to `.git/info/exclude` |
| `--name <text>` | add a repository name to the shareable profile |
| `--service` | for a hosted service: the reports say the repository was analysed by the service, not on this machine |

Claude first checks the clone and the optional tools, asks before `git fetch --unshallow` on a shallow clone, and asks once for permission to run `node`. It then reports, quoting the tool, and says where the files were written. In a cloud session, ask Claude to open `msl-estimate-out/report.html` in the side panel and download it from there.

If a session asks to commit the new `msl-estimate-out/` files, decline: the report names your directories and commits, and publishing it is your decision.

## Update and remove

- Updates from a third-party marketplace are off by default. To get a new version: `/plugin marketplace update ai-msl-estimator`.
- To remove: `/plugin uninstall ai-msl-estimator@ai-msl-estimator`, then `/plugin marketplace remove ai-msl-estimator`. On claude.ai: open the plugin, open its menu and select **Remove**, or turn it off with **Disable plugin**.

## For a team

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

## License

Apache License 2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).
