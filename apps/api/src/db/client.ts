import { Pool, PoolClient } from "pg";

const defaultDatabaseUrl = "postgresql://raxon:raxon@localhost:5432/raxon_bridge";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? defaultDatabaseUrl
});

export async function withDb<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    return await work(client);
  } finally {
    client.release();
  }
}

export async function closeDbPool(): Promise<void> {
  await pool.end();
}
