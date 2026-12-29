// A soft mouse click made from two tiny bursts of noise, so there is no file to download.
let ctx
let sound

function build() {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.round(rate * 0.07), rate)
  const data = buffer.getChannelData(0)
  // Press, then a lighter release.
  for (const [at, level] of [[0, 1], [0.045, 0.45]]) {
    const start = Math.round(at * rate)
    for (let i = 0; i < rate * 0.012; i++) {
      const t = i / rate
      data[start + i] += level * Math.exp(-t * 420) * (0.55 * (Math.random() * 2 - 1) + 0.45 * Math.sin(2 * Math.PI * 2100 * t))
    }
  }
  return buffer
}

export function playClick() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    sound ??= build()
    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    gain.gain.value = 0.35
    source.buffer = sound
    source.connect(gain).connect(ctx.destination)
    source.start()
  } catch { /* no sound available */ }
}
