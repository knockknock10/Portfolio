"use client"

import { useState } from "react"
import type { Photo } from "@/lib/gallery"

const frames = [
  ["lea.jpg", "At my desk", "A laptop showing code beside a monitor with a paper open"],
  ["gdg.jpg", "With friends", "Group photo on the lawn at a developer event"],
  ["patna.jpg", "After dark", "City lights seen from an airplane window"],
]

export function PortraitBook({ photos, portrait }: { photos: Photo[]; portrait: string }) {
  const [active, setActive] = useState(0)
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
    <figure className="sk-portrait album" data-tilt aria-label="My photographs">
      <div className="sk-portrait__shape" aria-hidden="true" />
      <div className="sk-portrait__photo">
        {pictures.map(({ src, alt }, i) => (
          <img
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
        <span className="album-note" aria-live="polite">
          {current.label}
        </span>
        {pictures.length > 1 && (
          <div className="album-strip" role="group" aria-label="Choose photograph">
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
