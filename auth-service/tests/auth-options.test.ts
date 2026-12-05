import assert from "node:assert/strict";
import test from "node:test";
import { buildAuthOptions } from "../src/auth.js";
import { loadAuthConfig } from "../src/config.js";
import { createAuthPool } from "../src/database.js";

const environment = {
  DATABASE_URL:
    "postgresql://synthetic-user:synthetic-password@ep-test-pooler.neon.tech/neondb?sslmode=require",
  BETTER_AUTH_SECRET: "synthetic-better-auth-secret-at-least-32-chars",
  BETTER_AUTH_URL: "http://localhost:3001",
  GOOGLE_CLIENT_ID: "synthetic-google-client-id",
  GOOGLE_CLIENT_SECRET: "synthetic-google-client-secret",
  TRUSTED_ORIGINS: "http://localhost:5173",
  BETTER_AUTH_JWT_ISSUER: "http://localhost:3001",
  BETTER_AUTH_JWT_AUDIENCE: "fixkarier-api",
  INTERNAL_SERVICE_SECRET: "synthetic-internal-service-secret-long-enough",
  BACKEND_SESSION_REVOKE_URL: "http://localhost:8000/internal/auth/sessions/revoke",
  BACKEND_USER_REVOKE_URL: "http://localhost:8000/internal/auth/users/revoke",
};

test("Better Auth options enforce Google-only OAuth and approved session/JWT lifetimes", async () => {
  const config = loadAuthConfig(environment);
  const pool = createAuthPool(config.databaseUrl);
  try {
    const options = buildAuthOptions(config, pool);
    assert.equal(typeof options.database, "object");
    assert.equal((options.database as { schemaName?: string }).schemaName, "auth");
    assert.equal(pool.options.options, undefined);
    assert.equal(options.emailAndPassword?.enabled, false);
    assert.deepEqual(Object.keys(options.socialProviders ?? {}), ["google"]);
    assert.deepEqual(options.socialProviders?.google?.scope, ["openid", "email", "profile"]);
    assert.equal(options.session?.expiresIn, 7 * 24 * 60 * 60);
    assert.equal(options.session?.updateAge, 24 * 60 * 60);
    assert.equal(options.session?.cookieCache?.enabled, false);
    assert.equal(options.advanced?.useSecureCookies, false);
    assert.equal(options.plugins?.length, 1);
    assert.equal(options.plugins?.[0]?.id, "jwt");
  } finally {
    await pool.end();
  }
});

test("production auth cookies are HttpOnly and Secure under HTTPS", () => {
  const secureConfig = loadAuthConfig({
    ...environment,
    BETTER_AUTH_URL: "https://auth.fixkarier.example",
    BETTER_AUTH_JWT_ISSUER: "https://auth.fixkarier.example",
    TRUSTED_ORIGINS: "https://fixkarier.example",
    BACKEND_SESSION_REVOKE_URL: "https://api.fixkarier.example/internal/auth/sessions/revoke",
    BACKEND_USER_REVOKE_URL: "https://api.fixkarier.example/internal/auth/users/revoke",
  });
  const pool = createAuthPool(secureConfig.databaseUrl);
  const cookies = buildAuthOptions(secureConfig, pool).advanced?.defaultCookieAttributes;
  assert.equal(cookies?.httpOnly, true);
  assert.equal(cookies?.secure, true);
  void pool.end();
});

test("Better Auth database hook removes Google token fields before persistence", async () => {
  const config = loadAuthConfig(environment);
  const pool = createAuthPool(config.databaseUrl);
  try {
    const hook = buildAuthOptions(config, pool).databaseHooks?.account?.create?.before;
    assert.ok(hook);
    const result = await hook(
      {
        accessToken: "synthetic-access-token",
        refreshToken: "synthetic-refresh-token",
        idToken: "synthetic-id-token",
        accessTokenExpiresAt: new Date(),
        refreshTokenExpiresAt: new Date(),
        scope: "openid email profile",
      } as never,
      {} as never,
    );
    assert.ok(result && "data" in result);
    assert.equal(result.data.accessToken, null);
    assert.equal(result.data.refreshToken, null);
    assert.equal(result.data.idToken, null);
    assert.equal(result.data.scope, null);
  } finally {
    await pool.end();
  }
});
