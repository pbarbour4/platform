# T002 Verification Report

Date: 2026-06-06

## Commands Run

- docker compose -f infra/docker-compose.yml up -d postgres
- npm.cmd --prefix c:\\Users\\paulb\\Dev\\repos\\Platform install
- npx.cmd --yes tsx c:\\Users\\paulb\\Dev\\repos\\Platform\\apps\\api\\src\\scripts\\reset-db.ts
- npx.cmd --yes tsx c:\\Users\\paulb\\Dev\\repos\\Platform\\apps\\api\\src\\db\\migrate.ts
- npx.cmd --yes tsx c:\\Users\\paulb\\Dev\\repos\\Platform\\apps\\api\\src\\db\\seed.ts
- npx.cmd --yes tsx c:\\Users\\paulb\\Dev\\repos\\Platform\\apps\\api\\src\\scripts\\verify-seed-determinism.ts

## Verification Evidence

- Reset completed: "Database schema reset complete"
- Migration from zero state succeeded: "Applied migration: 001_initial_schema"
- Seed succeeded and created deterministic baseline rows.
- Determinism verification passed across repeated runs.
- Verification snapshot:
  - investorCount: 1
  - holdingsCount: 1
  - pledgeCount: 1
  - releaseCount: 0
  - attestationCount: 1
  - eventCount: 1
  - mirrorCount: 1
  - investor.id: INV-0001
  - holding.id: HLD-0001

## Acceptance Criteria Status

- [x] Fresh DB can be migrated from zero state.
- [x] Seed creates at least one investor and one holdings snapshot.
- [x] Schema includes indices for lifecycleId, pledgeId, releaseId.
- [x] Seed is deterministic across repeated runs.
