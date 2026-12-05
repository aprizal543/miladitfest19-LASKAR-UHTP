import type { Auth } from "better-auth";

export async function isActiveSession(
  auth: Auth,
  userId: string,
  sessionId: string,
): Promise<boolean> {
  const context = await auth.$context;
  const row = await context.adapter.findOne<Record<string, unknown>>({
    model: "session",
    where: [{ field: "id", value: sessionId }],
  });
  if (!row || row.userId !== userId || !(row.expiresAt instanceof Date)) {
    return false;
  }
  return row.expiresAt.getTime() > Date.now();
}
