# T002 DB Schema and Seed

## Scope
Implement foundational Postgres schema and deterministic seed data.

## Tasks
- Add migrations for investors, holdings_snapshots, pledges, releases, attestations, lifecycle_events, mirror_sync_status.
- Add seed script with deterministic IDs and timestamps.
- Add DB access module and migration run command.

## Acceptance Criteria
- Fresh DB can be migrated from zero state.
- Seed creates at least one investor and one holdings snapshot.
- Schema includes indices for lifecycleId, pledgeId, releaseId.
- Seed is deterministic across repeated runs.
