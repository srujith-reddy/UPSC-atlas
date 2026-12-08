import { useState } from 'react'
import { Link } from 'react-router-dom'

const EMAIL = 'srujithreddy801@gmail.com'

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
          <a className="about__address" href={`mailto:${EMAIL}?subject=${encodeURIComponent('UPSCAtlas suggestion')}`}>{EMAIL}</a>
          <div className="about__mail-actions">
            <a className="btn btn--primary" href={`mailto:${EMAIL}?subject=${encodeURIComponent('UPSCAtlas suggestion')}`}>Send an email</a>
            <button type="button" className="btn" onClick={copy}>{copied ? 'Copied ✓' : 'Copy address'}</button>
          </div>
        </div>
      </section>

      <p className="about__sign">Made with care by Srujith Reddy, for everyone walking the long road to the Civil Services.</p>
    </div>
  )
}
