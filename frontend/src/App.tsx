import { lazy, Suspense } from "react"

// Dimuat terpisah: pengunjung landing tidak ikut mengunduh kode dashboard dan Better Auth.
const Analysis = lazy(() =>
  import("@/pages/Analysis").then((module) => ({ default: module.Analysis }))
)
const Landing = lazy(() =>
  import("@/pages/Landing").then((module) => ({ default: module.Landing }))
)

export function App() {
  return (
    <Suspense fallback={null}>
      {window.location.pathname === "/analisis" ? <Analysis /> : <Landing />}
    </Suspense>
  )
}

export default App
