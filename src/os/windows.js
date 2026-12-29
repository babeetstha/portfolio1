// Window state: which apps are open, where they sit and which is on top.
const BAR = 56 // taskbar height
const MIN = { w: 320, h: 240 }
const clamp = (n, low, high) => Math.min(Math.max(low, high), Math.max(low, n))

const fit = (win, screen) => {
  const w = clamp(win.w, MIN.w, screen.w - 16)
  const h = clamp(win.h, MIN.h, screen.h - BAR - 16)
  // Part of the title bar always stays within reach.
  return { ...win, w, h, x: clamp(win.x, 120 - w, screen.w - 120), y: clamp(win.y, 0, screen.h - BAR - 48) }
}
const top = wins => Math.max(0, ...wins.map(w => w.z))

export const activeId = wins => wins.filter(w => !w.min).sort((a, b) => b.z - a.z)[0]?.id ?? null

export function opened(id, size, screen, count = 0, z = 1) {
  const [w, h] = size
  // Later windows step down and across, to the right of the icons.
  const left = Math.max(210, (screen.w - w) / 2 + 60)
  const x = Math.min(left, screen.w - w - 16) + (count % 5) * 34 - (count ? 50 : 0)
  const y = Math.max(16, (screen.h - BAR - h) / 2 - 20) + (count % 5) * 26 - (count ? 20 : 0)
  return fit({ id, x: Math.max(8, x), y: Math.max(8, y), w, h, z, min: false, max: false }, screen)
}

export function reduce(wins, action) {
  const { type, id } = action
  const edit = change => wins.map(w => (w.id === id ? { ...w, ...change } : w))
  switch (type) {
    case 'open':
      if (wins.some(w => w.id === id)) return edit({ min: false, z: top(wins) + 1 })
      return [...wins, opened(id, action.size ?? [600, 400], action.screen, wins.length, top(wins) + 1)]
    case 'focus':
      return edit({ min: false, z: top(wins) + 1 })
    case 'close':
      return wins.filter(w => w.id !== id)
    case 'min':
      return edit({ min: true })
    case 'home':
      return wins.map(w => ({ ...w, min: true }))
    case 'max':
      return wins.map(w => (w.id === id ? { ...w, max: !w.max, z: top(wins) + 1 } : w))
    case 'place': {
      const screen = { w: window.innerWidth, h: window.innerHeight }
      const { x, y, w, h } = action
      return wins.map(win => (win.id === id ? fit({ ...win, ...Object.fromEntries(Object.entries({ x, y, w, h }).filter(([, v]) => v != null)) }, screen) : win))
    }
    case 'screen':
      return wins.map(w => fit(w, action.screen))
    default:
      return wins
  }
}
