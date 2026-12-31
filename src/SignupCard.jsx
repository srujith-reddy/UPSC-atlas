import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import logo from './logo.svg'
import Icon from './icons.jsx'
import GoogleButton from './GoogleButton.jsx'
import { useAuthOptions } from './authOptions.js'
import './signup-card.css'

/**
 * The pop-up that invites a guest to make an account: what they get on the left, how to join on the right.
 * stats: [[number, words]]; perks: [[icon, words]]; onLeave runs before they go to the sign-up page or Google.
 */
export default function SignupCard({ eyebrow, title, text, stats = [], perks, later = 'Maybe later', onLeave, onClose }) {
  const { google } = useAuthOptions()
  const card = useRef(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const before = document.activeElement
    card.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') return close.current()
      if (e.key !== 'Tab' || !card.current) return
      const all = [...card.current.querySelectorAll('a[href], button:not(:disabled)')], first = all[0], last = all.at(-1)
      const at = document.activeElement
      if (e.shiftKey ? at === first || at === card.current : at === last) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.({ preventScroll: true }) }
  }, [])

  return (
    <div className="nudge" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <section className="join" role="dialog" aria-modal="true" aria-labelledby="join-title" aria-describedby="join-text" tabIndex={-1} ref={card}>
        <button type="button" className="join__x" aria-label="Close" onClick={onClose}>×</button>
        <div className="join__side">
          <span className="join__brand"><img src={logo} width="30" height="30" alt="" />UPSCAtlas</span>
          <ul>{perks.map(([icon, words]) => <li key={words}><span aria-hidden><Icon name={icon} size={18} /></span>{words}</li>)}</ul>
          <img className="join__art" src="/art/essentials-world.svg" alt="" />
        </div>
        <div className="join__main">
          <p className="join__eyebrow">{eyebrow}</p>
          <h2 id="join-title">{title}</h2>
          {stats.length > 0 && <dl className="join__stats">{stats.map(([n, words]) => <div key={words}><dt>{words}</dt><dd>{n}</dd></div>)}</dl>}
          <p id="join-text" className="join__text">{text}</p>
          <GoogleButton onStart={onLeave} />
          <Link className={`btn join__email${google ? '' : ' btn--primary'}`} to="/account?signup=1" onClick={onLeave}><Icon name="mail" size={18} /> {google ? 'Sign up with email' : 'Create a free account'}</Link>
          <button type="button" className="join__later" onClick={onClose}>{later}</button>
          <p className="join__small">Free, with no adverts. Already have an account? <Link to="/account" onClick={onLeave}>Sign in</Link></p>
        </div>
      </section>
    </div>
  )
}
