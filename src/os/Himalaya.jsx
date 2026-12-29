import { memo } from 'react'

// The mountains are drawn from a fixed seed, so they look the same on every visit.
let seed = 11
const random = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const jitter = n => (random() - 0.5) * n
const path = points => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`

/** A jagged line from one point down to another. */
function edge([x1, y1], [x2, y2], steps, rough) {
  const points = [[x1, y1]]
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    points.push([x1 + (x2 - x1) * t + jitter(rough), y1 + (y2 - y1) * t ** 1.12 + jitter(rough * 0.5)])
  }
  return [...points, [x2, y2]]
}

/** Snow hangs down in uneven teeth between an outer edge and the central ridge. */
function snowline(from, to, teeth, drop) {
  const points = []
  for (let i = 1; i < teeth * 2; i++) {
    const t = i / (teeth * 2)
    points.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + (i % 2 ? drop * (0.7 + random() * 0.7) : -drop * 0.45)])
  }
  return points
}

/** One peak: a shaded left face, a lit right face, and snow on both. */
function peak(x, y, reach, snow = 5) {
  const base = 800
  const left = edge([x, y], [x - reach, base], 12, reach * 0.09)
  const right = edge([x, y], [x + reach, base], 12, reach * 0.09)
  const ridge = edge([x, y], [x - reach * 0.12, base], 12, reach * 0.13)
  const cap = (side, k) => [...side.slice(0, k + 1), ...snowline(side[k], ridge[k], 3, reach * 0.1), ...ridge.slice(0, k + 1).reverse()]
  return {
    shade: path([...left, ...[...ridge].reverse()]),
    lit: path([...right, ...[...ridge].reverse()]),
    snowShade: snow ? path(cap(left, snow)) : null,
    snowLit: snow ? path(cap(right, snow)) : null,
  }
}

const FAR = [[40, 455, 170], [215, 415, 190], [430, 440, 170], [715, 405, 200], [905, 440, 170], [1130, 395, 210], [1400, 420, 190], [1580, 445, 170]].map(p => peak(...p, 3))
const MAIN = [
  [95, 425, 215, 4], [1540, 385, 240, 5], [320, 372, 235, 5], [835, 392, 215, 4], [1262, 318, 285, 6], [1040, 376, 215, 4],
  [592, 268, 215, 5], [540, 236, 275, 6], // the last two form the fishtail summit
].map(p => peak(...p))
const STARS = Array.from({ length: 90 }, () => [random() * 1600, random() * 430, 0.7 + random() * 1.5])

const FLAGS = ['#2f6fc4', '#f7f5ee', '#d8402f', '#2f9a58', '#f5bf2c'] // sky, air, fire, water, earth
function flagLine([x1, y1], [x2, y2], sag) {
  const at = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)]
  const count = Math.round(Math.hypot(x2 - x1, y2 - y1) / 21)
  const flags = []
  for (let i = 0; i < count; i++) {
    const a = at((i + 0.12) / count)
    const b = at((i + 0.88) / count)
    flags.push({ color: FLAGS[i % 5], d: path([a, b, [b[0] + 1, b[1] + 15], [a[0] + 1, a[1] + 15]]) })
  }
  return { cord: `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`, flags }
}
const LINES = [flagLine([0, -238], [-300, -22], 34), flagLine([0, -238], [-128, 2], 12), flagLine([0, -238], [128, 2], 12), flagLine([0, -238], [330, -34], 36)]

const Pine = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path className="w-tree" d="M-20 0h40L0-46Z" />
    <path className="w-tree-top" d="M-15-24h30L0-72Z" />
  </g>
)
const House = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path className="w-wall" d="M-17-20h34V0h-34Z" />
    <path className="w-brick" d="M-17-8h34V0h-34Z" />
    <path className="w-roof" d="M-23-19 0-35l23 16Z" />
    <path className="w-window" d="M-10-17h6v7h-6ZM4-17h6v7H4Z" />
  </g>
)

function Stupa() {
  return (
    <>
      <path className="w-plinth" d="M-118 0v-16h236V0ZM-96-16v-15H96v15ZM-78-31v-13H78v13Z" />
      <path className="w-plinth-lit" d="M-118-16h236v4h-236ZM-96-31H96v4H-96ZM-78-44H78v4H-78Z" />
      <path className="w-dome" d="M-68-44C-76-108-44-138 0-138S76-108 68-44Z" />
      <path className="w-dome-shade" d="M-68-44C-76-108-44-138 0-138-30-124-46-92-38-44Z" />
      <path className="w-saffron" d="M-64-92q16 20 32 0 16 20 32 0 16 20 32 0 16 20 32 0" />
      <path className="w-gold" d="M-23-172h46v36h-46Z" />
      <path className="w-gold-lit" d="M-27-176h54v6h-54Z" />
      <path className="w-eye" d="M-18-153q7-8 14 0-7 5-14 0ZM4-153q7-8 14 0-7 5-14 0Z" />
      <circle cx="-11" cy="-153.500" r="2.300" fill="#1c2c4c" /><circle cx="11" cy="-153.500" r="2.300" fill="#1c2c4c" />
      <path className="w-brow" d="M-19-161q8-6 16 0M3-161q8-6 16 0M0-151q-3 6 1 7 3 0 2-3" />
      {[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} className={i % 2 ? 'w-gold' : 'w-gold-lit'} d={`M${-19 + i * 2.3}-${176 + i * 7}h${38 - i * 4.6}l-2-7h-${34 - i * 4.6}Z`} />)}
      <path className="w-gold" d="M-13-225h26l-4-6H-9Z" />
      <path className="w-gold-lit" d="M-2.500-231h5L0-246Z" />
    </>
  )
}

/** Desktop wallpaper: the Himalaya at sunrise, day, sunset or night. */
function Himalaya({ scene, small, still }) {
  const view = { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true }
  // Phones only see the middle of the picture, so the stupa moves in.
  const stupa = small ? 'translate(715 772) scale(.9)' : 'translate(1118 770)'
  return (
    <div className={`wall scene-${scene} ${still ? 'is-still' : ''}`} aria-hidden="true">
      <svg {...view}>
        <defs>
          <linearGradient id="w-sky" x1="0" y1="0" x2="0" y2="1">
            <stop className="w-sky-1" offset="0" /><stop className="w-sky-2" offset=".36" /><stop className="w-sky-3" offset=".62" />
          </linearGradient>
          <linearGradient id="w-mist" x1="0" y1="0" x2="0" y2="1">
            <stop className="w-mist" offset="0" stopOpacity="0" /><stop className="w-mist" offset="1" stopOpacity=".85" />
          </linearGradient>
          <radialGradient id="w-glow"><stop className="w-sun-stop" offset="0" stopOpacity=".6" /><stop className="w-sun-stop" offset="1" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#w-sky)" />
        <g className="w-stars">{STARS.map(([x, y, r], i) => <circle key={i} cx={x.toFixed(0)} cy={y.toFixed(0)} r={r.toFixed(1)} />)}</g>
        <g className="w-moon"><circle r="70" fill="url(#w-glow)" /><path d="M10-34a35 35 0 1 0 25 47A29 29 0 0 1 10-34Z" /></g>
        <g className="w-sun"><circle r="210" fill="url(#w-glow)" /><circle className="w-disc" r="58" /></g>
        {FAR.map((p, i) => <g key={i}><path className="w-far-shade" d={p.shade} /><path className="w-far-lit" d={p.lit} /><path className="w-far-snow" d={p.snowLit} /></g>)}
        {MAIN.map((p, i) => <g key={i}><path className="w-rock-shade" d={p.shade} /><path className="w-rock-lit" d={p.lit} /><path className="w-snow-shade" d={p.snowShade} /><path className="w-snow-lit" d={p.snowLit} /></g>)}
        <rect y="500" width="1600" height="200" fill="url(#w-mist)" />
      </svg>
      <svg {...view} className="w-clouds">
        <path d="M210 330h170a22 22 0 0 0-8-42 38 38 0 0 0-70-14 30 30 0 0 0-50 14 22 22 0 0 0-42 42ZM1330 268h140a18 18 0 0 0-6-35 32 32 0 0 0-60-12 25 25 0 0 0-42 14 17 17 0 0 0-32 33ZM820 210h110a14 14 0 0 0-5-28 25 25 0 0 0-46-9 20 20 0 0 0-33 10 14 14 0 0 0-26 27Z" />
      </svg>
      <svg {...view}>
        <path className="w-hill-1" d="M0 660c150-60 280-40 430-8s260-50 420-30 260 50 400 10 240-40 350-20v300H0Z" />
        <path className="w-terrace" d="M40 700c120-40 240-24 380 4M20 728c140-38 270-20 420 6M1210 668c120-34 240-40 390-22M1190 696c140-34 270-38 410-20M1230 724c130-26 250-28 370-14" />
        <House x={372} y={694} /><House x={420} y={712} k={0.85} /><House x={1430} y={676} /><House x={1482} y={690} k={0.8} />
        <path className="w-hill-2" d="M0 772c200-66 380-44 600-12s400 6 560-8 300-46 440-22v200H0Z" />
        <g transform={stupa}><Stupa /></g>
        <Pine x={905} y={780} k={0.8} /><Pine x={950} y={786} k={0.6} /><Pine x={1500} y={752} k={0.9} /><Pine x={1556} y={760} k={1.15} />
        <path className="w-hill-3" d="M0 838c300-62 620-44 900-20s480 4 700-28v140H0Z" />
      </svg>
      <svg {...view} className="w-flags">
        <g transform={stupa}>
          {LINES.map((line, i) => (
            <g key={i}>
              <path className="w-cord" d={line.cord} />
              {line.flags.map((f, k) => <path key={k} className="w-flag" d={f.d} fill={f.color} style={{ animationDelay: `${-((k * 0.23 + i * 0.7) % 2.6)}s` }} />)}
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}

export default memo(Himalaya)
