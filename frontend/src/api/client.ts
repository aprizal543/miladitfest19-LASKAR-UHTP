import type { components } from "@/api/schema"
import { authClient } from "@/lib/auth"

export const SESSION_KEY = "fixkarier.session_id"

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "")
const TOKEN_REFRESH_BUFFER_SECONDS = 30
const NETWORK_ERROR_MESSAGE = "Tidak dapat terhubung ke server. Coba lagi."
const AUTH_INACTIVE_MESSAGE =
  "Sesi masuk telah berakhir. Silakan masuk kembali."

type Schemas = components["schemas"]

export type SessionCreated = Schemas["SessionCreated"]
export type SessionView = Schemas["SessionView"]
export type SessionState = Schemas["SessionState"]
export type CvProfile = Schemas["CvProfile"]
export type CvFact = Schemas["CvFact"]
export type EvidenceBlock = Schemas["EvidenceBlock"]
export type CvConfirmationRequest = Schemas["CvConfirmationRequest"]
export type AnalysisRequest = Schemas["AnalysisRequest"]
export type AnalysisResult = Schemas["AnalysisResult"]
export type Requirement = Schemas["Requirement"]
export type EvidenceMapping = Schemas["EvidenceMapping"]
export type DevelopmentPriority = Schemas["DevelopmentPriority"]
export type CvSuggestion = Schemas["CvSuggestion"]
export type LearningNeed = Schemas["LearningNeed"]
export type LearningNeedDecision = Schemas["LearningNeedDecision"]
export type LearningPreferences = Schemas["LearningPreferences"]
export type RecommendationRequest = Schemas["RecommendationRequest"]
export type RecommendationResponse = Schemas["RecommendationResponse"]
export type CourseCard = Schemas["CourseCard"]
export type EvidenceStatus = Schemas["EvidenceStatus"]
export type Importance = Schemas["Importance"]
export type SuggestedAction = Schemas["SuggestedAction"]

type ErrorEnvelope = Schemas["ErrorEnvelope"]

export type ApiRequestInit = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly retryable: boolean

  constructor(
    status: number,
    code: string,
    message: string,
    retryable: boolean
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.retryable = retryable
  }
}

// JWT FixKarier hanya disimpan di memori modul; jangan pernah taruh di storage, cookie, URL, atau log.
let token: string | null = null

export function clearToken(): void {
  token = null
}

function isTokenExpiringSoon(jwt: string): boolean {
  try {
    // atob menerima base64 tanpa padding; base64url cukup diganti karakternya.
    const payload = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    const { exp } = JSON.parse(atob(payload)) as { exp?: unknown }
    return (
      typeof exp !== "number" ||
      exp - Date.now() / 1000 < TOKEN_REFRESH_BUFFER_SECONDS
    )
  } catch {
    return true
  }
}

export async function getToken(): Promise<string> {
  if (token && !isTokenExpiringSoon(token)) {
    return token
  }

  const result = await authClient.token().catch(() => null)
  token = result?.data?.token ?? null
  if (!token) {
    throw new ApiError(
      401,
      "authentication_session_inactive",
      AUTH_INACTIVE_MESSAGE,
      false
    )
  }
  return token
}

async function parseApiError(response: Response): Promise<ApiError> {
  // Body bukan JSON atau bukan ErrorEnvelope: pakai pesan cadangan.
  const body = (await response
    .json()
    .catch(() => null)) as Partial<ErrorEnvelope> | null
  if (typeof body?.error?.message === "string") {
    return new ApiError(
      response.status,
      body.error.code,
      body.error.message,
      body.error.retryable
    )
  }

  return new ApiError(
    response.status,
    "unknown_error",
    NETWORK_ERROR_MESSAGE,
    response.status >= 500
  )
}

async function sendRequest(
  path: string,
  init: ApiRequestInit
): Promise<Response> {
  const jwt = await getToken()
  try {
    return await fetch(`${API_BASE}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        ...init.headers,
        Authorization: `Bearer ${jwt}`,
      },
    })
  } catch {
    throw new ApiError(0, "network_error", NETWORK_ERROR_MESSAGE, true)
  }
}

export async function apiFetch(
  path: string,
  init: ApiRequestInit = {}
): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase()
  let response = await sendRequest(path, init)

  if (response.status === 401) {
    clearToken()
    if (method === "GET") {
      response = await sendRequest(path, init)
      if (response.status === 401) {
        clearToken()
      }
    }
  }

  if (!response.ok) {
    throw await parseApiError(response)
  }

  return response
}
