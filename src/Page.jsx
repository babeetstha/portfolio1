import { useEffect } from 'react'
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

/** The whole portfolio as one page to scroll and read. */
export default function Page({ theme, toggleTheme, onDesktop }) {
  // Sections arrive after the address does, so a link like #projects needs a nudge.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <>
      <Navbar theme={theme} toggleTheme={toggleTheme} onDesktop={onDesktop} />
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
    </>
  )
}
