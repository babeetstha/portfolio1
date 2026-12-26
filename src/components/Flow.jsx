import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { FlowContext } from './flow-context'

/** The line of data that follows the visitor down the page. */
export default function Flow({ children }) {
  const flowRef = useRef(null)
  const reduced = useReducedMotion()
  const target = useMotionValue(0)
  const height = useMotionValue(1)
  const head = useSpring(target, { stiffness: 140, damping: 28, restDelta: 0.5 })
  const scaleY = useTransform([head, height], ([h, full]) => Math.min(1, Math.max(0, h / full)))

  useEffect(() => {
    const update = () => {
      const flow = flowRef.current
      if (!flow) return
      const vh = window.innerHeight
      const rect = flow.getBoundingClientRect()
      const left = document.documentElement.scrollHeight - vh - window.scrollY
      // The head rides at 60% of the viewport, then runs to the end over the last screen.
      const nearEnd = Math.min(1, Math.max(0, 1 - left / vh))
      const y = vh * (0.6 + 0.4 * nearEnd) - rect.top
      height.set(rect.height)
      target.set(left < 2 ? rect.height : Math.min(rect.height, Math.max(0, y)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(flowRef.current)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [height, target])

  const value = useMemo(() => ({ flowRef, head }), [head])

  return (
    <FlowContext.Provider value={value}>
      <div className="flow" ref={flowRef}>
        <div className="flow-track" aria-hidden="true">
          <motion.div className="flow-fill" style={{ scaleY: reduced ? 1 : scaleY }} />
          {!reduced && <motion.div className="flow-head" style={{ y: head }} />}
        </div>
        {children}
      </div>
    </FlowContext.Provider>
  )
}

/** A stop on the line. It lights when the stream reaches it. */
export function Stop({ onReach, small = false }) {
  const { flowRef, head } = useContext(FlowContext)
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const [lit, setLit] = useState(false)

  useMotionValueEvent(head, 'change', y => {
    if (!ref.current || !flowRef.current) return
    const top = ref.current.getBoundingClientRect().top - flowRef.current.getBoundingClientRect().top
    const reached = y >= top
    if (reached !== lit) {
      setLit(reached)
      if (reached) onReach?.()
    }
  })

  return <span ref={ref} aria-hidden="true" className={`stop ${small ? 'stop-small' : ''} ${lit || reduced ? 'is-lit' : ''}`} />
}
