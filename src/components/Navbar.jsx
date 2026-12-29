import { useEffect, useState } from 'react'
import { FiMenu, FiMonitor, FiX } from 'react-icons/fi'
import ThemeToggle from './ThemeToggle'
import { navLinks } from '../data'

export default function Navbar({ theme, toggleTheme, onDesktop }) {
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const passed = navLinks.filter(l => {
        const el = document.getElementById(l.id)
        return el && el.getBoundingClientRect().top < window.innerHeight * 0.4
      })
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      setActive(atEnd ? navLinks.at(-1).id : passed.at(-1)?.id ?? '')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a href="#home" className="nav-name">Babit Shrestha</a>
        <nav id="site-nav" className={open ? 'is-open' : ''} aria-label="Sections">
          {navLinks.map(l => (
            <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? 'true' : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-tools">
          <button type="button" className="icon-btn" onClick={onDesktop} aria-label="Switch to the desktop" title="Switch to the desktop"><FiMonitor size={18} /></button>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          <button type="button" className="icon-btn nav-menu" aria-label="Menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            {open ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>
    </header>
  )
}
