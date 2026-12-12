/**
 * A fixed-size shallow water simulation shared by taps, the pointer wake and
 * falling drops. Each cell stores displacement at two consecutive time steps.
 * The two-channel output holds surface slopes for WebGL lighting.
 */
export function createSurface(width = 176, height = 99) {
  let current = new Float32Array(width * height)
  let previous = new Float32Array(width * height)
  // Round to the nearest byte before Uint8Array truncates. Tiny negative
  // slopes must settle back to the same neutral 128 as positive slopes.
  const neutral = 128 + 0.5
  const normals = new Uint8Array(width * height * 2).fill(128)
  function disturb(u: number, v: number, strength: number) {
    const cx = u * width,
      cy = v * height
    for (let y = Math.max(1, Math.floor(cy) - 6); y <= Math.min(height - 2, cy + 6); y++)
      for (let x = Math.max(1, Math.floor(cx) - 6); x <= Math.min(width - 2, cx + 6); x++) {
        const d = (x - cx) ** 2 + (y - cy) ** 2
        current[y * width + x] += strength * Math.exp(-d / 7)
      }
  }
  function step() {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x
        const laplacian =
          current[i - 1] + current[i + 1] + current[i - width] + current[i + width] - 4 * current[i]
        const velocity = (current[i] - previous[i]) * 0.961
        previous[i] = (current[i] + velocity + 0.425 * laplacian) * 0.998
        normals[2 * i] = Math.max(
          0,
          Math.min(255, neutral + 85 * (current[i - 1] - current[i + 1])),
        )
        normals[2 * i + 1] = Math.max(
          0,
          Math.min(255, neutral + 85 * (current[i - width] - current[i + width])),
        )
      }
    }
    const temp = current
    current = previous
    previous = temp
    return normals
  }
  return { width, height, disturb, step }
}
