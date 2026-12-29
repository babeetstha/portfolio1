import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { FiCheck, FiChevronRight, FiMap, FiVolume2, FiX } from 'react-icons/fi'
import { links } from '../data'
import { createWorld } from './world'
import { DRIVES, STOPS } from './layout'
import { CONTENT } from './stops'
import OnCall from './OnCall'
import MatchStacks from './MatchStacks'

const SAVE = 'drive-done'
const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
}
const TASKS = { about: 'Collect the facts', skills: 'Extract, Transform, Load', education: 'Reach every ring', contact: 'Honk at the mast' }

const load = () => {
  try { return (JSON.parse(localStorage.getItem(SAVE)) ?? []).filter(id => id in CONTENT) } catch { return [] }
}
const save = list => {
  try { localStorage.setItem(SAVE, JSON.stringify(list)) } catch { /* private browsing */ }
}

function beep(audio) {
  try {
    audio.current ??= new AudioContext()
    const ctx = audio.current
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.07, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    gain.connect(ctx.destination)
    for (const pitch of [370, 466]) {
      const tone = ctx.createOscillator()
      tone.type = 'square'
      tone.frequency.value = pitch
      tone.connect(gain)
      tone.start()
      tone.stop(ctx.currentTime + 0.35)
    }
  } catch { /* no sound available */ }
}

/** Drag anywhere on the pad to point the car. */
function Stick({ onMove }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2)
    let y = (e.clientY - r.top - r.height / 2) / (r.height / 2)
    const d = Math.max(1, Math.hypot(x, y))
    x /= d
    y /= d
    setKnob({ x, y })
    onMove({ x, z: y })
  }
  const stop = () => {
    setKnob({ x: 0, y: 0 })
    onMove(null)
  }
  return (
    <div
      className="stick"
      aria-hidden="true"
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
      onPointerMove={e => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <span style={{ transform: `translate(${knob.x * 38}px, ${knob.y * 38}px)` }} />
    </div>
  )
}

export default function Drive({ onClose }) {
  const dialog = useRef(null)
  const canvas = useRef(null)
  const heading = useRef(null)
  const world = useRef(null)
  const audio = useRef(null)
  const reduced = useReducedMotion()
  const [failed, setFailed] = useState(false)
  const [done, setDone] = useState(load)
  const [near, setNear] = useState(null)
  const [panel, setPanel] = useState('welcome') // welcome, map, finish, or a stop id
  const [playing, setPlaying] = useState(false) // a challenge is open inside the panel
  const [task, setTask] = useState(null)
  const [toast, setToast] = useState(null)

  const say = useCallback(text => setToast({ text, key: Math.random() }), [])

  const finish = useCallback(id => {
    setTask(null)
    setPlaying(false)
    setPanel(id)
    setDone(list => {
      if (list.includes(id)) return list
      const next = [...list, id]
      save(next)
      return next
    })
  }, [])

  // Build the world once, inside a modal dialog that takes over the page.
  useEffect(() => {
    const el = dialog.current
    if (!el.open) el.showModal()
    document.documentElement.style.overflow = 'hidden'
    let live = true
    const emit = (type, detail) => {
      if (type === 'near') setNear(detail)
      if (type === 'progress') setTask(detail)
      if (type === 'done') finish(detail)
      if (type === 'wrong') say('Wrong gate. Start again from Extract.')
      if (type === 'far') say('Too far away. Get closer to the mast.')
      if (type === 'fail') {
        setTask(null)
        setPanel(detail.id)
        say('Out of time. Have another go.')
      }
    }
    // Signs in the world are drawn with the site's own font.
    Promise.allSettled([document.fonts.load('800 48px "Archivo Variable"')]).then(() => {
      if (!live) return
      try {
        world.current = createWorld(canvas.current, { emit, done: load(), reduced: Boolean(reduced) })
        world.current.pause(true)
        if (import.meta.env.DEV) window.__world = world.current
      } catch (error) {
        console.error(error)
        setFailed(true)
      }
    })
    return () => {
      live = false
      world.current?.dispose()
      world.current = null
      document.documentElement.style.overflow = ''
    }
  }, [finish, say, reduced])

  useEffect(() => {
    world.current?.pause(Boolean(panel))
    if (panel) heading.current?.focus()
    else canvas.current?.focus()
  }, [panel])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const honk = useCallback(() => {
    beep(audio)
    world.current?.honk()
  }, [])

  const open = id => {
    setPlaying(false)
    setPanel(id)
  }
  const closePanel = () => {
    setPlaying(false)
    setPanel(null)
  }

  useEffect(() => {
    if (panel) return
    const held = new Set()
    const apply = () => {
      if (!world.current) return
      world.current.input.throttle = held.has('up') - held.has('down')
      world.current.input.steer = held.has('left') - held.has('right')
    }
    const onDown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (KEYS[e.code]) {
        held.add(KEYS[e.code])
        apply()
        e.preventDefault()
      } else if (e.code === 'Space' || e.code === 'KeyH') {
        if (e.target.tagName === 'BUTTON' && e.code === 'Space') return
        e.preventDefault()
        if (!e.repeat) honk()
      } else if (e.code === 'Enter' && near && !task && e.target.tagName !== 'BUTTON') {
        e.preventDefault()
        setPanel(near)
      }
    }
    const onUp = e => {
      held.delete(KEYS[e.code])
      apply()
    }
    const release = () => {
      held.clear()
      apply()
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', release)
    return () => {
      release()
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', release)
    }
  }, [panel, near, task, honk])

  const begin = id => {
    if (!DRIVES[id]) return setPlaying(true)
    world.current?.startChallenge(id)
    setPanel(null)
  }
  const pass = id => {
    world.current?.complete(id)
    finish(id)
  }
  const giveUp = () => {
    world.current?.cancel()
    setTask(null)
  }
  const goTo = id => {
    giveUp()
    world.current?.goTo(id)
    open(id)
  }
  const onCancel = e => {
    e.preventDefault()
    if (panel && panel !== 'welcome') closePanel()
    else onClose()
  }

  const stop = CONTENT[panel]
  const isDone = done.includes(panel)
  const allDone = done.length === STOPS.length

  return (
    <dialog ref={dialog} className="drive" aria-label="Drive through my career" onCancel={onCancel}>
      <canvas ref={canvas} tabIndex={-1} aria-label="A small 3D world. Drive with the arrow keys, or use the map to jump between stops." />

      <div className="drive-top">
        <button type="button" className="drive-btn" onClick={onClose}><FiX aria-hidden="true" /> Exit</button>
        {task && (
          <p className="drive-task" role="status">
            <strong>{TASKS[task.id]}</strong> {task.count} of {task.total}{task.left != null && <span>{task.left} s</span>}
            <button type="button" onClick={giveUp}>Stop</button>
          </p>
        )}
        <button type="button" className="drive-btn" onClick={() => open('map')}><FiMap aria-hidden="true" /> {done.length} of {STOPS.length}</button>
      </div>

      {toast && <p key={toast.key} className="drive-toast" role="status">{toast.text}</p>}

      {!panel && (
        <div className="drive-bottom">
          <Stick onMove={stick => { if (world.current) world.current.input.stick = stick }} />
          {near && !task && (
            <button type="button" className="btn drive-open" onClick={() => open(near)}>
              {CONTENT[near].title} <kbd>Enter</kbd><FiChevronRight aria-hidden="true" />
            </button>
          )}
          <button type="button" className="drive-btn drive-honk" onClick={honk} aria-label="Honk"><FiVolume2 size={22} aria-hidden="true" /></button>
        </div>
      )}

      {panel && (
        <div className={`drive-panel ${playing ? 'is-wide' : ''}`}>
          {panel !== 'welcome' && !failed && (
            <button type="button" className="icon-btn drive-close" onClick={closePanel} aria-label="Close and keep driving"><FiX size={20} /></button>
          )}

          {failed ? (
            <>
              <h2 ref={heading} tabIndex={-1}>This needs 3D graphics</h2>
              <p>Your browser couldn't start WebGL. Everything here is also on the normal page.</p>
              <button type="button" className="btn" onClick={onClose}>Back to the site</button>
            </>
          ) : panel === 'welcome' ? (
            <>
              <h2 ref={heading} tabIndex={-1}>Drive through my career</h2>
              <p>Six stops, six challenges. Follow the arrow to the next stop, and knock over whatever you like on the way.</p>
              <dl className="facts for-keys">
                <div><dt>Drive</dt><dd>Arrow keys or WASD</dd></div>
                <div><dt>Open a stop</dt><dd>Enter</dd></div>
                <div><dt>Honk</dt><dd>Space</dd></div>
              </dl>
              <dl className="facts for-touch">
                <div><dt>Drive</dt><dd>Drag the round pad</dd></div>
                <div><dt>Open a stop</dt><dd>Tap its button</dd></div>
              </dl>
              <button type="button" className="btn" onClick={closePanel}>Start driving</button>
            </>
          ) : panel === 'map' ? (
            <>
              <h2 ref={heading} tabIndex={-1}>Stops</h2>
              <p>Not in the mood to drive? Jump straight to a stop.</p>
              <ul className="stops">
                {STOPS.map(s => (
                  <li key={s.id}>
                    <button type="button" onClick={() => goTo(s.id)}>
                      {s.name} <span>{done.includes(s.id) ? <><FiCheck aria-hidden="true" /> Done</> : CONTENT[s.id].challenge}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : panel === 'finish' ? (
            <>
              <h2 ref={heading} tabIndex={-1}>You finished the whole route</h2>
              <p>That's my career in six stops. If you'd like to work together, my CV and inbox are both open.</p>
              <div className="actions">
                <a className="btn" href={links.cv} download>Download CV</a>
                <a className="btn btn-quiet" href={`mailto:${links.email}`}>Email me</a>
              </div>
            </>
          ) : playing ? (
            <>
              <h2 ref={heading} tabIndex={-1}>{stop.challenge}</h2>
              {panel === 'experience' ? <OnCall onPass={() => pass(panel)} /> : <MatchStacks onPass={() => pass(panel)} />}
            </>
          ) : (
            <>
              <h2 ref={heading} tabIndex={-1}>{stop.title}</h2>
              {isDone && <p className="done-note"><FiCheck aria-hidden="true" /> Challenge complete</p>}
              {stop.body}
              {isDone && stop.reward}
              {!isDone && (
                <div className="dare">
                  <h3>{stop.challenge}</h3>
                  {stop.how && <p>{stop.how}</p>}
                </div>
              )}
              <div className="actions">
                {isDone ? (
                  <>
                    <button type="button" className="btn" onClick={allDone ? () => open('finish') : closePanel}>{allDone ? 'See the finish' : 'Keep driving'}</button>
                    <button type="button" className="btn btn-quiet" onClick={() => begin(panel)}>Play again</button>
                  </>
                ) : (
                  <button type="button" className="btn" onClick={() => begin(panel)}>Start challenge</button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}
