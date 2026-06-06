# Raxon Bridge - AI Coding Agent Build Instructions

## 1. Project
Raxon Bridge institutional prototype for a tokenized money market fund workflow on Hyperledger Fabric.

## 2. Objective
Build a working prototype API and web UI for institutional investors that demonstrates the full lifecycle:
- Investor pledge request
- Custodian attestation issuance
- On-chain encumbrance recording
- Exchange mirror update
- Release and settlement completion

The prototype must run locally and be suitable for a live product demo.

## 3. Branding and Product Framing
- Product name in UI: Raxon Bridge
- Target users: institutional investors, operations teams, custody/compliance viewers
- Product tone: institutional, clear, auditable, low-friction

## 4. Mandatory Scope
Implement all of the following:
- Investor web UI
- Orchestration API
- Hyperledger Fabric chaincode and gateway adapter
- Custodian simulator using EIP-712 signatures
- Postgres persistence and audit storage to object store
- Unit, integration, and end-to-end tests

## 5. Out of Scope (Prototype)
Do not implement:
- Production HSM integration
- Full legal wrappers/documentation
- Multi-custodian rotation
- Live market-making connectivity

## 6. Lifecycle to Demonstrate
Model and implement this exact lifecycle and state progression:
1. Holdings available
2. Pledge initiated by investor
3. Custodian PLEDGE attestation signed and submitted
4. Chaincode records encumbrance on ledger
5. Exchange mirror reflects encumbered status
6. Release requested
7. Custodian RELEASE attestation signed and submitted
8. Chaincode clears encumbrance
9. Exchange mirror reflects released status
10. Audit export available for complete event trail

Requirements:
- Use deterministic IDs and timestamps for replayability and stable test assertions.
- Correlate every lifecycle step with a single lifecycleId.

## 7. System Components
Implement as deployable services/modules:
- Web UI for institutional investor users
- Orchestration API service
- Fabric chaincode
- Fabric gateway adapter module inside API
- Custodian simulator signing service
- Postgres database
- Object store for signed attestations (S3-compatible)
- Optional mock exchange mirror service if no real adapter exists

## 8. Technical Stack Guidance
Use practical defaults and document final choices:
- Backend: Node.js + TypeScript
- API style: REST
- UI: React + TypeScript
- Database: Postgres
- Object store: S3-compatible local store (example: MinIO)
- Fabric integration: Hyperledger Fabric Gateway SDK
- Testing: unit + integration + end-to-end automation
- Local orchestration: Docker Compose

## 9. API Requirements
Expose at least these endpoints with strict request validation and clear error mapping:
- POST /pledges
- POST /attestations
- POST /releases
- GET /holdings
- GET /attestations/:id
- GET /audit/export

Behavior expectations:
- POST /pledges: creates pending pledge and returns lifecycleId
- POST /attestations: accepts signed attestation payload; validates EIP-712 signature
- POST /releases: initiates release and links prior encumbrance
- GET /holdings: returns available, encumbered, releasable balances
- GET /attestations/:id: returns normalized attestation + verification status
- GET /audit/export: returns full lifecycle event trail in machine-readable format

Additional constraints:
- Implement idempotency for pledge/release via client-provided idempotency key.
- Include correlation IDs in request/response logs.

## 10. Chaincode Requirements
Implement chaincode functions:
- RecordPledgeEncumbrance
- RecordRelease
- GetHoldingState
- GetEncumbranceById
- GetLifecycleEvents

Ledger model must include:
- investorId
- assetId (or fundShareClassId)
- amount
- pledgeId
- releaseId
- attestationHash
- attestationType
- status
- createdAt
- updatedAt

Chaincode write requirements:
- Emit chaincode events on all write operations.
- Events must support mirror sync and audit replay.

## 11. Custodian Simulator Requirements
Build a signing service that issues attestations:
- Attestation types: PLEDGE, RELEASE
- Signing method: EIP-712 typed data
- Endpoint for generating signed attestations for demo/test flows
- Include nonce and expiry
- Store full signed payload + metadata in object store
- Return verification metadata to API caller

API validation requirements before on-chain write:
- Signature authenticity verification
- Replay protection (nonce tracking/expiry checks)

## 12. Persistence and Audit Requirements
Postgres must store at minimum:
- Investors
- Holdings snapshots
- Pledges
- Releases
- Attestation metadata
- Lifecycle event log
- Mirror sync status

Object store must contain:
- Full signed attestation payload
- Canonical JSON used for signature
- Hash digest for integrity checks

Audit export must include:
- Correlated lifecycle IDs
- Off-chain and on-chain references
- Signature verification result
- Step timestamps
- User/service actor identity where available

## 13. UI Requirements
Build a clean institutional UI branded as Raxon Bridge with views:
- Holdings dashboard
- Pledge form and confirmation
- Redemption/release form and confirmation
- Attestation viewer with verification status
- Lifecycle timeline panel (optional but strongly recommended)

UI capabilities:
- Status chips: pending, attested, encumbered, released
- Drill-down into a lifecycle instance
- Copyable audit IDs and transaction references
- Error states with actionable retry messaging
- Mirror status and last successful sync timestamp

## 14. Exchange Mirror Behavior
Implement prototype mirror mechanism:
- On-chain event triggers mirror update workflow
- Mirror status queryable via API or internal endpoint
- Mirror write failures retriable and logged
- UI displays mirror status and last successful sync time

Use a mock exchange adapter if external integration is unavailable.

## 15. Security and Controls (Prototype Level)
Include:
- Endpoint schema validation and input sanitization
- Signature verification and anti-replay checks
- Basic role separation in API (investor, ops, custodian simulator)
- Tamper-evident audit entries via stored hashes
- Structured logging with correlation ID propagation

Do not add enterprise IAM or production key custody.

## 16. Testing Requirements
Implement full pyramid.

Unit tests:
- Lifecycle state transition logic
- Signature verification logic
- API validation and idempotency behavior
- Chaincode pure logic helpers

Integration tests:
- API + Postgres + object store
- API + local Fabric test network
- Chaincode invoke/query success and failure paths
- Event handling and mirror sync workflow

End-to-end UI tests:
- Investor creates pledge
- Custodian attestation submitted
- Encumbrance appears in holdings
- Release submitted and finalized
- Attestation viewer and audit export validated

All tests must be automatable in CI-like local mode.

## 17. Local Environment Assumptions
- Hyperledger Fabric binaries, images, and samples are already installed on this PC.
- Reuse local Fabric test network where practical.
- Avoid cloud dependencies for core prototype execution.

## 18. Deliverables
Produce all of the following:
- One-command local startup for the multi-service prototype
- Chaincode package + deployment scripts for local Fabric network
- API service with endpoint documentation
- Raxon Bridge investor web UI
- Custodian simulator service
- Seed data + scripted demo scenario
- Test suites + test run instructions
- Architecture and runbook documentation
- Sample audit export generated from a full lifecycle run

## 19. Definition of Done
Prototype is complete only if all are true:
1. Full lifecycle succeeds end-to-end without manual data patching
2. On-chain and off-chain audit records are correlated and queryable
3. UI includes holdings, pledge, release, attestation viewer
4. Signed PLEDGE and RELEASE attestations are created, stored, verified, linked
5. Unit, integration, and e2e tests pass locally
6. Another developer can run demo script using docs only

## 20. Execution Order for the Agent
Implement in this sequence:
1. Scaffold repository and Docker Compose services
2. Implement Postgres schema and migrations
3. Build chaincode and local deployment scripts
4. Build API domain model and lifecycle orchestration
5. Integrate Fabric gateway and chaincode invoke/query
6. Build custodian simulator and EIP-712 flow
7. Implement object-store persistence for signed artifacts
8. Build UI and connect API flows
9. Add mirror sync worker and status endpoints
10. Add test suites across layers
11. Finalize docs and scripted demo walkthrough

## 21. Working Rules for the Agent
- Keep architecture simple and demo-friendly
- Favor deterministic behavior over realism when needed for testability
- Document assumptions explicitly
- Add observability and correlation IDs early
- Use clear domain naming: pledge, attestation, encumbrance, release
- Do not expand scope beyond MVP unless explicitly requested

## 22. Suggested Initial Acceptance Backlog
Use these as first implementation tickets:
- Ticket A: Local environment bootstrap (Compose + env + health checks)
- Ticket B: DB schema + migrations + seed script
- Ticket C: Chaincode lifecycle functions + event emission
- Ticket D: API skeleton + endpoint contracts + idempotency middleware
- Ticket E: Custodian simulator + EIP-712 signing and verification
- Ticket F: Fabric gateway adapter + integration wiring
- Ticket G: Mirror worker + retry + status API
- Ticket H: Investor UI flows and attestation viewer
- Ticket I: Audit export and object-store artifact persistence
- Ticket J: Unit/integration/e2e test completion
- Ticket K: Runbook, architecture doc, and demo script
