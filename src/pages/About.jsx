import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSendMessage } from '../MessageBar.jsx'
import Icon from '../icons.jsx'
import { supportOpened } from '../support.js'
import './about.css'

const EMAIL = 'sruzyth@gmail.com'
const SUBJECT = 'UPSCAtlas suggestion'
// a mailto: link does nothing on computers without a mail app, so Gmail's web composer is offered instead
const GMAIL = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(SUBJECT)}`

const GROUPS = [
  { title: 'Practise', icon: 'target', links: [
    ['Previous year questions', '/prelims/pyq'], ['Active Recall', '/prelims/active-recall'], ['Revise today', '/prelims/revise'], ['Practice games', '/prelims/practice'],
    ['Elimination tricks', '/prelims/tricks'], ['Open mocks near you', '/prelims/open-mocks'], ['Mains questions', '/mains'],
  ] },
  { title: 'Understand', icon: 'globe', links: [
    ['India map', '/essentials/maps/india'], ['World map', '/essentials/maps/world'], ['Ancient and medieval timeline', '/essentials/timeline'], ['Modern India timeline', '/essentials/modern-history'],
    ['Polity: how it works', '/essentials/polity'], ['Economy: what leads to what', '/essentials/economy'], ['Environment conventions', '/essentials/environment'],
    ['Defence technology', '/essentials/defence'], ['Look-alikes', '/essentials/look-alikes'],
  ] },
  { title: 'Stay on track', icon: 'book', links: [
    ['Syllabus tracker and planner', '/prelims/planner'], ['PYQ trend analysis', '/prelims/analysis'], ['Notes and mistakes', '/notes'], ['Study groups', '/groups'],
  ] },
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
      <section className="ab-hero">
        <picture>
          <source media="(max-width: 700px)" srcSet="/about/india-phone.webp" width="860" height="795" />
          <img src="/about/india.webp" alt="India from above in the 3D map, with its mountains, plains and islands" width="1600" height="885" fetchPriority="high" />
        </picture>
        <div className="ab-hero__text">
          <p className="eyebrow">About UPSCAtlas</p>
          <h1>Built for aspirants, one map at a time.</h1>
          <p>The places, dates and questions of the Civil Services Examination in one calm place, so your hours go into learning, not searching.</p>
          <Link className="btn btn--primary" to="/essentials/maps/india/3d">Open this map <Icon name="arrow" size={16} /></Link>
        </div>
        <small>Land colours: © ESA WorldCover, Copernicus Sentinel data 2021, changed</small>
      </section>

      <section className="ab-in" aria-labelledby="ab-in-title">
        <h2 id="ab-in-title">See it, solve it, remember it</h2>
        <div className="ab-show">
          <Link className="ab-card ab-card--wide" to="/essentials/museum">
            <img src="/about/museum.webp" alt="" loading="lazy" width="1200" height="540" />
            <div><h3>Walk through Art and Culture</h3><p>A 3D museum where temples, caves, paintings and dances hang on the walls.</p></div>
          </Link>
          <Link className="ab-card" to="/prelims/csat">
            <div className="ab-sheet"><img src="/about/csat.webp" alt="" loading="lazy" width="1034" height="684" /></div>
            <div><h3>CSAT, worked out by hand</h3><p>Every maths and reasoning question solved step by step, like a friend’s notebook.</p></div>
          </Link>
          <Link className="ab-card" to="/prelims/daily">
            <div className="ab-ten" aria-hidden="true">
              <div className="ab-ten__bar">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < 6 ? 'is-done' : undefined} />)}</div>
              <p>Who presides over the Rajya Sabha?</p>
              <span>The President</span>
              <span className="is-right">The Vice-President ✓</span>
              <span>The Speaker</span>
            </div>
            <div><h3>Daily 10</h3><p>Ten fresh questions a day, the same for everyone. Then it roasts your score.</p></div>
          </Link>
        </div>

        <div className="ab-more">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <h3><Icon name={g.icon} size={19} /> {g.title}</h3>
              <ul>{g.links.map(([name, to]) => <li key={to}><Link to={to}>{name}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="cooking" aria-labelledby="cooking-title">
        <div className="cooking__head">
          <h2 id="cooking-title">What’s cooking</h2>
          <p>Here is what I am building for you next.</p>
        </div>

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

      <section className="about__chai">
        <p>UPSCAtlas is free, and I build it alone. If it helped your preparation, a chai keeps me going.</p>
        <Link className="btn btn--primary" to="/support" onClick={supportOpened}><Icon name="coffee" size={18} /> Buy me a chai</Link>
      </section>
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
          <input name="email" type="email" maxLength={254} autoComplete="email" placeholder="Email (optional)" aria-label="Email for a reply (optional)" />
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
