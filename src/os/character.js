import { DirectionalLight, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { makePerson } from '../drive/person'

const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
const between = (a, b) => a + Math.random() * (b - a)
const ease = t => t * t * (3 - 2 * t)

/**
 * The character, on the desktop and on the page. He is drawn on a small canvas inside `el`,
 * and walking moves `el` itself, so only a small area is ever repainted.
 */
export function createBuddy(el, canvas, { reduced }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  renderer.shadowMap.enabled = true
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new Scene()
  const { person, head, legs, eyes, mouth, setArm } = makePerson()
  scene.add(person)
  // Soft studio light from all around
  const studio = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const surround = studio.fromScene(room, 0.04)
  room.dispose()
  studio.dispose()
  scene.environment = surround.texture
  scene.environmentIntensity = 0.6
  const key = new DirectionalLight('#fff0d8', 2.3)
  key.position.set(-5, 9, 8)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 7, bottom: -1 })
  key.shadow.bias = -0.001
  key.shadow.normalBias = 0.03
  scene.add(key)
  const rim = new DirectionalLight('#ffb531', 1.6)
  rim.position.set(6, 5, -5)
  scene.add(rim)
  const camera = new PerspectiveCamera(22, 1, 0.1, 60)
  camera.position.set(0, 3.9, 18.4)
  camera.lookAt(0, 3.25, 0)

  let size = 0
  let x = null
  let target = 0
  let spots = []
  let stroll = false
  let paused = false
  let frame = 0
  let last = 0
  let time = 0
  let phase = 0
  let gait = 0 // 0 standing, 1 walking
  let facing = 0
  let waveFor = 0
  let talking = false
  let wave = 0
  let blinkAt = 2
  let strollAt = between(12, 20)
  let gaze = null // where the visitor is pointing, in screen pixels
  let gazeAt = -10
  let glance = [0, 0]
  let glanceAt = 0

  const place = () => { el.style.transform = `translate3d(${(x - size / 2).toFixed(1)}px, 0, 0)` }
  const draw = () => renderer.render(scene, camera)
  const nearest = to => spots.reduce((best, s) => (best === null || Math.abs(s - to) < Math.abs(best - to) ? s : best), null)

  function step(dt) {
    time += dt

    // Walk to the target, easing in and out of the stride.
    const gap = target - x
    const walking = Math.abs(gap) > 2
    if (walking) {
      const pace = size * 0.62 * Math.max(0.35, gait)
      x += Math.sign(gap) * Math.min(Math.abs(gap), pace * dt)
      place()
    } else if (stroll && spots.length && time > strollAt && !waveFor) {
      const near = spots.filter(s => Math.abs(s - x) > size * 0.4 && Math.abs(s - x) < size * 1.6)
      if (near.length) target = near[Math.floor(Math.random() * near.length)]
      strollAt = time + between(14, 26)
    }
    gait += ((walking ? 1 : 0) - gait) * Math.min(1, dt * 7)
    facing += ((walking ? Math.sign(gap) * 1.15 : 0) - facing) * Math.min(1, dt * 6)
    phase += dt * 8.5 * gait
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(phase + i * Math.PI) * 0.55 * gait })

    // Breathing, and a slow shift of weight while standing.
    const breath = Math.sin(time * 1.9)
    person.rotation.y = facing + Math.sin(time * 0.5) * 0.05 * (1 - gait)
    person.rotation.z = Math.sin(time * 0.75) * 0.012 * (1 - gait) + Math.sin(phase) * 0.03 * gait
    person.position.y = Math.abs(Math.cos(phase)) * 0.1 * gait
    person.scale.set(1 + breath * 0.004, 1 + breath * 0.007, 1 + breath * 0.012)

    // Eyes follow the pointer. Left alone, he looks around by himself.
    if (time > glanceAt) {
      glance = Math.random() < 0.45 ? [0, 0] : [between(-0.6, 0.6), between(-0.12, 0.16)]
      glanceAt = time + between(1.8, 4.2)
    }
    let [yaw, pitch] = glance
    if (gaze && time - gazeAt < 5) {
      const box = el.getBoundingClientRect()
      yaw = clamp((gaze[0] - (box.left + box.width / 2)) / 420, -0.95, 0.95)
      pitch = clamp((gaze[1] - (box.top + box.height * 0.25)) / 700, -0.4, 0.4)
    }
    if (waveFor) [yaw, pitch] = [0, 0]
    mouth.scale.y = waveFor || talking ? 1 + Math.sin(time * 13) * 0.35 : 1
    const quick = Math.min(1, dt * 5)
    head.rotation.y += (clamp(yaw - facing, -1.05, 1.05) - head.rotation.y) * quick
    head.rotation.x += (pitch - head.rotation.x) * quick
    head.rotation.z += ((waveFor ? 0.09 : 0) - head.rotation.z) * quick

    // Blink
    const since = time - blinkAt
    const shut = since > 0 && since < 0.13
    if (since >= 0.13) blinkAt = time + (Math.random() < 0.2 ? 0.12 : between(2.2, 5.5))
    eyes.forEach(eye => { eye.scale.y = shut ? 0.1 : 1 })

    // Wave
    waveFor = Math.max(0, waveFor - dt)
    wave = clamp(wave + (waveFor ? dt : -dt) * 2.6, 0, 1)
    setArm(ease(wave), Math.sin(time * 9.5) * wave, Math.sin(phase) * gait)
  }

  function loop(now) {
    frame = requestAnimationFrame(loop)
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)) // a frame can be stamped before the loop started
    last = now
    step(dt)
    draw()
  }
  const run = () => {
    cancelAnimationFrame(frame)
    if (paused || reduced || document.hidden || !size) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }
  const onMove = e => {
    gaze = [e.clientX, e.clientY]
    gazeAt = time
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('visibilitychange', run)

  return {
    /** Sets his size, the places he may stand, and whether he takes walks. */
    arrange({ height, free, home, enterFrom, walks }) {
      const resized = height !== size
      if (resized) {
        size = height
        renderer.setSize(height, height, false)
      }
      spots = free
      stroll = walks
      const first = x === null
      if (first) x = reduced ? home : enterFrom
      // Stay put unless something is in the way.
      const wanted = first ? home : target
      target = nearest(wanted) ?? wanted
      if (reduced) x = target
      place()
      if (reduced) draw()
      else if (resized) run()
    },
    /** Moves his mouth for as long as he is speaking. */
    talk(on) {
      talking = on
    },
    greet() {
      if (reduced) return
      waveFor = 2.3
      strollAt = Math.max(strollAt, time + 9)
    },
    pause(on) {
      paused = on
      run()
    },
    dispose() {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', run)
      scene.traverse(o => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      surround.dispose()
      renderer.dispose()
    },
  }
}
