import { Analysis } from "@/pages/Analysis"
import { Landing } from "@/pages/Landing"

export function App() {
  if (window.location.pathname === "/analisis") {
    return <Analysis />
  }

  return <Landing />
}

export default App
