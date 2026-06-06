# T004 API Contracts and Idempotency

## Scope
Implement orchestration API contract surface and validation baseline.

## Tasks
- Add endpoints: POST /pledges, POST /attestations, POST /releases, GET /holdings, GET /attestations/:id, GET /audit/export.
- Add schema validation for every endpoint.
- Add idempotency key handling for POST /pledges and POST /releases.
- Add structured logging and correlation ID middleware.

## Acceptance Criteria
- Endpoint contracts match request and response behavior requirements.
- Invalid requests return mapped error responses.
- Duplicate pledge/release requests with same idempotency key do not double-write.
- Correlation ID appears in logs and response headers.
