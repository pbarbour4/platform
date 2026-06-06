#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

"${SCRIPT_DIR}/10-network-up.sh"
"${SCRIPT_DIR}/20-deploy-chaincode.sh"
"${SCRIPT_DIR}/30-invoke-pledge.sh"
sleep 3
"${SCRIPT_DIR}/31-query-encumbrance.sh"
"${SCRIPT_DIR}/32-invoke-release.sh"
sleep 3
"${SCRIPT_DIR}/31-query-encumbrance.sh"
"${SCRIPT_DIR}/33-query-events.sh"

echo "Smoke lifecycle flow completed"
