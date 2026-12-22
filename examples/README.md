# Example reports

The AI-MSL Savings Estimator run on three open-source repositories, for the same three months: 2026-09-21 to 2026-12-20, the main line of history. Run with plugin 0.2.5, with scc, lizard and jscpd installed; the reports are laid out with plugin 0.2.7 from the same run, so the figures are unchanged. The cost is the hours at Pro Plan pricing.

| Repository | Changes | S / M / L / XL | With AI-MSL | Cost with AI-MSL | Report |
|---|---|---|---|---|---|
| [hyperdxio/hyperdx](https://github.com/hyperdxio/hyperdx) | 425 | 115 / 163 / 138 / 9 | 1,542 to 1,847 hours | $61,680 to $73,880 | [md](hyperdx/report.md), [html](hyperdx/report.html), [json](hyperdx/report.json) |
| [sindresorhus/ky](https://github.com/sindresorhus/ky) | 44 | 22 / 19 / 3 / 0 | 139 to 166 hours | $5,560 to $6,640 | [md](ky/report.md), [html](ky/report.html), [json](ky/report.json) |
| [pmndrs/zustand](https://github.com/pmndrs/zustand) | 6 | 4 / 1 / 1 / 0 | 19 to 23 hours | $760 to $920 | [md](zustand/report.md), [html](zustand/report.html), [json](zustand/report.json) |

Each folder has:

- `report.md`: the full report; GitHub shows it formatted.
- `report.html`: the report as one page, with a savings calculator. GitHub shows its source: download it and open it in a browser.
- `report.json`: every figure, for your own tools.
- `msl-profile.md`: the shareable profile, counts and scores only.

The repository keeps text files in plain ASCII, so one ellipsis character in a commit subject is written as three dots here; nothing else is changed.

To make the same report for your repository, see [Quick start](../plugin/README.md#quick-start).
