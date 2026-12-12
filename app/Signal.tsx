"use client"

import { useEffect, useRef, useState } from "react"

const names = ["Trefoil", "Orbit", "Interference"]

// Sweep ribbed cross-sections along a closed parametric curve.
// The tangent determines each disc's projected ellipse.
function draw(canvas: HTMLCanvasElement, mode: number, spin: number) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const { sin, cos, PI } = Math
  const point = (t: number) => {
    const r =
      mode === 0
        ? 2.1 + 0.95 * cos(3 * t)
        : mode === 1
          ? 2.3 + 0.42 * cos(5 * t)
          : 2 + 0.95 * cos(4 * t)
    const angle = (mode === 0 ? 2 : 1) * t + spin + 0.33
    const z = mode === 0 ? sin(3 * t) : mode === 1 ? 1.7 * sin(2 * t) : 1.2 * sin(4 * t)
    const y = r * sin(angle)
    const tilt = mode === 1 ? 0.87 : 0.36
    return { x: r * cos(angle), y: y * cos(tilt) - z * sin(tilt), z: y * sin(tilt) + z * cos(tilt) }
  }
  const count = mode === 0 ? 420 : 320
  const rings = Array.from({ length: count }, (_, i) => {
    const t = (2 * PI * i) / count
    const p = point(t),
      q = point(t + 0.001)
    const dx = q.x - p.x,
      dy = q.y - p.y,
      dz = q.z - p.z
    const radius = 0.84 + 0.13 * cos(t * 3 + 0.5) + 0.06 * p.z
    return { ...p, radius, angle: Math.atan2(dy, dx), ratio: Math.abs(dz) / Math.hypot(dx, dy, dz) }
  }).sort((a, b) => a.z - b.z)
  const xs = rings.map((p) => p.x),
    ys = rings.map((p) => p.y)
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys)
  const scale = Math.min(canvas.width / (right - left + 2.2), canvas.height / (bottom - top + 2.2))
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.scale(scale, scale)
  ctx.translate(-(left + right) / 2, -(top + bottom) / 2)
  for (const p of rings) {
    const light = Math.min(1, Math.max(0, (p.z + 1.6) / 3))
    const gradient = ctx.createLinearGradient(p.x - 0.5, p.y - 0.81, p.x + 0.5, p.y + 0.81)
    gradient.addColorStop(0, `rgb(255,${95 + 75 * light},${50 + 65 * light})`)
    gradient.addColorStop(0.4, `rgb(${185 + 70 * light},${30 + 45 * light},8)`)
    gradient.addColorStop(1, `rgb(${64 + 170 * light},${10 + 35 * light},5)`)
    ctx.beginPath()
    ctx.ellipse(p.x, p.y, p.radius * p.ratio + 0.045, p.radius, p.angle, 0, 2 * PI)
    ctx.fillStyle = gradient
    ctx.fill()
    ctx.lineWidth = 0.014
    ctx.strokeStyle = "rgba(58,12,2,.74)"
    ctx.stroke()
  }
}

export function Signal() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const turn = useRef(0.1)
  const start = useRef<number | null>(null)
  const [mode, setMode] = useState(0)
  useEffect(() => {
    const node = canvas.current!
    let frame = 0
    function paint() {
      draw(node, mode, turn.current)
    }
    function move(e: PointerEvent) {
      if (start.current === null) return
      turn.current += (e.clientX - start.current) * 0.009
      start.current = e.clientX
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(paint)
    }
    paint()
    node.addEventListener("pointermove", move)
    return () => {
      node.removeEventListener("pointermove", move)
      cancelAnimationFrame(frame)
    }
  }, [mode])
  return (
    <figure className="sculpture">
      <div className="plate">
        <canvas
          width="1320"
          height="1180"
          ref={canvas}
          aria-label="Rotatable sculpture of a coiled signal"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            start.current = e.clientX
          }}
          onLostPointerCapture={() => (start.current = null)}
        />
      </div>
      <figcaption>
        <span aria-live="polite">
          Fig. 0{mode + 1} &nbsp; / &nbsp; {names[mode]}
        </span>
        <button
          onClick={() => {
            turn.current += 0.42
            draw(canvas.current!, mode, turn.current)
          }}
          aria-label="Rotate sculpture"
        >
          ↻ <span>Rotate</span>
        </button>
        <button onClick={() => setMode((mode + 1) % names.length)} aria-label="Next sculpture">
          Next →
        </button>
      </figcaption>
    </figure>
  )
}
