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

// pictures from 3D stories that are not on the site yet; the first one is shown large
const SHOTS = [
  ['erosion', 'Erosion', 'A red block of rock beside a clear river, below the cliff it fell from', 1194, 597],
  ['unloading', 'Unloading', 'A dome of granite below the ground, with the rock above it worn away', 640, 480],
  ['solution', 'Solution', 'Water breaking a grain of salt apart', 640, 480],
  ['biological', 'Biological weathering', 'Soil cut open below a meadow, with a tree root and solid rock underneath', 640, 480],
]
const NEXT = [
  { title: 'Places in news', text: 'The places making headlines, each one on the map, with the rivers, borders and seas around it and the facts worth remembering.',
    icon: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></> },
  { title: 'Species', text: 'The animals and plants that matter for the exam: how to recognise them, where they live, how threatened they are and how they are protected.',
    icon: <><path d="M5 19C4 10 9 4.5 20 4c.4 10.5-5 15.5-12.5 14.5" /><path d="M4 21c2.5-5.5 6-9 11-11.5" /></> },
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

      <section className="cooking" aria-labelledby="cooking-title">
        <div className="cooking__head">
          <h2 id="cooking-title">What’s cooking</h2>
          <p>Here is what I am building for you next.</p>
        </div>

        <article className="cooking__geo">
          <div className="cooking__text">
            <span className="cooking__state is-on">In progress</span>
            <h3>All of Geography, in 3D</h3>
            <p>Every geography concept you need, from the inside of the Earth to the monsoon, as a 3D story you can turn, zoom and
              follow one step at a time. The first stories are ready, and these scenes are coming next.</p>
            <Link className="btn btn--primary" to="/geography">Explore Geography in 3D</Link>
          </div>
          <div className="cooking__shots">
            {SHOTS.map(([id, name, alt, w, h]) => (
              <figure key={id}>
                <img src={`/about/${id}.webp`} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </article>

        <div className="cooking__next">
          {NEXT.map((n) => (
            <article key={n.title}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{n.icon}</svg>
              <div>
                <span className="cooking__state">Coming soon</span>
                <h3>{n.title}</h3>
                <p>{n.text}</p>
              </div>
            </article>
          ))}
        </div>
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
