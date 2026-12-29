import { Component, Suspense, lazy, useRef, useState } from 'react'
import { FiPlay } from 'react-icons/fi'
import Section from '../components/Section'

// The 3D world is large, so it is only fetched when someone asks to drive.
const Drive = lazy(() => import('../drive/Drive'))

class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <p role="alert" className="play-note">The game couldn't load. Refresh the page to try again.</p> : this.props.children
  }
}

export default function Play() {
  const [open, setOpen] = useState(false)
  const launch = useRef(null)

  const close = () => {
    setOpen(false)
    requestAnimationFrame(() => launch.current?.focus({ preventScroll: true }))
  }

  return (
    <Section id="play" title="Drive through my career">
      <button type="button" className="poster" ref={launch} onClick={() => setOpen(true)}>
        <img src="/drive-poster.webp" width="1600" height="800" alt="A small 3D world with a yellow car on a road between six stops" loading="lazy" />
        <span className="btn"><FiPlay aria-hidden="true" /> Start driving</span>
      </button>
      <p className="play-note">Six stops with a challenge at each one. Prefer to read? Everything is on this page too.</p>
      {open && <Guard><Suspense fallback={<p className="play-note" role="status">Loading the world…</p>}><Drive onClose={close} /></Suspense></Guard>}
    </Section>
  )
}
