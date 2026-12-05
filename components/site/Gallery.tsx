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

  // The wall: up to three rows, photos dealt out round-robin so every row mixes. Each row slides slowly (opposite
  // ways), is repeated until it is wider than the screen, and its first half is repeated exactly so the loop never jumps.
  const rowCount = photos.length >= 12 ? 3 : photos.length >= 5 ? 2 : 1
  const rows = Array.from({ length: rowCount }, (_, r) => photos.map((p, i) => ({ p, i })).filter(({ i }) => i % rowCount === r))
  const halves = rows.map((items) => {
    const reps = Math.max(1, Math.ceil(9 / items.length))
    return Array.from({ length: reps }, () => items).flat()
  })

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
              {/* Previous copy kept: it said the wall leans toward your cursor, which does not apply on touch screens. */}
              <p className="sk-lede">Friends, campus, trips and things I like. On a computer the wall drifts on its own and leans toward your pointer; on a phone it is a grid. Tap or click any photo to look closer.</p>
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
          <div className="gl-gal__stage" ref={stage} onPointerMove={onMove} onPointerLeave={onLeave}>
            <div className="gl-gal__wall">
              {halves.map((half, r) => (
                <div className="gl-gal__row" key={r} data-dir={r % 2 ? "back" : "fwd"} style={{ ["--n" as string]: half.length, ["--r" as string]: r } as CSSProperties}>
                  <div className="gl-gal__track">
                    {[0, 1].map((copy) =>
                      half.map(({ p, i }, k) => (
                        <button
                          key={`${copy}-${k}`}
                          type="button"
                          className="gl-gal__card"
                          aria-label={`Open photo: ${p.caption}`}
                          aria-hidden={copy === 1 ? true : undefined}
                          tabIndex={copy === 1 ? -1 : undefined}
                          onClick={(e) => show(i, e.currentTarget)}
                        >
                          <span className="gl-gal__frame">
                            <img src={p.thumb} alt="" loading="lazy" decoding="async" draggable={false} />
                          </span>
                          {p.caption && p.caption !== "Photo" ? <span className="gl-gal__cap">{p.caption}</span> : null}
                        </button>
                      )),
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ul className="gl-gal__grid">
            {photos.map((p, i) => (
              <li key={p.src}>
                <button type="button" className="gl-gal__tile gl-magnet" aria-label={`Open photo: ${p.caption}`} onClick={(e) => show(i, e.currentTarget)}>
                  <img src={p.thumb} alt="" loading="lazy" decoding="async" />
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
