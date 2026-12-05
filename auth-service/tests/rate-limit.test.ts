import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import type { Auth } from "better-auth";
import { loadAuthConfig } from "../src/config.js";
import { createAuthApp } from "../src/server.js";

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

test("auth service rate limits repeated Google sign-in initiation", async () => {
  const config = loadAuthConfig(environment);
  const fakeAuth = { handler: async () => Response.json({ status: "auth-test" }) } as unknown as Auth;
  const app = createAuthApp(config, fakeAuth, async () => true);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("test server failed to start");
  try {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await fetch(`http://127.0.0.1:${address.port}/api/auth/sign-in/social`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider: "google" }),
      });
      assert.equal(response.status, 200);
    }
    const limited = await fetch(`http://127.0.0.1:${address.port}/api/auth/sign-in/social`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "203.0.113.99",
      },
      body: JSON.stringify({ provider: "google" }),
    });
    assert.equal(limited.status, 429);
    assert.equal(limited.headers.get("retry-after"), "60");
  } finally {
    server.close();
    await once(server, "close");
  }
});
