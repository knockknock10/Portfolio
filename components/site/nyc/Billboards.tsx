"use client"

import { useEffect, useRef } from "react"
import { publicUrl } from "@/lib/public-url"
import { projects } from "../Work"
import { clamp, frame, project, screens, width, height, Point } from "./camera"
import styles from "./TimesSquare.module.css"

const artwork = [
  <svg key="a" viewBox="0 0 300 400">
    <g fill="#fcffdf">
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          transform={"translate(0 " + i * 24 + ")"}
          d="M-8 110 150 12 308 110V126L150 28 -8 126Z"
          opacity={1 - i * 0.115}
        />
      ))}
    </g>
    <text x="17" y="335" fontSize="98">
      Aevor
    </text>
    <text x="22" y="375" fontSize="22">
      ISSUE TO PULL REQUEST
    </text>
  </svg>,
  <svg key="c" viewBox="0 0 300 220">
    <path d="M127 34v79m0-11q0-36 48-41V34" fill="none" stroke="currentColor" strokeWidth="9" />
    <circle cx="127" cy="34" r="12" />
    <circle cx="127" cy="110" r="12" />
    <circle cx="175" cy="34" r="12" />
    <text x="12" y="183" fontSize="55" textLength="276" lengthAdjust="spacingAndGlyphs">
      CommitHub
    </text>
  </svg>,
  <svg key="w" viewBox="0 0 300 210">
    <path d="M115 44l23 51 20-51 19 51 23-51" fill="none" stroke="currentColor" strokeWidth="14" />
    <text x="19" y="174" fontSize="58">
      Wandera
    </text>
  </svg>,
  <svg key="n" viewBox="0 0 300 460">
    {Array.from({ length: 9 }, (_, i) => (
      <ellipse
        key={i}
        cx="150"
        cy="178"
        rx="112"
        ry="50"
        transform={"rotate(" + i * 20 + " 150 178)"}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
    ))}
    <text x="18" y="393" fontSize="58">
      NovaFest
    </text>
  </svg>,
  <svg key="g" viewBox="0 0 300 420">
    <path
      d="m150 34 110 55v113l-110 59-110-59V89zm0 0v227M40 89l220 113m0-113L40 202"
      fill="none"
      stroke="currentColor"
      strokeWidth="9"
    />
    <text x="12" y="330" fontSize="43" textLength="276" lengthAdjust="spacingAndGlyphs">
      Convergence
    </text>
    <text x="13" y="389" fontSize="58">
      Guard
    </text>
  </svg>,
]

export function Billboards({ open }: { open: (i: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = wrap.current!,
      still = image.current!,
      surface = canvas.current!,
      track = el.closest("section")!
    const targets = Array.from(el.querySelectorAll("button"))
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    let camera: ReturnType<typeof import("./street").createStreet> | undefined
    let alive = true,
      raf = 0
    function draw() {
      raf = 0
      const rect = track.getBoundingClientRect(),
        w = el.clientWidth,
        h = el.clientHeight
      if (!w || !h || rect.bottom < 0 || rect.top > innerHeight) return
      const progress = media.matches ? 0.5 : clamp(-rect.top / Math.max(1, rect.height - h))
      const { zoom, pan, offset } = frame(w, h, progress)
      const left = (w - width * zoom) / 2 + pan
      still.style.transform = "translate3d(" + left + "px," + offset + "px,0) scale(" + zoom + ")"
      const useCamera = camera && !media.matches
      const corners = useCamera
        ? camera!.draw(w, h, progress)
        : screens.map((quad) => quad.map(([x, y]) => [left + x * zoom, offset + y * zoom] as Point))
      surface.style.visibility = useCamera ? "visible" : "hidden"
      targets.forEach((button, i) => {
        button.style.transform = project(corners[i], 300, Number(button.dataset.height))
        button.style.visibility =
          corners[i].every((p) => p[0] < 0) || corners[i].every((p) => p[0] > w)
            ? "hidden"
            : "visible"
      })
    }
    function update() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const fallback = () => {
      camera?.dispose()
      camera = undefined
      update()
    }
    if (!media.matches) {
      Promise.all([import("./street"), still.decode()])
        .then(([{ createStreet }]) => {
          if (!alive) return
          camera = createStreet(surface, still)
          update()
        })
        .catch(fallback)
    }
    const size = new ResizeObserver(update)
    size.observe(el)
    media.addEventListener("change", update)
    window.addEventListener("scroll", update, { passive: true })
    surface.addEventListener("webglcontextlost", fallback)
    draw()
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      size.disconnect()
      surface.removeEventListener("webglcontextlost", fallback)
      window.removeEventListener("scroll", update)
      media.removeEventListener("change", update)
      camera?.dispose()
    }
  }, [])
  return (
    <div className={styles.square} ref={wrap}>
      <img
        ref={image}
        alt=""
        width={width}
        height={height}
        src={publicUrl("/images/duffy-square.webp")}
      />
      <canvas aria-hidden="true" ref={canvas} />
      {artwork.map((ad, i) => {
        const h = [400, 220, 210, 460, 420][i]
        return (
          <button
            type="button"
            key={i}
            aria-label={"Open " + projects[i].title}
            data-height={h}
            style={{ height: h }}
            onClick={() => open(i)}
          >
            {ad}
          </button>
        )
      })}
    </div>
  )
}
