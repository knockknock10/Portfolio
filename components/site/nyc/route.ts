// Metres. Broadway runs down -Z. Positive yaw looks towards the west wall.
export const stops = [
  { title: "Manhattan", action: "Start the walk" },
  { title: "Times Square", action: "Meet Sanjeev" },
  { title: "Sanjeev Kumar", action: "About me" },
  { title: "Aevor", action: "See the review path" },
  { title: "CommitHub", action: "Explore the project" },
  { title: "SemBind", action: "Read the findings" },
  { title: "Apache Camel K", action: "Try a rollback" },
  { title: "Contact", action: "Get in touch" },
  { title: "Duffy Square", action: "View portfolio" },
]

export const last = stops.length - 1
export const aerial =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/New_York_City%2C_night.jpg/1280px-New_York_City%2C_night.jpg"
export const square =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Times_Square%2C_NYC_at_night_-_August_2025.jpg/1280px-Times_Square%2C_NYC_at_night_-_August_2025.jpg"

// The screen bounds are measured in the 1774 × 887 facade atlas.
export const faces = {
  yellow: [0, 495, 21, 497, 466, 695],
  blue: [495, 839, 537, 182, 794, 696],
  red: [839, 1427, 858, 470, 1406, 684],
  cyan: [1427, 1774, 1477, 166, 1740, 694],
}
export type Face = keyof typeof faces
export const scale = 0.033
export const halfStreet = 13
export const blocks: {
  side: number
  distance: number
  face: Face
  stop: number
  primary: boolean
}[] = []
function block(side: number, start: number, plots: [Face, number, boolean?][]) {
  for (const [face, stop, primary = false] of plots) {
    const [l, r] = faces[face]
    const width = (r - l) * scale
    blocks.push({ side, distance: start + width / 2, face, stop, primary })
    start += width
  }
}
block(-1, 1, [
  ["yellow", 2, true],
  ["blue", 3, true],
  ["red", 4],
  ["cyan", 5],
  ["blue", 6, true],
  ["red", 7, true],
])
block(1, 1, [
  ["cyan", 5],
  ["blue", 3],
  ["red", 4, true],
  ["cyan", 5, true],
  ["yellow", 2],
  ["blue", 6],
  ["red", 7],
])

const route = blocks.filter((b) => b.primary).sort((a, b) => a.stop - b.stop)

const clamp = (x: number) => Math.max(0, Math.min(x, 1))
export function smooth(x: number) {
  const v = clamp(x)
  return v * v * (3 - 2 * v)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export function view(progress: number, aspect: number) {
  const t = Math.min(last, Math.max(0, progress))
  const portrait = clamp((1.25 - aspect) / 0.75)
  const walkFov = mix(62, 89, portrait)
  // Continuous eye-level walk. Keep more distance from wide screens on a phone.
  const frames = [
    [0, 1.7, 7, 0, 10, walkFov],
    ...route.map(({ face, distance, side }) => {
      const [, , l, top, r, bottom] = faces[face]
      const tall = bottom - top > r - l
      const x = -side * (tall ? 0.55 : 1.6 + portrait * 3.7)
      const lead = tall ? 8 : 9 + portrait * 1.5
      const across = halfStreet + Math.abs(x)
      const y = (887 - (top + bottom) / 2) * scale
      const yaw = (-side * Math.atan2(across, lead) * 180) / Math.PI
      const pitch = (Math.atan2(y - 1.7, Math.hypot(across, lead)) * 180) / Math.PI
      return [
        x,
        1.7,
        lead - distance,
        yaw,
        pitch - 1,
        tall ? mix(70, 77, portrait) : mix(55, 100, portrait) + Math.max(0, 0.45 - aspect) * 90,
      ]
    }),
    [0, 1.7, -81, 0, 19, mix(45, 60, portrait)],
  ]
  if (t < 1) {
    const glide = smooth(t)
    const height = 1.7 + 182 * (1 - glide) ** 1.45
    return {
      x: mix(-9, 0, glide),
      y: height,
      z: mix(68, 7, glide),
      yaw: mix(-10, 0, glide),
      pitch: mix(-59, 10, smooth((t - 0.31) / 0.69)),
      fov: mix(54, walkFov, glide),
    }
  }
  const i = Math.min(Math.floor(t) - 1, frames.length - 2)
  const u = t - i - 1
  const step = smooth(u)
  const a = frames[i],
    b = frames[i + 1]
  const turn = smooth((u - 0.09) / 0.82)
  const straight = a[3] * b[3] < 0 ? Math.sin(Math.PI * turn) ** 2 : 0
  const [x, , z, yaw, pitch, fov] = a.map((v, k) => mix(v, b[k], k < 3 ? step : turn))
  const gait = Math.sin(Math.PI * u) ** 2
  return {
    x: x + 0.045 * Math.sin(z * 3.8) * gait,
    y: 1.7 + 0.037 * Math.sin(z * 7.6) * gait,
    z,
    yaw,
    pitch: mix(pitch, 9, straight),
    fov: mix(fov, walkFov + 6, straight),
  }
}
