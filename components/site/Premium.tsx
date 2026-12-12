"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/** Pointer lighting and clipboard feedback. Header owns all navigation and shortcuts. */
export function Premium() {
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const flash = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let cleanupPointer = () => {}
    if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const sel =
        ".gl-workbench__rail, .gl-workbench__stage, .gl-practice-feature, .gl-practice-platform, .gl-research-entry, .gl-research-card, .gl-experience-item, .gl-skill, .gl-org, .gl-pr, .gl-graph, .sk-fact, .sk-contact__row, .sk-practice, .gl-cert"
      const onMove = (event: PointerEvent) => {
        const el = (event.target as HTMLElement | null)?.closest<HTMLElement>(sel)
        if (!el) return
        const rect = el.getBoundingClientRect()
        el.style.setProperty("--mx", `${event.clientX - rect.left}px`)
        el.style.setProperty("--my", `${event.clientY - rect.top}px`)
      }
      document.addEventListener("pointermove", onMove, { passive: true })
      cleanupPointer = () => document.removeEventListener("pointermove", onMove)
    }

    // Copy-on-click for email links marked by the contact section.
    const onClick = (event: MouseEvent) => {
      const a = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a.sk-email")
      if (!a || event.metaKey || event.ctrlKey || event.shiftKey) return
      const address = a.getAttribute("href")?.replace(/^mailto:/, "")
      if (!address || !navigator.clipboard) return
      navigator.clipboard.writeText(address).then(
        () => flash("Email copied"),
        () => {},
      )
    }
    document.addEventListener("click", onClick)

    return () => {
      window.clearTimeout(toastTimer.current)
      document.removeEventListener("click", onClick)
      cleanupPointer()
    }
  }, [flash])

  return (
    <div className="gl-toast" role="status" aria-live="polite" data-show={toast ? "true" : "false"}>
      {toast}
    </div>
  )
}
