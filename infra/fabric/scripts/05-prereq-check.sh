#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/00-set-vars.sh"

required=(docker jq)
missing=()
for cmd in "${required[@]}"; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    missing+=("${cmd}")
  fi
done

if [[ ! -x "${FABRIC_SAMPLES_PATH}/bin/peer" && ! -x "${FABRIC_SAMPLES_PATH}/bin/peer.exe" ]]; then
  missing+=("peer binary")
fi

if [[ ${#missing[@]} -gt 0 ]]; then
  echo "Missing prerequisites: ${missing[*]}"
  exit 1
fi

echo "Fabric prerequisites available"
