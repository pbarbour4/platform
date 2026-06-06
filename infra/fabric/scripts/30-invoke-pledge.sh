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

ORDERER_CA_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem")"
ORG1_CA_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt")"
ORG2_CA_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt")"

peer chaincode invoke \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --tls \
  --cafile "${ORDERER_CA_NATIVE}" \
  -C "${CHANNEL_NAME}" \
  -n "${CC_NAME}" \
  --peerAddresses localhost:7051 \
  --tlsRootCertFiles "${ORG1_CA_NATIVE}" \
  --peerAddresses localhost:9051 \
  --tlsRootCertFiles "${ORG2_CA_NATIVE}" \
  -c '{"function":"RecordPledgeEncumbrance","Args":["ENC-0001","LCY-0001","INV-0001","MMF-USD-A","250000.00","PLG-0001","hash-pledge-0001","2026-01-01T00:01:00.000Z","2026-01-01T00:01:00.000Z"]}'

echo "Pledge invoke submitted"
