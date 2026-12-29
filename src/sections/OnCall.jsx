import { useEffect, useRef, useState } from 'react'
import { FiHardDrive, FiPlay, FiRefreshCw, FiRotateCcw, FiXCircle, FiZap } from 'react-icons/fi'
import Section from '../components/Section'
import { links } from '../data'
import { SHIFT, TOOLS, applyTool, createGame, step, uptime, verdict } from '../game/engine'

const ICONS = { index: FiZap, kill: FiXCircle, storage: FiHardDrive, sync: FiRefreshCw, restore: FiRotateCcw }
const DB_KEYS = ['a', 's', 'd', 'f']
const BEST = 'oncall-best'

const readBest = () => {
  try { return Number(localStorage.getItem(BEST)) || 0 } catch { return 0 }
}
const saveBest = points => {
  try { localStorage.setItem(BEST, String(points)) } catch { /* private browsing */ }
}

/** A database drawn as a cylinder that empties as its health drops. */
function Cylinder({ health }) {
  const top = 14 + (1 - health / 100) * 62
  return (
    <svg className="cyl" viewBox="0 0 80 92" aria-hidden="true">
      <path className="cyl-fill" d={`M6 ${top}a34 9 0 0 1 68 0V78a34 9 0 0 1-68 0Z`} />
      <ellipse className="cyl-top" cx="40" cy={top} rx="34" ry="9" />
      <path className="cyl-line" d="M6 14v64a34 9 0 0 0 68 0V14" />
      <ellipse className="cyl-line" cx="40" cy="14" rx="34" ry="9" />
    </svg>
  )
}

function statusOf(db) {
  if (db.down) return { kind: 'down', text: 'Down, restarting' }
  if (db.note?.kind === 'fixed') return { kind: 'fixed', text: 'Fixed' }
  if (db.note?.kind === 'wrong') return { kind: 'wrong', text: 'Wrong fix' }
  if (db.alert) return { kind: 'alert', text: db.alert.text }
  return { kind: 'ok', text: 'Healthy' }
}

export default function OnCall() {
  const game = useRef(null)
  const stage = useRef(null)
  const result = useRef(null)
  const [phase, setPhase] = useState('ready')
  const [view, setView] = useState(createGame)
  const [tool, setTool] = useState(TOOLS[0].id)
  const [best, setBest] = useState(readBest)
  const [record, setRecord] = useState(false)

  const publish = () => setView(structuredClone(game.current))

  const start = () => {
    game.current = createGame()
    publish()
    setRecord(false)
    setPhase('playing')
  }

  const fix = index => {
    applyTool(game.current, index, tool)
    publish()
  }

  useEffect(() => {
    if (phase !== 'playing') return
    let visible = true
    let last = 0
    const timer = setInterval(() => {
      const now = performance.now()
      const dt = last ? Math.min(0.25, (now - last) / 1000) : 0
      last = now
      // The shift waits while the visitor is looking at something else.
      if (!visible || document.hidden) return
      step(game.current, dt)
      publish()
      if (game.current.over) {
        const { points } = game.current
        if (points > readBest()) {
          saveBest(points)
          setBest(points)
          setRecord(true)
        }
        setPhase('done')
      }
    }, 80)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    seen.observe(stage.current)
    return () => {
      clearInterval(timer)
      seen.disconnect()
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'playing') return
    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea')) return
      const picked = TOOLS[Number(e.key) - 1]
      const index = DB_KEYS.indexOf(e.key.toLowerCase())
      if (picked) setTool(picked.id)
      else if (index >= 0) {
        applyTool(game.current, index, tool)
        publish()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, tool])

  useEffect(() => {
    if (phase === 'done') result.current?.focus({ preventScroll: true })
  }, [phase])

  return (
    <Section id="play" title="Take a shift on call">
      <p className="hint">You are the database administrator for one minute. Keep all four databases running.</p>

      <div className="game" ref={stage}>
        {phase === 'ready' && (
          <div className="game-intro">
            <div>
              <h3>How it works</h3>
              <p>Read the alert, pick the matching fix, then select the database. A wrong fix costs points and makes things worse, and alerts come faster as the shift goes on.</p>
              <button type="button" className="btn" onClick={start}><FiPlay aria-hidden="true" /> Start shift</button>
              {best > 0 && <p className="game-best">Your best: {best} points</p>}
            </div>
            <dl className="facts">
              {TOOLS.map(t => {
                const Icon = ICONS[t.id]
                return (
                  <div key={t.id}>
                    <dt>{t.fixes}</dt>
                    <dd><Icon aria-hidden="true" /> {t.label}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
        )}

        {phase === 'playing' && (
          <>
            <div className="hud">
              <p><span>Time left</span><strong>{Math.ceil(SHIFT - view.time)} s</strong></p>
              <p><span>Uptime</span><strong>{uptime(view).toFixed(1)}%</strong></p>
              <p><span>Points</span><strong>{view.points}</strong></p>
            </div>
            <div className="shift" aria-hidden="true"><span style={{ transform: `scaleX(${1 - view.time / SHIFT})` }} /></div>
            <div className="dbs">
              {view.dbs.map((db, i) => {
                const { kind, text } = statusOf(db)
                return (
                  <button key={db.name} type="button" className={`dbx is-${kind}`} onClick={() => fix(i)} aria-label={`${db.name}: ${text}`}>
                    <Cylinder health={db.health} />
                    <span className="dbx-name">{db.name} <kbd>{DB_KEYS[i].toUpperCase()}</kbd></span>
                    <span className="dbx-status">{text}</span>
                  </button>
                )
              })}
            </div>
            <div className="tools" role="group" aria-label="Fixes">
              {TOOLS.map((t, i) => {
                const Icon = ICONS[t.id]
                return (
                  <button key={t.id} type="button" aria-pressed={tool === t.id} onClick={() => setTool(t.id)}>
                    <Icon aria-hidden="true" /> {t.label} <kbd>{i + 1}</kbd>
                  </button>
                )
              })}
            </div>
          </>
        )}

        {phase === 'done' && (
          <div className="game-intro">
            <div>
              <h3 ref={result} tabIndex={-1}>{verdict(view)}</h3>
              <p>
                {record ? `${view.points} points, your best yet.` : `${view.points} points. Your best is ${best}.`}{' '}
                Performance tuning, replication and recovery are what I work on as a DBA, with a little more time to think.
              </p>
              <div className="actions">
                <button type="button" className="btn" onClick={start}><FiRotateCcw aria-hidden="true" /> Play again</button>
                <a className="btn btn-quiet" href={links.cv} download>Download CV</a>
              </div>
            </div>
            <dl className="facts">
              <div><dt>Uptime</dt><dd>{uptime(view).toFixed(1)}%</dd></div>
              <div><dt>Alerts fixed</dt><dd>{view.fixed}</dd></div>
              <div><dt>Wrong fixes</dt><dd>{view.wrong}</dd></div>
              <div><dt>Outages</dt><dd>{view.outages}</dd></div>
            </dl>
          </div>
        )}
      </div>
    </Section>
  )
}
