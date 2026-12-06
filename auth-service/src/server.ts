import { pathToFileURL } from "node:url";
import express, { type ErrorRequestHandler, type Express } from "express";
import { toNodeHandler } from "better-auth/node";
import type { Auth } from "better-auth";
import type { Pool } from "pg";
import { createAuth } from "./auth.js";
import { loadAuthConfig, type AuthConfig } from "./config.js";
import { createAuthPool, verifyAuthSchema } from "./database.js";
import { createPrivateRouter, type ActiveSessionLookup } from "./private-routes.js";
import { isActiveSession } from "./session-lookup.js";
import { InMemoryRateLimiter } from "./rate-limit.js";

export function createAuthApp(
  config: AuthConfig,
  auth: Auth,
  lookup: ActiveSessionLookup,
): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use((_request, response, next) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("Cache-Control", "no-store");
    next();
  });
  const authRateLimiter = new InMemoryRateLimiter();
  // Masa uji tim: FIXKARIER_DISABLE_LIMITS=true mematikan rate limit auth (semua pengguna di balik proxy satu IP).
  const limitsDisabled = process.env.FIXKARIER_DISABLE_LIMITS === "true";
  app.use("/api/auth", (request, response, next) => {
    if (limitsDisabled) {
      next();
      return;
    }
    // Use the socket peer only. X-Forwarded-For is untrusted unless a proxy is configured.
    const peer = request.socket.remoteAddress ?? "unknown";
    const route = request.originalUrl.split("?", 1)[0];
    const generalRetry = authRateLimiter.check(`all:${peer}`, 120, 60_000);
    const targetedRetry =
      request.method === "POST" && route === "/api/auth/sign-in/social"
        ? authRateLimiter.check(`google-sign-in:${peer}`, 10, 60_000)
        : route === "/api/auth/callback/google"
          ? authRateLimiter.check(`google-callback:${peer}`, 30, 60_000)
          : null;
    const retryAfter = generalRetry ?? targetedRetry;
    if (retryAfter !== null) {
      response.setHeader("Retry-After", String(retryAfter));
      response.status(429).json({ code: "rate_limited" });
      return;
    }
    next();
  });
  app.all("/api/auth/*splat", toNodeHandler(auth));
  app.use(express.json({ limit: "2kb", type: "application/json" }));
  app.use(createPrivateRouter(config, lookup));
  app.get("/health", (_request, response) => response.status(200).json({ status: "ok" }));
  app.use((_request, response) => response.status(404).json({ code: "not_found" }));
  const safeErrorHandler: ErrorRequestHandler = (_error, _request, response, next) => {
    if (response.headersSent) return next(_error);
    response.status(400).json({ code: "invalid_request" });
  };
  app.use(safeErrorHandler);
  return app;
}

async function start(): Promise<void> {
  const config = loadAuthConfig(process.env);
  const pool: Pool = createAuthPool(config.databaseUrl);
  try {
    await verifyAuthSchema(pool);
    const auth = createAuth(config, pool);
    const app = createAuthApp(config, auth, (userId, sessionId) =>
      isActiveSession(auth, userId, sessionId),
    );
    const server = app.listen(config.port, "127.0.0.1");
    const stop = () => {
      server.close(() => void pool.end());
    };
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
  } catch {
    await pool.end();
    throw new Error("Authentication service startup failed");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  start().catch(() => {
    process.stderr.write("Authentication service startup failed. Check local configuration.\n");
    process.exitCode = 1;
  });
}
