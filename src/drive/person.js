import {
  CapsuleGeometry, CircleGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, SphereGeometry,
  SplineCurve, TorusGeometry, Vector2, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const UP = new Vector3(0, 1, 0)
const paint = (color, extra) => new MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, ...extra })
const cloth = color => paint(color, { roughness: 0.75, clearcoat: 0 })

/** Shape helpers that add to one group. */
function shapes(group) {
  const add = (geometry, material, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(sx, sy, sz)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  const ball = (material, x, y, z, sx, sy = sx, sz = sx) =>
    add(new SphereGeometry(1, sx > 0.3 ? 40 : 20, sx > 0.3 ? 30 : 14), material, x, y, z, sx, sy, sz)
  const box = (material, x, y, z, w, h, d, r) => add(new RoundedBoxGeometry(w, h, d, 5, r), material, x, y, z)
  const limb = (material, a, b, r) => {
    const from = new Vector3(...a)
    const to = new Vector3(...b)
    const mesh = add(new CapsuleGeometry(r, from.distanceTo(to), 8, r > 0.1 ? 24 : 12), material)
    mesh.position.lerpVectors(from, to, 0.5)
    mesh.quaternion.setFromUnitVectors(UP, to.sub(from).normalize())
    return mesh
  }
  const ring = (material, x, y, z, radius, r, arc = Math.PI * 2) => add(new TorusGeometry(radius, r, 12, 48, arc), material, x, y, z)
  const inside = (x, y, z) => {
    const child = new Group()
    child.position.set(x, y, z)
    group.add(child)
    return [child, shapes(child)]
  }
  return { add, ball, box, limb, ring, inside }
}

/**
 * The developer: hoodie, round glasses and headphones. About 6 units tall.
 * Returns the parts that move, so whoever places him can bring him to life.
 */
export function makePerson() {
  const skin = paint('#c98d63', { roughness: 0.6, clearcoat: 0.15 })
  const hood = cloth('#2f8f74')
  const seam = cloth('#267860')
  const jeans = cloth('#26364d')
  const amber = paint('#ffb020')
  const hair = paint('#231a18', { roughness: 0.45 })
  const cream = paint('#f6f4ee')
  const dark = paint('#20302b')
  const black = paint('#14181b', { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 })
  const shine = paint('#ffffff', { roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.35 })

  const person = new Group()
  const [root, body] = shapes(person).inside(0, 0, 0)
  root.scale.setScalar(1.22)

  // Legs swing from the hip
  const legs = [-1, 1].map(side => {
    const [leg, k] = body.inside(side * 0.35, 1.25, 0)
    k.limb(jeans, [side * 0.01, -0.7, 0], [0, -0.1, 0], 0.27)
    k.box(cream, side * 0.03, -1.05, 0.12, 0.56, 0.36, 0.92, 0.17)
    k.box(amber, side * 0.03, -1.18, 0.12, 0.6, 0.14, 0.96, 0.06)
    return leg
  })

  // Hoodie
  const outline = [[0, -0.75], [0.72, -0.72], [0.84, -0.45], [0.8, 0], [0.66, 0.5], [0.42, 0.75], [0, 0.8]]
  body.add(new LatheGeometry(new SplineCurve(outline.map(p => new Vector2(...p))).getPoints(40), 48), hood, 0, 1.85, 0)
  body.box(seam, 0, 1.55, 0.7, 0.82, 0.46, 0.3, 0.13).rotation.x = -0.06
  body.ring(seam, 0, 2.5, -0.02, 0.52, 0.2).rotation.x = Math.PI / 2
  for (const side of [-1, 1]) body.limb(cream, [side * 0.17, 2.35, 0.62], [side * 0.2, 1.98, 0.77], 0.03)

  // One hand rests in the pocket, the other is free to wave
  body.limb(hood, [-0.62, 2.2, 0], [-0.98, 1.6, 0.12], 0.23)
  body.limb(hood, [-0.98, 1.6, 0.12], [-0.62, 1.42, 0.62], 0.2)
  const [upper, u] = body.inside(0, 0, 0)
  const [fore, f] = body.inside(0, 0, 0)
  const UPPER = 0.56
  u.limb(hood, [0, 0, 0], [0, UPPER, 0], 0.23)
  f.limb(hood, [0, 0, 0], [0, 0.62, 0], 0.21)
  f.limb(skin, [0, 0.74, 0], [0, 0.84, 0], 0.16)
  f.ball(skin, 0, 1.02, 0, 0.21, 0.24, 0.13)
  for (let i = 0; i < 4; i++) f.limb(skin, [-0.14 + i * 0.09, 1.16, 0], [-0.2 + i * 0.13, 1.38 - Math.abs(i - 1.4) * 0.04, 0], 0.055)
  f.limb(skin, [-0.14, 0.97, 0.02], [-0.3, 1.1, 0.04], 0.06)
  const shoulder = new Vector3(0.6, 2.2, 0)
  const rest = [new Vector3(0.52, -0.84, 0.06).normalize(), new Vector3(0.12, -0.95, 0.26).normalize()]
  const raised = [new Vector3(0.9, -0.28, 0.2).normalize(), new Vector3()]
  const along = new Vector3()
  /** wave runs from 0 (arm down) to 1 (hand up). swing tilts the raised hand, stride moves the lowered arm. */
  const setArm = (wave, swing = 0, stride = 0) => {
    raised[1].set(0.42 + swing * 0.3, 0.92, 0.14).normalize()
    along.lerpVectors(rest[0], raised[0], wave)
    along.z += stride * 0.5 * (1 - wave)
    upper.position.copy(shoulder)
    upper.quaternion.setFromUnitVectors(UP, along.normalize())
    fore.position.copy(shoulder).addScaledVector(along, UPPER)
    // Bow the path outwards, so the hand passes in front rather than through the body.
    along.lerpVectors(rest[1], raised[1], wave)
    along.z += Math.sin(wave * Math.PI) * 0.7 + stride * 0.6 * (1 - wave)
    along.x += Math.sin(wave * Math.PI) * 0.5
    fore.quaternion.setFromUnitVectors(UP, along.normalize())
  }
  setArm(0)

  // Head
  const [head, h] = body.inside(0, 3.62, 0.02)
  h.ball(skin, 0, 0, 0, 1.12, 1.06, 1.02)
  h.ball(skin, 0, -0.3, 0.08, 0.98, 0.72, 0.9)
  h.ball(paint('#ba7c54'), 0, -0.26, 1.06, 0.085, 0.07, 0.07)
  const blush = paint('#e58f74', { transparent: true, opacity: 0.55 })
  const eyes = []
  for (const side of [-1, 1]) {
    const [eye, e] = h.inside(side * 0.38, -0.12, 0.98)
    eye.rotation.y = side * 0.25
    e.ball(black, 0, 0, 0, 0.155, 0.183, 0.078)
    e.ball(shine, -0.047, 0.07, 0.062, 0.047, 0.053, 0.022)
    e.ball(shine, 0.05, -0.062, 0.065, 0.02, 0.02, 0.012)
    eyes.push(eye)
    h.limb(hair, [side * 0.27, 0.3, 1.02], [side * 0.42, 0.335, 0.97], 0.036)
    h.limb(hair, [side * 0.42, 0.335, 0.97], [side * 0.56, 0.28, 0.9], 0.034)
    h.ball(blush, side * 0.64, -0.4, 0.76, 0.16, 0.1, 0.05)
    h.ring(dark, side * 0.4, -0.12, 1.09, 0.29, 0.033).rotation.y = side * 0.2
  }
  h.limb(dark, [-0.1, -0.09, 1.14], [0.1, -0.09, 1.14], 0.026)
  const [mouth, m] = h.inside(0, -0.42, 1)
  mouth.rotation.x = 0.18
  m.add(new CircleGeometry(0.2, 32, Math.PI, Math.PI), paint('#6d2a26'))
  m.box(cream, 0, -0.03, 0, 0.32, 0.06, 0.03, 0.015)

  // Hair, with curls falling over the forehead
  h.add(new SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.12, -0.1, 1.17, 1.06, 1.1).rotation.x = -0.42
  h.ball(hair, 0, 0.02, -0.35, 1.08, 0.98, 0.82)
  const curls = [
    [-0.78, 0.5, 0.6, 0.3, 0.26, 0.3, 0.9], [-0.42, 0.66, 0.82, 0.36, 0.23, 0.28, 0.45], [0.04, 0.72, 0.9, 0.38, 0.23, 0.27, 0.05],
    [0.46, 0.66, 0.8, 0.35, 0.23, 0.28, -0.4], [0.8, 0.48, 0.58, 0.29, 0.26, 0.3, -0.9], [-0.25, 0.93, 0.6, 0.45, 0.25, 0.36, 0.25],
    [0.32, 0.93, 0.58, 0.45, 0.25, 0.36, -0.2], [0.05, 1.12, 0.15, 0.62, 0.25, 0.6, 0], [-0.5, 0.98, 0.12, 0.44, 0.25, 0.6, 0.45],
    [0.56, 0.98, 0.1, 0.44, 0.25, 0.6, -0.45],
  ]
  for (const [x, y, z, sx, sy, sz, turn] of curls) h.ball(hair, x, y, z, sx, sy, sz).rotation.z = turn

  // Headphones
  h.ring(dark, 0, 0.02, 0, 1.2, 0.075, Math.PI)
  for (const side of [-1, 1]) {
    h.add(new CylinderGeometry(0.34, 0.34, 0.24, 36), amber, side * 1.2, -0.03, 0).rotation.z = Math.PI / 2
    h.add(new CylinderGeometry(0.24, 0.24, 0.3, 36), dark, side * 1.2, -0.03, 0).rotation.z = Math.PI / 2
  }

  return { person, head, legs, eyes, mouth, setArm }
}
