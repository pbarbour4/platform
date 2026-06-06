import { closeDbPool, withDb } from "../db/client.js";

async function main(): Promise<void> {
  await withDb(async (client) => {
    await client.query("DROP SCHEMA public CASCADE;");
    await client.query("CREATE SCHEMA public;");
    console.log("Database schema reset complete");
  });

  await closeDbPool();
}

main().catch(async (error) => {
  console.error("Reset failed", error);
  await closeDbPool();
  process.exit(1);
});
