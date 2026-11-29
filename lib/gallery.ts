import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { publicUrl } from "@/lib/public-url"

export type Photo = { src: string; thumb: string; caption: string }

const EXT = /\.(jpe?g|png|webp|avif|gif)$/i

// Prefer the small web copy made at build time; fall back to the original when it does not exist yet.
const variant = (f: string, label: "thumb" | "full") =>
  fs.existsSync(path.join(process.cwd(), "public", "gallery-opt", `${f}.${label}.webp`))
    ? publicUrl(`/gallery-opt/${encodeURIComponent(f)}.${label}.webp`)
    : publicUrl(`/gallery/${encodeURIComponent(f)}`)

const nameToCaption = (f: string) =>
  f
    .replace(EXT, "")
    .replace(/^[\d\-_.\s]+/, "")
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase())

// When a photo was added to the repo, so the newest upload comes first without any renaming.
// Falls back to 0 when git history is not available (the file name then decides the order).
const addedAt = (dir: string, f: string) => {
  try {
    const out = execFileSync("git", ["log", "--diff-filter=A", "--follow", "--format=%ct", "--", path.join(dir, f)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
    return Number(out.trim().split("\n").pop()) || 0
  } catch {
    return 0
  }
}

/**
 * Reads public/gallery at build time. Adding a photo to that folder is all it takes to show it:
 * the file name becomes the caption unless public/gallery/captions.json gives one.
 */
export function getGallery(): Photo[] {
  const dir = path.join(process.cwd(), "public", "gallery")
  let files: string[] = []
  try {
    files = fs.readdirSync(dir).filter((f) => EXT.test(f))
  } catch {
    return []
  }
  let captions: Record<string, string> = {}
  try {
    captions = JSON.parse(fs.readFileSync(path.join(dir, "captions.json"), "utf8"))
  } catch {
    captions = {} // no captions.json: file names are used
  }
  const stamp = new Map(files.map((f) => [f, addedAt(dir, f)]))
  return files
    .sort((a, b) => (stamp.get(b)! - stamp.get(a)!) || b.localeCompare(a, undefined, { numeric: true }))
    .map((f) => ({
      src: variant(f, "full"),
      thumb: variant(f, "thumb"),
      caption: captions[f] ?? (nameToCaption(f) || "Photo"),
    }))
}
