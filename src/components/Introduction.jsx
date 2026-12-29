import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { intro } from '../data'
import LiveCharacter from './LiveCharacter'

const WORD = 230 // milliseconds between words
const HOLD = 1900 // how long a finished line stays up

/** The character with a popup: his name, then his introduction word by word, like subtitles. */
export default function Introduction() {
  const box = useRef(null)
  const seen = useInView(box, { once: true, amount: 0.35 })
  const reduced = useReducedMotion()
  const [at, setAt] = useState({ line: 0, words: 0 })
  const lines = intro.lines.map(line => line.split(' '))
  const words = lines[at.line]
  const speaking = seen && !reduced && at.words < words.length
  const last = at.line === lines.length - 1

  useEffect(() => {
    if (!seen || reduced || (!speaking && last)) return
    const wait = speaking ? (at.words ? WORD : 700) : HOLD
    const timer = setTimeout(() => {
      setAt(({ line, words: n }) => (speaking ? { line, words: n + 1 } : { line: line + 1, words: 0 }))
    }, wait)
    return () => clearTimeout(timer)
  }, [seen, reduced, speaking, last, at])

  return (
    <div className="intro" ref={box}>
      <motion.div
        className="intro-popup"
        initial={reduced ? false : { opacity: 0, scale: 0.7, y: 16 }}
        animate={seen || reduced ? { opacity: 1, scale: 1, y: 0 } : undefined}
        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      >
        <p className="intro-name">{intro.greeting}</p>
        {/* Screen readers get the whole introduction at once. */}
        <p className="sr-only">{intro.lines.join(' ')}</p>
        <p className="intro-line" aria-hidden="true">
          {words.map((word, i) => <span key={`${at.line}-${i}`} className={reduced || i < at.words ? 'is-said' : ''}>{word} </span>)}
        </p>
      </motion.div>
      <LiveCharacter talking={speaking} onWave={() => setAt({ line: 0, words: 0 })} />
    </div>
  )
}
