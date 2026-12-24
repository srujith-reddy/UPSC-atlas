// The bar at the bottom of the site: visitors send a message to the site's creator. Messages are
// stored in the Supabase `messages` table (supabase/schema.sql), which the app can write but never read.
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from './supabase.js'
import { useAccount } from './AccountContext.jsx'
import Icon from './icons.jsx'
import { TELEGRAM_URL } from './telegram.js'

const WAIT_MS = 30_000 // between two messages from the same browser

// Sends the form's message (and optional name and email) to the `messages` table; shared with the About page
export function useSendMessage() {
  const { user } = useAccount()
  const { pathname } = useLocation()
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    const message = form.message.trim()
    if (!message) return
    const last = Number(localStorage.getItem('upscatlas.lastMessage')) || 0
    if (Date.now() - last < WAIT_MS) { setError('Please wait a few seconds before sending another message.'); return }
    setBusy(true)
    setError('')
    const { error: failure } = await supabase.from('messages').insert({
      message,
      name: (user?.name || form.name || '').trim() || null,
      email: (user?.email || form.email || '').trim() || null,
      page: pathname.slice(0, 200),
    })
    setBusy(false)
    if (failure) { setError('Your message could not be sent. Please try again in a moment.'); return }
    try { localStorage.setItem('upscatlas.lastMessage', String(Date.now())) } catch { /* the wait is a courtesy */ }
    setSent(true)
  }
  const reset = () => { setSent(false); setError('') }
  return { user, busy, sent, error, submit, reset, available: Boolean(supabase) }
}

export default function MessageBar() {
  const [open, setOpen] = useState(false)
  const { user, busy, sent, error, submit, reset, available } = useSendMessage()
  if (!available) return null

  return (
    <footer className="msgbar">
      <div className="msgbar__inner">
        {!open ? (
          <div className="msgbar__row">
            <span className="msgbar__icon" aria-hidden><ChatIcon /></span>
            <p className="msgbar__text"><strong>Feedback, a mistake, or an idea?</strong> Send a message straight to the creator of UPSCAtlas.</p>
            <a className="btn msgbar__open" href={TELEGRAM_URL} target="_blank" rel="noopener"><Icon name="telegram" size={17} /> Join our Telegram</a>
            <button type="button" className="btn btn--primary msgbar__open" onClick={() => { setOpen(true); reset() }}>Write a message</button>
          </div>
        ) : sent ? (
          <div className="msgbar__row msgbar__done" role="status">
            <span className="msgbar__icon msgbar__icon--ok" aria-hidden>✓</span>
            <p className="msgbar__text"><strong>Thank you!</strong> Your message has reached the creator.</p>
            <button type="button" className="btn" onClick={() => { setOpen(false); reset() }}>Close</button>
          </div>
        ) : (
          <form className="msgbar__form" onSubmit={submit}>
            <div className="msgbar__formhead">
              <strong>Message the creator</strong>
              <button type="button" className="msgbar__x" onClick={() => setOpen(false)} aria-label="Close the message form">×</button>
            </div>
            <textarea name="message" required maxLength={2000} rows={3} autoFocus
              placeholder="Tell us what you think, report a wrong answer or date, or suggest a feature…" />
            {!user && (
              <div className="msgbar__who">
                <input name="name" maxLength={100} autoComplete="name" placeholder="Name (optional)" />
                <input name="email" type="email" maxLength={254} autoComplete="email" placeholder="Email for a reply (optional)" />
              </div>
            )}
            {error && <p className="msgbar__error" role="alert">{error}</p>}
            <div className="msgbar__actions">
              <span className="msgbar__note">{user ? `Sending as ${user.name || user.email}` : 'Only the creator can read messages.'}</span>
              <button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
            </div>
          </form>
        )}
      </div>
    </footer>
  )
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </svg>
  )
}
