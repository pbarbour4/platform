import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closeDbPool, withDb } from "./client.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, "migrations");

async function listMigrationFiles(): Promise<string[]> {
  const entries = await readdir(migrationsDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

export async function runMigrations(): Promise<void> {
  await withDb(async (client) => {
    await client.query("BEGIN");
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version TEXT PRIMARY KEY,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      const files = await listMigrationFiles();
      for (const file of files) {
        const version = file.replace(/\.sql$/, "");
        const alreadyApplied = await client.query(
          "SELECT 1 FROM schema_migrations WHERE version = $1 LIMIT 1",
          [version]
        );

        if (alreadyApplied.rowCount && alreadyApplied.rowCount > 0) {
          continue;
        }

        const sql = await readFile(path.join(migrationsDir, file), "utf-8");
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [version]);
        console.log(`Applied migration: ${version}`);
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}

async function main(): Promise<void> {
  await runMigrations();
  await closeDbPool();
}

main().catch(async (error) => {
  console.error("Migration failed", error);
  await closeDbPool();
  process.exit(1);
});
