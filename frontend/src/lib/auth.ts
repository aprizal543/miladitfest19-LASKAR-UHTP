import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { createAuthClient } from "better-auth/react"

import { SYNTHETIC_USER } from "@/fixtures/synthetic-session"

export const USE_FIXTURES = import.meta.env.VITE_USE_FIXTURES === "true"

export const AUTH_SERVICE_ERROR = "Layanan masuk sedang tidak tersedia."
const OAUTH_ERROR = "Masuk dengan Google dibatalkan atau gagal."

export type AuthUser = {
  name: string
  email: string
  image: string | null
}

export type AuthState = {
  user: AuthUser | null
  isPending: boolean
  error: string | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<void>
  retry: () => void
}

const authClient = createAuthClient()

// Better Auth mengembalikan { error } atau melempar; keduanya jadi Error berteks Indonesia.
async function runAuthAction(
  action: () => Promise<{ error?: unknown } | void>,
  errorMessage: string
) {
  const result = await action().catch(() => ({ error: true }))
  if (result?.error) throw new Error(errorMessage)
}

function readOAuthQueryError(): string | null {
  const params = new URLSearchParams(window.location.search)
  return params.has("error") ? OAUTH_ERROR : null
}

function useFixtureAuth(): AuthState {
  const queryClient = useQueryClient()
  // ponytail: login fixture disimpan di useState (refresh = keluar); upgrade ke useBetterAuth saat auth service aktif.
  const [user, setUser] = useState<AuthUser | null>(null)

  return {
    user,
    isPending: false,
    error: null,
    async signIn() {
      setUser(SYNTHETIC_USER)
    },
    async signOut() {
      setUser(null)
      queryClient.clear()
    },
    async deleteAccount() {
      setUser(null)
      queryClient.clear()
    },
    retry() {},
  }
}

function useBetterAuth(): AuthState {
  const queryClient = useQueryClient()
  const session = authClient.useSession()
  const [signInError, setSignInError] = useState<string | null>(readOAuthQueryError)

  const sessionUser = session.data?.user
  const user: AuthUser | null = sessionUser
    ? {
        name: sessionUser.name,
        email: sessionUser.email,
        image: sessionUser.image ?? null,
      }
    : null

  const error = session.error ? AUTH_SERVICE_ERROR : signInError

  return {
    user,
    isPending: session.isPending,
    error,
    async signIn() {
      setSignInError(null)
      try {
        await runAuthAction(
          () =>
            authClient.signIn.social({
              provider: "google",
              callbackURL: "/analisis",
              errorCallbackURL: "/analisis",
            }),
          OAUTH_ERROR
        )
      } catch (err) {
        setSignInError(err instanceof Error ? err.message : OAUTH_ERROR)
      }
    },
    async signOut() {
      await runAuthAction(
        () => authClient.signOut(),
        "Gagal keluar. Sesi belum dihapus, coba lagi."
      )
      queryClient.clear()
    },
    async deleteAccount() {
      await runAuthAction(
        () => authClient.deleteUser(),
        "Gagal menghapus akun. Akun dan sesi belum dihapus, coba lagi."
      )
      queryClient.clear()
    },
    retry() {
      void session.refetch()
    },
  }
}

export const useAuth = USE_FIXTURES ? useFixtureAuth : useBetterAuth
