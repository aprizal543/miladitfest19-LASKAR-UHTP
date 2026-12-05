import assert from "node:assert/strict";
import test from "node:test";
import type { Pool } from "pg";
import { createAuthPool, verifyAuthSchema } from "../src/database.js";

test("Neon runtime pool does not send unsupported search_path startup options", async () => {
  const pool = createAuthPool(
    "postgresql://synthetic-user:synthetic-password@ep-test-pooler.neon.tech/neondb?sslmode=require",
  );
  try {
    assert.equal(pool.options.options, undefined);
    assert.equal(pool.options.max, 5);
  } finally {
    await pool.end();
  }
});

test("auth schema verifier checks schema existence without relying on search_path", async () => {
  let queryText = "";
  const pool = {
    query: async (query: string) => {
      queryText = query;
      return { rows: [{ schema_exists: true }] };
    },
  } as unknown as Pool;

  await verifyAuthSchema(pool);
  assert.match(queryText, /information_schema\.schemata/);
  assert.doesNotMatch(queryText, /current_schema/);
});

test("auth schema verifier fails when the schema is absent", async () => {
  const pool = {
    query: async () => ({ rows: [{ schema_exists: false }] }),
  } as unknown as Pool;

  await assert.rejects(() => verifyAuthSchema(pool), /schema is not initialized/);
});
