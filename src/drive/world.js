import {
  AmbientLight, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Fog, Group, HemisphereLight,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, RingGeometry, SRGBColorSpace, Scene, Sprite, SpriteMaterial, TorusGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { createCar, drive } from './car'
import { makePerson } from './person'
import { BOUNDS, DRIVES, HOST, PAD, ROAD, START, STOPS } from './layout'

const C = {
  ground: '#1f4a3d', road: '#12291f', amber: '#ffb531', pale: '#e9efe8', leaf: '#2f7a60', leafDark: '#25614d',
  bark: '#5a4632', teal: '#4fb08e', dark: '#0b1613', coral: '#f0694a', stone: '#8ba398', sky: '#0f2a22',
}
const mat = color => new MeshLambertMaterial({ color, flatShading: true })
const glow = (color, opacity = 1) => new MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 })

function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function add(parent, geometry, material, x = 0, y = 0, z = 0, shadow = true) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = shadow
  mesh.receiveShadow = shadow
  parent.add(mesh)
  return mesh
}
const box = (g, w, h, d, m, x, y, z) => add(g, new BoxGeometry(w, h, d), m, x, y, z)
const tube = (g, r, h, m, x, y, z, sides = 20, top = r) => add(g, new CylinderGeometry(top, r, h, sides), m, x, y, z)

function textTexture(lines, { size = 96, color = C.pale, weight = 800, bg = null } = {}) {
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d')
  const font = `${weight} ${size}px "Archivo Variable", system-ui, sans-serif`
  const stretch = () => { c.font = font; if ('fontStretch' in c) c.fontStretch = 'expanded' }
  stretch()
  const pad = bg ? size * 0.5 : size * 0.1
  canvas.width = Math.ceil(Math.max(...lines.map(l => c.measureText(l).width)) + pad * 2)
  canvas.height = Math.ceil(lines.length * size * 1.05 + pad * (bg ? 1 : 2))
  stretch()
  if (bg) {
    c.fillStyle = bg
    c.beginPath()
    c.roundRect(0, 0, canvas.width, canvas.height, size * 0.25)
    c.fill()
  }
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  lines.forEach((l, i) => c.fillText(l, canvas.width / 2, canvas.height / 2 + (i - (lines.length - 1) / 2) * size * 1.05 + size * 0.05))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return { texture, ratio: canvas.width / canvas.height }
}

function groundText(scene, lines, height, x, z, options) {
  const { texture, ratio } = textTexture(lines, options)
  const mesh = new Mesh(new PlaneGeometry(height * ratio, height), new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, 0.06, z)
  scene.add(mesh)
  return mesh
}

function tag(label) {
  const { texture, ratio } = textTexture([label], { size: 64, weight: 700, color: C.dark, bg: C.amber })
  const sprite = new Sprite(new SpriteMaterial({ map: texture, depthTest: false, transparent: true }))
  sprite.scale.set(1.5 * ratio, 1.5, 1)
  sprite.renderOrder = 5
  return sprite
}

const LANDMARKS = {
  about(g) { // Peaks behind Kathmandu
    for (const [x, z, r, h] of [[0, 0, 6, 11], [-5, 2, 4.5, 7.5], [5, 2.5, 4.2, 6.5]]) {
      tube(g, r, h, mat(C.stone), x, h / 2, z, 6, 0.01)
      tube(g, r * 0.36, h * 0.35, mat(C.pale), x, h * 0.835, z, 6, 0.01)
    }
  },
  experience(g) { // Database servers
    const base = mat(C.pale)
    for (const [x, z, n] of [[-3, 0, 4], [3, -1, 3], [0.5, 3, 2]]) {
      for (let i = 0; i < n; i++) {
        tube(g, 2.3, 1.7, base, x, 0.95 + i * 2, z, 28)
        tube(g, 2.35, 0.3, mat(i === n - 1 ? C.amber : C.teal), x, 1.95 + i * 2, z, 28)
      }
    }
  },
  skills(g) { // A pipeline between tanks
    for (const [x, color] of [[-5, C.teal], [0, C.pale], [5, C.amber]]) {
      tube(g, 1.9, 5, mat(color), x, 2.5, 0, 24)
      tube(g, 2, 0.4, mat(C.stone), x, 5.1, 0, 24)
    }
    for (const x of [-2.5, 2.5]) {
      const pipe = tube(g, 0.5, 5, mat(C.stone), x, 3.4, 1.2, 12)
      pipe.rotation.z = Math.PI / 2
    }
  },
  projects(g) { // School, restaurant and shop
    const roof = (w, x, y, z, color) => {
      const r = tube(g, w, 2, mat(color), x, y, z, 4, 0.01)
      r.rotation.y = Math.PI / 4
    }
    box(g, 6, 4.5, 4.5, mat(C.pale), -5, 2.25, 0); roof(4.6, -5, 5.5, 0, C.teal)
    box(g, 4, 3.2, 4, mat(C.coral), 1.2, 1.6, 0.8); roof(3.4, 1.2, 4.2, 0.8, C.pale)
    box(g, 4.4, 3.6, 4, mat(C.amber), 6.6, 1.8, 0); box(g, 4.8, 0.3, 1.6, mat(C.pale), 6.6, 2.9, 2.6)
    for (const [x, z] of [[-6.5, 2.3], [-5, 2.3], [-3.5, 2.3], [1.2, 2.85], [6.6, 2.05]]) box(g, 0.8, 1.6, 0.1, mat(C.dark), x, 1.2, z)
  },
  education(g) { // Graduation cap
    tube(g, 3.4, 1.4, mat(C.stone), 0, 0.7, 0, 8)
    tube(g, 2, 2.2, mat(C.dark), 0, 3.2, 0, 24)
    const cap = box(g, 6.4, 0.4, 6.4, mat('#294d43'), 0, 4.5, 0)
    cap.rotation.y = Math.PI / 4
    tube(g, 0.3, 0.3, mat(C.amber), 0, 4.8, 0)
    box(g, 0.14, 2.6, 0.14, mat(C.amber), 2.9, 3.3, 2.2)
    box(g, 0.45, 0.9, 0.45, mat(C.amber), 2.9, 1.9, 2.2)
  },
  contact(g) { // Radio mast
    tube(g, 2.4, 0.8, mat(C.stone), 0, 0.4, 0, 8)
    tube(g, 0.7, 11, mat(C.pale), 0, 6, 0, 6, 0.2)
    for (const y of [4, 7]) box(g, 3 - y * 0.2, 0.2, 0.2, mat(C.coral), 0, y, 0)
    add(g, new CylinderGeometry(0.45, 0.45, 0.6, 12), glow(C.amber), 0, 11.6, 0, false)
  },
}

function makeCar() {
  const group = new Group()
  const body = new Group()
  group.add(body)
  const paint = new MeshLambertMaterial({ color: C.amber })
  const glass = new MeshLambertMaterial({ color: '#20443a' })
  add(body, new RoundedBoxGeometry(2, 0.75, 3.7, 3, 0.2), paint, 0, 0.85, 0)
  add(body, new RoundedBoxGeometry(1.75, 0.8, 1.9, 3, 0.22), glass, 0, 1.5, -0.3)
  add(body, new RoundedBoxGeometry(1.8, 0.16, 1.8, 2, 0.07), paint, 0, 1.92, -0.3)
  box(body, 2.1, 0.22, 0.3, mat(C.dark), 0, 0.6, 1.85)
  box(body, 2.1, 0.22, 0.3, mat(C.dark), 0, 0.6, -1.85)
  for (const x of [-0.65, 0.65]) {
    add(body, new BoxGeometry(0.42, 0.24, 0.08), glow('#fff6d8'), x, 0.95, 1.86, false)
    add(body, new BoxGeometry(0.42, 0.2, 0.08), glow(C.coral), x, 0.95, -1.86, false)
  }
  const wheels = []
  for (const [x, z] of [[-1, 1.15], [1, 1.15], [-1, -1.15], [1, -1.15]]) {
    const pivot = new Group()
    pivot.position.set(x, 0.48, z)
    const spin = new Group()
    const tyre = tube(spin, 0.48, 0.36, mat('#0a0f0d'), 0, 0, 0, 14)
    const hub = tube(spin, 0.22, 0.38, mat(C.pale), 0, 0, 0, 6)
    tyre.rotation.z = hub.rotation.z = Math.PI / 2
    pivot.add(spin)
    group.add(pivot)
    wheels.push({ pivot, spin, front: z > 0 })
  }
  // Headlight beam on the ground
  const beam = new BufferGeometry()
  beam.setAttribute('position', new Float32BufferAttribute([-0.6, 0, 0, 0.6, 0, 0, 2.8, 0, 9, -0.6, 0, 0, 2.8, 0, 9, -2.8, 0, 9], 3))
  const light = new Mesh(beam, new MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.1, depthWrite: false, side: DoubleSide }))
  light.position.set(0, 0.09, 1.9)
  group.add(light)
  return { group, body, wheels }
}

/** Builds the world on a canvas. `emit(type, detail)` reports what happens to the page around it. */
export function createWorld(canvas, { emit, done = [], reduced = false }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  scene.background = new Color(C.sky)
  scene.fog = new Fog(C.sky, 48, 95)
  const camera = new PerspectiveCamera(38, 1, 1, 160)

  scene.add(new HemisphereLight('#dff5ea', '#1c3a30', 1.7), new AmbientLight('#ffffff', 0.35))
  const sun = new DirectionalLight('#ffe2ac', 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 90 })
  sun.shadow.bias = -0.002
  scene.add(sun, sun.target)

  // Ground and road
  const ground = add(scene, new CircleGeometry(1, 72), new MeshLambertMaterial({ color: C.ground }), 0, 0, 0)
  ground.rotation.x = -Math.PI / 2
  ground.scale.set(BOUNDS.x + 5, BOUNDS.z + 5, 1)
  ground.castShadow = false

  const curve = new CatmullRomCurve3(ROAD.map(([x, z]) => new Vector3(x, 0, z)), true)
  const path = curve.getSpacedPoints(260)
  const strip = []
  const side = i => {
    const a = path[(i + path.length - 2) % (path.length - 1)]
    const b = path[(i + 1) % (path.length - 1)]
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    return [(-(b.z - a.z) / len) * 3.6, ((b.x - a.x) / len) * 3.6]
  }
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = side(i)
    const [bx, bz] = side(i + 1)
    const p = path[i]
    const q = path[i + 1]
    strip.push(p.x - ax, 0, p.z - az, p.x + ax, 0, p.z + az, q.x + bx, 0, q.z + bz, p.x - ax, 0, p.z - az, q.x + bx, 0, q.z + bz, q.x - bx, 0, q.z - bz)
  }
  const roadShape = new BufferGeometry()
  roadShape.setAttribute('position', new Float32BufferAttribute(strip, 3))
  roadShape.computeVertexNormals()
  const road = add(scene, roadShape, new MeshLambertMaterial({ color: C.road, side: DoubleSide }), 0, 0.03, 0)
  road.castShadow = false

  const dummy = new Object3D()
  const dashes = new InstancedMesh(new BoxGeometry(0.22, 0.02, 1.5), glow(C.amber), 130)
  for (let i = 0; i < 130; i++) {
    dummy.position.copy(path[i * 2]).setY(0.05)
    dummy.lookAt(path[i * 2 + 1].x, 0.05, path[i * 2 + 1].z)
    dummy.updateMatrix()
    dashes.setMatrixAt(i, dummy.matrix)
  }
  scene.add(dashes)

  groundText(scene, ['BABIT', 'SHRESTHA'], 9.5, -8, 10, {})
  groundText(scene, ['Database Administrator'], 2.1, -8, 16.8, { color: C.amber, weight: 700 })

  // Stops
  const pads = {}
  const signAt = ({ x, z, sign = [0, 8] }) => [x + sign[0], z + sign[1]]
  for (const stop of STOPS) {
    const mark = new Group()
    mark.position.set(stop.mark.x, 0, stop.mark.z)
    LANDMARKS[stop.id](mark)
    scene.add(mark)
    const ring = add(scene, new RingGeometry(PAD - 0.45, PAD, 56), glow(C.amber), stop.x, 0.08, stop.z, false)
    const fill = add(scene, new CircleGeometry(PAD - 0.45, 56), glow(C.amber, 0.14), stop.x, 0.07, stop.z, false)
    ring.rotation.x = fill.rotation.x = -Math.PI / 2
    const [sx, sz] = signAt(stop)
    groundText(scene, [stop.name], 2, sx, sz, { weight: 750 })
    pads[stop.id] = { ring, fill }
  }
  const markDone = id => {
    pads[id].ring.material.color.set(C.teal)
    pads[id].fill.material.color.set(C.teal)
    pads[id].fill.material.opacity = 0.32
  }
  done.forEach(markDone)

  // The host, who watches the car go by
  const host = makePerson()
  host.person.position.set(HOST.x, 0, HOST.z)
  host.person.scale.setScalar(0.8)
  host.head.rotation.x = -0.38 // looks up towards the camera
  scene.add(host.person)

  // Trees, kept clear of anything you drive on or need to see
  const random = seeded(77)
  const solids = [HOST, ...STOPS.map(s => s.mark)]
  const items = Object.values(DRIVES).flatMap(d => d.items)
  const clear = (x, z) =>
    path.every(p => Math.hypot(p.x - x, p.z - z) > 6) &&
    STOPS.every(s => {
      const [sx, sz] = signAt(s)
      const front = Math.abs(s.mark.x - x) < s.mark.r + 1.5 && z > s.mark.z && z < s.mark.z + s.mark.r + 9
      return !front && Math.hypot(s.mark.x - x, s.mark.z - z) > s.mark.r + 2.5 && Math.hypot(sx - x, sz - z) > 7.5 && Math.hypot(s.x - x, s.z - z) > PAD + 2
    }) &&
    items.every(i => Math.hypot(i.x - x, i.z - z) > 6) &&
    Math.hypot(HOST.x - x, HOST.z - z) > 6 &&
    !(Math.abs(x + 8) < 23 && z > -1 && z < 31)
  const trees = []
  for (let i = 0; i < 900 && trees.length < 74; i++) {
    const a = random() * Math.PI * 2
    const r = Math.sqrt(random()) * 0.98
    const x = Math.cos(a) * BOUNDS.x * r
    const z = Math.sin(a) * BOUNDS.z * r
    if (clear(x, z) && trees.every(t => Math.hypot(t.x - x, t.z - z) > 3)) trees.push({ x, z, r: 0.6, s: 0.8 + random() * 0.7 })
  }
  const layers = [
    [new CylinderGeometry(0.28, 0.35, 1.4, 6), C.bark, 0.7],
    [new ConeGeometry(1.7, 2.8, 7), C.leafDark, 2.4],
    [new ConeGeometry(1.25, 2.4, 7), C.leaf, 3.9],
  ]
  for (const [geometry, color, y] of layers) {
    const forest = new InstancedMesh(geometry, mat(color), trees.length)
    forest.castShadow = true
    trees.forEach((t, i) => {
      dummy.position.set(t.x, y * t.s, t.z)
      dummy.rotation.set(0, t.x, 0)
      dummy.scale.setScalar(t.s)
      dummy.updateMatrix()
      forest.setMatrixAt(i, dummy.matrix)
    })
    scene.add(forest)
  }
  solids.push(...trees)

  // Loose barrels to knock about, and confetti for finished challenges
  const loose = []
  const barrel = new CylinderGeometry(0.6, 0.6, 1.3, 14)
  for (const [cx, cz] of [[-24, 25.5], [2, 25], [-27, -4], [16, -8], [33, -6]]) {
    for (let i = 0; i < 6; i++) {
      const row = i < 3 ? 0 : i < 5 ? 1 : 2
      const x = cx + (i - [1, 3.5, 5][row]) * 1.5
      const mesh = add(scene, barrel, mat(row === 1 ? C.teal : C.pale), x, 0.65, cz - row * 1.4)
      loose.push({ mesh, v: new Vector3(), spin: new Vector3(), rest: 0.65, life: Infinity, moving: false })
    }
  }
  const scrap = new BoxGeometry(0.35, 0.35, 0.08)
  const celebrate = (x, z) => {
    if (reduced) return
    for (let i = 0; i < 46; i++) {
      const mesh = add(scene, scrap, glow([C.amber, C.teal, C.pale, C.coral][i % 4]), x, 1.5, z, false)
      loose.push({
        mesh, rest: 0.1, life: 2.6, moving: true,
        v: new Vector3((Math.random() - 0.5) * 14, 9 + Math.random() * 8, (Math.random() - 0.5) * 14),
        spin: new Vector3(Math.random() * 9, Math.random() * 9, 0),
      })
    }
  }

  // Car and the arrow that points to the next goal
  const car = createCar(START)
  const body = makeCar()
  scene.add(body.group)
  const arrow = add(scene, new ConeGeometry(0.42, 1.3, 4), glow(C.amber), 0, 0, 0, false)

  // Challenges
  const finished = new Set(done)
  let active = null
  const clearChallenge = () => {
    active?.items.forEach(i => scene.remove(i.group))
    active = null
  }
  const progress = () => active && emit('progress', { id: active.id, count: active.count, total: active.total, left: active.left == null ? null : Math.ceil(active.left) })
  const complete = () => {
    const { id } = active
    clearChallenge()
    finished.add(id)
    markDone(id)
    celebrate(car.x, car.z)
    emit('done', id)
  }
  const startChallenge = id => {
    clearChallenge()
    const plan = DRIVES[id]
    active = {
      id, kind: plan.kind, count: 0, total: plan.times ?? plan.items.length, left: plan.seconds ?? null, sent: null,
      items: plan.items.map(item => {
        const group = new Group()
        group.position.set(item.x, 0, item.z)
        if (plan.kind === 'gates') {
          for (const x of [-3, 3]) tube(group, 0.3, 4.6, mat(C.pale), x, 2.3, 0, 10)
          box(group, 6.6, 0.5, 0.5, mat(C.amber), 0, 4.6, 0)
        } else {
          const coin = add(group, new TorusGeometry(1, 0.26, 10, 28), glow(C.amber), 0, 1.8, 0, false)
          group.userData.coin = coin
        }
        add(group, new CylinderGeometry(2.4, 2.4, 14, 28, 1, true), new MeshBasicMaterial({ color: C.amber, transparent: true, opacity: 0.07, side: DoubleSide, depthWrite: false }), 0, 7, 0, false)
        const label = tag(item.label)
        label.position.y = plan.kind === 'gates' ? 6 : 4.2
        group.add(label)
        scene.add(group)
        return { ...item, group, got: false, inside: false }
      }),
    }
    progress()
  }
  const checkChallenge = dt => {
    if (!active) return
    if (active.left != null) {
      active.left -= dt
      if (active.left <= 0) {
        const { id } = active
        clearChallenge()
        return emit('fail', { id, reason: 'time' })
      }
      if (Math.ceil(active.left) !== active.sent) {
        active.sent = Math.ceil(active.left)
        progress()
      }
    }
    for (const [i, item] of active.items.entries()) {
      const near = Math.hypot(item.x - car.x, item.z - car.z) < 2.9
      const entered = near && !item.inside
      item.inside = near
      if (!entered || item.got) continue
      if (active.kind === 'gates' && i !== active.count) {
        // Wrong gate: the run starts again from Extract.
        active.count = 0
        active.items.forEach(g => { g.got = false; g.group.children[2].material.color.set(C.amber) })
        progress()
        emit('wrong', { id: active.id })
        return
      }
      item.got = true
      active.count += 1
      if (active.kind === 'gates') item.group.children[2].material.color.set(C.teal)
      else item.group.visible = false
      progress()
      if (active.count === active.total) return complete()
    }
  }

  const honk = () => {
    if (active?.kind !== 'honk') return
    const stop = STOPS.find(s => s.id === active.id)
    if (Math.hypot(stop.x - car.x, stop.z - car.z) > 16) return emit('far', { id: active.id })
    active.count += 1
    progress()
    if (active.count >= active.total) complete()
  }

  const goal = () => {
    if (active) {
      if (active.kind === 'honk') return STOPS.find(s => s.id === active.id)
      if (active.kind === 'gates') return active.items[active.count]
      const open = active.items.filter(i => !i.got)
      return open.sort((a, b) => Math.hypot(a.x - car.x, a.z - car.z) - Math.hypot(b.x - car.x, b.z - car.z))[0]
    }
    return STOPS.find(s => !finished.has(s.id))
  }

  // Camera
  let paused = false
  const eye = new Vector3()
  const look = new Vector3()
  let zoom = 1
  let shift = 0 // 1 while a panel is open, so the car stays visible beside it
  const aim = (snap, dt = 0) => {
    const k = snap || reduced ? 1 : 1 - Math.exp(-dt * 4)
    shift += ((paused ? 1 : 0) - shift) * k
    const { clientWidth: w, clientHeight: h } = canvas.parentElement
    if (w < 701) camera.setViewOffset(w, h, 0, h * 0.2 * shift, w, h)
    else camera.setViewOffset(w, h, w * 0.18 * shift, 0, w, h)
    look.lerp(dummy.position.set(car.x + car.vx * 0.28, 0.5, car.z + car.vz * 0.28), k)
    eye.set(look.x, look.y + 23 * zoom, look.z + 25 * zoom)
    camera.position.copy(eye)
    camera.lookAt(look)
    sun.position.set(look.x - 16, 30, look.z + 14)
    sun.target.position.copy(look)
  }
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    zoom = w < h ? 1.3 : 1
    camera.updateProjectionMatrix()
    aim(true)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas.parentElement)
  resize()

  const input = { throttle: 0, steer: 0, stick: null }
  let near = null
  let clock = 0
  let last = 0

  const moveLoose = dt => {
    for (let i = loose.length - 1; i >= 0; i--) {
      const o = loose[i]
      const p = o.mesh.position
      if (o.life === Infinity) {
        const dx = p.x - car.x
        const dz = p.z - car.z
        const d = Math.hypot(dx, dz)
        const speed = Math.hypot(car.vx, car.vz)
        if (d < 1.9 && p.y < 1.8 && speed > 0.5) {
          o.moving = true
          o.v.set(car.vx * 1.15 + (dx / (d || 1)) * 3, 2 + speed * 0.32, car.vz * 1.15 + (dz / (d || 1)) * 3)
          o.spin.set(o.v.z * 0.5, 0, -o.v.x * 0.5)
          car.speed *= 0.97
        }
      }
      if (!o.moving) continue
      o.v.y -= 24 * dt
      p.addScaledVector(o.v, dt)
      o.mesh.rotation.x += o.spin.x * dt
      o.mesh.rotation.z += o.spin.z * dt
      if (p.y < o.rest) {
        p.y = o.rest
        o.v.y *= -0.35
        o.v.x *= 0.72
        o.v.z *= 0.72
        o.spin.multiplyScalar(0.6)
        if (o.v.length() < 0.6) o.moving = false
      }
      if (o.life !== Infinity && (o.life -= dt) <= 0) {
        scene.remove(o.mesh)
        o.mesh.material.dispose()
        loose.splice(i, 1)
      }
    }
  }

  const frame = now => {
    const total = last ? Math.min(0.1, (now - last) / 1000) : 0
    last = now
    if (!paused) {
      // Fixed small steps keep the driving the same on slow and fast screens.
      for (let t = total; t > 0; t -= 1 / 60) drive(car, input, Math.min(t, 1 / 60), solids)
      clock += total
      checkChallenge(total)
      const here = STOPS.find(s => Math.hypot(s.x - car.x, s.z - car.z) < PAD + 0.5)?.id ?? null
      if (here !== near) {
        near = here
        emit('near', here)
      }
    }
    moveLoose(total)
    body.group.position.set(car.x, 0, car.z)
    body.group.rotation.y = car.heading
    body.body.rotation.z = car.steer * Math.min(1, Math.abs(car.speed) / 14) * 0.07
    for (const w of body.wheels) {
      w.spin.rotation.x += car.speed * total * 2
      if (w.front) w.pivot.rotation.y = car.steer * 0.45
    }
    for (const item of active?.items ?? []) if (item.group.userData.coin) item.group.userData.coin.rotation.y = clock * 2.2

    const turn = Math.atan2(car.x - HOST.x, car.z - HOST.z)
    host.head.rotation.y += (Math.max(-1, Math.min(1, turn)) - host.head.rotation.y) * Math.min(1, total * 4)

    const target = goal()
    const far = target && Math.hypot(target.x - car.x, target.z - car.z) > 7
    arrow.visible = Boolean(far) && !paused
    if (far) {
      const a = Math.atan2(target.x - car.x, target.z - car.z)
      arrow.position.set(car.x + Math.sin(a) * 3.8, 1.2, car.z + Math.cos(a) * 3.8)
      arrow.rotation.set(Math.PI / 2, 0, -a)
    }
    aim(false, total)
    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(frame)

  return {
    input,
    car,
    honk,
    startChallenge,
    complete(id) {
      finished.add(id)
      markDone(id)
      celebrate(car.x, car.z)
    },
    cancel: clearChallenge,
    goTo(id) {
      const stop = STOPS.find(s => s.id === id)
      Object.assign(car, { x: stop.x, z: stop.z, heading: 0, speed: 0, vx: 0, vz: 0 })
      aim(true)
    },
    pause(value) {
      paused = value
      if (value) Object.assign(input, { throttle: 0, steer: 0, stick: null })
    },
    dispose() {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      scene.traverse(o => {
        o.geometry?.dispose()
        for (const m of [o.material].flat()) {
          m?.map?.dispose()
          m?.dispose()
        }
      })
      renderer.dispose()
    },
  }
}
