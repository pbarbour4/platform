# T003 Verification Report

Date: 2026-06-06

## Implemented

- Chaincode lifecycle contract functions:
  - RecordPledgeEncumbrance
  - RecordRelease
  - GetHoldingState
  - GetEncumbranceById
  - GetLifecycleEvents
- Event emission on writes:
  - PledgeRecorded
  - ReleaseRecorded
- Dual-mode shell/path compatibility in Fabric wrappers:
  - `cygpath -w` conversion helper for peer/config/TLS/MSP paths in MSYS/Git Bash
  - peer wrapper injection to normalize `FABRIC_CFG_PATH` and CORE path env vars for `peer.exe`
  - `MSYS_NO_PATHCONV=1` and `MSYS2_ARG_CONV_EXCL=*` safeguards
- Fabric script scaffolding:
  - 00-set-vars.sh
  - 05-prereq-check.sh
  - 10-network-up.sh
  - 20-deploy-chaincode.sh
  - 30-invoke-pledge.sh
  - 31-query-encumbrance.sh
  - 32-invoke-release.sh
  - 33-query-events.sh
  - 40-smoke-lifecycle.sh
  - 90-network-down.sh
  - 20-deploy-chaincode.sh rewritten to use direct lifecycle commands and no longer calls `network.sh deployCC`

## Commands Run

- npm.cmd run build (chaincode package)
- bash infra/fabric/scripts/05-prereq-check.sh
- bash infra/fabric/scripts/40-smoke-lifecycle.sh
- bash infra/fabric/scripts/20-deploy-chaincode.sh
- bash infra/fabric/scripts/30-invoke-pledge.sh
- bash infra/fabric/scripts/31-query-encumbrance.sh
- bash infra/fabric/scripts/32-invoke-release.sh
- bash infra/fabric/scripts/33-query-events.sh
- powershell -NoProfile -Command ... bash infra/fabric/scripts/90-network-down.sh
- powershell -NoProfile -Command ... bash infra/fabric/scripts/10-network-up.sh
- powershell -NoProfile -Command ... full T003 sequence (up/deploy/invoke/query)
- Fresh full-sequence capture (2026-06-06 17:05 BST equivalent in logs) from terminal run ID `3ad3f6f7-fad8-4a5e-a445-9704b516e319`

## Verified Passes

- Chaincode compiles successfully via TypeScript build.
- Fabric script prerequisites check runs and validates required commands.
- Script scaffolding is executable and reaches network/deploy steps in local environment.
- WSL mode verifies script wiring and prerequisite checks.
- Stable shell context established using nested PowerShell -> Git Bash command execution.
- Network teardown and prerequisites pass repeatedly in the same shell context.
- Channel bootstrap now passes in `10-network-up.sh` with explicit manual flow:
  - `configtxgen` loads config and generates channel block.
  - `osnadmin channel join` returns Status 201.
  - Org1/Org2 peer channel joins succeed.
  - Anchor updates are skipped by default (`SET_ANCHOR_PEERS=false`) to avoid known Windows helper-path issues.

## Environment Blockers Encountered

1. Full-sequence capture was launched from a PowerShell command context that did not preserve Bash-style exports:
  - PowerShell errors observed at start: `cd /c/...` not found, `export` not recognized, and `true` not recognized.
  - Scripts still executed, but this indicates mixed-shell invocation and an unclean run harness.
2. Chaincode deployment failed at package compile in the fresh capture:
  - `npm error code EPERM`
  - `Could not read package.json ... \\wsl.localhost\Ubuntu-22.04\mnt\c\Users\paulb\Dev\repos\Platform\chaincode\encumbrance-ledger\package.json`
3. Because deploy failed, invocation/query steps returned expected downstream errors:
  - `chaincode encumbranceledger not found`

These are shell/runtime environment issues on this machine, not contract code errors.

## Acceptance Criteria Status

- [ ] Chaincode package installs and instantiates on local Fabric test network.
- [ ] Pledge call writes encumbrance state and emits event.
- [ ] Release call transitions state and emits event.
- [ ] Query functions return expected lifecycle and holding data.

## Next Unblock Actions

- Re-run full T003 capture in a single clean shell only (Git Bash only or WSL only), avoiding PowerShell mixed command chains.
- Ensure chaincode build uses the shell-local Node toolchain for that environment (avoid Windows npm against WSL UNC paths).
- Re-run:
  1. 10-network-up.sh
  2. 20-deploy-chaincode.sh
  3. 30-invoke-pledge.sh
  4. 31-query-encumbrance.sh
  5. 32-invoke-release.sh
  6. 33-query-events.sh
