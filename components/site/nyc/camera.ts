// Calibrated to the 1280 × 853 Duffy Square frame. Coordinates wind clockwise
// from each display's top left, in source pixels.
export type Point = [number, number]
export const screens: Point[][] = [
  [
    [805, 289],
    [963, 175],
    [974, 450],
    [809, 472],
  ],
  [
    [1076, 304],
    [1272, 296],
    [1275, 444],
    [1086, 448],
  ],
  [
    [405, 325],
    [549, 399],
    [549, 480],
    [404, 456],
  ],
  [
    [37, 152],
    [170, 217],
    [163, 417],
    [38, 392],
  ],
  [
    [392, 163],
    [464, 236],
    [463, 349],
    [391, 306],
  ],
]
export const width = 1280,
  height = 853
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// Intersect view rays with the avenue walls and the rising foreground crowd.
// Recover a position in metres for every vertex, including the screen corners.
export function streetPoint(x: number, y: number) {
  const z = 1 / Math.max(1 / 120, Math.abs(x - 640) / 9700, (y - 495) / 2100)
  return [((x - 640) * z) / 900, ((426.5 - y) * z) / 900, -z] as const
}

// Homography from the four corners of an HTML button to a physical billboard.
// Normalizing its local axes lets the browser keep text and focus interactive.
export function project([a, b, c, d]: Point[], w: number, h: number) {
  const i = b[0] - c[0],
    j = d[0] - c[0],
    k = a[0] - b[0] + c[0] - d[0]
  const u = b[1] - c[1],
    v = d[1] - c[1],
    s = a[1] - b[1] + c[1] - d[1]
  const det = i * v - j * u
  const g = (k * v - j * s) / det,
    f = (i * s - k * u) / det
  return (
    "matrix3d(" +
    [
      (b[0] - a[0] + g * b[0]) / w,
      (b[1] - a[1] + g * b[1]) / w,
      0,
      g / w,
      (d[0] - a[0] + f * d[0]) / h,
      (d[1] - a[1] + f * d[1]) / h,
      0,
      f / h,
      0,
      0,
      1,
      0,
      a[0],
      a[1],
      0,
      1,
    ].join(",") +
    ")"
  )
}

export function frame(w: number, h: number, progress: number, perspective = false) {
  const t = smooth((progress - 0.05) / 0.85)
  const zoom = Math.max(w / width, h / height) * (1.04 + 0.035 * t)
  const travel = perspective ? 1.7 * t : 0
  const lateral = perspective ? (t - 0.5) * 0.1 : 0
  // Pan to the projected street edges, accounting for the camera's approach.
  const extent = (width / 2 - (Math.abs(lateral) * 900 * 640) / 9700) / (1 - (travel * 640) / 9700)
  const pan = (1 - 2 * t) * Math.max(0, extent * zoom - w / 2 - 2)
  return { zoom, pan, offset: (h - height * zoom) * (0.19 + 0.15 * t), t, travel, lateral }
}
