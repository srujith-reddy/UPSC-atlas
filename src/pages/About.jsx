import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSendMessage } from '../MessageBar.jsx'

const EMAIL = 'sruzyth@gmail.com'
const SUBJECT = 'UPSCAtlas suggestion'
// a mailto: link does nothing on computers without a mail app, so Gmail's web composer is offered instead
const GMAIL = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(SUBJECT)}`

const FEATURES = [
  { title: 'Interactive Atlas', text: 'India and World maps with state profiles, rivers, passes, protected areas, oceans, seas, straits and landforms, each with exam-ready notes.', to: '/essentials/maps' },
  { title: 'History timelines', text: 'Ancient and medieval India side by side: dynasties, rulers, battles, travellers and monuments, with maps and study notes.', to: '/essentials/timeline' },
  { title: 'Prelims PYQs', text: 'Previous-year questions by year and topic, practice mode with saved answers, and timed tests scored the UPSC way.', to: '/prelims/pyq' },
  { title: 'Active recall', text: 'Test yourself chapter by chapter, so revision sticks instead of fading.', to: '/prelims' },
]

export default function About() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* the address stays visible to copy by hand */ }
  }

  return (
    <div className="page about">
      <section className="hero hero--sm">
        <p className="eyebrow">About</p>
        <h1 className="display">Built for aspirants,<br /><span className="muted">one map at a time.</span></h1>
        <p className="lede">
          UPSCAtlas brings the places, dates and questions of the Civil Services Examination into one calm workspace,
          so you spend your hours learning, not searching.
        </p>
      </section>

      <section className="about__grid" aria-label="What is inside">
        {FEATURES.map((f) => (
          <Link key={f.title} to={f.to} className="about__card">
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </Link>
        ))}
      </section>

      <section className="about__contact">
        <div className="about__contact-text">
          <p className="eyebrow">Contact</p>
          <h2>Your ideas shape what comes next.</h2>
          <p>Have a suggestion, spotted a mistake, or want a feature that would help your preparation?
            Write to me: every message is read, and the best ideas find their way into the app.</p>
        </div>
        <div className="about__mail">
          <ContactForm />
          <div className="about__mail-alt">
            <span>Prefer email?</span>
            <a className="about__address" href={`mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}`}>{EMAIL}</a>
            <div className="about__mail-actions">
              <a className="btn btn--sm" href={GMAIL} target="_blank" rel="noreferrer">Open in Gmail ↗</a>
              <button type="button" className="btn btn--sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy address'}</button>
            </div>
          </div>
        </div>
      </section>

      <p className="about__sign">Built with love <span aria-hidden="true">❤️</span> by <strong>Srujith</strong>, for every aspirant on the long road to the Civil Services.</p>
    </div>
  )
}

function ContactForm() {
  const { user, busy, sent, error, submit, reset, available } = useSendMessage()
  if (!available) return null
  if (sent) {
    return (
      <div className="about__sent" role="status">
        <span aria-hidden>✓</span>
        <div><strong>Thank you!</strong><p>Your message has reached me. I read every one.</p></div>
        <button type="button" className="btn btn--sm" onClick={reset}>Write another</button>
      </div>
    )
  }
  return (
    <form className="about__form" onSubmit={submit}>
      <label className="about__form-label" htmlFor="about-message">Your message</label>
      <textarea id="about-message" name="message" required maxLength={2000} rows={4}
        placeholder="A suggestion, a wrong answer or date you spotted, or a feature you would like…" />
      {!user && (
        <div className="about__form-who">
          <input name="name" maxLength={100} autoComplete="name" placeholder="Name (optional)" aria-label="Name (optional)" />
          <input name="email" type="email" maxLength={254} autoComplete="email" placeholder="Email for a reply (optional)" aria-label="Email for a reply (optional)" />
        </div>
      )}
      {error && <p className="about__form-error" role="alert">{error}</p>}
      <div className="about__form-foot">
        <span>{user ? `Sending as ${user.name || user.email}` : 'Only I can read messages.'}</span>
        <button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
      </div>
    </form>
  )
}
