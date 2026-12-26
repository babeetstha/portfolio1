import { useState } from 'react'
import { FiGithub, FiLinkedin, FiSend } from 'react-icons/fi'
import Section from '../components/Section'
import { links } from '../data'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [reached, setReached] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = e => {
    e.preventDefault()
    const subject = encodeURIComponent(`Portfolio message from ${form.name}`)
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`)
    window.location.href = `mailto:${links.email}?subject=${subject}&body=${body}`
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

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
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Name</label>
          <input id="name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" rows={5} value={form.message} onChange={handleChange} required />
          <button type="submit" className={`btn ${reached ? 'is-reached' : ''}`}>
            <FiSend aria-hidden="true" /> <span aria-live="polite">{sent ? 'Opening your email app…' : 'Send message'}</span>
          </button>
        </form>
      </div>
    </Section>
  )
}
