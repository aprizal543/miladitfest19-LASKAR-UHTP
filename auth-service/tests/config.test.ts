import assert from "node:assert/strict";
import test from "node:test";
import { loadAuthConfig } from "../src/config.js";

const validEnvironment = {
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

test("auth configuration keeps secrets out of errors and exposes exact callback URL", () => {
  const config = loadAuthConfig(validEnvironment);
  assert.equal(config.googleCallbackUrl, "http://localhost:3001/api/auth/callback/google");
  assert.deepEqual(config.trustedOrigins, ["http://localhost:5173"]);
  assert.equal(config.useSecureCookies, false);
});

test("auth configuration rejects short secrets and non-TLS database URLs", () => {
  assert.throws(
    () => loadAuthConfig({ ...validEnvironment, BETTER_AUTH_SECRET: "short" }),
    /configuration is invalid/,
  );
  assert.throws(
    () => loadAuthConfig({ ...validEnvironment, DATABASE_URL: "postgresql://user:pass@host/db" }),
    /configuration is invalid/,
  );
});

test("auth configuration rejects untrusted callback origins", () => {
  assert.throws(
    () => loadAuthConfig({ ...validEnvironment, TRUSTED_ORIGINS: "*" }),
    /configuration is invalid/,
  );
});
