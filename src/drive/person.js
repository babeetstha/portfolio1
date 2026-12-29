import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, Shape,
  SphereGeometry, TorusGeometry, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const paint = color => new MeshLambertMaterial({ color })

/** A cartoon figure: green shirt, arms crossed, short dark hair and a beard. About 6 units tall. */
export function makePerson() {
  const skin = paint('#b67c58')
  const skinDark = paint('#a97049')
  const hair = paint('#1d1716')
  const shirt = paint('#93b99a')
  const seam = paint('#7da486')
  const dark = paint('#1c2422')
  const white = paint('#f4f1ea')

  const person = new Group()
  const head = new Group()
  head.position.set(0, 4.95, 0)
  person.add(head)

  const put = (parent, geometry, material, x, y, z, sx = 1, sy = sx, sz = sx) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(sx, sy, sz)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const ball = (parent, material, x, y, z, sx, sy, sz) => put(parent, new SphereGeometry(1, 32, 24), material, x, y, z, sx, sy, sz)
  const up = new Vector3(0, 1, 0)
  const limb = (parent, material, a, b, r) => {
    const from = new Vector3(...a)
    const to = new Vector3(...b)
    const mesh = put(parent, new CapsuleGeometry(r, from.distanceTo(to), 8, 20), material, 0, 0, 0)
    mesh.position.lerpVectors(from, to, 0.5)
    mesh.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize())
    return mesh
  }

  // Legs and shoes
  const legs = [-0.42, 0.42].map(x => {
    const leg = new Group()
    leg.position.set(x, 1.9, 0) // swings from the hip
    person.add(leg)
    limb(leg, dark, [0, -1.4, 0], [0, -0.2, 0], 0.4)
    put(leg, new RoundedBoxGeometry(0.66, 0.36, 1.1, 4, 0.16), paint('#3a2c22'), 0, -1.72, 0.16)
    return leg
  })

  // Shirt
  put(person, new RoundedBoxGeometry(2.05, 2.35, 1.2, 8, 0.5), shirt, 0, 2.95, 0)
  put(person, new BoxGeometry(0.26, 2.0, 0.06), seam, 0, 2.95, 0.6)
  for (const y of [3.62, 2.12]) put(person, new CylinderGeometry(0.05, 0.05, 0.05, 12), dark, 0, y, 0.64).rotation.x = Math.PI / 2
  put(person, new RoundedBoxGeometry(0.56, 0.5, 0.08, 3, 0.04), seam, 0.55, 3.42, 0.58)
  limb(person, skin, [0, 3.9, 0], [0, 4.35, 0.02], 0.36)
  const flap = new Shape()
  flap.moveTo(0, 0)
  flap.lineTo(0.5, 0.16)
  flap.lineTo(0.5, -0.12)
  flap.lineTo(0.3, -0.5)
  flap.closePath()
  const collar = new ExtrudeGeometry(flap, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 })
  for (const side of [-1, 1]) {
    const c = put(person, collar, shirt, side * 0.06, 4.1, 0.46, side, 1, 1)
    c.rotation.x = -0.35
    c.material = c.material.clone()
    c.material.side = 2
    c.material.color.set('#a3c7a9')
  }
  put(person, new TorusGeometry(0.42, 0.12, 10, 28), shirt, 0, 4.1, 0).rotation.x = Math.PI / 2

  // Crossed arms: one forearm lies over the other
  limb(person, shirt, [-1.05, 3.72, 0], [-1.28, 2.62, 0.35], 0.36)
  limb(person, shirt, [-1.24, 2.56, 0.42], [0.35, 2.86, 0.78], 0.29)
  ball(person, skin, 0.78, 2.98, 0.74, 0.22, 0.17, 0.16)

  // The front arm can leave the crossed pose to wave.
  const shoulder = new Vector3(1.05, 3.72, 0)
  const upper = new Group()
  const fore = new Group()
  person.add(upper, fore)
  const UPPER = 1.17
  limb(upper, shirt, [0, 0, 0], [0, UPPER, 0], 0.36)
  limb(fore, shirt, [0, 0, 0], [0, 1.72, 0], 0.29)
  limb(fore, seam, [0, 1.7, 0], [0, 1.78, 0], 0.31)
  ball(fore, skin, 0, 2.2, 0, 0.2, 0.27, 0.15)
  for (let i = 0; i < 4; i++) limb(fore, skin, [-0.14 + i * 0.09, 2.36, 0], [-0.2 + i * 0.13, 2.6 - Math.abs(i - 1.5) * 0.04, 0], 0.055)
  limb(fore, skin, [-0.14, 2.12, 0], [-0.32, 2.3, 0.02], 0.06)
  const crossed = [new Vector3(0.23, -1.1, 0.35).normalize(), new Vector3(-1.66, 0.16, 0.5).normalize()]
  const raised = [new Vector3(0.8, -0.5, 0.4).normalize(), new Vector3()]
  const along = new Vector3()
  /** wave runs from 0 (arms crossed) to 1 (hand up); swing tilts the raised hand. */
  const setArm = (wave, swing = 0) => {
    raised[1].set(0.28 + swing * 0.34, 0.95, 0.16).normalize()
    along.lerpVectors(crossed[0], raised[0], wave).normalize()
    upper.position.copy(shoulder)
    upper.quaternion.setFromUnitVectors(up, along)
    fore.position.copy(shoulder).addScaledVector(along, UPPER)
    // Bow the path forwards so the arm passes in front of the chest.
    along.lerpVectors(crossed[1], raised[1], wave)
    along.z += Math.sin(wave * Math.PI) * 0.8
    fore.quaternion.setFromUnitVectors(up, along.normalize())
  }
  setArm(0)

  // Head
  ball(head, skin, 0, 0, 0, 0.8, 0.94, 0.8)
  ball(head, skin, 0, -0.3, 0.06, 0.7, 0.64, 0.7)
  const eyes = []
  for (const side of [-1, 1]) {
    ball(head, skin, side * 0.8, -0.05, -0.02, 0.13, 0.22, 0.16)
    const eye = new Group()
    eye.position.set(side * 0.28, 0.07, 0)
    head.add(eye)
    eyes.push(eye)
    ball(eye, white, 0, 0, 0.7, 0.125, 0.066, 0.07)
    ball(eye, paint('#2a1a12'), side * 0.005, 0, 0.752, 0.06, 0.062, 0.03)
    ball(eye, white, side * 0.005 + 0.02, 0.022, 0.781, 0.013, 0.013, 0.008)
    limb(head, hair, [side * 0.18, 0.135, 0.76], [side * 0.39, 0.118, 0.7], 0.014)
    limb(head, hair, [side * 0.15, 0.3, 0.755], [side * 0.29, 0.325, 0.71], 0.032)
    limb(head, hair, [side * 0.29, 0.325, 0.71], [side * 0.43, 0.265, 0.655], 0.026)
    // Moustache and jawline
    limb(head, hair, [side * 0.03, -0.29, 0.785], [side * 0.2, -0.315, 0.755], 0.032)
    limb(head, hair, [side * 0.2, -0.315, 0.755], [side * 0.28, -0.335, 0.72], 0.022)
    limb(head, hair, [side * 0.75, -0.05, 0.12], [side * 0.64, -0.52, 0.24], 0.075)
    limb(head, hair, [side * 0.64, -0.52, 0.24], [side * 0.3, -0.8, 0.5], 0.1)
  }
  ball(head, hair, 0, -0.78, 0.4, 0.42, 0.22, 0.32)
  ball(head, skinDark, 0, -0.1, 0.8, 0.105, 0.08, 0.09)
  limb(head, skin, [0, 0.1, 0.76], [0, -0.06, 0.815], 0.048)
  const smile = put(head, new TorusGeometry(0.24, 0.024, 8, 24, Math.PI * 0.56), paint('#8f4f42'), 0, -0.2, 0.742)
  smile.rotation.z = Math.PI * 1.22
  put(head, new TorusGeometry(0.055, 0.014, 6, 16), dark, 0.84, -0.27, 0.02)

  // Hair: a cap with locks swept across the forehead
  const cap = put(head, new SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.16, -0.08, 0.87, 0.95, 0.83)
  cap.rotation.x = -0.24
  ball(head, hair, 0, 0.05, -0.32, 0.8, 0.8, 0.6)
  for (const side of [-1, 1]) ball(head, hair, side * 0.74, 0.28, 0.12, 0.12, 0.34, 0.26)
  const locks = [
    [-0.5, 0.72, 0.42, 0.34, 0.2, 0.34, 0.5], [-0.15, 0.86, 0.46, 0.42, 0.22, 0.36, 0.15], [0.26, 0.82, 0.46, 0.4, 0.23, 0.36, -0.3],
    [0.55, 0.62, 0.42, 0.28, 0.2, 0.3, -0.75], [0.36, 0.55, 0.64, 0.24, 0.13, 0.15, -0.55], [0, 1.02, 0.05, 0.5, 0.2, 0.5, 0.05],
    [-0.4, 0.95, -0.05, 0.36, 0.2, 0.45, 0.4], [0.42, 0.95, -0.02, 0.36, 0.2, 0.45, -0.4],
  ]
  for (const [x, y, z, sx, sy, sz, turn] of locks) ball(head, hair, x, y, z, sx, sy, sz).rotation.z = turn

  // Small features would cast ragged shadows across the face.
  head.traverse(o => { o.receiveShadow = false })

  return { person, head, legs, eyes, setArm }
}
