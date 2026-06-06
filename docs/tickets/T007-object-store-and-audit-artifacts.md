# T007 Object Store and Audit Artifacts

## Scope
Persist signed attestation artifacts and integrity metadata to object store.

## Tasks
- Add object store client integration (S3-compatible).
- Persist full signed payload, canonical JSON, and hash digest.
- Link object keys and hashes to attestation metadata rows in Postgres.

## Acceptance Criteria
- Attestation submission stores artifacts in object store.
- Metadata includes object key and digest for integrity checks.
- Retrieval path can return attestation metadata and storage references.
