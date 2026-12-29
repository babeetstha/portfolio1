import { useState } from 'react'
import { FiSend } from 'react-icons/fi'
import { links } from '../data'

/** Opens the visitor's own email app with the message filled in. */
export default function ContactForm({ pulse = false }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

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
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input id="name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
      <label htmlFor="message">Message</label>
      <textarea id="message" name="message" rows={5} value={form.message} onChange={handleChange} required />
      <button type="submit" className={`btn ${pulse ? 'is-pulse' : ''}`}>
        <FiSend aria-hidden="true" /> <span aria-live="polite">{sent ? 'Opening your email app…' : 'Send message'}</span>
      </button>
    </form>
  )
}
