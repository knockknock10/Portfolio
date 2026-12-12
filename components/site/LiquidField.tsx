"use client"

import { useEffect, useRef } from "react"
import { publicUrl } from "@/lib/public-url"

const texture = publicUrl("/images/tide.webp")

export function LiquidField() {
  return (
    <div className="lq-field" aria-hidden="true">
      <img src={texture} alt="" fetchPriority="high" />
    </div>
  )
}

// One triangle covers the viewport. UVs run from the top left, like pointer coordinates.
const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(2.*p-1., 0., 1.);
  uv = vec2(p.x, 1.-p.y);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D tide;
uniform float clock, aspect;
uniform vec2 pointer;
uniform vec3 drop;
out vec4 color;
void main(){
  vec2 stretch = vec2(aspect,1.);
  vec2 d = (uv-pointer)*stretch;
  vec2 wake = (uv-drop.xy)*stretch;
  float r = length(wake);
  float wave = r - drop.z*.44;
  float ring = sin(wave*85.)*exp(-wave*wave*95.-drop.z*1.7);
  vec2 bend = vec2(sin(uv.y*7.+clock*.53+uv.x*3.), cos(uv.x*6.-clock*.41+uv.y*5.));
  bend += .6*vec2(cos(uv.x*4.-clock*.33),sin(uv.y*7.+clock*.47));
  vec2 flow = bend*.014 - .22*d*exp(-dot(d,d)*19.)/stretch;
  flow += .042*ring*wake/(.02+r)/stretch;
  vec2 p = .035+.93*uv+flow;
  vec3 glass = texture(tide,p).rgb;
  glass.r = texture(tide,p+flow*.055).r;
  glass.b = texture(tide,p-flow*.055).b;
  color = vec4(glass + .15*max(0.,ring),1.);
}`

function runTide(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false })
  const program = gl?.createProgram()
  if (!gl || !program) return
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const map = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, map)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  const clock = gl.getUniformLocation(program, "clock")
  const aspect = gl.getUniformLocation(program, "aspect")
  const pointer = gl.getUniformLocation(program, "pointer")
  const drop = gl.getUniformLocation(program, "drop")
  const hero = canvas.parentElement!
  let x = 0.6,
    y = 0.4,
    tx = x,
    ty = y,
    sx = 0,
    sy = 0,
    start = -5000
  let frame = 0,
    last = 0,
    visible = false,
    time = 0
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    tx = (event.clientX - box.left) / box.width
    ty = (event.clientY - box.top) / box.height
    if (event.type === "pointerdown") {
      sx = tx
      sy = ty
      start = performance.now()
    }
  }
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    if (now - last < 32) return
    time += Math.min(60, now - last) * 0.001
    last = now
    x += (tx - x) * 0.14
    y += (ty - y) * 0.14
    gl.uniform2f(pointer, x, y)
    gl.uniform3f(drop, sx, sy, Math.min(5, (now - start) * 0.001))
    gl.uniform1f(clock, time)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    canvas.hidden = false
  }
  const sync = () => {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !gl.isContextLost()) frame = requestAnimationFrame(draw)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(hero)
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width || !height) return
    const scale = Math.min(devicePixelRatio, 1.6, Math.sqrt(1700000 / (width * height)))
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(aspect, width / height)
  })
  resize.observe(hero)
  const lost = () => {
    canvas.hidden = true
    cancelAnimationFrame(frame)
  }
  canvas.addEventListener("webglcontextlost", lost)
  hero.addEventListener("pointermove", move, { passive: true })
  hero.addEventListener("pointerdown", move, { passive: true })
  document.addEventListener("visibilitychange", sync)
  return () => {
    lost()
    observer.disconnect()
    resize.disconnect()
    canvas.removeEventListener("webglcontextlost", lost)
    hero.removeEventListener("pointermove", move)
    hero.removeEventListener("pointerdown", move)
    document.removeEventListener("visibilitychange", sync)
    gl.deleteTexture(map)
    gl.deleteProgram(program)
  }
}

export function Tide() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const still = image.current!
    const layer = canvas.current!
    const reduce = matchMedia(
      "(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce)",
    )
    let stop: (() => void) | undefined
    const update = () => {
      stop?.()
      stop = undefined
      if (!reduce.matches && still.naturalWidth) stop = runTide(layer, still)
    }
    if (still.complete) update()
    else still.addEventListener("load", update)
    reduce.addEventListener("change", update)
    return () => {
      stop?.()
      reduce.removeEventListener("change", update)
      still.removeEventListener("load", update)
    }
  }, [])
  return (
    <>
      <img className="tide" ref={image} src={texture} fetchPriority="high" alt="" />
      <canvas className="tide" ref={canvas} aria-hidden="true" hidden />
    </>
  )
}
