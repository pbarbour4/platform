#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../../.." && pwd)"

is_msys_shell() {
  [[ "$(uname -s)" =~ MINGW|MSYS|CYGWIN ]]
}

to_native_path() {
  local input_path="$1"
  if [[ -z "${input_path}" ]]; then
    echo ""
    return 0
  fi

  if is_msys_shell && command -v cygpath >/dev/null 2>&1 && [[ "${input_path}" == /* ]]; then
    cygpath -w "${input_path}"
  else
    echo "${input_path}"
  fi
}

# Prevent MSYS path mangling from breaking docker/compose mount paths.
if is_msys_shell; then
  export MSYS_NO_PATHCONV="1"
  export MSYS2_ARG_CONV_EXCL="*"
fi

export FABRIC_SAMPLES_PATH="${FABRIC_SAMPLES_PATH:-$HOME/fabric-samples}"
export TEST_NETWORK_DIR="${FABRIC_SAMPLES_PATH}/test-network"

export CHANNEL_NAME="${CHANNEL_NAME:-mychannel}"
export CC_NAME="${CC_NAME:-encumbranceledger}"
export CC_VERSION="${CC_VERSION:-1.0}"
export CC_SEQUENCE="${CC_SEQUENCE:-1}"
export CC_LANGUAGE="${CC_LANGUAGE:-typescript}"
export CC_SRC_PATH="${CC_SRC_PATH:-${REPO_ROOT}/chaincode/encumbrance-ledger}"
export VERBOSE="${VERBOSE:-false}"

export TEST_NETWORK_DIR_NATIVE="$(to_native_path "${TEST_NETWORK_DIR}")"
export CC_SRC_PATH_NATIVE="$(to_native_path "${CC_SRC_PATH}")"

setup_peer_wrapper() {
  local peer_bin_dir="${FABRIC_SAMPLES_PATH}/bin"
  local peer_windows_bin="${peer_bin_dir}/peer.exe"
  local wrapper_dir="${REPO_ROOT}/.tmp/fabric-bin"

  if ! is_msys_shell || [[ ! -x "${peer_windows_bin}" ]]; then
    export PATH="${peer_bin_dir}:${PATH}"
    return 0
  fi

  mkdir -p "${wrapper_dir}"

  cat > "${wrapper_dir}/peer" <<EOF
#!/usr/bin/env bash
set -euo pipefail

REAL_PEER="${peer_windows_bin}"

to_win() {
  local p="\$1"
  if [[ -n "\${p}" && "\${p}" == /* ]] && command -v cygpath >/dev/null 2>&1; then
    cygpath -w "\${p}"
  else
    echo "\${p}"
  fi
}

for var_name in FABRIC_CFG_PATH CORE_PEER_MSPCONFIGPATH CORE_PEER_TLS_ROOTCERT_FILE ORDERER_CA PEER0_ORG1_CA PEER0_ORG2_CA PEER0_ORG3_CA; do
  current_value="\${!var_name:-}"
  if [[ -n "\${current_value}" ]]; then
    export "\${var_name}=\$(to_win "\${current_value}")"
  fi
done

exec "\${REAL_PEER}" "\$@"
EOF

  chmod +x "${wrapper_dir}/peer"
  export PATH="${wrapper_dir}:${peer_bin_dir}:${PATH}"
}

setup_peer_wrapper

if [[ ! -d "${TEST_NETWORK_DIR}" ]]; then
  echo "Missing Fabric test-network at ${TEST_NETWORK_DIR}"
  echo "Set FABRIC_SAMPLES_PATH to your fabric-samples root and retry."
  exit 1
fi

echo "FABRIC_SAMPLES_PATH=${FABRIC_SAMPLES_PATH}"
echo "TEST_NETWORK_DIR=${TEST_NETWORK_DIR}"
echo "CC_SRC_PATH=${CC_SRC_PATH}"
