# T001 Verification Report

Date: 2026-06-06

## Commands Run

- docker compose -f infra/docker-compose.yml up --build
- docker compose -f infra/docker-compose.yml ps
- Invoke-WebRequest -UseBasicParsing http://localhost:4000/health
- Invoke-WebRequest -UseBasicParsing http://localhost:4010/health

## Results

- Compose startup succeeded and started all required services:
  - postgres
  - minio
  - api
  - custodian-sim
  - ui
- API health endpoint returned HTTP 200 with payload:
  - {"service":"raxon-api","status":"ok"}
- Custodian simulator health endpoint returned HTTP 200 with payload:
  - {"service":"raxon-custodian-sim","status":"ok"}
- README now includes both startup and shutdown commands.

## Acceptance Criteria Status

- [x] docker compose -f infra/docker-compose.yml up --build starts postgres, minio, api, custodian-sim, and ui.
- [x] API health endpoint returns 200.
- [x] Custodian simulator health endpoint returns 200.
- [x] README has startup and shutdown commands.
