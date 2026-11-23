#!/usr/bin/env bash
# Content gate for this repository.
#  1. Every text file and every commit message is plain ASCII.
#  2. Optional deny list: set CONTENT_DENYLIST (or git config content.denylist)
#     to a local file with one
#     case-insensitive extended regex per line. The list itself is never
#     committed. Lines starting with # are ignored.
#
# Usage:
#   scripts/check-content.sh [files...]     check files (default: all tracked files here)
#   scripts/check-content.sh --msg FILE     check a commit message file
#   scripts/check-content.sh --history [path]  check commit messages and added lines in history
set -euo pipefail

fail=0
# The deny list path can also come from local git config (never committed):
#   git config content.denylist /path/to/list
CONTENT_DENYLIST="${CONTENT_DENYLIST:-$(git config --get content.denylist 2>/dev/null || true)}"

deny_patterns() {
  [ -n "${CONTENT_DENYLIST:-}" ] || return 0
  [ -f "$CONTENT_DENYLIST" ] || { echo "content check: CONTENT_DENYLIST file not found" >&2; exit 2; }
  grep -v '^[[:space:]]*#' "$CONTENT_DENYLIST" | grep -v '^[[:space:]]*$' || true
}

# check_stream <label>: reads text on stdin
check_stream() {
  local label="$1" tmp
  tmp="$(mktemp)"
  cat > "$tmp"
  if LC_ALL=C grep -n '[^[:print:][:space:]]' "$tmp" > /dev/null 2>&1; then
    LC_ALL=C grep -n '[^[:print:][:space:]]' "$tmp" | head -5 | sed "s|^|$label: non-ASCII: |" >&2
    fail=1
  fi
  while IFS= read -r pat; do
    if grep -niE -- "$pat" "$tmp" > /dev/null 2>&1; then
      echo "$label: matches a deny-list pattern (line $(grep -niE -- "$pat" "$tmp" | head -1 | cut -d: -f1))" >&2
      fail=1
    fi
  done < <(deny_patterns)
  rm -f "$tmp"
}

is_binary() { LC_ALL=C grep -Iq . "$1" 2>/dev/null && return 1 || { [ -s "$1" ] && return 0 || return 1; }; }

case "${1:-}" in
  --msg)
    check_stream "commit message" < "$2"
    ;;
  --history)
    # Optional path limits the scan, e.g. --history local-tool
    shift
    check_stream "commit messages" < <(git log --format=%B -- "$@")
    check_stream "history" < <(git log -p --format= --no-color -- "$@" | grep '^+' | grep -v '^+++' || true)
    ;;
  *)
    if [ "$#" -eq 0 ]; then
      cd "$(dirname "$0")/.."
      mapfile -t files < <(git ls-files)
    else
      files=("$@")
    fi
    for f in "${files[@]}"; do
      [ -f "$f" ] || continue
      is_binary "$f" && continue
      check_stream "$f" < "$f"
    done
    ;;
esac

[ "$fail" -eq 0 ] || { echo "content check: FAILED" >&2; exit 1; }
echo "content check: ok"
