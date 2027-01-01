import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabase.js'
import { visitorId } from '../visitor.js'
import { useSendMessage } from '../MessageBar.jsx'

const SITE = 'https://upscatlas.in'

/** Sharing without leaving the page: the message can be changed before it goes. */
export function ShareBox() {
  const [text, setText] = useState(`I use UPSCAtlas for Prelims: PYQs, maps, timelines and ten questions a day, all free. ${SITE}`)
  const [note, setNote] = useState('')
  async function copy() {
    try { await navigator.clipboard.writeText(text); setNote('Copied. Paste it anywhere.') } catch { setNote('Copying is blocked here. Please select the message and copy it.') }
  }
  const q = encodeURIComponent(text)
  return (
    <div className="sp-box">
      <label>Your message<textarea rows="3" value={text} maxLength={500} onChange={(e) => { setText(e.target.value); setNote('') }} /></label>
      <div className="sp-row">
        <button type="button" className="btn btn--primary" onClick={copy}>Copy message</button>
        <a className="btn" href={`https://wa.me/?text=${q}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn" href={`https://t.me/share/url?url=${encodeURIComponent(SITE)}&text=${encodeURIComponent(text.replace(SITE, '').trim())}`} target="_blank" rel="noopener noreferrer">Telegram</a>
      </div>
      <p className="sp-said" role="status">{note}</p>
    </div>
  )
}

/** An idea for the next thing to build, sent from here. */
export function IdeaBox() {
  const { user, busy, sent, error, submit, reset, available } = useSendMessage()
  if (!available) return <p className="sp-box">Messages are not available right now.</p>
  if (sent) return <div className="sp-box" role="status"><p><b>Received.</b> I read every message myself, mostly with chai.</p><button type="button" className="btn" onClick={reset}>Write another</button></div>
  return (
    <form className="sp-box" onSubmit={submit}>
      <label>What should I build next?<textarea name="message" required rows="3" maxLength={2000} placeholder="A topic, a tool, a fix, or a better joke" /></label>
      {!user && <label>Email for a reply (optional)<input name="email" type="email" maxLength={254} autoComplete="email" /></label>}
      {error && <p className="sp-bad" role="alert">{error}</p>}
      <div className="sp-row"><button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Send'}</button></div>
    </form>
  )
}

/** A reminder in the person's own calendar. UPI cannot repeat by itself to a personal ID, so they stay in control. */
export function Monthly({ amount }) {
  const [open, setOpen] = useState(false)
  const at = new Date()
  at.setDate(Math.min(at.getDate(), 28)) // every month has a 28th
  at.setMonth(at.getMonth() + 1)
  const two = (n) => String(n).padStart(2, '0')
  const day = `${at.getFullYear()}${two(at.getMonth() + 1)}${two(at.getDate())}`
  const title = 'Chai for UPSCAtlas', link = `${SITE}/support`
  const details = `${amount ? `₹${amount}, ` : ''}only if you still want to: ${link}`
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${day}T190000/${day}T191500&details=${encodeURIComponent(details)}&recur=RRULE:FREQ%3DMONTHLY`
  function file() {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UPSCAtlas//Support//EN', 'BEGIN:VEVENT', `UID:${crypto.randomUUID()}@upscatlas.in`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART:${day}T190000`, `DTEND:${day}T191500`, 'RRULE:FREQ=MONTHLY', `SUMMARY:${title}`, `DESCRIPTION:${details.replace(/,/g, '\\,')}`, `URL:${link}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'chai-for-upscatlas.ics'; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  }
  return (
    <div className="sp-monthly">
      <button type="button" className="sp-link" aria-expanded={open} onClick={() => setOpen(!open)}>Make it monthly</button>
      {open && <div className="sp-box">
        <p>No automatic payments here. Add a monthly reminder to your calendar, and pay only if you feel like it.</p>
        <div className="sp-row"><a className="btn" href={google} target="_blank" rel="noopener noreferrer">Google Calendar</a><button type="button" className="btn" onClick={file}>Other calendar</button></div>
      </div>}
    </div>
  )
}

// ---- the list of supporters (supabase/supporters.sql). Until that file is run, neither the list nor the form shows.
const MINE = 'upscatlas.supporter'
const mine = () => { try { return localStorage.getItem(MINE) } catch { return null } }
const keep = (id) => { try { id ? localStorage.setItem(MINE, id) : localStorage.removeItem(MINE) } catch { /* then it can be taken off by writing to the owner */ } }

export function useSupporters() {
  const [list, setList] = useState(null)
  const load = useCallback(() => supabase?.rpc('supporters_list').then(({ data }) => setList(Array.isArray(data) ? data : null), () => {}), [])
  useEffect(() => { load() }, [load])
  return [list, load]
}

const WAYS = [['full', 'My full name'], ['first', 'Only my first name'], ['hidden', 'Keep me anonymous']]
const WRONG = { NEED_NAME: 'Please write your name, or choose anonymous.', BAD_NAME: 'Please write a name only, without numbers, links or an email.', DAY_LIMIT: 'That is enough for one day. Please try again tomorrow.' }

export function JoinList({ amount }) {
  const [show, setShow] = useState('full'), [name, setName] = useState(''), [busy, setBusy] = useState(false), [problem, setProblem] = useState(''), [sent, setSent] = useState(false)
  const clean = name.trim().replace(/\s+/g, ' ')
  async function send(event) {
    event.preventDefault()
    setBusy(true); setProblem('')
    const { data, error } = await supabase.rpc('supporter_add', { p_visitor: visitorId(), p_show: show, p_name: clean || null, p_amount: amount || null })
    setBusy(false)
    if (error) { setProblem(WRONG[error.message] || 'It could not be sent. Please try again in a moment.'); return }
    keep(data); setSent(true)
  }
  if (sent) return <p className="sp-join" role="status"><b>Noted.</b> You will be on the list once I find your payment, usually within a day or two.</p>
  return (
    <form className="sp-join" onSubmit={send}>
      <h3>Want your name in the merit list?</h3>
      <fieldset><legend>How should your name appear?</legend>{WAYS.map(([k, t]) => <label key={k}><input type="radio" name="sp-show" checked={show === k} onChange={() => setShow(k)} /> {t}</label>)}</fieldset>
      <label className="sp-name">Name on your payment{show === 'hidden' && ' (optional)'}<input value={name} onChange={(e) => setName(e.target.value)} required={show !== 'hidden'} minLength={2} maxLength={60} autoComplete="name" /></label>
      <p className="sp-small">{show === 'hidden' ? 'Everyone sees “Anonymous aspirant”. Only I see the name, to find your payment.' : `Everyone sees “${(show === 'first' ? clean.split(' ')[0] : clean) || 'your name'}” and the month. The amount is never shown.`}</p>
      {problem && <p className="sp-bad" role="alert">{problem}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Add me to the list'}</button>
    </form>
  )
}

const monthName = (m) => { const [y, n] = m.split('-'); return new Date(y, n - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) }

export function MeritList({ list, reload }) {
  const [all, setAll] = useState(false), [asked, setAsked] = useState(false), [id, setId] = useState(mine)
  if (!list) return null
  async function leave() {
    const { error } = await supabase.rpc('supporter_remove', { p_id: id, p_visitor: visitorId() })
    if (error) return
    keep(null); setId(null); setAsked(false); reload()
  }
  return (
    <section className="sp-wide" aria-labelledby="sp-list-title">
      <h2 id="sp-list-title">The final merit list</h2>
      <p className="sp-sub">{list.length ? 'These people bought me a chai. All of them are AIR 1.' : 'The list is not out yet. AIR 1 is still vacant!'}</p>
      {list.length > 0 && <ol className="sp-list">{(all ? list : list.slice(0, 12)).map((s, i) => <li key={i}><span className="sp-rank">1</span><b className={s.name ? '' : 'is-hidden'}>{s.name || 'Anonymous aspirant'}</b><small>{monthName(s.month)}</small></li>)}</ol>}
      <div className="sp-row sp-listfoot">
        {list.length > 12 && !all && <button type="button" className="btn" onClick={() => setAll(true)}>Show all {list.length}</button>}
        {id && !asked && <button type="button" className="sp-link" onClick={() => setAsked(true)}>Take my name off</button>}
        {id && asked && <><span>Remove your entry for good?</span><button type="button" className="btn" onClick={leave}>Yes, remove it</button><button type="button" className="btn" onClick={() => setAsked(false)}>Keep it</button></>}
      </div>
      <p className="sp-small">Names appear only if the person chose to show them. Amounts are never shown.</p>
    </section>
  )
}
