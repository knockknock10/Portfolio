"use client"

import { useEffect } from "react"

/** Drive the light, photograph and glass in the same coordinate system. */
export function PortraitDepth() {
  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.arrival) {
      try {
        sessionStorage.setItem("sk-arrival", "1")
      } catch {
        // Storage can be unavailable in private browsing.
      }
    }
    const arrival = window.setTimeout(() => {
      delete root.dataset.arrival
    }, 1400)
    const hero = document.querySelector<HTMLElement>(".sk-hero__grid")
    const portrait = hero?.querySelector<HTMLElement>(".sk-portrait")
    if (!hero || !portrait) return () => clearTimeout(arrival)

    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    const fine = matchMedia("(hover: hover) and (pointer: fine)")
    let targetX = 0,
      targetY = 0,
      x = 0,
      y = 0,
      frame = 0
    const clamp = (value: number) => Math.max(-1, Math.min(1, value))

    function paint() {
      frame = 0
      x += (targetX - x) * 0.105
      y += (targetY - y) * 0.105
      portrait?.style.setProperty("--dx", x.toFixed(3))
      portrait?.style.setProperty("--dy", y.toFixed(3))
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002)
        frame = requestAnimationFrame(paint)
    }
    const aim = (a: number, b: number) => {
      targetX = clamp(a)
      targetY = clamp(b)
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType === "touch") return
      const box = portrait.getBoundingClientRect()
      aim(
        ((e.clientX - box.left) / box.width) * 2 - 1,
        ((e.clientY - box.top) / box.height) * 2 - 1,
      )
    }
    const leave = () => aim(0, 0)
    const scroll = () => {
      if (window.scrollY > hero.offsetHeight + hero.offsetTop) return
      portrait.style.setProperty(
        "--drift",
        Math.min(1, window.scrollY / hero.offsetHeight).toFixed(3),
      )
    }
    const stop = () => {
      window.removeEventListener("scroll", scroll)
      hero.removeEventListener("pointermove", move)
      hero.removeEventListener("pointerleave", leave)
      cancelAnimationFrame(frame)
      x = y = targetX = targetY = frame = 0
      for (const key of ["--dx", "--dy", "--drift"]) portrait.style.removeProperty(key)
    }
    const sync = () => {
      stop()
      if (!motion.matches) return
      hero.addEventListener("pointermove", move, { passive: true })
      hero.addEventListener("pointerleave", leave)
      window.addEventListener("scroll", scroll, { passive: true })
      scroll()
    }
    sync()
    motion.addEventListener("change", sync)
    return () => {
      stop()
      motion.removeEventListener("change", sync)
      clearTimeout(arrival)
    }
  }, [])
  return null
}
