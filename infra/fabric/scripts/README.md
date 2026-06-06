# Fabric Local Scripts

These scripts target the Fabric test network from fabric-samples.

## Prerequisites

- Fabric samples installed locally.
- `FABRIC_SAMPLES_PATH` set to your fabric-samples root.
- `peer` binary available through test-network scripts.
- Bash shell available.

## Script Sequence

0. `05-prereq-check.sh`: verifies `docker`, `jq`, and Fabric peer binary presence.
1. `10-network-up.sh`: starts test network and creates channel.
2. `20-deploy-chaincode.sh`: deploys chaincode from `chaincode/encumbrance-ledger` using direct lifecycle commands (package/install/approve/commit/query).
3. `30-invoke-pledge.sh`: invokes `RecordPledgeEncumbrance`.
4. `31-query-encumbrance.sh`: queries `GetEncumbranceById`.
5. `32-invoke-release.sh`: invokes `RecordRelease`.
6. `33-query-events.sh`: queries `GetLifecycleEvents`.
7. `90-network-down.sh`: tears down test network.

## One Command Smoke Flow

- `40-smoke-lifecycle.sh`

This script runs up -> deploy -> pledge -> query -> release -> query -> events.

## Notes

- `network.sh deployCC` requires `jq` in the active shell environment.
- If using Git Bash on Windows, export `FABRIC_SAMPLES_PATH` before running scripts.
- Deployment script is independent of `network.sh deployCC` and can be debugged step-by-step directly in one file.
- Scripts now support dual-mode path handling:
	- Linux/WSL paths are used natively.
	- In Git Bash/MSYS environments, paths passed to peer/config operations are converted with `cygpath -w`.
	- A local peer wrapper is injected on PATH to normalize `FABRIC_CFG_PATH` and TLS/MSP paths when `peer.exe` is used.
	- `MSYS_NO_PATHCONV=1` and `MSYS2_ARG_CONV_EXCL=*` are exported to reduce Docker path-mangling issues.
