import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import logo from './logo.svg'
import { popupFree, popupSeen } from './popupGap.js'
import { OVERALL, PARTS, finish, putOff, sendReview, spend } from './review.js'
import { isQuiet, useQuiet, useSupport } from './support.js'
import './review.css'

// not over a page that fills the screen, a test, a game, or the sign-in page
const BUSY = /^\/(essentials\/(maps|museum|timeline|environment|modern-history)|geography\/|prelims\/(active-recall\/|pyq\/test|daily)|account)|\/(game|practice)(\/|$)/
const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']
const Star = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.2l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z" /></svg>

function Stars({ id, name, value, onPick, big }) {
  return (
    <fieldset className={`rv-row${big ? ' rv-row--big' : ''}${value ? ' is-rated' : ''}`}>
      <legend>{name}</legend>
      <span className="rv-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= value ? 'is-on' : ''} title={WORDS[n]}>
            <input type="radio" name={`rv-${id}`} value={n} checked={value === n} onChange={() => onPick(n)} onClick={() => value === n && onPick(0)} aria-label={`${n} of 5, ${WORDS[n]}`} />
            <Star />
          </label>
        ))}
      </span>
      {big && <span className="rv-word" aria-live="polite">{WORDS[value] || 'Tap a star'}</span>}
    </fieldset>
  )
}

// Asks once, after 15 minutes on the site. A small card in the corner asks for stars; it opens into two short steps:
// the sections they have used, then their words and, if they want a reply, their email.
export default function ReviewCard() {
  const { pathname, search } = useLocation()
  const { due, quiet } = useSupport() // the coffee card, and whether something timed is running
  const [step, setStep] = useState(null) // null = not shown, 0 = the card in the corner, 1 = sections, 2 = words, 3 = thanks
  const [ratings, setRatings] = useState({})
  const [favourite, setFavourite] = useState(''), [weak, setWeak] = useState(''), [suggestion, setSuggestion] = useState(''), [email, setEmail] = useState('')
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
      if (due || isQuiet() || !popupFree() || BUSY.test(pathname) || document.querySelector('[role="dialog"], dialog[open]')) return
      popupSeen()
      setStep(0)
    }, 1000)
    return () => clearInterval(id)
  }, [open, due, pathname])

  const close = useCallback(() => {
    if (step !== 3) putOff()
    popupSeen() // no second card right behind this one
    setStep(null)
  }, [step])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab' || !step || !card.current) return // the large card keeps the keyboard inside
      const all = [...card.current.querySelectorAll('button:not(:disabled), input, select, textarea')], first = all[0], last = all.at(-1), at = document.activeElement
      if (e.shiftKey ? at === first || at === card.current : at === last) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, step, close])
  useEffect(() => { if (step) { card.current?.focus({ preventScroll: true }); card.current?.querySelector('.rv-body')?.scrollTo(0, 0) } }, [step])

  if (!open || quiet > 1) return null
  const rate = (id) => (n) => setRatings(({ [id]: _, ...rest }) => (n ? { ...rest, [id]: n } : rest))
  const empty = !Object.keys(ratings).length && !favourite && !weak.trim() && !suggestion.trim()
  const send = async (e) => {
    e.preventDefault()
    if (busy || empty) return
    setBusy(true); setFailed(false)
    const ok = await sendReview({ ratings, favourite, weak, suggestion, email })
    setBusy(false)
    if (!ok) return setFailed(true)
    finish(); setStep(3)
  }
  const x = <button type="button" className="rv-x" aria-label="Close" onClick={close}>×</button>

  if (step === 0) {
    return (
      <aside className="rv rv--ask" role="dialog" aria-labelledby="rv-title" ref={card}>
        {x}
        <div className="rv-by"><img src={logo} width="38" height="38" alt="" /><div><h2 id="rv-title">How is UPSCAtlas so far?</h2><p>Your answer decides what gets better next.</p></div></div>
        <Stars big id="ask" name="Overall" value={0} onPick={(n) => { rate(OVERALL)(n); setStep(1) }} />
        <button type="button" className="rv-quiet" onClick={close}>Not now</button>
      </aside>
    )
  }

  return (
    <div className="rv-back" role="presentation">
      <section className={`rv rv--full${step === 3 ? ' rv--done' : ''}`} role="dialog" aria-modal="true" aria-labelledby="rv-title" tabIndex={-1} ref={card}>
        {x}
        {step < 3 && <div className="rv-steps" role="img" aria-label={`Step ${step} of 2`}><i className="is-on" /><i className={step > 1 ? 'is-on' : ''} /></div>}
        {step === 1 && <>
          <header><h2 id="rv-title">Your experience</h2><p>Rate what you have used and skip the rest.</p></header>
          <div className="rv-body">
            <Stars big id={OVERALL} name="UPSCAtlas overall" value={ratings[OVERALL] || 0} onPick={rate(OVERALL)} />
            {PARTS.map(([group, list]) => <div className="rv-group" key={group}><h3>{group}</h3><div>{list.map(([id, name]) => <Stars key={id} id={id} name={name} value={ratings[id] || 0} onPick={rate(id)} />)}</div></div>)}
          </div>
          <div className="rv-foot"><button type="button" className="rv-main" onClick={() => setStep(2)}>Continue</button></div>
        </>}
        {step === 2 && <form onSubmit={send}>
          <header><h2 id="rv-title">In your words</h2><p>Every review is read. All of these are optional.</p></header>
          <div className="rv-body rv-words">
            <label><span>What do you like the most?</span>
              <select value={favourite} onChange={(e) => setFavourite(e.target.value)}><option value="">Choose a section</option>{PARTS.flatMap(([, list]) => list).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
            <label><span>What feels bad, or gets in your way?</span>
              <textarea rows={3} maxLength={1000} value={weak} onChange={(e) => setWeak(e.target.value)} placeholder="Anything slow, confusing or wrong" /></label>
            <label><span>What should be added?</span>
              <textarea rows={3} maxLength={2000} value={suggestion} onChange={(e) => setSuggestion(e.target.value)} placeholder="One thing that would help your preparation" /></label>
            <label><span>Your email, if you would like a reply</span>
              <input type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-describedby="rv-mail" />
              <small id="rv-mail">Used only to reply to this review.</small></label>
            {failed && <p className="rv-error" role="alert">Your review could not be sent. Please try again in a moment.</p>}
          </div>
          <div className="rv-foot"><button type="button" onClick={() => setStep(1)}>Back</button><button className="rv-main" disabled={busy || empty}>{busy ? 'Sending…' : 'Send review'}</button></div>
        </form>}
        {step === 3 && <div className="rv-thanks" role="status">
          <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden><circle cx="32" cy="32" r="29" /><path d="M20 33l8.5 8.5L45 25" /></svg>
          <h2 id="rv-title">Thank you</h2>
          <p>Your review has reached Srujith, who builds UPSCAtlas. Now, back to the syllabus.</p>
          <div className="rv-foot"><button type="button" className="rv-main" onClick={close}>Continue studying</button></div>
        </div>}
      </section>
    </div>
  )
}

