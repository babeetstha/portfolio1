import Section from '../components/Section'
import { Stop } from '../components/Flow'
import { experiences } from '../data'

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="jobs">
        {experiences.map(job => (
          <li key={job.role} className="job">
            <Stop small />
            <div className="job-head">
              <h3>{job.role}</h3>
              <p>{job.company}</p>
              <p className="mono">{job.duration}<br />{job.type}</p>
            </div>
            <ul>
              {job.responsibilities.map(r => <li key={r}>{r}</li>)}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  )
}
