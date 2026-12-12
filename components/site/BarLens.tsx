"use client"

import { useEffect, useRef } from "react"

// Map distance from the rounded rim to an inward sampling offset. The centre
// stays neutral so only the outer edge of the backdrop acts like a lens.
export function BarLens() {
  const map = useRef<SVGFEImageElement>(null)
  useEffect(() => {
    const image = map.current!
    const bar = image.closest("svg")!.parentElement!
    if (!/Chrome\//.test(navigator.userAgent) || !CSS.supports("backdrop-filter", "url(#bar-lens)"))
      return
    const surface = document.createElement("canvas")
    const ctx = surface.getContext("2d")
    if (!ctx) return
    const resize = new ResizeObserver(() => {
      const w = (surface.width = bar.offsetWidth)
      const h = (surface.height = bar.offsetHeight)
      if (!w || !h) return
      const pixels = ctx.createImageData(w, h)
      const radius = h / 2
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x - Math.max(radius, Math.min(w - radius, x))
          const dy = y - radius
          const distance = Math.hypot(dx, dy)
          const depth = Math.max(0, 1 - (radius - distance) / 10)
          const scale = (125 * depth ** 2) / Math.max(1, distance)
          const i = 4 * (y * w + x)
          pixels.data[i] = 128 - dx * scale
          pixels.data[i + 1] = 128 - dy * scale
          pixels.data[i + 3] = 255
        }
      }
      ctx.putImageData(pixels, 0, 0)
      image.setAttribute("href", surface.toDataURL())
      bar.style.setProperty("--rim-filter", "url(#bar-lens)")
    })
    resize.observe(bar)
    return () => {
      resize.disconnect()
      bar.style.removeProperty("--rim-filter")
    }
  }, [])
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <filter
          id="bar-lens"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage ref={map} width="100%" height="100%" preserveAspectRatio="none" result="edge" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="edge"
            scale="32"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}
