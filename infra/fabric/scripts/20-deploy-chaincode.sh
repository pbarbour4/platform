#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/00-set-vars.sh"

cd "${TEST_NETWORK_DIR}"

export OVERRIDE_ORG="${OVERRIDE_ORG:-}"
export VERBOSE="${VERBOSE:-false}"
export FABRIC_CFG_PATH="${TEST_NETWORK_DIR}/../config"

source "${TEST_NETWORK_DIR}/scripts/envVar.sh"

CC_LABEL="${CC_NAME}_${CC_VERSION}"
CC_PACKAGE_FILE="${CC_NAME}.tar.gz"

ORDERER_CA_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/organizations/ordererOrganizations/example.com/tlsca/tlsca.example.com-cert.pem")"

require_cmd() {
  local cmd="$1"
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "Missing required command: ${cmd}"
    exit 1
  fi
}

run_chaincode_build() {
  if command -v npm.cmd >/dev/null 2>&1; then
    npm.cmd --prefix "${CC_SRC_PATH_NATIVE}" run build
    return
  fi

  if command -v npm >/dev/null 2>&1; then
    npm --prefix "${CC_SRC_PATH}" run build
    return
  fi

  echo "Missing npm or npm.cmd"
  exit 1
}

query_package_installed() {
  local org="$1"
  setGlobals "${org}"
  peer lifecycle chaincode queryinstalled --output json | jq -r '.installed_chaincodes[]?.package_id // empty' | grep "^${PACKAGE_ID}$" >/dev/null 2>&1
}

install_if_missing() {
  local org="$1"
  setGlobals "${org}"
  if query_package_installed "${org}"; then
    echo "Package already installed on org${org}"
    return
  fi

  peer lifecycle chaincode install "${CC_PACKAGE_FILE}"
}

approve_for_org() {
  local org="$1"
  setGlobals "${org}"

  peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --tls \
    --cafile "${ORDERER_CA_NATIVE}" \
    --channelID "${CHANNEL_NAME}" \
    --name "${CC_NAME}" \
    --version "${CC_VERSION}" \
    --package-id "${PACKAGE_ID}" \
    --sequence "${CC_SEQUENCE}"
}

check_commit_ready() {
  local org="$1"
  setGlobals "${org}"

  local output
  output="$(peer lifecycle chaincode checkcommitreadiness \
    --channelID "${CHANNEL_NAME}" \
    --name "${CC_NAME}" \
    --version "${CC_VERSION}" \
    --sequence "${CC_SEQUENCE}" \
    --output json)"

  echo "${output}" | grep '"Org1MSP": true' >/dev/null
  echo "${output}" | grep '"Org2MSP": true' >/dev/null
}

commit_definition() {
  setGlobals 1

  local org1_tls
  local org2_tls
  org1_tls="$(to_native_path "${PEER0_ORG1_CA}")"
  org2_tls="$(to_native_path "${PEER0_ORG2_CA}")"

  peer lifecycle chaincode commit \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --tls \
    --cafile "${ORDERER_CA_NATIVE}" \
    --channelID "${CHANNEL_NAME}" \
    --name "${CC_NAME}" \
    --version "${CC_VERSION}" \
    --sequence "${CC_SEQUENCE}" \
    --peerAddresses localhost:7051 \
    --tlsRootCertFiles "${org1_tls}" \
    --peerAddresses localhost:9051 \
    --tlsRootCertFiles "${org2_tls}"
}

query_committed() {
  local org="$1"
  setGlobals "${org}"
  peer lifecycle chaincode querycommitted --channelID "${CHANNEL_NAME}" --name "${CC_NAME}"
}

require_cmd peer
require_cmd jq

echo "Compiling chaincode package"
run_chaincode_build

echo "Packaging chaincode"
peer lifecycle chaincode package "${CC_PACKAGE_FILE}" --path "${CC_SRC_PATH_NATIVE}" --lang node --label "${CC_LABEL}"

PACKAGE_ID="$(peer lifecycle chaincode calculatepackageid "${CC_PACKAGE_FILE}")"
echo "PACKAGE_ID=${PACKAGE_ID}"

echo "Installing chaincode package"
install_if_missing 1
install_if_missing 2

echo "Approving chaincode definition"
approve_for_org 1
approve_for_org 2

echo "Checking commit readiness"
check_commit_ready 1

echo "Committing chaincode definition"
commit_definition

echo "Querying committed definition"
query_committed 1
query_committed 2

echo "Chaincode ${CC_NAME} deployed"
