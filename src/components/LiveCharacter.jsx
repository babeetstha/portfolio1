import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const SIZE = window.innerWidth < 950 ? 300 : 385

/** The 3D character on the page. A still picture shows until he loads, or if he can't. */
export default function LiveCharacter({ talking = false, onWave }) {
  const box = useRef(null)
  const canvas = useRef(null)
  const character = useRef(null)
  const reduced = useReducedMotion()
  const [live, setLive] = useState(false)

  useEffect(() => {
    if (reduced || navigator.connection?.saveData) return
    let gone = false
    let asked = false
    let made
    const begin = async () => {
      const { createBuddy } = await import('../os/character')
      if (gone) return
      made = createBuddy(box.current, canvas.current, { reduced: false })
      const middle = SIZE / 2
      made.arrange({ height: SIZE, free: [middle], home: middle, enterFrom: middle, walks: false })
      made.greet()
      character.current = made
      setLive(true)
    }
    // Load him only when he is about to be seen, and rest him when he isn't.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !asked) {
        asked = true
        begin().catch(() => { /* the picture stays */ })
      }
      made?.pause(!entry.isIntersecting)
    }, { threshold: 0.2 })
    observer.observe(box.current)
    return () => {
      gone = true
      observer.disconnect()
      made?.dispose()
      character.current = null
      setLive(false)
    }
  }, [reduced])

  useEffect(() => {
    character.current?.talk(talking)
  }, [talking, live])

  return (
    <div ref={box} className={`live-character ${live ? 'is-live' : ''}`} style={{ width: SIZE, height: SIZE }}>
      <img src="/portrait.webp" width="1000" height="1100" alt="3D cartoon of a smiling developer in a green hoodie, round glasses and headphones" loading="lazy" />
      <canvas ref={canvas} aria-hidden="true" />
      {live && <button type="button" aria-label="Hear the introduction again" onClick={() => { character.current?.greet(); onWave?.() }} />}
    </div>
  )
}
