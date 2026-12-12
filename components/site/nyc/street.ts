import {
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three"
import { frame, height, Point, screens, streetPoint, width } from "./camera"

export function createStreet(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(50, 1, 0.1, 220)
  const facade = new PlaneGeometry(width, height, 100, 80)
  const position = facade.getAttribute("position")
  const uv = facade.getAttribute("uv")
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(i, ...streetPoint(uv.getX(i) * width, (1 - uv.getY(i)) * height))
  }
  const map = new Texture(image)
  map.colorSpace = SRGBColorSpace
  map.needsUpdate = true
  const material = new MeshBasicMaterial({ map })
  scene.add(new Mesh(facade, material))
  const corners = screens.map((points) => points.map(([x, y]) => new Vector3(...streetPoint(x, y))))
  let oldW = 0,
    oldH = 0
  const point = new Vector3()
  return {
    draw(w: number, h: number, progress: number) {
      const { zoom, pan, offset, t, travel, lateral } = frame(w, h, progress, true)
      if (oldW !== w || oldH !== h) {
        oldW = w
        oldH = h
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(2400000 / (w * h))))
        renderer.setSize(w, h, false)
      }
      camera.aspect = w / h
      camera.fov = (2 * Math.atan(h / (1800 * zoom)) * 180) / Math.PI
      camera.position.set(lateral, 0.095 * (1 - t) + 0.025 * Math.sin(t * 32), -travel)
      camera.setViewOffset(w, h, -pan, (h - height * zoom) / 2 - offset, w, h)
      renderer.render(scene, camera)
      return corners.map((quad) =>
        quad.map((vertex) => {
          point.copy(vertex).project(camera)
          return [((point.x + 1) * w) / 2, ((1 - point.y) * h) / 2] as Point
        }),
      )
    },
    dispose() {
      map.dispose()
      material.dispose()
      facade.dispose()
      renderer.dispose()
    },
  }
}
