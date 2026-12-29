import { Suspense, lazy, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Desktop from './os/Desktop'

const Page = lazy(() => import('./Page'))

// The desktop is home. ?view=page, or a link to a section, opens the plain page.
const wantsPage = () => new URLSearchParams(location.search).get('view') === 'page' || location.hash.length > 1

export default function App() {
  const [theme, setTheme] = useState('dark')
  const [page, setPage] = useState(wantsPage)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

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
  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

  return (
    <MotionConfig reducedMotion="user">
      {page ? (
        <Suspense fallback={null}><Page theme={theme} toggleTheme={toggleTheme} onDesktop={() => show(false)} /></Suspense>
      ) : (
        <Desktop theme={theme} toggleTheme={toggleTheme} onPage={() => show(true)} />
      )}
    </MotionConfig>
  )
}
