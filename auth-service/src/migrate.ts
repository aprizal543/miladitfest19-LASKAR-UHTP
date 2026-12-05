import { pathToFileURL } from "node:url";
import { getMigrations } from "better-auth/db/migration";
import { createAuth } from "./auth.js";
import { loadAuthConfig, validDatabaseUrl } from "./config.js";
import { createAuthPool, verifyAuthSchema } from "./database.js";

export function requireNonProductionTarget(target: string | undefined): "development" | "testing" {
  if (target !== "development" && target !== "testing") {
    throw new Error("DATABASE_TARGET must explicitly be development or testing");
  }
  return target;
}

export function selectAuthMigrationDatabaseUrl(
  target: string | undefined,
  env: NodeJS.ProcessEnv,
): string {
  const safeTarget = requireNonProductionTarget(target);
  const runtimeUrl = env.DATABASE_URL;
  const developmentUrl = env.DATABASE_URL_DIRECT;
  const testingUrl = env.TEST_DATABASE_URL;
  if (!runtimeUrl || !developmentUrl || !testingUrl) {
    throw new Error("All nonproduction database URLs are required for auth migrations");
  }

  const parse = (value: string): URL => {
    const valid = validDatabaseUrl(value);
    const parsed = new URL(valid);
    if (!parsed.hostname.endsWith(".neon.tech")) {
      throw new Error("Authentication migration target is invalid");
    }
    return parsed;
  };
  const pooled = parse(runtimeUrl);
  const development = parse(developmentUrl);
  const testing = parse(testingUrl);
  const pooledHost = pooled.hostname.replace(/-pooler(?=\.)/, "");
  if (
    pooledHost === pooled.hostname ||
    pooledHost !== development.hostname ||
    pooled.pathname !== development.pathname ||
    testing.hostname === development.hostname ||
    testing.hostname.includes("-pooler.") ||
    testing.pathname !== development.pathname
  ) {
    throw new Error("Nonproduction database URLs do not identify distinct expected branches");
  }
  return safeTarget === "development" ? developmentUrl : testingUrl;
}

async function migrate(): Promise<void> {
  const target = requireNonProductionTarget(process.env.DATABASE_TARGET);
  const directUrl = selectAuthMigrationDatabaseUrl(target, process.env);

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
