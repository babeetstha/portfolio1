// Arcade driving, kept apart from the drawing so it can be tested alone.
import { BOUNDS } from './layout.js'

const TOP = 19
const REVERSE = -8
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a))
const clamp = (n, low, high) => Math.min(high, Math.max(low, n))

export function createCar({ x, z, heading }) {
  return { x, z, heading, speed: 0, vx: 0, vz: 0, steer: 0 }
}

/**
 * input: { throttle -1..1, steer -1..1 (left is +) } or { stick: { x, z } },
 * where the stick points to where the car should go on screen.
 */
export function drive(car, input, dt, solids = []) {
  let { throttle = 0, steer = 0 } = input
  let top = TOP
  if (input.stick) {
    const pull = Math.min(1, Math.hypot(input.stick.x, input.stick.z))
    if (pull > 0.12) {
      const turn = wrap(Math.atan2(input.stick.x, input.stick.z) - car.heading)
      steer = clamp(turn * 2.2, -1, 1)
      throttle = 1
      // A gentle push drives slowly, and sharp turns slow down too.
      top = TOP * pull * (Math.abs(turn) > 1.2 ? 0.5 : 1)
    }
  }

  if (throttle > 0) car.speed += throttle * (car.speed < 0 ? 40 : 20) * dt
  else if (throttle < 0) car.speed += throttle * (car.speed > 0 ? 42 : 14) * dt
  car.speed -= car.speed * (throttle ? 0.55 : 1.7) * dt
  if (car.speed > top) car.speed -= (car.speed - top) * Math.min(1, dt * 5)
  car.speed = clamp(car.speed, REVERSE, TOP)

  car.steer += (steer - car.steer) * Math.min(1, dt * 10)
  const grip = clamp(car.speed / 7, -1, 1)
  car.heading = wrap(car.heading + car.steer * grip * 2.8 * dt)

  // The car slides a little before it follows its nose.
  const hold = Math.min(1, dt * 7)
  car.vx += (Math.sin(car.heading) * car.speed - car.vx) * hold
  car.vz += (Math.cos(car.heading) * car.speed - car.vz) * hold
  car.x += car.vx * dt
  car.z += car.vz * dt

  for (const s of solids) {
    const dx = car.x - s.x
    const dz = car.z - s.z
    const gap = s.r + 1.3
    const d = Math.hypot(dx, dz)
    if (d < gap) {
      const nx = d ? dx / d : 1
      const nz = d ? dz / d : 0
      car.x = s.x + nx * gap
      car.z = s.z + nz * gap
      const into = car.vx * nx + car.vz * nz
      if (into < 0) {
        car.vx -= into * nx
        car.vz -= into * nz
        car.speed *= 1 - Math.min(0.9, -into * dt * 1.5)
        // Nose first into something: turn along its side instead of stopping dead.
        const fx = Math.sin(car.heading)
        const fz = Math.cos(car.heading)
        if (car.speed > 0 && fx * nx + fz * nz < 0) {
          const way = fz * nx - fx * nz >= 0 ? 1 : -1
          car.heading = wrap(car.heading + clamp(wrap(Math.atan2(-nz * way, nx * way) - car.heading), -1, 1) * 9 * dt)
        }
      }
    }
  }
  const edge = Math.hypot(car.x / BOUNDS.x, car.z / BOUNDS.z)
  if (edge > 1) {
    car.x /= edge
    car.z /= edge
    car.speed *= 1 - Math.min(0.9, 3 * dt)
  }
  return car
}
