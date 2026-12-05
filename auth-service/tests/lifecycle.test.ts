import assert from "node:assert/strict";
import test from "node:test";
import { notifyBackend } from "../src/lifecycle.js";

test("lifecycle callback sends only the revocation reference to the private backend", async () => {
  const originalFetch = globalThis.fetch;
  let observed: { url: string; secret: string | null; body: string | null } | undefined;
  globalThis.fetch = async (input, init) => {
    observed = {
      url: String(input),
      secret: new Headers(init?.headers).get("X-FixKarier-Internal-Secret"),
      body: typeof init?.body === "string" ? init.body : null,
    };
    return Response.json({ revoked: true });
  };
  try {
    await notifyBackend("http://localhost:8000/internal/auth/sessions/revoke", "synthetic-secret", {
      sessionId: "synthetic-session-id",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.deepEqual(observed, {
    url: "http://localhost:8000/internal/auth/sessions/revoke",
    secret: "synthetic-secret",
    body: JSON.stringify({ sessionId: "synthetic-session-id" }),
  });
});

test("lifecycle callback rejects incomplete cleanup acknowledgements", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("synthetic private detail", { status: 503 });
  try {
    await assert.rejects(
      notifyBackend("http://localhost:8000/internal/auth/users/revoke", "synthetic-secret", {
        userId: "synthetic-user-id",
      }),
      (error: Error) => {
        assert.equal(error.message, "Authentication lifecycle cleanup is unavailable");
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
