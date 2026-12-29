import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Flow from './components/Flow'
import Hero from './sections/Hero'
import About from './sections/About'
import Experience from './sections/Experience'
import Skills from './sections/Skills'
import Play from './sections/Play'
import Projects from './sections/Projects'
import Education from './sections/Education'
import Contact from './sections/Contact'
import Footer from './components/Footer'

export default function App() {
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <MotionConfig reducedMotion="user">
      <Navbar theme={theme} toggleTheme={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))} />
      <main>
        <Hero />
        <div className="wrap">
          <Flow>
            <Play />
            <About />
            <Experience />
            <Skills />
            <Projects />
            <Education />
            <Contact />
          </Flow>
        </div>
      </main>
      <Footer />
    </MotionConfig>
  )
}
