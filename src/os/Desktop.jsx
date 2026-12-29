import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FiBookOpen, FiDownload, FiGrid, FiMoon, FiSun, FiVolume2, FiVolumeX } from 'react-icons/fi'
import { links } from '../data'
import { APPS } from './apps'
import { playClick } from './click'
import Window from './Window'
import { activeId, opened, reduce } from './windows'
import './os.css'

const ICONS = Object.keys(APPS).filter(id => !APPS[id].hidden)
const screen = () => ({ w: window.innerWidth, h: window.innerHeight })
const readSound = () => {
  try {
    return localStorage.getItem('desktop-sound') !== 'off'
  } catch {
    return true
  }
}
const isSmall = () => window.innerWidth < 760

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <time dateTime={now.toISOString()}>{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time>
}

function Wallpaper() {
  return (
    <svg className="wall" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="wall-sun" cx="1240" cy="330" r="92" />
      <path className="wall-far" d="M0 620 190 430l120 110 210-250 190 220 130-120 240 200 170-170 350 260v320H0Z" />
      <path className="wall-snow" d="m520 290-76 91 42-14 30 26 34-30 46 14Z" />
      <path className="wall-mid" d="M0 720c220-90 420-60 640-10s430 40 610-30 260-60 350-40v260H0Z" />
      <path className="wall-near" d="M0 820c300-70 620-40 900-10s480 10 700-30v120H0Z" />
    </svg>
  )
}

/** The portfolio as a computer desktop. Every section is an app. */
export default function Desktop({ theme, toggleTheme, onPage }) {
  const [small, setSmall] = useState(isSmall)
  // About is open from the start, so the name, role and CV are there without a click.
  const [wins, dispatch] = useReducer(reduce, null, () => (isSmall() ? [] : [{ ...opened('about', APPS.about.size, screen()), x: 226 }]))
  const [full, setFull] = useState(null)
  const [menu, setMenu] = useState(false)
  const [sound, setSound] = useState(readSound)
  const start = useRef(null)
  const menuBox = useRef(null)
  const active = activeId(wins)

  const openApp = useCallback(id => {
    setMenu(false)
    if (APPS[id].full) setFull(id)
    else dispatch({ type: 'open', id, size: APPS[id].size, screen: screen() })
  }, [])

  useEffect(() => {
    const onResize = () => {
      setSmall(isSmall())
      dispatch({ type: 'screen', screen: screen() })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!menu) return
    menuBox.current?.querySelector('button')?.focus()
    const onDown = e => {
      if (!menuBox.current?.contains(e.target) && !start.current?.contains(e.target)) setMenu(false)
    }
    const onKey = e => {
      if (e.key !== 'Escape') return
      setMenu(false)
      start.current?.focus()
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const onTask = id => {
    if (id === active) dispatch({ type: 'min', id })
    else dispatch({ type: 'focus', id })
  }

  const toggleSound = () => {
    if (!sound) playClick()
    setSound(!sound)
    try {
      localStorage.setItem('desktop-sound', sound ? 'off' : 'on')
    } catch { /* the choice just isn't remembered */ }
  }

  // One listener covers every icon, folder and button. The driving game has its own sounds.
  const onClick = e => {
    if (sound && e.target.closest('button, a') && !e.target.closest('dialog')) playClick()
  }

  const FullApp = full && APPS[full].View

  return (
    <div className="os" onClickCapture={onClick}>
      <Wallpaper />
      <main className="os-desk">
        <div className="os-name">
          <h1>Babit Shrestha</h1>
          <p>Database Administrator</p>
        </div>
        <ul className="icons" aria-label="Apps">
          {ICONS.map(id => {
            const { name, Icon, tint } = APPS[id]
            return (
              <li key={id}>
                <button type="button" onClick={() => openApp(id)}>
                  <span className={`tile is-${tint}`}><Icon aria-hidden="true" /></span>
                  {name}
                </button>
              </li>
            )
          })}
        </ul>
        <AnimatePresence>
          {wins.map(win => {
            const app = APPS[win.id]
            return (
              <Window key={win.id} win={win} app={app} active={win.id === active} small={small} dispatch={dispatch}>
                <app.View openApp={openApp} closeApp={() => dispatch({ type: 'close', id: win.id })} toggleTheme={toggleTheme} apps={Object.keys(APPS)} />
              </Window>
            )
          })}
        </AnimatePresence>
      </main>

      {menu && (
        <div className="start-menu" ref={menuBox} id="start-menu">
          <ul>
            {Object.keys(APPS).map(id => {
              const { name, Icon, tint } = APPS[id]
              return <li key={id}><button type="button" onClick={() => openApp(id)}><span className={`tile is-${tint}`}><Icon aria-hidden="true" /></span>{name}</button></li>
            })}
          </ul>
          <div>
            <button type="button" onClick={onPage}><FiBookOpen aria-hidden="true" /> Read as a normal page</button>
            <a href={links.cv} download><FiDownload aria-hidden="true" /> Download CV</a>
          </div>
        </div>
      )}

      <footer className="taskbar">
        <button type="button" ref={start} className="start" aria-expanded={menu} aria-controls="start-menu" onClick={() => setMenu(!menu)}><FiGrid aria-hidden="true" /> <span>Start</span></button>
        <div className="tasks" role="group" aria-label="Open windows">
          {wins.map(({ id, min }) => {
            const { name, Icon } = APPS[id]
            return (
              <button key={id} type="button" className={min ? 'is-min' : ''} aria-pressed={id === active} aria-label={name} title={name} onClick={() => onTask(id)}>
                <Icon aria-hidden="true" /> <span>{name}</span>
              </button>
            )
          })}
        </div>
        <button type="button" className="to-page" onClick={onPage}><FiBookOpen aria-hidden="true" /> <span>Normal page</span></button>
        <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}>{theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}</button>
        <button type="button" className="icon-btn" onClick={toggleSound} aria-pressed={sound} aria-label="Click sounds" title={sound ? 'Turn click sounds off' : 'Turn click sounds on'}>{sound ? <FiVolume2 size={18} /> : <FiVolumeX size={18} />}</button>
        <Clock />
      </footer>
      {FullApp && <FullApp closeApp={() => setFull(null)} />}
    </div>
  )
}
