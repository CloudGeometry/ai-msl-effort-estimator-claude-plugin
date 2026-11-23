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
| `--since <date>`, `--until <date>` | the time window, any git date ("2026-01-01", "3 months ago") |
| `--range base..head` | estimate one change instead of a window |
| `--ref <ref>` | the line of history to walk, for example `origin/main` |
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

Four files in the output directory:

| File | For | Contents |
|---|---|---|
| `report.md`, `report.json` | you | every change in the window with its size and estimate, the totals unadjusted and adjusted for code health, health scores, the riskiest directories by name |
| `msl-profile.json`, `msl-profile.md` | you to share, if you choose | counts and scores only (see below) |

### The estimate

Each landed change (each first-parent commit) is sized by the code lines it added, tests and generated files excluded, and mapped to a size: XS (under 30 lines), S (30 to 150), M (150 to 1000), L (1000 or more). Each size maps to a range of hours for a clean AI-MSL run, agent compute hours and calendar days. The ranges are provisional: they come from a small set of measured runs and firm up as more runs are measured.

The health adjustment raises or lowers each change's range by the debt score of the code it touches. The debt score uses absolute thresholds for function complexity, duplication, temporal coupling, ownership and file size. The multipliers are provisional and not yet calibrated; the unadjusted estimate is always shown next to the adjusted one.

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

This repository is also a Claude Code plugin marketplace:

```
/plugin marketplace add <this repository>
/plugin install ai-msl-estimator@ai-msl-estimator
/ai-msl-estimator:estimate /path/to/your/repo --since "6 months ago"
```

The plugin runs the same command line tool and quotes its numbers, so the results are identical. Claude Code needs Node.js on the machine for it to work; run `./setup.sh` first.

## Tests

```
npm test                      unit, parity, profile-guard and no-network tests
scripts/offline-check.sh      tests and a full report in a container with networking disabled (needs docker)
```

## License

Apache License 2.0, see [LICENSE](LICENSE).
