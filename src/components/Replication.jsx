import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const NAMES = ['Replica A', 'Replica B', 'Replica C']
const START = 1200
const TRAVEL = 1100 // ms for a row to cross
const WRITE_EVERY = 1300
const POOL = 48

/**
 * A small working model of replication: the primary writes rows and ships them
 * to each replica. Take a replica offline and it falls behind, then catches up.
 */
export default function Replication() {
  const reduced = useReducedMotion()
  const [view, setView] = useState({ primary: START, replicas: NAMES.map(() => ({ online: true, row: START })) })
  const box = useRef(null)
  const primary = useRef(null)
  const nodes = useRef([])
  const paths = useRef([])
  const dots = useRef([])
  const sim = useRef(null)

  // Keep the wires attached to the boxes at any size.
  useEffect(() => {
    const draw = () => {
      if (!box.current) return // a last resize can arrive while the window closes
      const b = box.current.getBoundingClientRect()
      const k = box.current.offsetWidth / b.width || 1 // undoes a window's opening zoom
      const p = primary.current.getBoundingClientRect()
      const x1 = (p.right - b.left) * k
      const y1 = (p.top + p.height / 2 - b.top) * k
      nodes.current.forEach((n, i) => {
        const r = n.getBoundingClientRect()
        const x2 = (r.left - b.left) * k
        const y2 = (r.top + r.height / 2 - b.top) * k
        const mid = (x1 + x2) / 2
        paths.current[i].setAttribute('d', `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`)
      })
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return
    const state = {
      primary: START,
      replicas: NAMES.map(() => ({ online: true, row: START, sent: START, next: 0 })),
      packets: [],
    }
    sim.current = state
    let frame = 0
    let last = 0
    let clock = 0
    let nextWrite = 700
    let visible = true

    const publish = () =>
      setView({ primary: state.primary, replicas: state.replicas.map(({ online, row }) => ({ online, row })) })

    const tick = now => {
      if (!box.current) return
      frame = requestAnimationFrame(tick)
      const dt = last ? Math.min(64, now - last) : 0
      last = now
      if (!visible) return
      clock += dt
      let changed = false

      if (clock >= nextWrite) {
        state.primary += 1
        nextWrite = clock + WRITE_EVERY
        changed = true
      }
      state.replicas.forEach((r, i) => {
        if (r.online && r.sent < state.primary && clock >= r.next && state.packets.length < POOL) {
          r.sent += 1
          r.next = clock + 130
          state.packets.push({ to: i, row: r.sent, born: clock })
        }
      })
      state.packets = state.packets.filter(p => {
        if (clock - p.born < TRAVEL) return true
        state.replicas[p.to].row = p.row
        changed = true
        return false
      })
      dots.current.forEach((dot, i) => {
        const p = state.packets[i]
        if (!p) return dot.setAttribute('opacity', '0')
        const path = paths.current[p.to]
        const t = (clock - p.born) / TRAVEL
        const at = path.getPointAtLength(path.getTotalLength() * (t * t * (3 - 2 * t)))
        dot.setAttribute('class', `to-${p.to}`)
        dot.setAttribute('cx', at.x)
        dot.setAttribute('cy', at.y)
        dot.setAttribute('opacity', '1')
      })
      if (changed) publish()
    }
    frame = requestAnimationFrame(tick)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    seen.observe(box.current)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
    }
  }, [reduced])

  const toggle = i => {
    const state = sim.current
    if (state && !reduced) {
      const r = state.replicas[i]
      r.online = !r.online
      if (!r.online) {
        // Rows in flight are lost, so they have to be sent again.
        state.packets = state.packets.filter(p => p.to !== i)
        r.sent = r.row
      }
    }
    setView(v => ({ ...v, replicas: v.replicas.map((r, k) => (k === i ? { ...r, online: !r.online } : r)) }))
  }

  return (
    <figure className="repl">
      <div className="repl-stage" ref={box}>
        <svg className="repl-wires" aria-hidden="true">
          {NAMES.map((name, i) => (
            <path key={name} ref={el => { paths.current[i] = el }} className={`${view.replicas[i].online ? '' : 'is-down'} wire-${i}`} />
          ))}
          {Array.from({ length: POOL }, (_, i) => (
            <circle key={i} ref={el => { dots.current[i] = el }} r="4" opacity="0" />
          ))}
        </svg>
        <div className="db db-primary" ref={primary}>
          <strong>Primary</strong>
          <span>row {view.primary}</span>
        </div>
        <div className="repl-nodes">
          {NAMES.map((name, i) => {
            const { online, row } = view.replicas[i]
            const lag = view.primary - row
            const status = !online ? 'offline' : lag > 2 ? 'catching up' : 'in sync'
            return (
              <button
                key={name}
                type="button"
                ref={el => { nodes.current[i] = el }}
                className={`db db-replica ${online ? '' : 'is-down'} ${status === 'catching up' ? 'is-behind' : ''}`}
                aria-pressed={!online}
                aria-label={`${name}, ${status}. ${online ? 'Take offline' : 'Bring back online'}`}
                onClick={() => toggle(i)}
              >
                <strong>{name}</strong>
                <span>{status}{!reduced && lag > 2 ? `, ${lag} behind` : ''}</span>
              </button>
            )
          })}
        </div>
      </div>
      <figcaption>Select a replica to take it offline, then bring it back and watch it catch up.</figcaption>
    </figure>
  )
}
