# Raxon Bridge Prototype Workspace

This repository contains the starter scaffold and execution plan for the Raxon Bridge institutional prototype on Hyperledger Fabric.

## Quick Start

1. Review the build brief in AGENT_BUILD_INSTRUCTIONS.md.
2. Review implementation tickets in docs/tickets.
3. Use the agent prompt template in prompts/raxon-agent-execution.prompt.md.
4. Start infra with:
   - npm run dev
5. Stop infra with:
   - npm run down

## Workspace Layout

- apps/api: Orchestration API and Fabric gateway adapter
- apps/ui: Institutional investor web UI
- services/custodian-sim: EIP-712 attestation signing simulator
- chaincode/encumbrance-ledger: Fabric chaincode
- infra: Docker Compose and Fabric scripts
- docs/tickets: Delivery backlog, one ticket per file
- prompts: Agent instruction templates

## Current Status

This is a structured starter scaffold. Core implementation of API, chaincode, simulator, and UI logic is intentionally left for execution tickets.

## Database Commands (API)

- Reset schema: npx tsx apps/api/src/scripts/reset-db.ts
- Run migrations: npx tsx apps/api/src/db/migrate.ts
- Run seed: npx tsx apps/api/src/db/seed.ts
- Verify deterministic seed: npx tsx apps/api/src/scripts/verify-seed-determinism.ts
