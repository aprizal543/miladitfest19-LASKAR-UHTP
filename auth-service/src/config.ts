export interface AuthConfig {
  port: number;
  databaseUrl: string;
  databaseDirectUrl?: string;
  betterAuthSecret: string;
  betterAuthUrl: string;
  googleClientId: string;
  googleClientSecret: string;
  trustedOrigins: string[];
  jwtIssuer: string;
  jwtAudience: string;
  internalServiceSecret: string;
  backendSessionRevokeUrl: string;
  backendUserRevokeUrl: string;
  googleCallbackUrl: string;
  useSecureCookies: boolean;
}

function required(env: NodeJS.ProcessEnv, name: string, minimumLength = 1): string {
  const value = env[name]?.trim();
  if (!value || value.length < minimumLength) {
    throw new Error("Authentication configuration is invalid");
  }
  return value;
}

function validServiceUrl(value: string, options: { originOnly?: boolean } = {}): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Authentication configuration is invalid");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (options.originOnly && (url.pathname !== "/" || url.search)) ||
    (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname))
  ) {
    throw new Error("Authentication configuration is invalid");
  }
  return url;
}

export function validDatabaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Authentication configuration is invalid");
  }
  const sslmode = url.searchParams.get("sslmode");
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !url.hostname ||
    !url.pathname.slice(1) ||
    !["require", "verify-ca", "verify-full"].includes(sslmode ?? "")
  ) {
    throw new Error("Authentication configuration is invalid");
  }
  return value;
}

export function loadAuthConfig(env: NodeJS.ProcessEnv): AuthConfig {
  const databaseUrl = validDatabaseUrl(required(env, "DATABASE_URL"));
  const directValue = env.DATABASE_URL_DIRECT?.trim();
  const databaseDirectUrl = directValue ? validDatabaseUrl(directValue) : undefined;
  const betterAuthUrl = validServiceUrl(required(env, "BETTER_AUTH_URL"), { originOnly: true });
  const jwtIssuer = validServiceUrl(required(env, "BETTER_AUTH_JWT_ISSUER"), {
    originOnly: true,
  });
  const originsValue = required(env, "TRUSTED_ORIGINS");
  const trustedOrigins = originsValue.split(",").map((origin) => {
    const parsed = validServiceUrl(origin.trim(), { originOnly: true });
    return parsed.origin;
  });
  if (new Set(trustedOrigins).size !== trustedOrigins.length || trustedOrigins.length === 0) {
    throw new Error("Authentication configuration is invalid");
  }
  const portValue = env.PORT?.trim() ?? "3001";
  const port = Number(portValue);
  const betterAuthSecret = required(env, "BETTER_AUTH_SECRET", 32);
  const internalServiceSecret = required(env, "INTERNAL_SERVICE_SECRET", 32);
  const backendSessionRevokeUrl = validServiceUrl(
    required(env, "BACKEND_SESSION_REVOKE_URL"),
  ).toString();
  const backendUserRevokeUrl = validServiceUrl(required(env, "BACKEND_USER_REVOKE_URL")).toString();
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Authentication configuration is invalid");
  }
  return {
    port,
    databaseUrl,
    databaseDirectUrl,
    betterAuthSecret,
    betterAuthUrl: betterAuthUrl.origin,
    googleClientId: required(env, "GOOGLE_CLIENT_ID"),
    googleClientSecret: required(env, "GOOGLE_CLIENT_SECRET"),
    trustedOrigins,
    jwtIssuer: jwtIssuer.origin,
    jwtAudience: required(env, "BETTER_AUTH_JWT_AUDIENCE"),
    internalServiceSecret,
    backendSessionRevokeUrl,
    backendUserRevokeUrl,
    googleCallbackUrl: `${betterAuthUrl.origin}/api/auth/callback/google`,
    useSecureCookies: betterAuthUrl.protocol === "https:",
  };
}
