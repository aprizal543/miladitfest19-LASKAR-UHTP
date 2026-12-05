import { timingSafeEqual } from "node:crypto";
import { Router, type Request, type Response } from "express";
import type { AuthConfig } from "./config.js";

export type ActiveSessionLookup = (userId: string, sessionId: string) => Promise<boolean>;

function secretMatches(provided: string | undefined, expected: string): boolean {
  if (!provided) return false;
  const actualBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  return (
    actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes)
  );
}

export function createPrivateRouter(
  config: AuthConfig,
  lookup: ActiveSessionLookup,
) {
  const router = Router();
  router.post("/internal/v1/sessions/verify", async (req: Request, res: Response) => {
    if (!secretMatches(req.header("X-FixKarier-Internal-Secret"), config.internalServiceSecret)) {
      res.status(401).json({ code: "internal_auth_failed" });
      return;
    }
    const { userId, sessionId } = req.body ?? {};
    if (
      typeof userId !== "string" ||
      userId.length < 1 ||
      userId.length > 200 ||
      typeof sessionId !== "string" ||
      sessionId.length < 1 ||
      sessionId.length > 200
    ) {
      res.status(400).json({ code: "invalid_request" });
      return;
    }
    try {
      const active = await lookup(userId, sessionId);
      res.setHeader("Cache-Control", "no-store").status(200).json({ active });
    } catch {
      res.status(503).json({ code: "auth_state_unavailable" });
    }
  });
  return router;
}
