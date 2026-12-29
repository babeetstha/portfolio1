// Interface sounds, drawn sample by sample so there are no files to download.
const { PI, exp, sin, random } = Math
const ring = (t, pitch, decay) => sin(2 * PI * pitch * t) * exp(-t * decay)

// Each sound: name, length in seconds, loudness and its wave. Noise is softened by averaging.
const SOUNDS = {
  tap: { name: 'Soft tap', length: 0.09, level: 0.4, wave: (t, soft) => ring(t, 210 + 160 * exp(-t * 90), 62) + soft * exp(-t * 260) * 0.35 },
  pop: { name: 'Bubble', length: 0.12, level: 0.3, wave: t => sin(2 * PI * (360 * t + 2600 * t * t)) * exp(-t * 38) },
  wood: { name: 'Wood', length: 0.12, level: 0.32, wave: t => ring(t, 620, 60) + ring(t, 1010, 95) * 0.45 },
  key: { name: 'Keyboard', length: 0.08, level: 0.45, wave: (t, soft) => soft * exp(-t * 130) * 0.9 + ring(t, 150, 70) * 0.6 },
  chime: { name: 'Chime', length: 0.4, level: 0.18, wave: t => ring(t, 784, 13) + ring(t, 1175, 17) * 0.5 },
}
export const SOUND_NAMES = [...Object.entries(SOUNDS).map(([id, s]) => [id, s.name]), ['off', 'Off']]
export const DEFAULT_SOUND = 'pop'

export function render(id, rate) {
  const { length, wave } = SOUNDS[id]
  const data = new Float32Array(Math.round(rate * length))
  let soft = 0
  let peak = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    soft += (random() * 2 - 1 - soft) * 0.22
    // A short fade at both ends avoids the hard edge that makes a click sound harsh.
    data[i] = wave(t, soft * 2) * Math.min(1, t / 0.0015) * Math.min(1, (length - t) / 0.01)
    peak = Math.max(peak, Math.abs(data[i]))
  }
  return data.map(v => v / peak)
}

let ctx
const built = {}

export function playSound(id) {
  if (!SOUNDS[id]) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    if (!built[id]) {
      const data = render(id, ctx.sampleRate)
      built[id] = ctx.createBuffer(1, data.length, ctx.sampleRate)
      built[id].copyToChannel(data, 0)
    }
    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    gain.gain.value = SOUNDS[id].level
    source.buffer = built[id]
    source.connect(gain).connect(ctx.destination)
    source.start()
  } catch { /* no sound available */ }
}
