"use client"

import { useEffect } from "react"

/**
 * Scroll-aware motion for the existing page:
 * - section headings reveal word by word as they enter the viewport
 *
 * The content remains ordinary text until this effect runs, so the page still
 * reads correctly without JavaScript and for visitors who prefer reduced motion.
 */
export function Kinetic() {
  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (motionPreference.matches) return

    const headings = Array.from(document.querySelectorAll<HTMLElement>("main .sk-h2"))
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue
                const heading = entry.target as HTMLElement
                heading.dataset.in = "true"
                observer?.unobserve(heading)
              }
            },
            { threshold: 0.35 },
          )
        : null

    headings.forEach((heading) => {
      if (heading.dataset.split) {
        observer?.observe(heading)
        return
      }

      const words = (heading.textContent ?? "").trim().split(/\s+/).filter(Boolean)
      if (!words.length) return

      // Keep one accessible name while hiding the presentational word wrappers.
      heading.setAttribute("aria-label", words.join(" "))
      heading.dataset.split = "true"
      heading.replaceChildren()

      words.forEach((word, index) => {
        const mask = document.createElement("span")
        mask.className = "gl-w"
        mask.setAttribute("aria-hidden", "true")

        const text = document.createElement("span")
        text.textContent = word
        text.style.setProperty("--i", String(index))
        mask.appendChild(text)
        heading.appendChild(mask)

        if (index < words.length - 1) heading.appendChild(document.createTextNode(" "))
      })

      if (observer) observer.observe(heading)
      else heading.dataset.in = "true"
    })

    return () => observer?.disconnect()
  }, [])

  return null
}
