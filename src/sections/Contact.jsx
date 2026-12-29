import { useState } from 'react'
import { FiGithub, FiLinkedin } from 'react-icons/fi'
import ContactForm from '../components/ContactForm'
import Section from '../components/Section'
import { links } from '../data'

export default function Contact() {
  const [reached, setReached] = useState(false)

  return (
    <Section id="contact" title="Contact" onReach={() => setReached(true)}>
      <div className="contact">
        <div>
          <p className="lead">I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision.</p>
          <p><a className="big-link" href={`mailto:${links.email}`}>{links.email}</a></p>
          <p><a className="big-link" href={`tel:${links.phone.replace(/\s/g, '')}`}>{links.phone}</a></p>
          <div className="social">
            <a className="icon-btn" href={links.github} aria-label="GitHub"><FiGithub size={20} /></a>
            <a className="icon-btn" href={links.linkedin} aria-label="LinkedIn"><FiLinkedin size={20} /></a>
          </div>
        </div>
        <ContactForm pulse={reached} />
      </div>
    </Section>
  )
}
