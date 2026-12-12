import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import test from "node:test"

const script = fileURLToPath(new URL("./gallery-prune.mjs", import.meta.url))

function exportFixture(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-gallery-"))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  for (const file of files) {
    const target = path.join(root, "out", file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, "image fixture")
  }
  const result = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" })
  assert.equal(result.status, 0, result.stderr)
  return (file) => fs.existsSync(path.join(root, "out", file))
}

test("prunes a fully optimized original but preserves its exported variants", (t) => {
  const exists = exportFixture(t, [
    "gallery/campus.jpg",
    "gallery-opt/campus.jpg.thumb.webp",
    "gallery-opt/campus.jpg.full.webp",
  ])
  assert.equal(exists("gallery/campus.jpg"), false)
  assert.equal(exists("gallery-opt/campus.jpg.thumb.webp"), true)
  assert.equal(exists("gallery-opt/campus.jpg.full.webp"), true)
})

test("keeps fallback originals when another photo was optimized successfully", (t) => {
  const exists = exportFixture(t, [
    "gallery/campus.jpg",
    "gallery/fallback.png",
    "gallery-opt/campus.jpg.thumb.webp",
    "gallery-opt/campus.jpg.full.webp",
  ])
  assert.equal(exists("gallery/campus.jpg"), false)
  assert.equal(exists("gallery/fallback.png"), true)
})

test("removes build-time gallery metadata while retaining fallback photos", (t) => {
  const exists = exportFixture(t, [
    "gallery/photo.jpg",
    "gallery/README.md",
    "gallery/captions.json",
    "gallery-opt/photo.jpg.thumb.webp",
  ])
  assert.equal(exists("gallery/photo.jpg"), true)
  assert.equal(exists("gallery-opt/photo.jpg.thumb.webp"), true)
  assert.equal(exists("gallery/README.md"), false)
  assert.equal(exists("gallery/captions.json"), false)
})

for (const variant of ["thumb", "full"]) {
  test(`keeps the original if only its ${variant} variant is available`, (t) => {
    const exists = exportFixture(t, ["gallery/photo.jpg", `gallery-opt/photo.jpg.${variant}.webp`])
    assert.equal(exists("gallery/photo.jpg"), true)
    assert.equal(exists(`gallery-opt/photo.jpg.${variant}.webp`), true)
  })
}

test("keeps originals when optimization is unavailable", (t) => {
  const exists = exportFixture(t, ["gallery/photo.jpg"])
  assert.equal(exists("gallery/photo.jpg"), true)
})

test("handles an export without a gallery", (t) => {
  const exists = exportFixture(t, ["index.html"])
  assert.equal(exists("index.html"), true)
})
