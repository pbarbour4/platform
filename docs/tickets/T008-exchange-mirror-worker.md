# T008 Exchange Mirror Worker

## Scope
Implement prototype mirror updater triggered by on-chain write events.

## Tasks
- Add worker to consume chaincode events and update mirror state.
- Implement retry behavior for transient mirror failures.
- Persist mirror status and last success timestamp.

## Acceptance Criteria
- New pledge/release chaincode events trigger mirror updates.
- Retry policy is observable in logs.
- API exposes mirror sync status for UI consumption.
