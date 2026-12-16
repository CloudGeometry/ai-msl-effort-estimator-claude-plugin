# AI-MSL Effort Estimator, Claude Code plugin

A model-free AI-MSL effort estimate and code-health profile for a local git repository. The plugin runs a small command line tool on your machine, reads the repository with git, and writes a report. It sends nothing over the network. Claude does not compute, round or change any estimate: it runs the tool and quotes its numbers.

Source, the command line tool and the tests: https://github.com/CloudGeometry/ai-msl-effort-estimator-claude-plugin. What the tool reads, writes and runs: SECURITY.md in that repository.

The estimator is also a Claude Code plugin, `ai-msl-estimator`. The plugin runs the same command line tool and quotes its numbers, so the results are identical. Claude does not compute, round or change any estimate.

## Requirements

- Claude Code in the terminal, in the Claude desktop app (a local session) or in VS Code.
- Node.js 20 or newer on the machine. Claude Code does not install it.
- Optional, for higher confidence: scc, lizard and jscpd. Without them the estimate still runs, with lower stated confidence.
- A local git clone of the repository to estimate, with its full history (not a shallow clone).

The estimate reads a git repository, so it runs in a Claude Code session: local, or in the cloud on claude.ai/code. A cloud session clones without full history, so run `git fetch --unshallow` there first. It does not run in a claude.ai chat, which has no repository.

## Install in Claude Code (terminal)

Once the plugin is listed in the Claude plugin directory: run `/plugin`, open the **Discover** tab, search for `ai-msl-estimator` and press Enter.

From the repository, which is also a plugin marketplace:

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

## Install on claude.ai or in the Claude desktop app

1. Open **Customize**, then **Plugins** (on the web: https://claude.ai/customize/plugins).
2. Find `ai-msl-estimator` in **Discover** once it is listed. Before that: select **Add**, then **Add marketplace**, and enter `CloudGeometry/ai-msl-effort-estimator-claude-plugin`.
3. Add and turn on `ai-msl-estimator`.
4. The plugin reaches Claude Code the next time you start a session signed in to the same account. In a session that is already open, run `/reload-plugins`.

In a Claude Code session of the desktop app you can also select **+** next to the prompt box, then **Add plugins**, and choose a scope as above.

To try the plugin without installing anything, clone the repository and start Claude Code with `claude --plugin-dir /path/to/the/clone/plugin`. The plugin is on for that session only.

## Use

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
| `--service` | for a hosted service: the reports say the repository was cloned and analysed by the service, not on this machine |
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
