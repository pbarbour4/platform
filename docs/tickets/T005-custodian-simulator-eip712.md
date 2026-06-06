# T005 Custodian Simulator EIP-712

## Scope
Build simulator that signs PLEDGE and RELEASE attestations.

## Tasks
- Implement EIP-712 typed data signing with deterministic test keys.
- Add endpoint to issue signed PLEDGE and RELEASE attestations.
- Include nonce and expiry in signed payload.
- Return verification metadata to caller.

## Acceptance Criteria
- Simulator can generate valid signed PLEDGE and RELEASE attestations.
- Payloads include nonce, expiry, lifecycle correlation, and attestation type.
- API verification logic can validate signatures from simulator output.
