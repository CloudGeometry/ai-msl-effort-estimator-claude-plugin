# Security: what this tool reads, writes and runs

This page is for the person who reviews the tool before it runs on your code. Every statement below can be checked in the source, which is small and has no runtime dependencies.

## Summary

- It reads one local git repository: the one you name.
- It writes five files, six with report.pdf, to one output directory: the one you name (default `./msl-estimate-out`).
- It sends nothing over the network. It contains no network code.
- It runs only `git` and, if installed, `scc`, `lizard` and `jscpd`; and, only to print report.pdf, an installed Chrome, Edge or Chromium, headless with the network blocked (`--no-pdf` turns this off).
- It uses no AI model and no API key. The Claude Code plugin only runs this same tool.

## What it reads

| What | How | Where in the code |
|---|---|---|
| The list of tracked files | `git ls-files` | `plugin/src/health/files.js` |
| Diffs of landed changes (line counts per file, not contents) | `git diff --numstat`, `git log --first-parent` | `plugin/src/size.js`, `plugin/src/period.js` |
| Commit times, author emails and changed file names, last 12 months | `git log --name-only` | `plugin/src/health/history.js` |
| Source files, for line counts, complexity and duplication | scc, lizard, jscpd, or a plain line count | `plugin/src/health/` |
| Dependency manifests (package.json, requirements.txt, go.mod and similar), to name main frameworks | file read | `plugin/src/health/frameworks.js` |
| Coverage reports already in the repository (lcov, Cobertura, Istanbul), if any | file read; no tests are run | `plugin/src/health/coverage.js` |

Author emails are turned into anonymous counters in memory and dropped. They are not written anywhere, not even in the local report.

## What it writes

Only into the output directory:

| File | Contents | Leaves your machine? |
|---|---|---|
| `report.html` | the same report as one self-contained page. report.md is embedded in it, and an inline script in the page lays it out and does the savings arithmetic as you type. It loads no scripts, fonts or images from anywhere (its one photo is inside the file) and makes no network request. Commits are plain links to your repository's GitHub address, read from your local git config; the other links go to cloudgeometry.com | no, it is for you |
| `report.pdf` | `report.html` printed to PDF by the browser, the way its own "Save as PDF" prints it | no, it is for you |
| `report.md`, `report.json` | estimates, scores, and the names of your riskiest directories and the subjects of your commits | no, it is for you |
| `msl-profile.json`, `msl-profile.md` | counts and scores only | only if you send it yourself |

Temporary files: for report.pdf the browser gets a new empty profile directory under the system temp directory, removed when it exits. jscpd writes its JSON report to a new directory under the system temp directory, which is removed right after it is read. Tests build small repositories in the temp directory and remove them.

## The shareable profile

Fields, all of them:

- `profile_version`, `tool_version`, `generated_on` (a date)
- `repository_name`: null unless you pass `--name`
- `technology`: language names with their share of code lines; framework names from a fixed list in `plugin/src/health/frameworks.js`
- `size`: code lines, code files, test files, directories (counts)
- `history`: history length in days, contributors in the last 12 months (a count), commits in the last 12 months (a count)
- `scores`: system change risk, Human Intervention Index with its terms, average composite risk, directories by risk level (counts), hotspot directories (a count), terms not measured
- `risks`: debt items by category and severity (counts), single-owner directories (a count), coupled file pairs (a count)
- `confidence`: level, method, dimensions scored, tools used
- `estimate`: number of changes, changes by size, total hour ranges

Never in the profile: source code, file or directory names, function names, commit messages, names or emails of people, dependency names with versions, vulnerability identifiers.

How this is enforced (`plugin/src/profile.js`):

1. The profile is built field by field from an allowlist. Nothing else can reach it.
2. Before it is written, every text value is checked against the set of known labels, language names, framework names, the date and the version. Anything else stops the run with an error.
3. A test (`test/profile.test.js`) plants directory, function, author and dependency names, a commit message and a vulnerability identifier in a repository and checks that none of them appear in the profile.

## Network

There is no network code. A test (`test/offline.test.js`) checks every source file for network modules (`http`, `https`, `net`, `tls`, `dgram`, `dns`), `fetch`, WebSocket, dynamic imports, curl and wget, and checks that no git command that talks to a remote is used.

To check it yourself at run time, run the tool with networking disabled:

```
scripts/offline-check.sh /path/to/your/repo
```

This runs the tests and a full report in a container started with `--network none`.

The optional tools: scc and lizard work offline. jscpd 5 has an optional semantic mode that can download a model or call a service; this tool never passes those options (see `plugin/src/health/jscpd.js`).

## Processes it starts

All in two files, and never through a shell:

- `plugin/src/git.js`: `git -C <your repo> <read-only command>`
- `plugin/src/run.js`: runs scc, lizard or jscpd, only when `plugin/src/tools.js` found them on your PATH, and runs each of the four programs with `--version` to see whether it is installed. On Windows, tools installed by npm are `.cmd` scripts; these are run through `cmd.exe` with every argument quoted.
- `plugin/src/pdf.js` (through `run.js`): prints report.html to report.pdf with Chrome, Edge or Chromium, only one found at its usual install path (or the path in `MSL_BROWSER`). It runs headless with a new empty profile, background networking, updates, sync and extensions off, every host name mapped to nothing (`--host-resolver-rules=MAP * ~NOTFOUND`) and a proxy that goes nowhere, so the browser cannot reach the network; the page itself loads nothing. `--no-pdf` skips it.

`setup.sh` installs nothing. For a missing tool, it and `doctor` point to that tool's own install instructions.

## Reporting a problem

Open an issue in this repository, or contact CloudGeometry privately for anything sensitive.
