import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import { createBuddy } from './character'

// What he says, in turn, each time someone clicks him.
const LINES = [
  { text: "Hi, I'm Babit. Welcome to my desktop." },
  { text: 'I look after databases for a living. Want to query my career?', app: 'database', label: 'Open Database' },
  { text: 'Fancy a break? Take my car for a drive.', app: 'games', label: 'Open Games' },
  { text: 'Hiring? My CV fits on one page.', app: 'cv', label: 'Open CV' },
  { text: 'You can also just say hello.', app: 'contact', label: 'Open Contact' },
]
const ICONS_END = 226

/** Works out how big he is and where he can stand without a window covering him. */
function layout(desk, wins, small) {
  const { clientWidth: w, clientHeight: h } = desk
  if (small || h < 420) {
    const icons = desk.querySelector('.icons').getBoundingClientRect()
    const room = h - (icons.bottom - desk.getBoundingClientRect().top) - 12
    const height = Math.min(230, Math.round(room))
    const at = w - height * 0.5
    return room < 130 ? null : { height, free: [at], home: at, enterFrom: w + height / 2, walks: false }
  }
  const height = Math.round(Math.min(320, h * 0.44))
  const reach = height * 0.24
  const covered = x => wins.some(win => !win.min && (win.max || (x + reach > win.x && x - reach < win.x + win.w && win.y + win.h > h - height * 0.8)))
  const free = []
  for (let x = ICONS_END + reach; x <= w - height * 0.32; x += 20) if (!covered(x)) free.push(x)
  return { height, free, home: w - height * 0.75, enterFrom: w + height / 2, walks: true }
}

export default function Buddy({ wins, small, hidden, openApp }) {
  const el = useRef(null)
  const canvas = useRef(null)
  const buddy = useRef(null)
  const line = useRef(0)
  const reduced = useReducedMotion()
  const [height, setHeight] = useState(0)
  const [says, setSays] = useState(null)
  const [failed, setFailed] = useState(false)
  const [screen, setScreen] = useState(0)

  useEffect(() => {
    let made
    try {
      made = createBuddy(el.current, canvas.current, { reduced })
    } catch {
      queueMicrotask(() => setFailed(true)) // no 3D on this device, so the wallpaper stays as it is
      return
    }
    buddy.current = made
    // He walks in, then says hello once.
    const hello = setTimeout(() => {
      made.greet()
      if (!reduced) setSays(LINES[0])
    }, 3200)
    return () => {
      clearTimeout(hello)
      made.dispose()
      buddy.current = null
    }
  }, [reduced])

  useEffect(() => {
    const onResize = () => setScreen(n => n + 1)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Wait until a window has settled before stepping out of its way.
  useEffect(() => {
    const arrange = () => {
      if (!buddy.current) return
      const plan = layout(el.current.parentElement, wins, small)
      setHeight(plan?.height ?? 0)
      if (plan) buddy.current.arrange(plan)
    }
    const timer = setTimeout(arrange, 250)
    return () => clearTimeout(timer)
  }, [wins, small, screen, reduced])

  const covered = hidden || !height || wins.some(w => !w.min && (small || w.max))
  useEffect(() => {
    buddy.current?.pause(covered)
  }, [covered, reduced])

  useEffect(() => {
    if (!says) return
    const timer = setTimeout(() => setSays(null), 9000)
    return () => clearTimeout(timer)
  }, [says])

  const talk = () => {
    line.current = (line.current + 1) % LINES.length
    setSays(LINES[line.current])
    buddy.current?.greet()
  }

  if (failed) return null
  return (
    <div ref={el} className="buddy" style={{ width: height, height, visibility: height ? undefined : 'hidden' }}>
      <span className="buddy-shadow" aria-hidden="true" />
      <canvas ref={canvas} aria-hidden="true" />
      <button type="button" className="buddy-hit" onClick={talk} aria-label="Talk to the 3D character of Babit" />
      <div role="status">
        {says && (
          <div className="bubble">
            <p>{says.text}</p>
            {says.app && <button type="button" className="bubble-go" onClick={() => { setSays(null); openApp(says.app) }}>{says.label}</button>}
            <button type="button" className="bubble-x" aria-label="Close message" onClick={() => setSays(null)}><FiX /></button>
          </div>
        )}
      </div>
    </div>
  )
}
