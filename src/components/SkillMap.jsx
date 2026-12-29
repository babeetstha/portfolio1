import { useEffect, useRef, useState } from 'react'
import { skillEdges, skillGroups } from '../data'

export default function SkillMap() {
  const box = useRef(null)
  const chips = useRef({})
  const [lines, setLines] = useState([])
  const [hovered, setHovered] = useState(null)
  const [pinned, setPinned] = useState(null)
  const active = hovered ?? pinned

  useEffect(() => {
    const draw = () => {
      if (!box.current) return // a last resize can arrive while the window closes
      const b = box.current.getBoundingClientRect()
      // A window that is still zooming open is measured small, so scale back up.
      const k = box.current.offsetWidth / b.width || 1
      setLines(skillEdges.map(([from, to]) => {
        const a = chips.current[from].getBoundingClientRect()
        const c = chips.current[to].getBoundingClientRect()
        const x1 = (a.right - b.left) * k
        const y1 = (a.top + a.height / 2 - b.top) * k
        const x2 = (c.left - b.left) * k
        const y2 = (c.top + c.height / 2 - b.top) * k
        const mid = (x1 + x2) / 2
        return `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`
      }))
    }
    const observer = new ResizeObserver(draw)
    // Chips resize when the web font arrives, so watch them as well as the container.
    observer.observe(box.current)
    Object.values(chips.current).forEach(chip => chip && observer.observe(chip))
    return () => observer.disconnect()
  }, [])

  const related = new Set(active ? [active, ...skillEdges.filter(e => e.includes(active)).flat()] : [])

  return (
    <>
      <p className="hint">Point at or tap a skill to see what it works with.</p>
      <div className={`map ${active ? 'has-active' : ''}`} ref={box}>
        <svg aria-hidden="true">
          {lines.map((d, i) => (
            <path key={skillEdges[i].join()} d={d} className={active && skillEdges[i].includes(active) ? 'is-on' : ''} />
          ))}
        </svg>
        {skillGroups.map(group => (
          <div key={group.title} className="map-col">
            <h3>{group.title}</h3>
            <ul>
              {group.skills.map(skill => (
                <li key={skill}>
                  <button
                    type="button"
                    ref={el => { chips.current[skill] = el }}
                    className={related.has(skill) ? 'is-on' : ''}
                    aria-pressed={pinned === skill}
                    onPointerEnter={e => e.pointerType === 'mouse' && setHovered(skill)}
                    onPointerLeave={() => setHovered(null)}
                    onClick={() => setPinned(pinned === skill ? null : skill)}
                  >
                    {skill}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}
