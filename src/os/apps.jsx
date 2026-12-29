/* eslint-disable react-refresh/only-export-components -- the app list lives beside the small views it names */
import { Component, Suspense, lazy, useState } from 'react'
import {
  FiActivity, FiAward, FiBriefcase, FiDatabase, FiDownload, FiFileText, FiFolder, FiGithub, FiLinkedin, FiMail,
  FiMap, FiPlay, FiShare2, FiTerminal, FiUser, FiZap,
} from 'react-icons/fi'
import ContactForm from '../components/ContactForm'
import Disclosure from '../components/Disclosure'
import Replication from '../components/Replication'
import SkillMap from '../components/SkillMap'
import OnCall from '../drive/OnCall'
import { certifications, education, experiences, facts, links, projects, summary } from '../data'
import Database from './Database'
import Terminal from './Terminal'

const Drive = lazy(() => import('../drive/Drive'))

function About({ openApp }) {
  return (
    <div className="about-app">
      <img src="/portrait.webp" width="1000" height="1100" alt="3D cartoon of a smiling developer in a green hoodie, round glasses and headphones" />
      <div>
        <h2>Babit Shrestha</h2>
        <p className="about-role">Database Administrator</p>
        <p>{summary[0]}</p>
        <div className="actions">
          <a className="btn" href={links.cv} download><FiDownload aria-hidden="true" /> Download CV</a>
          <button type="button" className="btn btn-quiet" onClick={() => openApp('experience')}>See experience</button>
        </div>
      </div>
      <div className="about-more">
        {summary.slice(1).map(s => <p key={s}>{s}</p>)}
        <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </div>
  )
}

function Experience() {
  return (
    <ol className="jobs-app">
      {experiences.map(j => (
        <li key={j.role}>
          <h3>{j.role}</h3>
          <p>{j.company}</p>
          <p className="mono">{j.duration}, {j.type}</p>
          <ul>{j.responsibilities.map(r => <li key={r}>{r}</li>)}</ul>
        </li>
      ))}
    </ol>
  )
}

function Projects() {
  const [at, setAt] = useState(0)
  const project = projects[at]
  return (
    <div className="files">
      <ul>
        {projects.map((p, i) => (
          <li key={p.title}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><FiFolder aria-hidden="true" /> {p.title}</button>
          </li>
        ))}
      </ul>
      <article aria-live="polite">
        <h3>{project.title}</h3>
        <p>{project.body}</p>
        <h4>Built with</h4>
        <p>{project.meta}</p>
      </article>
    </div>
  )
}

function Education() {
  return (
    <>
      <Disclosure items={education} />
      <h3 className="sub">Certifications</h3>
      <Disclosure items={certifications} />
    </>
  )
}

function Contact() {
  return (
    <div className="contact-app">
      <div>
        <p>I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision.</p>
        <ul>
          <li><a href={`mailto:${links.email}`}><FiMail aria-hidden="true" /> {links.email}</a></li>
          <li><a href={links.linkedin} target="_blank" rel="noreferrer"><FiLinkedin aria-hidden="true" /> LinkedIn</a></li>
          <li><a href={links.github} target="_blank" rel="noreferrer"><FiGithub aria-hidden="true" /> GitHub</a></li>
        </ul>
        <p>{links.phone}</p>
      </div>
      <ContactForm />
    </div>
  )
}

function Cv() {
  return (
    <div className="cv-app">
      <div className="actions">
        <a className="btn" href={links.cv} download><FiDownload aria-hidden="true" /> Download PDF</a>
        <a className="btn btn-quiet" href={links.cv} target="_blank" rel="noreferrer">Open full size</a>
      </div>
      <img src="/cv-preview.webp" width="1075" height="1521" alt="Preview of the one-page CV. Download the PDF to read it with a screen reader." />
    </div>
  )
}

function Games({ openApp }) {
  return (
    <ul className="shelf">
      {GAMES.map(id => {
        const { name, blurb, Icon } = APPS[id]
        return (
          <li key={id}>
            <button type="button" onClick={() => openApp(id)}><Icon aria-hidden="true" /><strong>{name}</strong><span>{blurb}</span></button>
          </li>
        )
      })}
    </ul>
  )
}

function Shift() {
  const [won, setWon] = useState(0)
  return (
    <div className="shift-app">
      {won > 0 && <p className="done-note" role="status">Shift passed. Thanks for covering.</p>}
      <OnCall key={won} onPass={() => setWon(won + 1)} />
    </div>
  )
}

class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="os-loading" role="alert">
        <p>The game couldn't load. Refresh the page to try again.</p>
        <button type="button" className="btn" onClick={this.props.onClose}>Close</button>
      </div>
    )
  }
}

// The 3D world fills the screen itself, so it opens without a window.
function DriveApp({ closeApp }) {
  return (
    <Guard onClose={closeApp}>
      <Suspense fallback={<p className="os-loading" role="status">Loading the world…</p>}><Drive onClose={closeApp} /></Suspense>
    </Guard>
  )
}

/** Every app: name, icon, tile colour, window size and what goes inside. */
export const APPS = {
  about: { name: 'About me', Icon: FiUser, tint: 'amber', size: [640, 560], View: About },
  experience: { name: 'Experience', Icon: FiBriefcase, tint: 'teal', size: [620, 540], View: Experience },
  projects: { name: 'Projects', Icon: FiFolder, tint: 'amber', size: [680, 400], View: Projects },
  skills: { name: 'Skills', Icon: FiShare2, tint: 'pale', size: [940, 480], View: SkillMap },
  education: { name: 'Education', Icon: FiAward, tint: 'teal', size: [680, 540], View: Education },
  cv: { name: 'cv.pdf', Icon: FiFileText, tint: 'pale', size: [560, 600], View: Cv },
  database: { name: 'Database', Icon: FiDatabase, tint: 'teal', size: [820, 560], View: Database },
  terminal: { name: 'Terminal', Icon: FiTerminal, tint: 'ink', size: [660, 400], View: Terminal, flush: true },
  contact: { name: 'Contact', Icon: FiMail, tint: 'coral', size: [740, 540], View: Contact },
  games: { name: 'Games', Icon: FiPlay, tint: 'coral', size: [680, 270], View: Games },
  drive: { name: 'Drive', blurb: 'Explore my career by car', Icon: FiMap, tint: 'amber', full: true, View: DriveApp, hidden: true },
  oncall: { name: 'On call', blurb: 'Keep four databases alive', Icon: FiZap, tint: 'coral', size: [760, 560], View: Shift, hidden: true },
  replication: { name: 'Replication', blurb: 'Break a replica, watch it recover', Icon: FiActivity, tint: 'teal', size: [620, 540], View: Replication, hidden: true },
}
const GAMES = ['drive', 'oncall', 'replication']
