// The originals stay in the repo but are not published: the site only serves the small web copies.
import fs from "node:fs"
import path from "node:path"

const dir = path.join(process.cwd(), "out", "gallery")
const opt = path.join(process.cwd(), "out", "gallery-opt")
if (fs.existsSync(dir) && fs.existsSync(opt)) {
  fs.rmSync(dir, { recursive: true, force: true })
  console.log("[gallery] removed unpublished originals from out/gallery")
}
