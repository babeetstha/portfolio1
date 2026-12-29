import { motion, useReducedMotion } from 'framer-motion'
import Introduction from '../components/Introduction'
import Section from '../components/Section'
import { facts, summary } from '../data'

// Rows arrive one after another, the way a result set fills in.
const list = { shown: { transition: { staggerChildren: 0.14 } } }
const row = {
  hidden: { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
  shown: { opacity: 1, clipPath: 'inset(0 0% 0 0)', transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}
const view = { whileInView: 'shown', viewport: { once: true, amount: 0.25 }, variants: list }

export default function About() {
  const initial = useReducedMotion() ? 'shown' : 'hidden'
  return (
    <Section id="about" title="About">
      <div className="about">
        <div>
          <motion.div className="about-text" initial={initial} {...view}>
            {summary.map(line => <motion.p key={line} variants={row}>{line}</motion.p>)}
          </motion.div>
          <motion.dl className="facts" initial={initial} {...view}>
            {facts.map(([label, value]) => (
              <motion.div key={label} variants={row}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
        <Introduction />
      </div>
    </Section>
  )
}
