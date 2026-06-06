# T003 Chaincode Lifecycle Core

## Scope
Create Fabric chaincode for encumbrance lifecycle state and query paths.

## Tasks
- Implement functions: RecordPledgeEncumbrance, RecordRelease, GetHoldingState, GetEncumbranceById, GetLifecycleEvents.
- Implement ledger model fields required by AGENT_BUILD_INSTRUCTIONS.md.
- Emit events on every write.

## Acceptance Criteria
- Chaincode package installs and instantiates on local Fabric test network.
- Pledge call writes encumbrance state and emits event.
- Release call transitions state and emits event.
- Query functions return expected lifecycle and holding data.
