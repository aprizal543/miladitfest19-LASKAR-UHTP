import { useCallback, useEffect, useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  apiFetch,
  ApiError,
  SESSION_KEY,
  type AnalysisRequest,
  type ApiRequestInit,
  type CvConfirmationRequest,
  type RecommendationRequest,
  type SessionCreated,
  type SessionState,
  type SessionView,
} from "@/api/client"
import { syntheticSession } from "@/fixtures/synthetic-session"
import { USE_FIXTURES } from "@/lib/auth"

export { SESSION_KEY }

const POLL_INTERVAL_MS = 2000
const FIXTURE_STEP_DELAY_MS = 800
const REVISION_CONFLICT_MESSAGE =
  "Data sesi baru saja berubah. Periksa lalu coba lagi."
const SESSION_CREATE_NETWORK_MESSAGE =
  "Sesi tidak dapat dibuat. Sesi yang mungkin sempat dibuat akan berakhir sendiri. Coba lagi."

type SessionSnapshot = {
  view: SessionView
  etag: string | null
}

export type AnalysisSession = {
  session: SessionView | null
  // Nama file dan isian target hanya disimpan di memori tab ini (tidak ada di API), hilang saat reload.
  target: AnalysisRequest | null
  cvFileName: string | null
  analysisFailed: boolean
  isPending: boolean
  error: Error | null
  refetch: () => Promise<unknown>
  setSessionId: (id: string | null) => void
  uploadCv: (file: File) => Promise<void>
  confirmCv: (body: CvConfirmationRequest) => Promise<void>
  startAnalysis: (body: AnalysisRequest) => Promise<void>
  requestRecommendations: (body: RecommendationRequest) => Promise<void>
  deleteSession: () => Promise<void>
}

async function fetchSession(id: string): Promise<SessionSnapshot> {
  const response = await apiFetch(`/api/v1/sessions/${id}`)
  const view: SessionView = await response.json()
  return {
    view,
    etag: response.headers.get("ETag"),
  }
}

function createInitialFixtureSession(): SessionView | null {
  // ponytail: ?state= hanya untuk cek tampilan di mode fixture, tidak divalidasi; state asing jatuh ke tahap 1.
  const state = new URLSearchParams(window.location.search).get("state")
  return state ? syntheticSession(state as SessionState) : null
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function useFixtureAnalysisSession(): AnalysisSession {
  // ponytail: mode fixture mengabaikan isi kiriman dan selalu memakai data sintetis yang sama; upgrade ke backend asli saat VITE_USE_FIXTURES=false.
  const [session, setSession] = useState<SessionView | null>(
    createInitialFixtureSession
  )
  const [target, setTarget] = useState<AnalysisRequest | null>(null)
  const [cvFileName, setCvFileName] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const setSessionId = useCallback(
    (id: string | null) => {
      if (id === null) {
        clearTimer()
        setSession(null)
        setTarget(null)
        setCvFileName(null)
      }
    },
    [clearTimer]
  )

  const stepMutation = useMutation({
    mutationFn: async (run: () => void) => {
      await wait(FIXTURE_STEP_DELAY_MS)
      run()
    },
  })

  return {
    session,
    target,
    cvFileName,
    analysisFailed: false,
    isPending: stepMutation.isPending,
    error: null,
    refetch: async () => undefined,
    setSessionId,
    uploadCv: (file) =>
      stepMutation.mutateAsync(() => {
        clearTimer()
        setCvFileName(file.name)
        setSession(syntheticSession("awaiting_cv_confirmation"))
      }),
    confirmCv: () =>
      stepMutation.mutateAsync(() => {
        setSession(syntheticSession("awaiting_target"))
      }),
    startAnalysis: (body) =>
      stepMutation.mutateAsync(() => {
        clearTimer()
        setTarget(body)
        setSession(syntheticSession("analysis_processing"))
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null
          setSession(syntheticSession("analysis_ready"))
        }, POLL_INTERVAL_MS)
      }),
    requestRecommendations: () =>
      stepMutation.mutateAsync(() => {
        setSession(syntheticSession("recommendations_ready"))
      }),
    deleteSession: () => stepMutation.mutateAsync(() => setSessionId(null)),
  }
}

function useLiveAnalysisSession(enabled: boolean): AnalysisSession {
  const queryClient = useQueryClient()
  const [sessionId, setSessionIdState] = useState<string | null>(() =>
    sessionStorage.getItem(SESSION_KEY)
  )
  const [target, setTarget] = useState<AnalysisRequest | null>(null)
  const [cvFileName, setCvFileName] = useState<string | null>(null)
  const [analysisStarted, setAnalysisStarted] = useState(false)

  const setSessionId = useCallback((id: string | null) => {
    if (id) {
      sessionStorage.setItem(SESSION_KEY, id)
    } else {
      sessionStorage.removeItem(SESSION_KEY)
      setTarget(null)
      setCvFileName(null)
      setAnalysisStarted(false)
    }
    setSessionIdState(id)
  }, [])

  const query = useQuery<SessionSnapshot, Error>({
    queryKey: ["session", sessionId],
    queryFn: async () => {
      const snapshot = await fetchSession(sessionId!)
      if (snapshot.view.state === "analysis_processing") {
        setAnalysisStarted(true)
      } else if (
        snapshot.view.state === "analysis_ready" ||
        snapshot.view.state === "recommendations_ready"
      ) {
        setAnalysisStarted(false)
      }
      return snapshot
    },
    enabled: enabled && sessionId !== null,
    refetchInterval: (q) =>
      q.state.data?.view.state === "analysis_processing"
        ? POLL_INTERVAL_MS
        : false,
  })

  const actionMutation = useMutation({
    mutationFn: (run: () => Promise<void>) => run(),
  })

  async function mutateSession(
    id: string,
    path: string,
    init: ApiRequestInit
  ): Promise<Response> {
    const { etag } = await queryClient.ensureQueryData({
      queryKey: ["session", id],
      queryFn: () => fetchSession(id),
    })
    const isDelete = (init.method ?? "").toUpperCase() === "DELETE"

    try {
      const response = await apiFetch(path, {
        ...init,
        headers: {
          ...init.headers,
          ...(etag ? { "If-Match": etag } : {}),
        },
      })
      if (!isDelete) {
        await queryClient.invalidateQueries({ queryKey: ["session", id] })
      }
      return response
    } catch (err) {
      // Setelah mutasi gagal (412, 404, 504, putus jaringan) status sesi di server belum pasti:
      // ambil ulang state dan ETag, jangan kirim ulang otomatis (kontrak API bagian Retry).
      const isGoneAfterDelete =
        isDelete && err instanceof ApiError && err.status === 404
      if (!isGoneAfterDelete) {
        await queryClient.invalidateQueries({ queryKey: ["session", id] })
      }
      if (err instanceof ApiError && err.status === 412) {
        throw new Error(REVISION_CONFLICT_MESSAGE, { cause: err })
      }
      throw err
    }
  }

  function requireSessionId(): string {
    if (!sessionId) {
      throw new Error("Belum ada sesi analisis aktif.")
    }
    return sessionId
  }

  async function mutateJson(
    method: "PUT" | "POST",
    suffix: string,
    body: unknown
  ) {
    const id = requireSessionId()
    await mutateSession(id, `/api/v1/sessions/${id}/${suffix}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  }

  const session = sessionId ? (query.data?.view ?? null) : null
  const analysisFailed =
    analysisStarted &&
    !query.error &&
    session?.state === "awaiting_target" &&
    !session.analysis

  return {
    session,
    target,
    cvFileName,
    analysisFailed,
    isPending: query.isLoading || actionMutation.isPending,
    error: query.error,
    refetch: query.refetch,
    setSessionId,
    uploadCv: (file) =>
      actionMutation.mutateAsync(async () => {
        let activeId = sessionId
        if (!activeId) {
          let response: Response
          try {
            response = await apiFetch("/api/v1/sessions", { method: "POST" })
          } catch (err) {
            if (err instanceof ApiError && err.status === 0) {
              throw new Error(SESSION_CREATE_NETWORK_MESSAGE, { cause: err })
            }
            throw err
          }
          const created: SessionCreated = await response.json()
          const createdEtag = response.headers.get("ETag")
          activeId = created.session_id
          if (createdEtag) {
            queryClient.setQueryData<SessionSnapshot>(["session", activeId], {
              view: created,
              etag: createdEtag,
            })
          }
        }
        const isNewSession = activeId !== sessionId

        // Dipanggil panel hanya setelah checkbox persetujuan pemrosesan CV dicentang.
        const formData = new FormData()
        formData.append("consent", "true")
        formData.append("file", file)
        try {
          await mutateSession(activeId, `/api/v1/sessions/${activeId}/cv`, {
            method: "PUT",
            body: formData,
          })
        } finally {
          // Backend memberi ETag baru di setiap GET. ID sesi baru disimpan setelah PUT supaya
          // GET sesi tidak balapan dengan unggahan pertama (dulu selalu 412).
          if (isNewSession) {
            setSessionId(activeId)
          }
        }
        setCvFileName(file.name)
        setAnalysisStarted(false)
      }),
    confirmCv: (body) =>
      actionMutation.mutateAsync(async () => {
        await mutateJson("PUT", "cv", body)
        setAnalysisStarted(false)
      }),
    startAnalysis: (body) =>
      actionMutation.mutateAsync(async () => {
        setAnalysisStarted(false)
        await mutateJson("POST", "analysis", body)
        setTarget(body)
        const latest = queryClient.getQueryData<SessionSnapshot>([
          "session",
          sessionId,
        ])
        if (
          latest?.view.state !== "analysis_ready" &&
          latest?.view.state !== "recommendations_ready"
        ) {
          setAnalysisStarted(true)
        }
      }),
    requestRecommendations: (body) =>
      actionMutation.mutateAsync(() =>
        mutateJson("POST", "recommendations", body)
      ),
    deleteSession: () =>
      actionMutation.mutateAsync(async () => {
        if (!sessionId) return
        const id = sessionId
        try {
          await mutateSession(id, `/api/v1/sessions/${id}`, {
            method: "DELETE",
          })
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 404)) {
            throw err
          }
        }
        setSessionId(null)
        queryClient.removeQueries({ queryKey: ["session", id] })
      }),
  }
}

export const useAnalysisSession: (enabled: boolean) => AnalysisSession =
  USE_FIXTURES ? useFixtureAnalysisSession : useLiveAnalysisSession
