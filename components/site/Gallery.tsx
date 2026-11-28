"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { Reveal } from "./Reveal"
import type { Photo } from "@/lib/gallery"

/**
 * Photos hang in a wide arc and drift gently. Move the pointer and each one shifts by its depth, so the arc feels
 * like a room you are looking into. Click a photo for the viewer (arrow keys move, Esc closes). "Grid" lays every
 * photo out plainly, and phones start there because there is no pointer to move.
 */
export function Gallery({ photos }: { photos: Photo[] }) {
  const [view, setView] = useState<"arc" | "grid">("arc")
  const [open, setOpen] = useState<number | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    if (window.matchMedia("(max-width: 760px)").matches || !window.matchMedia("(hover: hover)").matches) setView("grid")
  }, [])

  // The pointer sets a target; a short loop eases the stage toward it, so cards drift instead of jumping
  // and a quick sweep of the mouse cannot make them jitter under the cursor.
  const target = useRef({ x: 0, y: 0 })
  const cur = useRef({ x: 0, y: 0 })
  const raf = useRef(0)
  const ease = useCallback(() => {
    const el = stage.current
    if (!el) { raf.current = 0; return }
    cur.current.x += (target.current.x - cur.current.x) * 0.07
    cur.current.y += (target.current.y - cur.current.y) * 0.07
    el.style.setProperty("--mx", cur.current.x.toFixed(4))
    el.style.setProperty("--my", cur.current.y.toFixed(4))
    const still = Math.abs(target.current.x - cur.current.x) < 0.002 && Math.abs(target.current.y - cur.current.y) < 0.002
    raf.current = still ? 0 : requestAnimationFrame(ease)
  }, [])
  const kick = () => { if (!raf.current) raf.current = requestAnimationFrame(ease) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return
    const r = e.currentTarget.getBoundingClientRect()
    target.current.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
    target.current.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
    kick()
  }
  const onLeave = () => { target.current.x = 0; target.current.y = 0; kick() }

  const show = (i: number, el?: HTMLElement) => { if (el) opener.current = el; setOpen(i) }
  const close = useCallback(() => { setOpen(null); opener.current?.focus() }, [])
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length])

  useEffect(() => {
    if (open === null) return
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      else if (e.key === "ArrowRight") step(1)
      else if (e.key === "ArrowLeft") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, close, step])

  if (photos.length === 0) return null

  // Arc layout: rows of up to 7 photos, each row a wider, lower, smaller arc than the one before.
  const PER = 7
  const rows = Math.ceil(photos.length / PER)
  const placed = photos.map((p, i) => {
    const row = Math.floor(i / PER)
    const inRow = Math.min(PER, photos.length - row * PER)
    const k = i % PER
    const t = inRow === 1 ? 0.5 : k / (inRow - 1)
    const ang = (-62 + t * 124) * (Math.PI / 180)
    const reach = 40 - row * 3
    const x = 50 + Math.sin(ang) * reach
    const y = 34 + row * 28 - Math.cos(ang) * 20 + 20
    const depth = Math.max(0.25, 1 - row * 0.28)
    return { p, i, x, y, depth, rot: (t - 0.5) * 16, size: 150 + depth * 80 }
  })
  const stageH = 200 + rows * 260

  return (
    <section className="gl-gal" id="gallery" aria-labelledby="gallery-title">
      <div className="sk-wrap">
        <Reveal>
          <div className="sk-head">
            <div>
              <p className="sk-eyebrow">Moments</p>
              <h2 className="sk-h2" id="gallery-title">Outside the code</h2>
            </div>
            <div className="gl-gal__tools">
              <p className="sk-lede">Friends, campus, trips and things I like. Move your cursor through them, or click one to look closer.</p>
              <div className="gl-gal__switch" role="group" aria-label="Gallery layout">
                {(["arc", "grid"] as const).map((v) => (
                  <button key={v} type="button" className="gl-gal__sw gl-magnet" aria-pressed={view === v} onClick={() => setView(v)}>
                    {v === "arc" ? "Float" : "Grid"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {view === "arc" ? (
          <div className="gl-gal__stage" ref={stage} style={{ height: stageH }} onPointerMove={onMove} onPointerLeave={onLeave}>
            {placed.map(({ p, i, x, y, depth, rot, size }) => (
              <button
                key={p.src}
                type="button"
                className="gl-gal__card"
                aria-label={`Open photo: ${p.caption}`}
                onClick={(e) => show(i, e.currentTarget)}
                style={{ ["--x" as string]: `${x}%`, ["--y" as string]: `${y}%`, ["--d" as string]: depth, ["--r" as string]: `${rot}deg`, width: size, zIndex: Math.round(depth * 10), ["--fd" as string]: `${5 + (i % 5)}s`, ["--fo" as string]: `${-(i * 0.9)}s` } as CSSProperties}
              >
                <span className="gl-gal__frame">
                  <img src={p.src} alt={p.caption} loading="lazy" decoding="async" draggable={false} />
                </span>
                <span className="gl-gal__cap">{p.caption}</span>
              </button>
            ))}
          </div>
        ) : (
          <ul className="gl-gal__grid">
            {photos.map((p, i) => (
              <li key={p.src}>
                <button type="button" className="gl-gal__tile gl-magnet" aria-label={`Open photo: ${p.caption}`} onClick={(e) => show(i, e.currentTarget)}>
                  <img src={p.src} alt={p.caption} loading="lazy" decoding="async" />
                  <span>{p.caption}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {open !== null ? (
        <div className="gl-gal__view" role="dialog" aria-modal="true" aria-label={photos[open].caption} data-lenis-prevent onClick={close}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => { const x0 = touchX.current; touchX.current = null; if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1) }}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={photos[open].src} alt={photos[open].caption} />
            <figcaption>{photos[open].caption} <em>{open + 1} / {photos.length}</em></figcaption>
          </figure>
          <button type="button" className="gl-gal__x gl-btn" ref={closeBtn} onClick={close} aria-label="Close viewer">Close</button>
          {photos.length > 1 ? (
            <>
              <button type="button" className="gl-gal__nav gl-gal__nav--prev gl-btn" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="Previous photo">←</button>
              <button type="button" className="gl-gal__nav gl-gal__nav--next gl-btn" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="Next photo">→</button>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
