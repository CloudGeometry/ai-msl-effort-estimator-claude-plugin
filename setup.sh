#!/usr/bin/env bash
# Checks what the estimator needs and says what is missing.
# Installs nothing unless you pass --install, and then only the optional
# analysis tools, through your own package manager.
set -euo pipefail
cd "$(dirname "$0")"

NODE_MIN=20
install=0
[ "${1:-}" = "--install" ] && install=1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js: MISSING (required, version ${NODE_MIN} or newer)"
  case "$(uname -s)" in
    Darwin) echo "  install: brew install node" ;;
    *)      echo "  install: see https://nodejs.org/en/download (or your distribution's nodejs package, version ${NODE_MIN}+)" ;;
  esac
  exit 1
fi
major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$major" -lt "$NODE_MIN" ]; then
  echo "Node.js $(node -v): too old, need ${NODE_MIN} or newer"
  exit 1
fi

if [ "$install" -eq 1 ]; then
  os="$(uname -s)"
  command -v scc >/dev/null 2>&1 || {
    if [ "$os" = Darwin ] && command -v brew >/dev/null 2>&1; then brew install scc
    elif command -v go >/dev/null 2>&1; then go install github.com/boyter/scc/v3@latest
    else echo "scc: install it by hand (see below)"; fi; }
  command -v lizard >/dev/null 2>&1 || {
    if command -v pipx >/dev/null 2>&1; then pipx install lizard
    elif command -v pip3 >/dev/null 2>&1; then pip3 install --user lizard
    else echo "lizard: install it by hand (see below)"; fi; }
  command -v jscpd >/dev/null 2>&1 || {
    if command -v npm >/dev/null 2>&1; then npm install -g jscpd
    else echo "jscpd: install it by hand (see below)"; fi; }
  echo
fi

exec node cli/msl-estimate.js doctor
