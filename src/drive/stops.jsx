import { certifications, education, experiences, facts, links, projects, skillGroups, summary } from '../data'

/** What each stop says, and the challenge it offers. */
export const CONTENT = {
  about: {
    title: 'About',
    body: <p>{summary[0]}</p>,
    challenge: 'Collect four facts',
    how: 'Four facts about me are scattered around this stop. Drive through each gold ring to collect it.',
    reward: <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>,
  },
  experience: {
    title: 'Experience',
    body: (
      <ul className="plain">
        {experiences.map(j => <li key={j.role}><strong>{j.role}</strong><br />{j.company}, {j.duration}</li>)}
      </ul>
    ),
    challenge: 'Take a shift on call',
  },
  skills: {
    title: 'Skills',
    body: <dl className="facts stack">{skillGroups.map(g => <div key={g.title}><dt>{g.title}</dt><dd>{g.skills.join(', ')}</dd></div>)}</dl>,
    challenge: 'Run the pipeline',
    how: 'Drive through the three gates in the order data moves: Extract, Transform, then Load. The wrong gate restarts the run.',
  },
  projects: {
    title: 'Projects',
    body: <ul className="plain">{projects.map(p => <li key={p.title}><strong>{p.title}</strong><br />{p.body}</li>)}</ul>,
    challenge: 'Match the stack',
  },
  education: {
    title: 'Education',
    body: (
      <ul className="plain">
        {[...education, ...certifications].map(e => <li key={e.title}><strong>{e.title}</strong><br />{e.body}, {e.meta}</li>)}
      </ul>
    ),
    challenge: 'Race for the certificates',
    how: 'Reach all four rings within 30 seconds. The clock starts as soon as you do.',
  },
  contact: {
    title: 'Contact',
    body: (
      <p>
        <a className="big-link" href={`mailto:${links.email}`}>{links.email}</a><br />
        <a className="big-link" href={`tel:${links.phone.replace(/\s/g, '')}`}>{links.phone}</a><br />
        <a className="big-link" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </p>
    ),
    challenge: 'Send a signal',
    how: 'Honk three times while you are near the radio mast.',
  },
}
