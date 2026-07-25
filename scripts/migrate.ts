/**
 * Applies db/migrations/*.sql in filename order, once each.
 *
 *   bun run db:migrate
 *
 * Each file runs inside a transaction and is recorded in `_migration`, so
 * re-running is a no-op. Deliberately tiny — the schema is three tables and
 * does not warrant a migration framework.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { Pool } from "@neondatabase/serverless";

const here = fileURLToPath(new URL(".", import.meta.url));
const dir = join(here, "..", "db", "migrations");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to .env.");
  process.exit(1);
}

const pool = new Pool({ connectionString });

try {
  await pool.query(`
    create table if not exists _migration (
      name       text primary key,
      applied_at timestamptz not null default now()
    )
  `);

  const { rows } = await pool.query<{ name: string }>(
    "select name from _migration",
  );
  const applied = new Set(rows.map((row) => row.name));

  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

  let ran = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`· ${file} (already applied)`);
      continue;
    }

    const sql = await readFile(join(dir, file), "utf8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("insert into _migration (name) values ($1)", [file]);
      await client.query("COMMIT");
      console.log(`✓ ${file}`);
      ran++;
    } catch (error) {
      await client.query("ROLLBACK");
      console.error(`✗ ${file}\n  ${(error as Error).message}`);
      process.exitCode = 1;
      break;
    } finally {
      client.release();
    }
  }

  if (ran === 0 && process.exitCode !== 1) console.log("Nothing to apply.");
} finally {
  await pool.end();
}
