import { useEffect, useRef, useState } from 'react'
import { FiHardDrive, FiPlay, FiRefreshCw, FiRotateCcw, FiXCircle, FiZap } from 'react-icons/fi'
import { GOAL, SHIFT, TOOLS, applyTool, createGame, step, uptime, verdict } from '../game/engine'

const ICONS = { index: FiZap, kill: FiXCircle, storage: FiHardDrive, sync: FiRefreshCw, restore: FiRotateCcw }
const DB_KEYS = ['a', 's', 'd', 'f']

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

/** A short shift as the database administrator. Calls onPass once enough alerts are fixed. */
export default function OnCall({ onPass }) {
  const game = useRef(null)
  const [phase, setPhase] = useState('ready')
  const [view, setView] = useState(createGame)
  const [tool, setTool] = useState(TOOLS[0].id)
  const passed = view.fixed >= GOAL

  const publish = () => setView(structuredClone(game.current))

  const start = () => {
    game.current = createGame()
    publish()
    setPhase('playing')
  }

  const fix = index => {
    applyTool(game.current, index, tool)
    publish()
  }

  useEffect(() => {
    if (phase !== 'playing') return
    let last = 0
    const timer = setInterval(() => {
      const now = performance.now()
      const dt = last ? Math.min(0.25, (now - last) / 1000) : 0
      last = now
      if (document.hidden) return
      step(game.current, dt)
      publish()
      if (game.current.over) setPhase('done')
    }, 80)
    return () => clearInterval(timer)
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

  if (phase === 'playing') {
    return (
      <div className="game">
        <div className="hud">
          <p><span>Time left</span><strong>{Math.ceil(SHIFT - view.time)} s</strong></p>
          <p><span>Uptime</span><strong>{uptime(view).toFixed(1)}%</strong></p>
          <p><span>Fixed</span><strong>{view.fixed} of {GOAL}</strong></p>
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
      </div>
    )
  }

  if (phase === 'done') {
    return (
      <div>
        <h3>{verdict(view)}</h3>
        <p>You fixed {view.fixed} alerts and kept {uptime(view).toFixed(1)}% uptime. {passed ? '' : `Fix ${GOAL} to pass.`}</p>
        <div className="actions">
          {passed && <button type="button" className="btn" onClick={onPass}>Finish challenge</button>}
          <button type="button" className={passed ? 'btn btn-quiet' : 'btn'} onClick={start}>Try again</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <p>Four databases are yours for {SHIFT} seconds. Read each alert, pick the matching fix, then select the database. Fix {GOAL} to pass.</p>
      <dl className="facts">
        {TOOLS.map(t => {
          const Icon = ICONS[t.id]
          return <div key={t.id}><dt>{t.fixes}</dt><dd><Icon aria-hidden="true" /> {t.label}</dd></div>
        })}
      </dl>
      <button type="button" className="btn" onClick={start}><FiPlay aria-hidden="true" /> Start shift</button>
    </div>
  )
}
