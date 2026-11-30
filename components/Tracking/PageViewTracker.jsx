"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect } from "react"
import { sendGTMEvent } from "@next/third-parties/google"

export default function PageViewTracker() {
    const pathname = usePathname()
    const searchParams = useSearchParams()

    useEffect(() => {
        if (pathname) {
            try {
                sendGTMEvent({
                    event: "page_view",
                    page_path: pathname,
                })
            } catch {
                // Ignore GTM errors (e.g. blocked by adblockers)
            }
        }
    }, [pathname, searchParams])

    return null
}
