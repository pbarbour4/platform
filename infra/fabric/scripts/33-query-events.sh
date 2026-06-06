#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/00-set-vars.sh"

cd "${TEST_NETWORK_DIR}"
export OVERRIDE_ORG="${OVERRIDE_ORG:-}"
export VERBOSE="${VERBOSE:-false}"
export FABRIC_CFG_PATH="${TEST_NETWORK_DIR}/../config"
source "${TEST_NETWORK_DIR}/scripts/envVar.sh"

setGlobals 1

peer chaincode query \
  -C "${CHANNEL_NAME}" \
  -n "${CC_NAME}" \
  -c '{"function":"GetLifecycleEvents","Args":["LCY-0001"]}'
