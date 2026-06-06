#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/00-set-vars.sh"

require_cmd() {
	local cmd="$1"
	if ! command -v "${cmd}" >/dev/null 2>&1; then
		echo "Missing required command: ${cmd}"
		exit 1
	fi
}

join_peer_channel() {
	local org="$1"
	setGlobals "${org}"
	local block_native
	block_native="$(to_native_path "${TEST_NETWORK_DIR}/channel-artifacts/${CHANNEL_NAME}.block")"
	peer channel join -b "${block_native}"
}

cd "${TEST_NETWORK_DIR}"
export OVERRIDE_ORG="${OVERRIDE_ORG:-}"
export VERBOSE="${VERBOSE:-false}"

require_cmd configtxgen
require_cmd osnadmin
require_cmd peer

if [[ "${USE_CA:-false}" == "true" ]]; then
	./network.sh up -ca
else
	./network.sh up
fi

mkdir -p "${TEST_NETWORK_DIR}/channel-artifacts"

export FABRIC_CFG_PATH="$(to_native_path "${TEST_NETWORK_DIR}/configtx")"

echo "Generating channel block for ${CHANNEL_NAME}"
configtxgen \
	-profile ChannelUsingRaft \
	-outputBlock "$(to_native_path "${TEST_NETWORK_DIR}/channel-artifacts/${CHANNEL_NAME}.block")" \
	-channelID "${CHANNEL_NAME}"

source "${TEST_NETWORK_DIR}/scripts/envVar.sh"

ORDERER_CA_NATIVE="$(to_native_path "${ORDERER_CA}")"
ORDERER_ADMIN_TLS_SIGN_CERT_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/tls/server.crt")"
ORDERER_ADMIN_TLS_PRIVATE_KEY_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/tls/server.key")"
CHANNEL_BLOCK_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}/channel-artifacts/${CHANNEL_NAME}.block")"

echo "Joining orderer to ${CHANNEL_NAME}"
osnadmin channel join \
	--channelID "${CHANNEL_NAME}" \
	--config-block "${CHANNEL_BLOCK_NATIVE}" \
	-o localhost:7053 \
	--ca-file "${ORDERER_CA_NATIVE}" \
	--client-cert "${ORDERER_ADMIN_TLS_SIGN_CERT_NATIVE}" \
	--client-key "${ORDERER_ADMIN_TLS_PRIVATE_KEY_NATIVE}"

export FABRIC_CFG_PATH="$(to_native_path "${TEST_NETWORK_DIR}/../config")"

echo "Joining peers to ${CHANNEL_NAME}"
join_peer_channel 1
join_peer_channel 2

if [[ "${SET_ANCHOR_PEERS:-false}" == "true" ]]; then
	echo "Setting anchor peers"
	if ! "${TEST_NETWORK_DIR}/scripts/setAnchorPeer.sh" 1 "${CHANNEL_NAME}"; then
		echo "Warning: failed to set anchor peer for Org1"
	fi
	if ! "${TEST_NETWORK_DIR}/scripts/setAnchorPeer.sh" 2 "${CHANNEL_NAME}"; then
		echo "Warning: failed to set anchor peer for Org2"
	fi
else
	echo "Skipping anchor peer updates (SET_ANCHOR_PEERS=false)"
fi

echo "Fabric network is up on channel ${CHANNEL_NAME}"
