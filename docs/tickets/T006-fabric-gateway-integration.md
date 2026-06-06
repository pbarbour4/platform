# T006 Fabric Gateway Integration

## Scope
Wire API to Hyperledger Fabric using gateway adapter.

## Tasks
- Add gateway module for chaincode submit/evaluate.
- Map API lifecycle commands to chaincode functions.
- Persist transaction references and status in Postgres lifecycle events.

## Acceptance Criteria
- API can submit pledge encumbrance transaction to Fabric.
- API can submit release transaction to Fabric.
- API query paths return on-chain derived state merged with off-chain metadata.
- Failure modes are logged with correlation IDs and surfaced with mapped errors.
