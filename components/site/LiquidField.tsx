"use client"

import { useEffect, useRef } from "react"
import { createSurface } from "./surface"
import { publicUrl } from "@/lib/public-url"

const texture = publicUrl("/images/tide.webp")

export function LiquidField() {
  return <div className="lq-field" aria-hidden="true" />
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
uniform sampler2D tide, surfaceMap;
uniform float clock;
uniform vec2 pointer;
out vec4 color;
void main(){
  vec2 slope = texture(surfaceMap,uv).rg-vec2(128./255.);
  vec3 normal = normalize(vec3(slope*1.9,1.));
  vec2 delta = (pointer-uv)*vec2(1.78,1.);
  vec3 light = normalize(vec3(delta, .32));
  vec3 halfVector = normalize(light+vec3(.0,.0,1.));
  float shine = pow(max(0.,dot(normal,halfVector)),44.);
  float pool = smoothstep(.735,.85,uv.y);
  float distanceToBase=length((uv-vec2(.697,.83))*vec2(1.,3.8));
  float swell = sin(distanceToBase*83.-clock*3.)*exp(-distanceToBase*2.8);
  vec2 refraction=normal.xy*vec2(.042,.068);
  refraction.y+=pool*.014*swell;
  vec2 p=uv+refraction;
  vec3 glass=texture(tide,p).rgb;
  glass.r=texture(tide,p+.045*refraction).r;
  glass.b=texture(tide,p-.045*refraction).b;
  float rim=smoothstep(.15,.75,glass.g);
  float sweep=.5+.5*sin(clock*1.55+uv.x*11.-uv.y*8.);
  vec3 gold=vec3(1.,.78,.54);
  glass*=.96+.09*sweep+.22*normal.x;
  glass+=gold*(.34*shine*rim+.07*shine+.12*rim*sweep*sweep+.035*swell*pool);
  glass+=gold*min(.18,1.4*dot(slope,slope));
  color=vec4(glass,1.);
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
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, map)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  const surface = createSurface()
  const waves = gl.createTexture()
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, waves)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RG8,
    surface.width,
    surface.height,
    0,
    gl.RG,
    gl.UNSIGNED_BYTE,
    null,
  )
  gl.uniform1i(gl.getUniformLocation(program, "surfaceMap"), 1)
  const clock = gl.getUniformLocation(program, "clock")
  const pointer = gl.getUniformLocation(program, "pointer")
  const hero = canvas.parentElement!
  let x = 0.7,
    y = 0.35,
    tx = x,
    ty = y
  let impulse = 0,
    nextDrop = 0.4
  let frame = 0,
    last = 0,
    visible = false,
    time = 0
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    const u = (event.clientX - box.left) / box.width
    const v = (event.clientY - box.top) / box.height
    const distance = Math.hypot(u - tx, v - ty)
    tx = u
    ty = v
    impulse = Math.max(impulse, event.type === "pointerdown" ? 1.45 : Math.min(0.22, distance * 6))
  }
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    if (now - last < 32) return
    time += Math.min(60, now - last) * 0.001
    last = now
    x += (tx - x) * 0.18
    y += (ty - y) * 0.18
    if (impulse > 0) {
      surface.disturb(tx, ty, impulse)
      impulse = 0
    }
    if (time > nextDrop) {
      surface.disturb(0.69 + 0.12 * Math.sin(time * 3), 0.83, 0.54)
      nextDrop = time + 2.7
    }
    surface.step()
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      surface.width,
      surface.height,
      gl.RG,
      gl.UNSIGNED_BYTE,
      surface.step(),
    )
    gl.uniform2f(pointer, x, y)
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
    gl.deleteTexture(waves)
    gl.deleteTexture(map)
    gl.deleteProgram(program)
  }
}

export function Tide({ paused = false }: { paused?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (paused) return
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
  }, [paused])
  return (
    <div className="tide-stage" aria-hidden="true">
      <img className="tide" ref={image} src={texture} fetchPriority="high" alt="" />
      <canvas className="tide" ref={canvas} aria-hidden="true" hidden />
    </div>
  )
}
