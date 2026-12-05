export async function notifyBackend(
  url: string,
  secret: string,
  payload: { sessionId: string } | { userId: string },
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(2_000),
      headers: {
        "Content-Type": "application/json",
        "X-FixKarier-Internal-Secret": secret,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Authentication lifecycle cleanup is unavailable");
  }
  if (!response.ok) {
    throw new Error("Authentication lifecycle cleanup is unavailable");
  }
  let acknowledgement: unknown;
  try {
    acknowledgement = await response.json();
  } catch {
    throw new Error("Authentication lifecycle cleanup is unavailable");
  }
  if (
    typeof acknowledgement !== "object" ||
    acknowledgement === null ||
    !("revoked" in acknowledgement) ||
    acknowledgement.revoked !== true
  ) {
    throw new Error("Authentication lifecycle cleanup is unavailable");
  }
}
