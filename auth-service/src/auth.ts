import { betterAuth, type BetterAuthOptions } from "better-auth";
import { jwt } from "better-auth/plugins/jwt";
import { PostgresDialect } from "kysely";
import type { Pool } from "pg";
import type { AuthConfig } from "./config.js";
import { notifyBackend } from "./lifecycle.js";

function removeProviderTokens<T extends Record<string, unknown>>(account: T) {
  return {
    data: {
      ...account,
      accessToken: null,
      refreshToken: null,
      idToken: null,
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      scope: null,
    },
  };
}

export function buildAuthOptions(config: AuthConfig, database: Pool): BetterAuthOptions {
  return {
    appName: "FixKarier",
    baseURL: config.betterAuthUrl,
    basePath: "/api/auth",
    secret: config.betterAuthSecret,
    database: {
      dialect: new PostgresDialect({ pool: database }),
      type: "postgres",
      schemaName: "auth",
    },
    trustedOrigins: config.trustedOrigins,
    emailAndPassword: { enabled: false },
    socialProviders: {
      google: {
        clientId: config.googleClientId,
        clientSecret: config.googleClientSecret,
        scope: ["openid", "email", "profile"],
      },
    },
    session: {
      expiresIn: 7 * 24 * 60 * 60,
      updateAge: 24 * 60 * 60,
      cookieCache: { enabled: false },
    },
    user: { deleteUser: { enabled: true } },
    account: {
      accountLinking: { enabled: false },
      storeAccountCookie: false,
    },
    advanced: {
      useSecureCookies: config.useSecureCookies,
      defaultCookieAttributes: {
        httpOnly: true,
        secure: config.useSecureCookies,
        sameSite: "lax",
        path: "/",
      },
    },
    databaseHooks: {
      account: {
        create: { before: async (account) => removeProviderTokens(account) },
        update: { before: async (account) => removeProviderTokens(account) },
      },
      session: {
        delete: {
          before: async (session) => {
            await notifyBackend(config.backendSessionRevokeUrl, config.internalServiceSecret, {
              sessionId: session.id,
            });
          },
        },
      },
      user: {
        delete: {
          before: async (user) => {
            await notifyBackend(config.backendUserRevokeUrl, config.internalServiceSecret, {
              userId: user.id,
            });
          },
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          issuer: config.jwtIssuer,
          audience: config.jwtAudience,
          expirationTime: "5m",
          getSubject: ({ user }) => user.id,
          definePayload: ({ user, session }) => ({ sub: user.id, sid: session.id }),
        },
        jwks: { keyPairConfig: { alg: "EdDSA" } },
      }),
    ],
  };
}

export function createAuth(config: AuthConfig, database: Pool) {
  return betterAuth(buildAuthOptions(config, database));
}
