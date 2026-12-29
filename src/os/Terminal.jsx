import { useEffect, useRef, useState } from 'react'
import { complete, prompt, run } from './shell'

const HELLO = { text: "Welcome. Type help to see what works, or try: SELECT * FROM experience;" }

export default function Terminal({ apps, openApp, closeApp, toggleTheme }) {
  const [log, setLog] = useState([HELLO])
  const [line, setLine] = useState('')
  const [cwd, setCwd] = useState([])
  const [history, setHistory] = useState([])
  const [back, setBack] = useState(0)
  const input = useRef(null)
  const end = useRef(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [log])

  const submit = e => {
    e.preventDefault()
    const result = run(line, cwd, apps)
    const { action } = result
    if (action?.clear) setLog([])
    else setLog(l => [...l.slice(-120), { prompt: prompt(cwd), line, ...result }])
    if (result.cwd) setCwd(result.cwd)
    if (line.trim()) setHistory(h => [...h, line])
    setBack(0)
    setLine('')
    if (action?.open) openApp(action.open)
    if (action?.theme) toggleTheme()
    if (action?.exit) closeApp()
  }

  const onKeyDown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const next = Math.min(history.length, Math.max(0, back + (e.key === 'ArrowUp' ? 1 : -1)))
      setBack(next)
      setLine(next ? history[history.length - next] : '')
    } else if (e.key === 'Tab' && !e.shiftKey && line) {
      // An empty line lets Tab move on, so the keyboard is never trapped here.
      e.preventDefault()
      setLine(complete(line, cwd, apps))
    }
  }

  return (
    <div className="term" onClick={() => { if (!String(getSelection())) input.current?.focus() }}>
      <div role="log" aria-label="Terminal output">
        {log.map((entry, i) => (
          <div key={i}>
            {entry.prompt && <p><span className="term-prompt">{entry.prompt}</span> {entry.line}</p>}
            {entry.text && <pre className={entry.error ? 'is-error' : ''}>{entry.text}</pre>}
          </div>
        ))}
      </div>
      <form onSubmit={submit}>
        <label htmlFor="term-line" className="term-prompt">{prompt(cwd)}</label>
        <input id="term-line" ref={input} data-autofocus value={line} onChange={e => setLine(e.target.value)} onKeyDown={onKeyDown} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Command" />
      </form>
      <div ref={end} className="term-end" />
    </div>
  )
}
