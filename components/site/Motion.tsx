"use client"

import { useEffect, useRef } from "react"

/**
 * Pointer ring + scroll-velocity feel.
 * - A thin ring trails the pointer with a little lag, grows over anything
 *   clickable and shrinks while pressed. The real cursor is left alone.
 * - Section heads drift slightly against the scroll (parallax), and the
 *   horizontal marquee leans into the scroll speed via --vel.
 * Everything is off for touch screens and for prefers-reduced-motion.
 */
export function Motion() {
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine || calm) return

    const root = document.documentElement
    const el = ring.current
    let tx = -100, ty = -100, x = -100, y = -100
    let scale = 1, target = 1
    let raf = 0
    let lastY = window.scrollY, vel = 0
    const heads = Array.from(document.querySelectorAll<HTMLElement>(".sk-head"))

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      root.classList.add("gl-cur-on")
      const t = e.target as Element | null
      const hit = t?.closest("a, button, summary, [role=button], [data-tilt], .gl-cert__preview")
      const text = t?.closest("input, textarea, select")
      target = text ? 0 : hit ? 1.9 : 1
      el?.classList.toggle("is-link", !!hit && !text)
    }
    // Buttons and cards are pulled toward the pointer when it comes near, then settle back.
    let pulled: HTMLElement[] = []
    let mx = 0, my = 0, pullRaf = 0
    const pull = () => {
      pullRaf = 0
      const next: HTMLElement[] = []
      document.querySelectorAll<HTMLElement>(".gl-btn, .gl-magnet").forEach((b) => {
        const r = b.getBoundingClientRect()
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return
        // Measure from the resting position (current pull removed) so the pull cannot feed back into itself.
        const cs = getComputedStyle(b).translate
        const parts = cs && cs !== "none" ? cs.split(" ").map((v) => parseFloat(v) || 0) : [0, 0]
        const off = [parts[0] ?? 0, parts[1] ?? 0]
        const cx = r.left + r.width / 2 - off[0], cy = r.top + r.height / 2 - off[1]
        const dx = mx - cx, dy = my - cy
        const reach = Math.max(r.width, r.height) * 0.5 + 110
        const dist = Math.hypot(dx, dy)
        if (dist < reach) {
          const k = (1 - dist / reach) ** 1.2
          const big = 0.22
          const tx = Math.max(-12, Math.min(12, dx * big * k)), ty = Math.max(-10, Math.min(10, dy * big * k))
          b.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`
          next.push(b)
        } else if (b.style.translate) {
          b.style.translate = ""
        }
      })
      pulled = next
    }
    let tilted: HTMLElement | null = null
    const TILT = ".gl-pane, .gl-cert, .sk-fact, .gl-experience-item, .gl-term, .sk-panel"
    const onLight = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      mx = e.clientX; my = e.clientY
      const card = (e.target as Element | null)?.closest<HTMLElement>(TILT) ?? null
      if (tilted && tilted !== card) { tilted.style.setProperty("--trx", "0deg"); tilted.style.setProperty("--try", "0deg") }
      tilted = card
      if (card && card.getBoundingClientRect().width < 1000) {
        const r = card.getBoundingClientRect()
        const nx = Math.min(0.92, Math.max(0.08, (e.clientX - r.left) / r.width)), ny = Math.min(0.92, Math.max(0.08, (e.clientY - r.top) / r.height))
        card.style.setProperty("--trx", `${((0.5 - ny) * 4).toFixed(2)}deg`)
        card.style.setProperty("--try", `${((nx - 0.5) * 5).toFixed(2)}deg`)
      }
      if (!pullRaf) pullRaf = requestAnimationFrame(pull)
    }
    const onDown = () => { target *= 0.7 }
    const onUp = () => { target = el?.classList.contains("is-link") ? 1.9 : 1 }
    const onLeave = () => {
      root.classList.remove("gl-cur-on")
      pulled.forEach((b) => { b.style.translate = "" }); pulled = []
      if (tilted) { tilted.style.setProperty("--trx", "0deg"); tilted.style.setProperty("--try", "0deg"); tilted = null }
    }

    const field = document.querySelector<HTMLElement>(".lq-field")
    let fx = 0, fy = 0
    const tick = () => {
      const lagX = tx - x
      const lagY = ty - y
      x += lagX * 0.2
      y += lagY * 0.2
      scale += (target - scale) * 0.18
      // The droplet stretches along its direction of travel, like a bead of water being dragged.
      const speed = Math.min(Math.hypot(lagX, lagY), 70)
      const angle = Math.atan2(lagY, lagX)
      const sx = scale * (1 + speed / 60)
      const sy = scale * (1 - speed / 200)
      if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(3)}rad) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`
      // The coloured shapes behind the glass lean toward the pointer.
      if (field) {
        fx += ((x / window.innerWidth - 0.5) * 2 - fx) * 0.06
        fy += ((y / window.innerHeight - 0.5) * 2 - fy) * 0.06
        field.style.setProperty("--px", fx.toFixed(4))
        field.style.setProperty("--py", fy.toFixed(4))
      }

      const dy = window.scrollY - lastY
      lastY = window.scrollY
      vel += (dy - vel) * 0.12
      // --vel on <html> re-styled the entire page every frame and only fed a tilt that made glass shimmer. Kept, switched off.
      // root.style.setProperty("--vel", Math.max(-40, Math.min(40, vel)).toFixed(2))

      const vh = window.innerHeight
      for (const h of heads) {
        const r = h.getBoundingClientRect()
        if (r.bottom < -80 || r.top > vh + 80) continue
        const off = (r.top + r.height / 2 - vh / 2) / vh
        h.style.translate = `0 ${(off * -22).toFixed(1)}px`
      }
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointermove", onLight, { passive: true })
    window.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    document.documentElement.addEventListener("pointerleave", onLeave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointermove", onLight)
      pulled.forEach((b) => { b.style.translate = "" })
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      heads.forEach((h) => { h.style.translate = "" })
      root.classList.remove("gl-cur-on")
    }
  }, [])

  return <div ref={ring} className="gl-ring-cur" aria-hidden="true" />
}
