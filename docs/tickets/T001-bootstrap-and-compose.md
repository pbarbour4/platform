# T001 Bootstrap and Compose

## Scope
Establish monorepo baseline and working local infrastructure startup path.

## Tasks
- Add package manifests for apps/api, apps/ui, services/custodian-sim, chaincode package.
- Add Dockerfiles for API, UI, and custodian simulator.
- Ensure infra/docker-compose.yml builds and starts core services.
- Add health endpoints in API and simulator.

## Acceptance Criteria
- docker compose -f infra/docker-compose.yml up --build starts postgres, minio, api, custodian-sim, and ui.
- API health endpoint returns 200.
- Custodian simulator health endpoint returns 200.
- README has startup and shutdown commands.
