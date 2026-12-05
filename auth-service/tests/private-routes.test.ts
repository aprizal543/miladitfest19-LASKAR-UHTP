import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import test from "node:test";
import { loadAuthConfig } from "../src/config.js";
import { createPrivateRouter } from "../src/private-routes.js";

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

async function withPrivateServer(
  lookup: (userId: string, sessionId: string) => Promise<boolean>,
  run: (baseUrl: string) => Promise<void>,
) {
  const app = express();
  app.use(express.json({ limit: "2kb" }));
  app.use(createPrivateRouter(loadAuthConfig(environment), lookup));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("test server failed to start");
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    server.close();
    await once(server, "close");
  }
}

test("private session verifier requires the shared service secret", async () => {
  let calls = 0;
  await withPrivateServer(async () => {
    calls += 1;
    return true;
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/internal/v1/sessions/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-FixKarier-Internal-Secret": "wrong" },
      body: JSON.stringify({ userId: "user-a", sessionId: "sid-a" }),
    });
    assert.equal(response.status, 401);
  });
  assert.equal(calls, 0);
});

test("private session verifier checks exact user and session and disables caching", async () => {
  const seen: string[][] = [];
  await withPrivateServer(async (userId, sessionId) => {
    seen.push([userId, sessionId]);
    return true;
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/internal/v1/sessions/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-FixKarier-Internal-Secret": environment.INTERNAL_SERVICE_SECRET,
      },
      body: JSON.stringify({ userId: "user-a", sessionId: "sid-a" }),
    });
    assert.deepEqual(await response.json(), { active: true });
    assert.equal(response.headers.get("cache-control"), "no-store");
  });
  assert.deepEqual(seen, [["user-a", "sid-a"]]);
});

test("private verifier fails closed and does not expose lookup errors", async () => {
  await withPrivateServer(async () => {
    throw new Error("synthetic database detail");
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/internal/v1/sessions/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-FixKarier-Internal-Secret": environment.INTERNAL_SERVICE_SECRET,
      },
      body: JSON.stringify({ userId: "user-a", sessionId: "sid-a" }),
    });
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /synthetic database detail/);
  });
});
