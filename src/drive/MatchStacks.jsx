import { useState } from 'react'
import { projects } from '../data'

/** Match each project to the technology it was built with. */
export default function MatchStacks({ onPass }) {
  const [at, setAt] = useState(0)
  const [wrong, setWrong] = useState(null)
  const project = projects[at]
  // Turn the list by a different amount each time, so the answer moves.
  const choices = projects.map((_, i) => projects[(i + at * 2 + 1) % projects.length].meta)

  const answer = choice => {
    if (choice !== project.meta) return setWrong(choice)
    setWrong(null)
    if (at === projects.length - 1) onPass()
    else setAt(at + 1)
  }

  return (
    <div>
      <p>Project {at + 1} of {projects.length}. Which stack built the <strong>{project.title}</strong>?</p>
      <div className="choices">
        {choices.map(c => (
          <button key={c} type="button" className={wrong === c ? 'is-wrong' : ''} onClick={() => answer(c)}>{c}</button>
        ))}
      </div>
      <p className="feedback" role="status">{wrong ? 'Not that one. Try another.' : ''}</p>
    </div>
  )
}
