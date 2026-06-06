import { closeDbPool, withDb } from "./client.js";
import { pathToFileURL } from "node:url";

export const deterministicSeed = {
  investor: {
    id: "INV-0001",
    legalName: "Raxon Institutional Treasury LP",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  holdingSnapshot: {
    id: "HLD-0001",
    investorId: "INV-0001",
    assetId: "MMF-USD-A",
    available: "1000000.00",
    encumbered: "0.00",
    releasable: "0.00",
    snapshotAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  pledge: {
    id: "PLG-0001",
    lifecycleId: "LCY-0001",
    investorId: "INV-0001",
    assetId: "MMF-USD-A",
    amount: "250000.00",
    status: "PENDING_ATTESTATION",
    idempotencyKey: "idem-pledge-0001",
    createdAt: "2026-01-01T00:01:00.000Z",
    updatedAt: "2026-01-01T00:01:00.000Z"
  },
  attestation: {
    id: "ATT-0001",
    lifecycleId: "LCY-0001",
    pledgeId: "PLG-0001",
    releaseId: null,
    attestationType: "PLEDGE",
    attestationHash: "hash-pledge-0001",
    signature: "0xseeded-signature",
    verified: true,
    objectKey: "attestations/2026/ATT-0001.json",
    createdAt: "2026-01-01T00:02:00.000Z"
  },
  lifecycleEvent: {
    id: "EVT-0001",
    lifecycleId: "LCY-0001",
    pledgeId: "PLG-0001",
    releaseId: null,
    eventType: "PLEDGE_CREATED",
    eventPayload: { source: "seed", deterministic: true },
    correlationId: "corr-seed-0001",
    createdAt: "2026-01-01T00:03:00.000Z"
  },
  mirrorStatus: {
    id: "MIR-0001",
    lifecycleId: "LCY-0001",
    mirrorStatus: "PENDING",
    retryCount: 0,
    lastError: null,
    lastSyncedAt: null,
    updatedAt: "2026-01-01T00:04:00.000Z"
  }
};

export async function runSeed(): Promise<void> {
  await withDb(async (client) => {
    await client.query("BEGIN");
    try {
      await client.query(
        `
        INSERT INTO investors (id, legal_name, created_at, updated_at)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) DO UPDATE
        SET legal_name = EXCLUDED.legal_name,
            created_at = EXCLUDED.created_at,
            updated_at = EXCLUDED.updated_at;
      `,
        [
          deterministicSeed.investor.id,
          deterministicSeed.investor.legalName,
          deterministicSeed.investor.createdAt,
          deterministicSeed.investor.updatedAt
        ]
      );

      await client.query(
        `
        INSERT INTO holdings_snapshots (
          id, investor_id, asset_id, available, encumbered, releasable, snapshot_at, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO UPDATE
        SET investor_id = EXCLUDED.investor_id,
            asset_id = EXCLUDED.asset_id,
            available = EXCLUDED.available,
            encumbered = EXCLUDED.encumbered,
            releasable = EXCLUDED.releasable,
            snapshot_at = EXCLUDED.snapshot_at,
            created_at = EXCLUDED.created_at,
            updated_at = EXCLUDED.updated_at;
      `,
        [
          deterministicSeed.holdingSnapshot.id,
          deterministicSeed.holdingSnapshot.investorId,
          deterministicSeed.holdingSnapshot.assetId,
          deterministicSeed.holdingSnapshot.available,
          deterministicSeed.holdingSnapshot.encumbered,
          deterministicSeed.holdingSnapshot.releasable,
          deterministicSeed.holdingSnapshot.snapshotAt,
          deterministicSeed.holdingSnapshot.createdAt,
          deterministicSeed.holdingSnapshot.updatedAt
        ]
      );

      await client.query(
        `
        INSERT INTO pledges (
          id, lifecycle_id, investor_id, asset_id, amount, status, idempotency_key, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO UPDATE
        SET lifecycle_id = EXCLUDED.lifecycle_id,
            investor_id = EXCLUDED.investor_id,
            asset_id = EXCLUDED.asset_id,
            amount = EXCLUDED.amount,
            status = EXCLUDED.status,
            idempotency_key = EXCLUDED.idempotency_key,
            created_at = EXCLUDED.created_at,
            updated_at = EXCLUDED.updated_at;
      `,
        [
          deterministicSeed.pledge.id,
          deterministicSeed.pledge.lifecycleId,
          deterministicSeed.pledge.investorId,
          deterministicSeed.pledge.assetId,
          deterministicSeed.pledge.amount,
          deterministicSeed.pledge.status,
          deterministicSeed.pledge.idempotencyKey,
          deterministicSeed.pledge.createdAt,
          deterministicSeed.pledge.updatedAt
        ]
      );

      await client.query(
        `
        INSERT INTO attestations (
          id, lifecycle_id, pledge_id, release_id, attestation_type, attestation_hash, signature, verified, object_key, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (id) DO UPDATE
        SET lifecycle_id = EXCLUDED.lifecycle_id,
            pledge_id = EXCLUDED.pledge_id,
            release_id = EXCLUDED.release_id,
            attestation_type = EXCLUDED.attestation_type,
            attestation_hash = EXCLUDED.attestation_hash,
            signature = EXCLUDED.signature,
            verified = EXCLUDED.verified,
            object_key = EXCLUDED.object_key,
            created_at = EXCLUDED.created_at;
      `,
        [
          deterministicSeed.attestation.id,
          deterministicSeed.attestation.lifecycleId,
          deterministicSeed.attestation.pledgeId,
          deterministicSeed.attestation.releaseId,
          deterministicSeed.attestation.attestationType,
          deterministicSeed.attestation.attestationHash,
          deterministicSeed.attestation.signature,
          deterministicSeed.attestation.verified,
          deterministicSeed.attestation.objectKey,
          deterministicSeed.attestation.createdAt
        ]
      );

      await client.query(
        `
        INSERT INTO lifecycle_events (
          id, lifecycle_id, pledge_id, release_id, event_type, event_payload, correlation_id, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
        ON CONFLICT (id) DO UPDATE
        SET lifecycle_id = EXCLUDED.lifecycle_id,
            pledge_id = EXCLUDED.pledge_id,
            release_id = EXCLUDED.release_id,
            event_type = EXCLUDED.event_type,
            event_payload = EXCLUDED.event_payload,
            correlation_id = EXCLUDED.correlation_id,
            created_at = EXCLUDED.created_at;
      `,
        [
          deterministicSeed.lifecycleEvent.id,
          deterministicSeed.lifecycleEvent.lifecycleId,
          deterministicSeed.lifecycleEvent.pledgeId,
          deterministicSeed.lifecycleEvent.releaseId,
          deterministicSeed.lifecycleEvent.eventType,
          JSON.stringify(deterministicSeed.lifecycleEvent.eventPayload),
          deterministicSeed.lifecycleEvent.correlationId,
          deterministicSeed.lifecycleEvent.createdAt
        ]
      );

      await client.query(
        `
        INSERT INTO mirror_sync_status (
          id, lifecycle_id, mirror_status, retry_count, last_error, last_synced_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO UPDATE
        SET lifecycle_id = EXCLUDED.lifecycle_id,
            mirror_status = EXCLUDED.mirror_status,
            retry_count = EXCLUDED.retry_count,
            last_error = EXCLUDED.last_error,
            last_synced_at = EXCLUDED.last_synced_at,
            updated_at = EXCLUDED.updated_at;
      `,
        [
          deterministicSeed.mirrorStatus.id,
          deterministicSeed.mirrorStatus.lifecycleId,
          deterministicSeed.mirrorStatus.mirrorStatus,
          deterministicSeed.mirrorStatus.retryCount,
          deterministicSeed.mirrorStatus.lastError,
          deterministicSeed.mirrorStatus.lastSyncedAt,
          deterministicSeed.mirrorStatus.updatedAt
        ]
      );

      await client.query("COMMIT");
      console.log("Seed completed");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}

async function main(): Promise<void> {
  await runSeed();
  await closeDbPool();
}

const currentScript = process.argv[1] ? pathToFileURL(process.argv[1]).href : "";
if (import.meta.url === currentScript) {
  main().catch(async (error) => {
    console.error("Seed failed", error);
    await closeDbPool();
    process.exit(1);
  });
}
