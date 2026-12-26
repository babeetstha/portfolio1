import { FiDownload, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import Replication from '../components/Replication'
import { links } from '../data'

export default function Hero() {
  return (
    <section id="home" className="hero wrap">
      <div className="hero-text">
        <h1>Babit Shrestha</h1>
        <p className="hero-role">Database Administrator</p>
        <p className="hero-intro">
          Building efficient data-driven solutions with strong expertise in database administration, SQL, and ETL.
        </p>
        <div className="actions">
          <a className="btn" href={links.cv} download><FiDownload aria-hidden="true" /> Download CV</a>
          <a className="btn btn-quiet" href="#projects">View projects</a>
        </div>
        <div className="social">
          <a className="icon-btn" href={links.github} aria-label="GitHub"><FiGithub size={20} /></a>
          <a className="icon-btn" href={links.linkedin} aria-label="LinkedIn"><FiLinkedin size={20} /></a>
          <a className="icon-btn" href={`mailto:${links.email}`} aria-label="Email"><FiMail size={20} /></a>
        </div>
      </div>
      <Replication />
    </section>
  )
}
