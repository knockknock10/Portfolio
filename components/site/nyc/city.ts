import * as T from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { publicUrl } from "@/lib/public-url"
import { artwork } from "./art"
import { blocks, faces, halfStreet, scale, square, view } from "./route"

const radians = T.MathUtils.degToRad

// Keep the signs separate for ray picking. All fixed street furniture sharing
// one material is batched into one draw, including the distant towers.
export function buildCity(scene: T.Scene, load: (url: string) => T.Texture) {
  const batch = new Map<T.Material, T.BufferGeometry[]>()
  const signs: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = []
  const solid = (color: number) => new T.MeshBasicMaterial({ color })
  const metal = solid(0x191820),
    curb = solid(0x54494c),
    white = solid(0xffe8b9)
  const taxi = solid(0xffae0a),
    light = solid(0xff3211),
    green = solid(0x36ffbe)
  const stone = solid(0x272736)
  const facade = new T.MeshBasicMaterial({ map: load(publicUrl("/images/broadway.webp")) })
  const prints = new Map<number, T.Texture>()
  function add(g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, angle = 0) {
    if (!batch.has(m)) batch.set(m, [])
    batch.get(m)!.push(g.rotateY(angle).translate(x, y, z))
  }
  function box(m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    add(new T.BoxGeometry(w, h, d), m, x, y, z)
  }

  // Seeded office lights, with whole floors switched off, mullions and rooftop equipment.
  let seed = 787
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function offices() {
    const c = document.createElement("canvas")
    c.width = 512
    c.height = 1024
    const ctx = c.getContext("2d")!
    ctx.fillStyle = "#0c1022"
    ctx.fillRect(0, 0, 512, 1024)
    for (let row = 0; row < 32; row++) {
      const lit = random() * 0.68
      for (let i = 0; i < 32; i++) {
        const warm = random() > 0.46
        ctx.fillStyle =
          random() < lit ? (warm ? "#ffda9b" : "#b1cefb") : warm ? "#403a4a" : "#22365a"
        ctx.globalAlpha = 0.17 + random() * 0.83
        ctx.fillRect(i * 16 + 2, row * 32 + 3, 13, 23)
        ctx.fillStyle = "#080718"
        ctx.fillRect(i * 16 + 2, row * 32 + 17, 13, 1)
        ctx.fillRect(i * 16 + 3, row * 32 + 20, random() * 12, 6)
      }
    }
    const texture = new T.CanvasTexture(c)
    texture.colorSpace = T.SRGBColorSpace
    texture.wrapS = texture.wrapT = T.RepeatWrapping
    return new T.MeshBasicMaterial({ map: texture })
  }
  const windows = offices()
  function tower(x: number, z: number, w: number, h: number, d: number, base = 0) {
    const shape = new T.BoxGeometry(w, h, d)
    const uv = shape.getAttribute("uv")
    const shift = random()
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * (i < 8 ? d : w)) / 48 + shift, (uv.getY(i) * h) / 104 + shift)
    add(shape, windows, x, base + h / 2, z)
    box(stone, x, base + h, z, w + 0.12, 0.45, d + 0.12)
    box(metal, x, base + h + 1, z, w * 0.48, 2, d * 0.55)
    box(curb, x, base + h + 2, z, w * 0.33, 0.23, d * 0.46)
    if (random() > 0.45) {
      box(metal, x, base + h + 6, z, 0.36, 10, 0.36)
      box(light, x, base + h + 11, z, 0.55, 0.58, 0.55)
    }
  }
  for (const side of [-1, 1]) {
    for (let lane = 0; lane < 6; lane++) {
      for (let row = -5; row < 10; row++) {
        if (!lane && row >= 0 && row <= 2) continue
        tower(
          side * (30 + lane * 47),
          -row * 39,
          27 + random() * 11,
          36 + random() ** 2 * 160,
          29 + random() * 8,
        )
      }
    }
    box(stone, side * 11.7, 0.045, -43, 2.65, 0.09, 103)
    box(curb, side * 10.38, 0.075, -43, 0.13, 0.15, 103)
    for (let i = 0; i < 48; i++) box(metal, side * 11.7, 0.094, 6 - i * 2.1, 2.61, 0.008, 0.02)
  }

  for (const { side, face, distance, stop, primary } of blocks) {
    const [l, r, left, top, right, bottom] = faces[face]
    const width = (r - l) * scale,
      height = 887 * scale,
      yaw = (-side * Math.PI) / 2
    const z = -distance
    const x = side * halfStreet
    tower(x + side * 11.1, z, 22, 24 + random() * 85, width, height)
    box(metal, x + side * 11.1, height / 2, z, 22, height, width)
    if (distance < 15) tower(x + side * 11.15, z + width / 2, 22.3, height, 0.14)
    const front = new T.PlaneGeometry(width, height)
    const uv = front.getAttribute("uv")
    for (let j = 0; j < 4; j++) uv.setX(j, (l + uv.getX(j) * (r - l)) / 1774)
    add(front, facade, x, height / 2, z, yaw)
    const sw = (right - left) * scale,
      sh = (bottom - top) * scale
    const y = height - ((top + bottom) * scale) / 2
    const signZ = z + (side * (left + right - l - r) * scale) / 2
    box(metal, x - side * 0.17, y, signZ, 0.4, sh + 0.19, sw + 0.19)
    const alternate = !primary
    const print = alternate ? -stop : stop
    if (!prints.has(print)) prints.set(print, load(artwork(stop, alternate)))
    const screen = new T.Mesh(
      new T.PlaneGeometry(sw, sh),
      new T.MeshBasicMaterial({ map: prints.get(print) }),
    )
    screen.rotation.y = yaw
    screen.position.set(x - side * 0.385, y, signZ)
    screen.userData.primary = primary
    screen.userData.stop = stop
    signs.push(screen)
    scene.add(screen)
    // A projecting theatre canopy, striped with tungsten bulbs.
    if (face === "yellow" || face === "red") {
      box(metal, x - side * 0.98, 4.73, z, 2, 0.41, width * 0.91)
      for (let i = -1; i <= 1; i++)
        box(taxi, x - side * 2, 4.73 + i * 0.14, z, 0.03, 0.055, width * 0.91)
      for (let i = 0; i < 32; i++)
        box(white, x - side * 2.02, 4.73, z + width * 0.87 * (i / 31 - 0.5), 0.04, 0.075, 0.11)
    }
  }

  // Street lights, signal heads and bollards pass the camera at different rates.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -1 - 14 * i,
        x = side * 10.65
      box(metal, x, 2.65, z, 0.105, 5.3, 0.105)
      box(curb, x - side * 0.49, 5.25, z, 1.1, 0.09, 0.09)
      box(metal, x - side * 1.23, 5.24, z, 0.68, 0.18, 0.31)
      box(white, x - side * 1.23, 5.135, z, 0.55, 0.066, 0.28)
      box(metal, x, 0.43, z, 0.25, 0.86, 0.25)
      if (i % 3 === 1) {
        box(metal, x - side * 1.46, 4.2, z, 3, 0.09, 0.12)
        box(taxi, x - side * 2.85, 3.77, z, 0.39, 1.02, 0.36)
        box(metal, x - side * 2.85, 3.77, z + 0.19, 0.35, 0.96, 0.04)
        for (let j = -1; j <= 1; j++)
          add(
            new T.CircleGeometry(0.123, 14),
            j === -1 ? green : curb,
            x - side * 2.85,
            3.77 + j * 0.3,
            z + 0.22,
          )
      }
    }
    for (let i = 0; i < 45; i++) {
      box(metal, side * 10.04, 0.42, -i * 2.1, 0.15, 0.84, 0.15)
      box(white, side * 10.04, 0.72, -i * 2.1, 0.156, 0.055, 0.156)
    }
  }
  // Backlit avenue markers are physical signs, visible as the mast passes by.
  for (const [name, z, side] of [
    ["Broadway", -15, 1],
    ["W 45 St", -57, -1],
  ] as const) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="536" height="128">
      <rect x="4" y="4" width="528" height="120" rx="8" fill="#0b543e" stroke="#dbf9e7" stroke-width="6"/>
      <text x="268" y="95" font-family="Arial, sans-serif" font-size="91" font-weight="600" text-anchor="middle" fill="white">${name}</text>
    </svg>`
    const marker = new T.MeshBasicMaterial({
      map: load("data:image/svg+xml," + encodeURIComponent(svg)),
    })
    add(new T.PlaneGeometry(2.36, 0.56), marker, side * 9.42, 3.88, z + 0.1)
  }
  for (const [material, list] of batch) {
    const geometry = mergeGeometries(list)
    scene.add(new T.Mesh(geometry, material))
    list.forEach((g) => g.dispose())
  }
  return signs
}

// Render the actual reflected view at low resolution. Noise lives in world
// space so wet pavement stays still as the viewer walks over it.
function pavement(reflection: T.Texture) {
  return new T.Mesh(
    new T.PlaneGeometry(600, 650).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { reflection: { value: reflection }, resolution: { value: new T.Vector2() } },
      vertexShader: `
        varying vec2 world;
        void main() {
          world=position.xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D reflection;
        uniform vec2 resolution;
        varying vec2 world;
        float hash(vec2 p){
          vec3 p3=fract(vec3(p.xyx)*.1031);
          p3+=dot(p3,p3.yzx+33.33);
          return fract((p3.x+p3.y)*p3.z);
        }
        void main(){
          vec2 coord=gl_FragCoord.xy/resolution;
          coord.y=1.-coord.y;
          float grit=hash(floor(world*130.));
          float ripple=hash(floor(world*vec2(6.,77.)))-.5;
          vec2 delta=vec2((grit-.5)*.017,.12*ripple+(grit-.5)*.034);
          vec3 light=texture2D(reflection,coord+delta).rgb;
          float x=abs(world.x);
          float stripe=step(abs(x-.115),.048);
          float crosswalk=step(abs(mod(world.y+3.,32.)-16.),1.68)*step(mod(x,.93),.49)*step(x,9.8);
          float lane=step(abs(x-5.),.066)*step(mod(world.y,6.),2.7);
          vec3 paint=vec3(.62,.38,.035)*stripe+vec3(.34,.32,.29)*max(crosswalk,lane);
          vec3 asphalt=vec3(.013,.013,.024)+paint*(.32+grit*.65);
          gl_FragColor=vec4(asphalt+light*(.19+.29*grit),1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
}

export function createWalk(canvas: HTMLCanvasElement, ready: () => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  })
  const scene = new T.Scene()
  scene.background = new T.Color(0x101732)
  scene.fog = new T.FogExp2(0x182344, 0.0043)
  const camera = new T.PerspectiveCamera(55, 1, 0.08, 650)
  const bounce = camera.clone()
  const rt = new T.WebGLRenderTarget(512, 320)
  let disposed = false,
    progress = 0,
    panX = 0,
    panY = 0,
    selected = 0
  const loader = new T.TextureLoader()
  let pending = 0
  function load(url: string) {
    pending++
    const texture = loader.load(url, () => {
      if (!disposed && --pending === 0) {
        render()
        ready()
      }
    })
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    return texture
  }
  const signs = buildCity(scene, load)
  const ground = pavement(rt.texture)
  scene.add(ground)
  const end = new T.Mesh(
    new T.PlaneGeometry(34, 51),
    new T.MeshBasicMaterial({ map: load(publicUrl("/images/avenue.webp")) }),
  )
  end.position.set(0, 13.7, -94)
  scene.add(end)
  // The real Duffy Square photograph is optional. The local night street stays
  // visible offline, on a failed CDN request or when cross-origin images are blocked.
  loader.load(square, (photo) => {
    if (disposed) {
      photo.dispose()
      return
    }
    photo.colorSpace = T.SRGBColorSpace
    end.material.map?.dispose()
    end.material.map = photo
    end.geometry.dispose()
    end.geometry = new T.PlaneGeometry(37, (37 * 2) / 3)
    end.position.y = 9.3
    render()
  })

  function render() {
    if (disposed || pending) return
    const v = view(progress, camera.aspect)
    camera.position.set(v.x, v.y, v.z)
    camera.fov = v.fov
    camera.rotation.set(radians(v.pitch + panY), radians(v.yaw + panX), 0, "YXZ")
    camera.updateProjectionMatrix()
    bounce.copy(camera)
    bounce.position.y *= -1
    bounce.rotation.x *= -1
    ground.visible = false
    renderer.setRenderTarget(rt)
    renderer.render(scene, bounce)
    ground.visible = true
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }

  const ray = new T.Raycaster()
  return {
    resize(w: number, h: number) {
      camera.aspect = w / h
      const dpr = Math.min(window.devicePixelRatio, 1.75, Math.sqrt(2600000 / (w * h)))
      renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
      rt.setSize(Math.ceil(w * 0.48), Math.ceil(h * 0.48))
      renderer.getDrawingBufferSize(ground.material.uniforms.resolution.value)
      render()
    },
    move(t: number, x: number, y: number) {
      progress = t
      panX = x
      panY = y
      render()
    },
    pick(x: number, y: number) {
      ray.setFromCamera(new T.Vector2(x, y), camera)
      return Number(ray.intersectObjects(signs, false)[0]?.object.userData.stop ?? 0)
    },
    highlight(stop: number) {
      if (stop === selected) return
      selected = stop
      signs.forEach((sign) => sign.material.color.setScalar(stop === sign.userData.stop ? 1.32 : 1))
      render()
    },
    dispose() {
      disposed = true
      const materials = new Set<T.Material>()
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          materials.add(obj.material)
        }
      })
      for (const m of materials) {
        if (m instanceof T.MeshBasicMaterial) m.map?.dispose()
        m.dispose()
      }
      rt.dispose()
      renderer.dispose()
    },
  }
}
