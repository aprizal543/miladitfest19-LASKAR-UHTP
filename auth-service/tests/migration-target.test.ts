import assert from "node:assert/strict";
import test from "node:test";
import { requireNonProductionTarget, selectAuthMigrationDatabaseUrl } from "../src/migrate.js";

const databaseEnvironment = {
  DATABASE_URL:
    "postgresql://synthetic-user:synthetic-password@ep-development-pooler.c-2.aws.neon.tech/neondb?sslmode=require",
  DATABASE_URL_DIRECT:
    "postgresql://synthetic-user:synthetic-password@ep-development.c-2.aws.neon.tech/neondb?sslmode=require",
  TEST_DATABASE_URL:
    "postgresql://synthetic-user:synthetic-password@ep-testing.c-2.aws.neon.tech/neondb?sslmode=require",
};

test("auth migrations require an explicit nonproduction database target", () => {
  assert.equal(requireNonProductionTarget("development"), "development");
  assert.equal(requireNonProductionTarget("testing"), "testing");
  assert.throws(() => requireNonProductionTarget(undefined), /DATABASE_TARGET/);
  assert.throws(() => requireNonProductionTarget("production"), /DATABASE_TARGET/);
});

test("testing auth migration selects the isolated testing direct URL", () => {
  assert.equal(
    selectAuthMigrationDatabaseUrl("testing", databaseEnvironment),
    databaseEnvironment.TEST_DATABASE_URL,
  );
});

test("development auth migration selects the development direct URL", () => {
  assert.equal(
    selectAuthMigrationDatabaseUrl("development", databaseEnvironment),
    databaseEnvironment.DATABASE_URL_DIRECT,
  );
});

test("auth migration refuses shared development and testing hosts", () => {
  assert.throws(
    () =>
      selectAuthMigrationDatabaseUrl("testing", {
        ...databaseEnvironment,
        TEST_DATABASE_URL: databaseEnvironment.DATABASE_URL_DIRECT,
      }),
    /distinct expected branches/,
  );
});

test("auth migration requires TLS on every configured database URL", () => {
  assert.throws(
    () =>
      selectAuthMigrationDatabaseUrl("testing", {
        ...databaseEnvironment,
        TEST_DATABASE_URL: "postgresql://user:pass@ep-testing.c-2.aws.neon.tech/neondb",
      }),
    /configuration is invalid/,
  );
});

test("auth migration requires a direct testing endpoint", () => {
  assert.throws(
    () =>
      selectAuthMigrationDatabaseUrl("testing", {
        ...databaseEnvironment,
        TEST_DATABASE_URL:
          "postgresql://synthetic-user:synthetic-password@ep-testing-pooler.c-2.aws.neon.tech/neondb?sslmode=require",
      }),
    /distinct expected branches/,
  );
});
