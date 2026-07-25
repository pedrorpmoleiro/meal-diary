import "server-only";
import { Pool, type PoolClient } from "@neondatabase/serverless";

// The WebSocket pool rather than the HTTP driver: saving a meal writes the
// entry and its items together, and that needs a real transaction.
declare global {
  // eslint-disable-next-line no-var
  var __ceiaPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and fill it in from your Neon dashboard.",
    );
  }
  return new Pool({ connectionString });
}

// Reused across hot reloads in dev so we don't leak a pool per edit.
const pool: Pool = globalThis.__ceiaPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalThis.__ceiaPool = pool;

export async function query<T>(
  text: string,
  params: readonly unknown[] = [],
): Promise<T[]> {
  const result = await pool.query(text, params as unknown[]);
  return result.rows as T[];
}

export async function transaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
