import assert from "node:assert/strict";
import test from "node:test";
import { requireNonProductionTarget } from "../src/migrate.js";

test("auth migrations require an explicit nonproduction database target", () => {
  assert.equal(requireNonProductionTarget("development"), "development");
  assert.equal(requireNonProductionTarget("testing"), "testing");
  assert.throws(() => requireNonProductionTarget(undefined), /DATABASE_TARGET/);
  assert.throws(() => requireNonProductionTarget("production"), /DATABASE_TARGET/);
});
