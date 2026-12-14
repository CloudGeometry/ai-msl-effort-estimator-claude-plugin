#!/usr/bin/env bash
# Checks what the estimator needs and says what is missing. Installs nothing: for a
# missing tool it points to that tool's own install instructions.
set -euo pipefail
cd "$(dirname "$0")"

NODE_MIN=20
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js: MISSING (required, version ${NODE_MIN} or newer)"
  echo "  install: see https://nodejs.org/en/download"
  exit 1
fi
major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$major" -lt "$NODE_MIN" ]; then
  echo "Node.js $(node -v): too old, need ${NODE_MIN} or newer"
  exit 1
fi

exec node plugin/cli/msl-estimate.js doctor
