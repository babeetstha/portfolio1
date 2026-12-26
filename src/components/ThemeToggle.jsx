import { FiSun, FiMoon } from 'react-icons/fi'

export default function ThemeToggle({ theme, toggleTheme }) {
  return (
    <button type="button" onClick={toggleTheme} className="icon-btn" aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}>
      {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
    </button>
  )
}
