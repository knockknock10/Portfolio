"use client"

import { useRef, useState, type CSSProperties } from "react"
import styles from "./Hero.module.css"
import type { Photo } from "@/lib/gallery"

const frames = [
  ["lea.jpg", "At my desk", "A laptop showing code beside a monitor with a paper open"],
  ["gdg.jpg", "With friends", "Group photo on the lawn at a developer event"],
  ["patna.jpg", "After dark", "City lights seen from an airplane window"],
]

export function PortraitBook({ photos, portrait }: { photos: Photo[]; portrait: string }) {
  const [active, setActive] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const pictures = [
    {
      src: portrait,
      thumb: portrait,
      label: "On campus",
      alt: "Sanjeev Kumar on campus in Amaravati",
    },
  ]
  for (const [file, label, alt] of frames) {
    const photo = photos.find(
      (p) => p.src.endsWith("/" + file) || p.src.endsWith("/" + file + ".full.webp"),
    )
    if (photo) pictures.push({ ...photo, label, alt })
  }
  const current = pictures[active] ?? pictures[0]
  return (
    <figure className={styles.album} aria-label="My photographs">
      <div
        className={styles.photos}
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0) {
            event.currentTarget.setPointerCapture(event.pointerId)
            start.current = { x: event.clientX, y: event.clientY }
          }
        }}
        onPointerCancel={() => {
          start.current = null
        }}
        onPointerUp={(event) => {
          if (!event.isPrimary || !start.current) return
          const dx = event.clientX - start.current.x
          const dy = event.clientY - start.current.y
          start.current = null
          if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5)) {
            setActive((i) => (i - Math.sign(dx) + pictures.length) % pictures.length)
          }
        }}
      >
        {pictures.map(({ src, alt }, i) => (
          <img
            draggable={false}
            key={src}
            src={src}
            alt={alt}
            aria-hidden={i !== active}
            data-current={i === active}
            fetchPriority={i === 0 ? "high" : "low"}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      <figcaption>
        <span className={styles.caption} aria-live="polite" aria-atomic="true">
          <small>
            {String(active + 1).padStart(2, "0")} / {String(pictures.length).padStart(2, "0")}
          </small>
          {current.label}
        </span>
        {pictures.length > 1 && (
          <div
            className={`album-strip ${styles.strip}`}
            style={{ "--index": active } as CSSProperties}
            role="group"
            aria-label="Choose photograph"
          >
            {pictures.map((picture, i) => (
              <button
                type="button"
                key={picture.src}
                aria-pressed={active === i}
                aria-label={picture.label}
                onClick={() => setActive(i)}
              >
                <img src={picture.thumb} alt="" width="46" height="46" />
              </button>
            ))}
            <a href="#gallery" aria-label="See all photographs">
              ↗
            </a>
          </div>
        )}
      </figcaption>
    </figure>
  )
}
