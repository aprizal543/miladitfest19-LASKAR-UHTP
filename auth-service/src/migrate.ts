import { pathToFileURL } from "node:url";
import { getMigrations } from "better-auth/db/migration";
import { createAuth } from "./auth.js";
import { loadAuthConfig } from "./config.js";
import { createAuthPool, verifyAuthSchema } from "./database.js";

export function requireNonProductionTarget(target: string | undefined): "development" | "testing" {
  if (target !== "development" && target !== "testing") {
    throw new Error("DATABASE_TARGET must explicitly be development or testing");
  }
  return target;
}

async function migrate(): Promise<void> {
  requireNonProductionTarget(process.env.DATABASE_TARGET);
  const directUrl = process.env.DATABASE_URL_DIRECT;
  if (!directUrl) throw new Error("DATABASE_URL_DIRECT is required for auth migrations");

  const config = loadAuthConfig({ ...process.env, DATABASE_URL: directUrl });
  const pool = createAuthPool(directUrl);
  try {
    await pool.query("CREATE SCHEMA IF NOT EXISTS auth");
    await verifyAuthSchema(pool);
    const auth = createAuth(config, pool);
    const plan = await getMigrations(auth.options);
    if (plan.schemaProblems.length > 0 || plan.unsafeChanges.length > 0) {
      throw new Error("Better Auth migration plan requires review");
    }
    await plan.runMigrations();
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  migrate().then(
    () => process.stdout.write("Better Auth migration completed.\n"),
    () => {
      process.stderr.write("Better Auth migration failed. Verify the nonproduction target.\n");
      process.exitCode = 1;
    },
  );
}
