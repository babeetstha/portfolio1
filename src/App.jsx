import { Suspense, lazy, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Desktop from './os/Desktop'
import { isDark, readChoice, saveChoice, sceneAt } from './os/scenes'

const Page = lazy(() => import('./Page'))

// The desktop is home. ?view=page, or a link to a section, opens the plain page.
const wantsPage = () => new URLSearchParams(location.search).get('view') === 'page' || location.hash.length > 1

export default function App() {
  const [theme, setTheme] = useState('dark') // the plain page
  const [choice, setChoice] = useState(readChoice) // the desktop's time of day
  const [now, setNow] = useState(() => sceneAt(new Date()))
  const [page, setPage] = useState(wantsPage)

  const scene = choice === 'auto' ? now : choice
  const dark = page ? theme === 'dark' : isDark(scene)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    const timer = setInterval(() => setNow(sceneAt(new Date())), 30000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const onPop = () => setPage(wantsPage())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const show = next => {
    history.pushState(null, '', next ? '?view=page' : location.pathname)
    window.scrollTo(0, 0)
    setPage(next)
  }
  const pickScene = id => {
    setChoice(id)
    saveChoice(id)
  }
  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

  return (
    <MotionConfig reducedMotion="user">
      {page ? (
        <Suspense fallback={null}><Page theme={theme} toggleTheme={toggleTheme} onDesktop={() => show(false)} /></Suspense>
      ) : (
        <Desktop scene={scene} choice={choice} pickScene={pickScene} toggleTheme={() => pickScene(dark ? 'day' : 'night')} onPage={() => show(true)} />
      )}
    </MotionConfig>
  )
}
