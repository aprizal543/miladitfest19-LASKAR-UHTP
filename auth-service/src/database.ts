import { Pool } from "pg";

export function createAuthPool(connectionString: string): Pool {
  return new Pool({
    connectionString,
    options: "-c search_path=auth",
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 2_000,
  });
}

export async function verifyAuthSchema(pool: Pool): Promise<void> {
  const result = await pool.query<{ schema_name: string | null }>(
    "SELECT current_schema() AS schema_name",
  );
  if (result.rows[0]?.schema_name !== "auth") {
    throw new Error("Authentication schema is not initialized");
  }
}
