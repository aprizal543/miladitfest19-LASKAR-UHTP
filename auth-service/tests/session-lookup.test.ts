import assert from "node:assert/strict";
import test from "node:test";
import type { Auth } from "better-auth";
import { isActiveSession } from "../src/session-lookup.js";

function fakeAuth(row: Record<string, unknown> | null): Auth {
  return {
    $context: Promise.resolve({
      adapter: {
        findOne: async ({ model, where }) => {
          assert.equal(model, "session");
          assert.deepEqual(where, [{ field: "id", value: "sid-1" }]);
          return row;
        },
      },
    }),
  } as unknown as Auth;
}

test("active-session lookup binds both user and session id and checks expiry", async () => {
  const active = await isActiveSession(
    fakeAuth({ userId: "user-1", expiresAt: new Date(Date.now() + 60_000) }),
    "user-1",
    "sid-1",
  );
  assert.equal(active, true);
  assert.equal(
    await isActiveSession(
      fakeAuth({ userId: "user-2", expiresAt: new Date(Date.now() + 60_000) }),
      "user-1",
      "sid-1",
    ),
    false,
  );
  assert.equal(
    await isActiveSession(
      fakeAuth({ userId: "user-1", expiresAt: new Date(Date.now() - 60_000) }),
      "user-1",
      "sid-1",
    ),
    false,
  );
});
