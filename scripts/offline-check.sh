#!/usr/bin/env bash
# Runs the tests and a full report inside a container with networking disabled.
# Needs docker. Usage: scripts/offline-check.sh [repo-to-report-on]
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
target="${1:-$here}"
target="$(cd "$target" && pwd)"
docker run --rm --network none \
  -v "$here:/src:ro" -v "$target:/repo:ro" node:20-bookworm bash -c '
    cp -r /src /t && cd /t &&
    git config --global --add safe.directory "*" &&
    bash setup.sh && node --test test/*.test.js &&
    node plugin/cli/msl-estimate.js report /repo --since "1 year ago" --out /tmp/out -q > /dev/null &&
    echo "offline run ok:" && ls /tmp/out'
