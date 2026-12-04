"use client"

import { useEffect } from "react"

/**
 * Heading scramble. When a section heading first scrolls into view its letters shuffle and settle left to right.
 * Runs once per heading, only on plain-text headings, and is skipped for reduced motion. The height is held while it
 * runs so nothing around it moves, and screen readers keep the real text through aria-label.
 */
export function Scramble() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return
    const heads = Array.from(document.querySelectorAll<HTMLElement>(".sk-h2, .sk-contact__title"))
    const textNodes = (el: HTMLElement) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const out: Text[] = []
      while (w.nextNode()) { const n = w.currentNode as Text; if ((n.nodeValue ?? "").trim()) out.push(n) }
      return out
    }
    const timers: number[] = []
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          const el = e.target as HTMLElement
          const nodes = textNodes(el)
          const originals = nodes.map((n) => n.nodeValue ?? "")
          const full = originals.join("")
          const pool = full.replace(/[^A-Za-z]/g, "") || "abcdefghijklmnopqrstuvwxyz"
          el.setAttribute("aria-label", el.textContent ?? full)
          el.style.minHeight = `${el.offsetHeight}px`
          const start = performance.now()
          const total = 680
          const count = full.length
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / total)
            const settled = Math.floor(t * count)
            let seen = 0
            nodes.forEach((n, k) => {
              const src = originals[k]
              let out = ""
              for (let i = 0; i < src.length; i++) {
                const c = src[i]
                out += seen + i < settled || !/[A-Za-z]/.test(c) ? c : pool[Math.floor(Math.random() * pool.length)]
              }
              seen += src.length
              n.nodeValue = out
            })
            if (t < 1) timers.push(requestAnimationFrame(step))
            else { nodes.forEach((n, k) => { n.nodeValue = originals[k] }); el.style.minHeight = "" }
          }
          timers.push(requestAnimationFrame(step))
        }
      },
      { threshold: 0.6 },
    )
    heads.forEach((h) => io.observe(h))
    return () => { io.disconnect(); timers.forEach(cancelAnimationFrame) }
  }, [])
  return null
}
