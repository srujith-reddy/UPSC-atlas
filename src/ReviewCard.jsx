import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FIRST_MS, PARTS, finish, putOff, sendReview, spend } from './review.js'
import { isQuiet, setTimeLeft, timeLeft, useQuiet, useSupport } from './support.js'
import './review.css'

// not over a page that fills the screen, a test, a game, or the sign-in page
const BUSY = /^\/(essentials\/(maps|museum|timeline|environment|modern-history)|geography\/|prelims\/(active-recall\/|pyq\/test|daily)|account)|\/(game|practice)(\/|$)/
const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']
const Star = () => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.2l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z" /></svg>

function Stars({ id, name, value, onPick }) {
  return (
    <fieldset className="rv-row">
      <legend>{name}</legend>
      <span className="rv-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= value ? 'is-on' : ''} title={WORDS[n]}>
            <input type="radio" name={`rv-${id}`} value={n} checked={value === n} onChange={() => onPick(n)} onClick={() => value === n && onPick(0)} aria-label={`${n} of 5, ${WORDS[n]}`} />
            <Star />
          </label>
        ))}
      </span>
    </fieldset>
  )
}

// Asks once, after 15 minutes on the site: rate the sections, then the best one, the weak one and a suggestion.
export default function ReviewCard() {
  const { pathname, search } = useLocation()
  const { due, quiet } = useSupport() // the coffee card, and whether something timed is running
  const [step, setStep] = useState(null) // null = not shown, 0 = the invitation, 1 and 2 = stars, 3 = words, 4 = thanks
  const [ratings, setRatings] = useState({})
  const [favourite, setFavourite] = useState(''), [weak, setWeak] = useState(''), [suggestion, setSuggestion] = useState('')
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false)
  const card = useRef(null)
  const open = step !== null
  useQuiet(open) // the coffee card waits

  useEffect(() => { if (new URLSearchParams(search).has('review')) setStep((s) => s ?? 1) }, [search])
  useEffect(() => {
    if (open) return
    let last = Date.now()
    const id = setInterval(() => {
      const now = Date.now(), spent = Math.min(now - last, 5000) // a sleeping laptop does not count
      last = now
      if (document.visibilityState !== 'visible' || !spend(spent)) return
      if (due || isQuiet() || BUSY.test(pathname) || document.querySelector('[role="dialog"], dialog[open]')) return
      setStep(0)
    }, 1000)
    return () => clearInterval(id)
  }, [open, due, pathname])

  const close = useCallback(() => {
    if (step !== 4) putOff()
    setTimeLeft(Math.max(timeLeft(), FIRST_MS / 3)) // no second card right behind this one
    setStep(null)
  }, [step])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])
  useEffect(() => { if (step) { card.current?.focus({ preventScroll: true }); card.current?.querySelector('.rv-body')?.scrollTo(0, 0) } }, [step])

  if (!open || quiet > 1) return null
  const rate = (id) => (n) => setRatings(({ [id]: _, ...rest }) => (n ? { ...rest, [id]: n } : rest))
  const empty = !Object.keys(ratings).length && !favourite && !weak.trim() && !suggestion.trim()
  const send = async (e) => {
    e.preventDefault()
    if (busy || empty) return
    setBusy(true); setFailed(false)
    const ok = await sendReview({ ratings, favourite, weak, suggestion })
    setBusy(false)
    if (!ok) return setFailed(true)
    finish(); setStep(4)
  }
  const part = PARTS[step - 1]

  return (
    <aside className={`rv${step ? ' is-open' : ''}`} role="dialog" aria-labelledby="rv-title" tabIndex={-1} ref={card}>
      <button type="button" className="rv-x" aria-label="Close" onClick={close}>×</button>
      {step === 0 && <>
        <h2 id="rv-title">How is UPSCAtlas so far?</h2>
        <p>Rate the sections you have used. It takes about a minute and decides what gets better next.</p>
        <div className="rv-foot"><button type="button" className="rv-main" onClick={() => setStep(1)}>Rate the sections</button><button type="button" onClick={close}>Not now</button></div>
      </>}
      {part && <>
        <header><small>Step {step} of 3</small><h2 id="rv-title">{part[0]}</h2><p>Leave out what you have not used.</p></header>
        <div className="rv-body">{part[1].map(([id, name]) => <Stars key={id} id={id} name={name} value={ratings[id] || 0} onPick={rate(id)} />)}</div>
        <div className="rv-foot"><button type="button" className="rv-main" onClick={() => setStep(step + 1)}>Next</button>{step > 1 && <button type="button" onClick={() => setStep(step - 1)}>Back</button>}</div>
      </>}
      {step === 3 && <form onSubmit={send}>
        <header><small>Step 3 of 3</small><h2 id="rv-title">In your words</h2></header>
        <div className="rv-body">
          <label>Which section do you like the most?
            <select value={favourite} onChange={(e) => setFavourite(e.target.value)}><option value="">Choose one</option>{PARTS.flatMap(([, list]) => list).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label>Which feature feels bad, or gets in your way?
            <textarea rows={2} maxLength={1000} value={weak} onChange={(e) => setWeak(e.target.value)} /></label>
          <label>Any suggestion?
            <textarea rows={2} maxLength={2000} value={suggestion} onChange={(e) => setSuggestion(e.target.value)} /></label>
          {failed && <p className="rv-error" role="alert">Your review could not be sent. Please try again in a moment.</p>}
        </div>
        <div className="rv-foot"><button className="rv-main" disabled={busy || empty}>{busy ? 'Sending…' : 'Send review'}</button><button type="button" onClick={() => setStep(2)}>Back</button></div>
      </form>}
      {step === 4 && <div role="status">
        <h2 id="rv-title">Thank you!</h2>
        <p>Your review has reached the creator. Now, back to the syllabus.</p>
        <div className="rv-foot"><button type="button" className="rv-main" onClick={close}>Close</button></div>
      </div>}
    </aside>
  )
}
