export type SyntheticUser = {
  name: string
  email: string
  image: null
}

export type SyntheticSession = {
  state: string
  expiresAt: string
}

export const SYNTHETIC_USER: SyntheticUser = {
  name: "Pengguna Contoh",
  email: "pengguna@contoh.test",
  image: null,
}

const SESSION_DURATION_MS = 60 * 60 * 1000

export function syntheticSession(state: string): SyntheticSession {
  return {
    state,
    expiresAt: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
  }
}
