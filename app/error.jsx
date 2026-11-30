"use client"

import { useEffect } from "react"

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("App Error Boundary caught:", error)

    // Auto-reload once if a new deployment invalidated old JS chunks
    const msg = error?.message || ""
    const isChunkError =
      error?.name === "ChunkLoadError" ||
      msg.includes("Loading chunk") ||
      msg.includes("Failed to fetch dynamically imported module") ||
      msg.includes("Importing a module script failed")

    if (isChunkError && typeof window !== "undefined") {
      const reloaded = sessionStorage.getItem("chunk_reload_attempted")
      if (!reloaded) {
        sessionStorage.setItem("chunk_reload_attempted", "1")
        window.location.reload()
      }
    }
  }, [error])

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#1C546D]/10 text-[#1C546D] flex items-center justify-center mx-auto text-xl font-bold">
          !
        </div>
        <h2 className="text-xl font-bold text-gray-900">Something went wrong</h2>
        <p className="text-sm text-gray-600">
          A temporary loading issue occurred. Please reload the page to continue.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-lg bg-[#1C546D] hover:bg-[#164458] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Reload Page
          </button>
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold cursor-pointer transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  )
}
