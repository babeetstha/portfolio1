import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiExternalLink, FiPlus } from 'react-icons/fi'

function Row({ item, open, onToggle }) {
  const id = useId()
  return (
    <li className={`row ${open ? 'is-open' : ''}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="row-title">{item.title}</span>
          <span className="row-meta">{item.meta}</span>
          <FiPlus className="row-icon" aria-hidden="true" />
        </button>
      </h3>
      <div id={id}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              className="row-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <p>{item.body}</p>
                {item.href && (
                  <a href={item.href} target="_blank" rel="noreferrer" aria-label={`Show credential: ${item.title}`}>
                    Show credential <FiExternalLink size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  )
}

export default function Disclosure({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <ul className="rows">
      {items.map((item, i) => (
        <Row key={item.title} item={item} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
      ))}
    </ul>
  )
}
