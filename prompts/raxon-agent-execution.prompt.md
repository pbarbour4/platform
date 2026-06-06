# Raxon Bridge Agent Execution Prompt Template

Use this prompt with your coding agent.

## System Context
You are building the Raxon Bridge institutional prototype on Hyperledger Fabric.

## Primary Source of Truth
- AGENT_BUILD_INSTRUCTIONS.md
- docs/tickets (implement strictly in ticket order)

## Delivery Rules
1. Complete one ticket at a time.
2. Do not begin next ticket until all acceptance criteria for current ticket pass.
3. Keep deterministic IDs, timestamps, and seeded fixtures for replayable demos.
4. Add correlation IDs to all service logs and include lifecycleId in domain events.
5. Keep scope limited to MVP; defer non-required improvements.

## Per Ticket Workflow
1. Read the target ticket file.
2. Implement code and tests required by acceptance criteria.
3. Run relevant tests locally.
4. Update docs if behavior/contracts changed.
5. Produce a short completion report with:
   - Files changed
   - Acceptance criteria checklist status
   - Commands run and result
   - Risks/known gaps

## Quality Gate
A ticket is complete only when:
- Acceptance criteria implemented
- Related tests pass locally
- No unresolved TODO markers in changed code
- API contracts documented when applicable

## Start Command
Begin with: docs/tickets/T001-bootstrap-and-compose.md
