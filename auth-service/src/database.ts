import { Pool } from "pg";

export function createAuthPool(connectionString: string): Pool {
  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 2_000,
  });
}

export async function verifyAuthSchema(pool: Pool): Promise<void> {
  const result = await pool.query<{ schema_exists: boolean }>(
    "SELECT EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'auth') AS schema_exists",
  );
  if (result.rows[0]?.schema_exists !== true) {
    throw new Error("Authentication schema is not initialized");
  }
}
