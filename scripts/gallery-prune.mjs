// Keep originals used as a fallback when either optimized variant is unavailable.
import fs from "node:fs"
import path from "node:path"

const dir = path.join(process.cwd(), "out", "gallery")
const opt = path.join(process.cwd(), "out", "gallery-opt")
if (fs.existsSync(dir) && fs.existsSync(opt)) {
  let removed = 0
  for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!file.isFile()) continue
    // Captions are embedded at build time; upload notes are not runtime assets.
    const metadata = file.name === "captions.json" || file.name === "README.md"
    const optimized = ["thumb", "full"].every((label) =>
      fs.existsSync(path.join(opt, `${file.name}.${label}.webp`)),
    )
    if (!metadata && !optimized) continue
    fs.unlinkSync(path.join(dir, file.name))
    removed++
  }
  console.log(`[gallery] removed ${removed} unused gallery files`)
}
