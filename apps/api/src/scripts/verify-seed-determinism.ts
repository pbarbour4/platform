import { closeDbPool, withDb } from "../db/client.js";
import { runSeed } from "../db/seed.js";

type SeedSnapshot = {
  investorCount: number;
  holdingsCount: number;
  pledgeCount: number;
  releaseCount: number;
  attestationCount: number;
  eventCount: number;
  mirrorCount: number;
  investor: {
    id: string;
    legal_name: string;
    created_at: string;
    updated_at: string;
  };
  holding: {
    id: string;
    investor_id: string;
    asset_id: string;
    available: string;
    encumbered: string;
    releasable: string;
    snapshot_at: string;
  };
};

async function snapshot(): Promise<SeedSnapshot> {
  return withDb(async (client) => {
    const investorCount = await client.query("SELECT COUNT(*)::int AS value FROM investors");
    const holdingsCount = await client.query("SELECT COUNT(*)::int AS value FROM holdings_snapshots");
    const pledgeCount = await client.query("SELECT COUNT(*)::int AS value FROM pledges");
    const releaseCount = await client.query("SELECT COUNT(*)::int AS value FROM releases");
    const attestationCount = await client.query("SELECT COUNT(*)::int AS value FROM attestations");
    const eventCount = await client.query("SELECT COUNT(*)::int AS value FROM lifecycle_events");
    const mirrorCount = await client.query("SELECT COUNT(*)::int AS value FROM mirror_sync_status");

    const investor = await client.query(
      `SELECT id, legal_name, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
              to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS updated_at
       FROM investors WHERE id = 'INV-0001'`
    );

    const holding = await client.query(
      `SELECT id, investor_id, asset_id,
              available::text AS available,
              encumbered::text AS encumbered,
              releasable::text AS releasable,
              to_char(snapshot_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS snapshot_at
       FROM holdings_snapshots WHERE id = 'HLD-0001'`
    );

    return {
      investorCount: investorCount.rows[0].value,
      holdingsCount: holdingsCount.rows[0].value,
      pledgeCount: pledgeCount.rows[0].value,
      releaseCount: releaseCount.rows[0].value,
      attestationCount: attestationCount.rows[0].value,
      eventCount: eventCount.rows[0].value,
      mirrorCount: mirrorCount.rows[0].value,
      investor: investor.rows[0],
      holding: holding.rows[0]
    };
  });
}

async function main(): Promise<void> {
  await runSeed();
  const first = await snapshot();

  await runSeed();
  const second = await snapshot();

  const expectedInvestorAndHoldingPresent = first.investor?.id === "INV-0001" && first.holding?.id === "HLD-0001";
  if (!expectedInvestorAndHoldingPresent) {
    throw new Error("Seed missing deterministic investor or holdings snapshot");
  }

  const firstSerialized = JSON.stringify(first);
  const secondSerialized = JSON.stringify(second);

  if (firstSerialized !== secondSerialized) {
    throw new Error("Seed output is not deterministic across repeated runs");
  }

  console.log("Deterministic seed verification passed");
  console.log(firstSerialized);

  await closeDbPool();
}

main().catch(async (error) => {
  console.error("Seed verification failed", error);
  await closeDbPool();
  process.exit(1);
});
