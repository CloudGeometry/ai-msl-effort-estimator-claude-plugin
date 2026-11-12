#!/usr/bin/env bash
# One-command verification (Tier 1). No token, no network, no model.
set -euo pipefail
cd "$(dirname "$0")/.."
PY="${PYTHON:-python}"

echo "1) unit tests"
"$PY" test/test_estimator.py

echo "2) Tier 1 - direct T-shirt lookup (all bands)"
for ts in XS S M L; do
  "$PY" cli/msl_estimate.py --tshirt "$ts" >/dev/null
done

echo "3) Tier 1 - machine-readable output"
"$PY" cli/msl_estimate.py --tshirt M --json >/dev/null

echo
echo "ALL CHECKS PASSED"
