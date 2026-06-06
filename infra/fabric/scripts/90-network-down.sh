#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/00-set-vars.sh"

cd "${TEST_NETWORK_DIR}"

./network.sh down

echo "Fabric network stopped"
