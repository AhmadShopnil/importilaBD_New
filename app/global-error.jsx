"use client"

import { useEffect } from "react"

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Global Error Boundary caught:", error)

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
    <html lang="en">
      <body className="bg-gray-50 min-h-screen flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Page Reload Required</h2>
          <p className="text-sm text-gray-600">
            The site was recently updated or encountered a temporary loading error.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#1C546D] text-white text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
            <button
              onClick={() => reset()}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 text-sm font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
