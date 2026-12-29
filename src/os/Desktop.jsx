import { Component, Suspense, lazy, useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FiBookOpen, FiDownload, FiGrid, FiMoon, FiSun, FiSunrise, FiSunset, FiVolume2, FiVolumeX } from 'react-icons/fi'
import { links } from '../data'
import { APPS } from './apps'
import { DEFAULT_SOUND, SOUND_NAMES, playSound } from './click'
import Himalaya from './Himalaya'
import { SCENES } from './scenes'
import Window from './Window'
import { activeId, opened, reduce } from './windows'
import './os.css'

// The character needs the 3D library, so he arrives after the desktop is ready.
const Buddy = lazy(() => import('./Buddy'))

const ICONS = Object.keys(APPS).filter(id => !APPS[id].hidden)
const screen = () => ({ w: window.innerWidth, h: window.innerHeight })
const readSound = () => {
  try {
    const saved = localStorage.getItem('desktop-sound')
    return SOUND_NAMES.some(([id]) => id === saved) ? saved : DEFAULT_SOUND
  } catch {
    return DEFAULT_SOUND
  }
}
const isSmall = () => window.innerWidth < 760

/** Hides a decoration that fails instead of taking the desktop down with it. */
class Optional extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <time dateTime={now.toISOString()}>{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time>
}

const SCENE_ICONS = { dawn: FiSunrise, day: FiSun, dusk: FiSunset, night: FiMoon }

/** The portfolio as a computer desktop. Every section is an app. */
export default function Desktop({ scene, choice, pickScene, toggleTheme, onPage }) {
  const [small, setSmall] = useState(isSmall)
  // About is open from the start, so the name, role and CV are there without a click.
  const [wins, dispatch] = useReducer(reduce, null, () => (isSmall() ? [] : [{ ...opened('about', APPS.about.size, screen()), x: 226 }]))
  const [full, setFull] = useState(null)
  const [menu, setMenu] = useState(null) // 'start', 'sound', 'scene' or nothing
  const [sound, setSound] = useState(readSound)
  const [ready, setReady] = useState(false)
  const start = useRef(null)
  const speaker = useRef(null)
  const sky = useRef(null)
  const menuBox = useRef(null)
  const active = activeId(wins)

  const openApp = useCallback(id => {
    setMenu(null)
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
    if (navigator.connection?.saveData) return
    const timer = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!menu) return
    const opener = { start, sound: speaker, scene: sky }[menu]
    menuBox.current?.querySelector('input:checked, button')?.focus()
    const onDown = e => {
      if (!menuBox.current?.contains(e.target) && !opener.current?.contains(e.target)) setMenu(null)
    }
    const onKey = e => {
      if (e.key !== 'Escape') return
      setMenu(null)
      opener.current?.focus()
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

  const pickSound = id => {
    setSound(id)
    playSound(id)
    try {
      localStorage.setItem('desktop-sound', id)
    } catch { /* the choice just isn't remembered */ }
  }

  // One listener covers every icon, folder and button. The driving game has its own sounds.
  const onClick = e => {
    if (e.target.closest('button, a') && !e.target.closest('dialog')) playSound(sound)
  }

  const SceneIcon = SCENE_ICONS[scene]
  const FullApp = full && APPS[full].View

  return (
    <div className="os" onClickCapture={onClick}>
      <Himalaya scene={scene} small={small} still={Boolean(full)} />
      <main className="os-desk">
        <div className="os-name">
          <h1>Babit Shrestha</h1>
          <p>Database Administrator</p>
        </div>
        {ready && <Optional><Suspense fallback={null}><Buddy wins={wins} small={small} hidden={Boolean(full)} openApp={openApp} /></Suspense></Optional>}
        <ul className="icons" aria-label="Apps">
          {ICONS.map(id => {
            const { name, Icon, tint } = APPS[id]
            return (
              <li key={id}>
                <button type="button" onClick={() => openApp(id)}>
                  <span className={`tile is-${tint}`}><Icon aria-hidden="true" /></span>
                  <span className="icon-label">{name}</span>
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

      {menu === 'start' && (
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

      {menu === 'sound' && (
        <fieldset className="pick-menu" ref={menuBox} id="sound-menu">
          <legend>Click sound</legend>
          {SOUND_NAMES.map(([id, name]) => (
            <label key={id}>
              <input type="radio" name="click-sound" value={id} checked={sound === id} onChange={() => pickSound(id)} />
              {name}
            </label>
          ))}
        </fieldset>
      )}

      {menu === 'scene' && (
        <fieldset className="pick-menu" ref={menuBox} id="scene-menu">
          <legend>Time of day</legend>
          {SCENES.map(({ id, name }) => (
            <label key={id}>
              <input type="radio" name="scene" value={id} checked={choice === id} onChange={() => pickScene(id)} />
              {name}
            </label>
          ))}
        </fieldset>
      )}

      <footer className="taskbar">
        <button type="button" ref={start} className="start" aria-expanded={menu === 'start'} aria-controls="start-menu" onClick={() => setMenu(menu === 'start' ? null : 'start')}><FiGrid aria-hidden="true" /> <span>Start</span></button>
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
        <button type="button" ref={sky} className="icon-btn" aria-label="Time of day" title="Time of day" aria-expanded={menu === 'scene'} aria-controls="scene-menu" onClick={() => setMenu(menu === 'scene' ? null : 'scene')}><SceneIcon size={18} /></button>
        <button type="button" ref={speaker} className="icon-btn" aria-label="Click sound" title="Click sound" aria-expanded={menu === 'sound'} aria-controls="sound-menu" onClick={() => setMenu(menu === 'sound' ? null : 'sound')}>{sound === 'off' ? <FiVolumeX size={18} /> : <FiVolume2 size={18} />}</button>
        <Clock />
      </footer>
      {FullApp && <FullApp closeApp={() => setFull(null)} />}
    </div>
  )
}
