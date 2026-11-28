import fs from "node:fs"
import path from "node:path"
import { publicUrl } from "@/lib/public-url"

export type Photo = { src: string; caption: string }

const EXT = /\.(jpe?g|png|webp|avif|gif)$/i

const nameToCaption = (f: string) =>
  f
    .replace(EXT, "")
    .replace(/^[\d\-_.\s]+/, "")
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase())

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
  return files
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map((f) => ({
      src: publicUrl(`/gallery/${encodeURIComponent(f)}`),
      caption: captions[f] ?? (nameToCaption(f) || "Photo"),
    }))
}
