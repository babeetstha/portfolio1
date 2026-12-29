import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { FiMaximize2, FiMinimize2, FiMinus, FiX } from 'react-icons/fi'

/** A window you can drag by its bar, resize by its corner, or move with the arrow keys. */
export default function Window({ win, app, active, small, dispatch, children }) {
  const el = useRef(null)
  const drag = useRef(null)
  const { id, x, y, w, h, z, min, max } = win
  const filled = max || small

  useEffect(() => {
    if (active && !min && !el.current.contains(document.activeElement)) {
      (el.current.querySelector('[data-autofocus]') ?? el.current).focus({ preventScroll: true })
    }
  }, [active, min])

  const grab = kind => e => {
    if (filled || e.button || e.target.closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { kind, px: e.clientX, py: e.clientY, x, y, w, h }
  }
  const move = e => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    dispatch(d.kind === 'move' ? { type: 'place', id, x: d.x + dx, y: d.y + dy } : { type: 'place', id, w: d.w + dx, h: d.h + dy })
  }
  const drop = () => { drag.current = null }
  const handlers = kind => ({ onPointerDown: grab(kind), onPointerMove: move, onPointerUp: drop, onPointerCancel: drop })

  const onBarKey = e => {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]
    if (!step || filled || e.target !== e.currentTarget) return
    e.preventDefault()
    const [dx, dy] = step
    dispatch(e.shiftKey ? { type: 'place', id, w: w + dx, h: h + dy } : { type: 'place', id, x: x + dx, y: y + dy })
  }

  return (
    <motion.section
      ref={el}
      role="dialog"
      aria-label={app.name}
      tabIndex={-1}
      className={`win ${active ? 'is-active' : ''} ${filled ? 'is-max' : ''}`}
      style={{ zIndex: z, display: min ? 'none' : undefined, ...(filled ? {} : { left: x, top: y, width: w, height: h }) }}
      initial={{ opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onPointerDownCapture={() => { if (!active) dispatch({ type: 'focus', id }) }}
      onFocusCapture={() => { if (!active) dispatch({ type: 'focus', id }) }}
    >
      <header
        className="win-bar"
        tabIndex={filled ? undefined : 0}
        aria-label={`${app.name} title bar. Arrow keys move the window, Shift and arrow keys resize it.`}
        {...handlers('move')}
        onKeyDown={onBarKey}
        onDoubleClick={e => { if (!small && !e.target.closest('button')) dispatch({ type: 'max', id }) }}
      >
        <app.Icon aria-hidden="true" />
        <h2>{app.name}</h2>
        <button type="button" aria-label={`Minimise ${app.name}`} onClick={() => dispatch({ type: 'min', id })}><FiMinus /></button>
        {!small && (
          <button type="button" aria-label={max ? `Restore ${app.name}` : `Maximise ${app.name}`} onClick={() => dispatch({ type: 'max', id })}>
            {max ? <FiMinimize2 size={15} /> : <FiMaximize2 size={15} />}
          </button>
        )}
        <button type="button" className="win-x" aria-label={`Close ${app.name}`} onClick={() => dispatch({ type: 'close', id })}><FiX /></button>
      </header>
      <div className={`win-body ${app.flush ? 'is-flush' : ''}`}>{children}</div>
      {!filled && <span className="win-grip" aria-hidden="true" {...handlers('size')} />}
    </motion.section>
  )
}
