// Makes small web copies of every photo in public/gallery so the page loads fast even when the
// originals are full-size phone photos. Runs before `next build`. If sharp is missing, the originals are used.
import fs from "node:fs"
import path from "node:path"

const SRC = path.join(process.cwd(), "public", "gallery")
const OUT = path.join(process.cwd(), "public", "gallery-opt")
const EXT = /\.(jpe?g|png|webp|avif|gif)$/i

let sharp
try {
  sharp = (await import("sharp")).default
} catch {
  console.warn("[gallery] sharp not available; using original photos")
  process.exit(0)
}
if (!fs.existsSync(SRC)) process.exit(0)
fs.mkdirSync(OUT, { recursive: true })

const sizes = [
  ["thumb", 640, 72],
  ["full", 1800, 80],
]
let made = 0
for (const f of fs.readdirSync(SRC).filter((n) => EXT.test(n))) {
  const inp = path.join(SRC, f)
  const mtime = fs.statSync(inp).mtimeMs
  for (const [label, width, quality] of sizes) {
    const out = path.join(OUT, `${f}.${label}.webp`)
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= mtime) continue
    try {
      await sharp(inp, { failOn: "none" }).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(out)
      made++
    } catch (e) {
      console.warn(`[gallery] could not convert ${f}: ${e.message}`)
    }
  }
}
console.log(`[gallery] ${made} web copies written`)
