import { useCallback, useEffect, useRef, useState } from 'react'
import { useAccount } from '../AccountContext.jsx'
import { AccountForm, AuthShell } from '../pages/Account.jsx'
import { MODES, MOST_DATES, call, datesOf, hours, priceOf } from './api.js'
import { DatePicker, DatesPicker, TimePicker } from './Pickers.jsx'
import './openMocks.css'

// Open mocks of institutes across India. People send them through a form; the owner approves each before it shows (/adminassrujith).

// the coloured tags, which are also the filters: [id, name, does this mock have it]
const TAGS = [
  ['online', 'Online', (m) => m.mode !== 'offline'], ['offline', 'Offline', (m) => m.mode !== 'online'],
  ['gs', 'GS', (m) => m.gs], ['csat', 'CSAT', (m) => m.csat], ['free', 'Free', (m) => m.price === 0],
]
const CITIES = 8 // cities shown before "more"
const part = (day, options) => new Date(`${day}T00:00`).toLocaleDateString('en-IN', options)
const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const later = (day, n) => { const d = new Date(`${day}T00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }

const site = (link) => { try { return new URL(link).hostname.replace(/^www\./, '') } catch { return 'the institute’s page' } }

// "patna" and "new delhi" as people type them, with capitals
const city = (name) => name.replace(/(^|\s)[a-z]/g, (c) => c.toUpperCase())

function Mock({ m, note, tags = [], q = '', onTag, onCity }) {
  const [all, setAll] = useState(false)
  const dates = datesOf(m), next = dates[0]
  const tag = (id) => { const [, name] = TAGS.find(([k]) => k === id); return onTag ? <button type="button" className={`om-tag om-tag--${id}`} aria-pressed={tags.includes(id)} aria-label={`Show only ${name}`} onClick={() => onTag(id)}>{name}</button> : <span className={`om-tag om-tag--${id}`}>{name}</span> }
  // a city that was searched for comes first, so it is never hidden under "more"
  const found = (p) => !!q && p.toLowerCase().includes(q), places = [...m.places.filter(found), ...m.places.filter((p) => !found(p))]
  const shown = all || places.length <= CITIES + 1 ? places : places.slice(0, CITIES)
  const away = Math.round((new Date(`${next}T00:00Z`) - new Date(`${todayIST()}T00:00Z`)) / 864e5)
  return (
    <li className="om-mock">
      <time className="om-day" dateTime={next}><span>{part(next, { month: 'short' })}</span><b>{part(next, { day: 'numeric' })}</b><small>{part(next, { weekday: 'short' })}</small></time>
      <div className="om-body">
        <h3>{m.institute}{note && <span className={`om-note om-note--${m.status}`}>{note}</span>}</h3>
        <div className="om-tags">{m.mode !== 'offline' && tag('online')}{m.mode !== 'online' && tag('offline')}</div>
        <dl className="om-times">
          {['gs', 'csat'].filter((k) => m[k]).map((k) => <div key={k}><dt>{tag(k)}</dt><dd>{hours(m[`${k}_start`], m[`${k}_end`])}</dd></div>)}
        </dl>
        {dates.length > 1 && <div className="om-line"><b>Dates</b><ul className="om-dates">{dates.map((d) => <li key={d}><time dateTime={d}>{part(d, { weekday: 'short', day: 'numeric', month: 'short' })}</time></li>)}</ul></div>}
        {places.length > 0 && <div className="om-line"><b>Centres</b><div className="om-cities" role="group" aria-label="Cities with a centre">
          {shown.map((p) => (onCity ? <button key={p} type="button" className={found(p) ? 'is-found' : ''} aria-label={`Show mocks in ${city(p)}`} onClick={() => onCity(p)}>{city(p)}</button> : <span key={p}>{city(p)}</span>))}
          {places.length > CITIES + 1 && <button type="button" className="om-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `+${places.length - CITIES} more`}</button>}
        </div></div>}
        {m.info && <p className="om-info">{m.info}</p>}
      </div>
      <div className="om-side">
        <span className="om-away">{away <= 0 ? 'Today' : away === 1 ? 'Tomorrow' : `In ${away} days`}</span>
        {priceOf(m) && (m.price === 0 ? tag('free') : <strong className="om-fee">{priceOf(m)}</strong>)}
        {m.link && <a className="om-go" href={m.link} target="_blank" rel="noopener noreferrer nofollow ugc" aria-label={`Register for ${m.institute} at ${site(m.link)}`}>Register<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg></a>}
        {m.link && <small className="om-site">{site(m.link)}</small>}
      </div>
    </li>
  )
}

// what the page holds, in one line of numbers
function Facts({ mocks }) {
  const cities = new Set(mocks.flatMap((m) => m.places.map((p) => p.toLowerCase()))).size, free = mocks.filter((m) => m.price === 0).length
  const facts = [[mocks.length, mocks.length === 1 ? 'mock coming up' : 'mocks coming up'], [new Set(mocks.map((m) => m.institute.toLowerCase())).size, 'institutes'], [cities, 'cities'], [free, 'free']].filter(([n]) => n)
  return <dl className="om-facts">{facts.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
}

const EMPTY = { institute: '', many: false, dates: [], gs: true, csat: true, gs_start: '', gs_end: '', csat_start: '', csat_end: '', mode: '', fee: '', price: '', places: '', link: '', info: '' }

function Form({ onSent, onClose }) {
  const [f, setF] = useState(EMPTY), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const put = (k) => (x) => setF((now) => ({ ...now, [k]: x }))
  const offline = f.mode === 'offline' || f.mode === 'both', first = todayIST()
  async function send(e) {
    e.preventDefault()
    if (busy) return
    // the calendar and the clocks are not form fields of the browser, so what is missing there is said here
    const missing = !f.dates.length ? ['date', f.many ? 'Choose the dates of the mock.' : 'Choose the date of the mock.'] : ['gs', 'csat'].filter((p) => f[p]).flatMap((p) => {
      const a = f[`${p}_start`], b = f[`${p}_end`], name = p.toUpperCase()
      if (!a && !b && !offline) return []
      return !a ? [[`${p}_start`, `Choose when the ${name} paper starts.`]] : !b ? [[`${p}_end`, `Choose when the ${name} paper ends.`]] : b <= a ? [[`${p}_end`, `The ${name} paper must end after it starts.`]] : []
    })[0]
    if (missing) { setError(missing[1]); const box = document.getElementById(`om-${missing[0]}`); box.scrollIntoView({ block: 'center' }); box.focus({ preventScroll: true }); return }
    setBusy(true); setError('')
    const t = (paper, k) => (f[paper] && f[k]) || null
    try {
      onSent(await call('open_mock_add', {
        p_institute: f.institute, p_date: f.dates[0], ...(f.dates.length > 1 && { p_dates: f.dates }), p_gs: f.gs, p_csat: f.csat, p_mode: f.mode, p_price: f.fee === 'free' ? 0 : Number(f.price),
        p_gs_start: t('gs', 'gs_start'), p_gs_end: t('gs', 'gs_end'), p_csat_start: t('csat', 'csat_start'), p_csat_end: t('csat', 'csat_end'),
        p_places: offline ? f.places.split(/[,\n]/).map((x) => x.trim()).filter(Boolean) : [], p_link: f.link.trim() || null, p_info: f.info.trim() || null,
      }))
    } catch (err) { setError(err.message); setBusy(false) }
  }
  const paper = (id, name) => (
    <fieldset className="om-paper">
      <label className="om-tick"><input type="checkbox" checked={f[id]} onChange={set(id)} /> {name}</label>
      {f[id] && <div className="field__row">
        {[['start', 'Starts'], ['end', 'Ends']].map(([k, t]) => <TimePicker key={k} id={`om-${id}_${k}`} label={t} paper={name} value={f[`${id}_${k}`]} onChange={put(`${id}_${k}`)} />)}
      </div>}
    </fieldset>
  )
  return (
    <form className="om-form" onSubmit={send}>
      <header><h2>Add an open mock</h2><p className="om-soft">Only full-length Prelims mocks open to everyone. We check each one before it shows on this page.</p></header>
      <section><h3>The mock</h3>
      <div className="field__row">
        <label className="field"><span className="field__label">Institute conducting it</span><input value={f.institute} onChange={set('institute')} required minLength={2} maxLength={80} autoComplete="off" /></label>
        {f.many ? <DatesPicker id="om-date" label="Dates of the mock" value={f.dates} onChange={put('dates')} min={first} max={later(first, 400)} most={MOST_DATES} />
          : <DatePicker id="om-date" label="Date of the mock" value={f.dates[0] || ''} onChange={(d) => put('dates')([d])} min={first} max={later(first, 400)} />}
      </div>
      <div className="om-many">
        <label className="om-tick"><input type="checkbox" checked={f.many} onChange={(e) => setF({ ...f, many: e.target.checked, dates: e.target.checked ? f.dates : f.dates.slice(0, 1) })} /> Held on more than one date, at the same timings</label>
        {f.many && f.dates.length > 0 && <ul className="om-dates" aria-label="Dates chosen">{f.dates.map((d) => <li key={d}>{part(d, { weekday: 'short', day: 'numeric', month: 'short' })}<button type="button" aria-label={`Remove ${part(d, { day: 'numeric', month: 'long' })}`} onClick={() => put('dates')(f.dates.filter((x) => x !== d))}>×</button></li>)}</ul>}
      </div>
      </section>
      <section><h3>Papers and timings</h3>
      <div className="om-papers" role="group" aria-label="Papers and timings">{paper('gs', 'GS paper')}{paper('csat', 'CSAT paper')}</div>
      </section>
      <section><h3>Place and price</h3>
      <div className="om-pair"><fieldset className="om-mode">
        <legend className="field__label">Where is it held?</legend>
        <div>{Object.entries(MODES).map(([k, t]) => <label key={k}><input type="radio" name="mode" value={k} checked={f.mode === k} onChange={set('mode')} required /><span>{t}</span></label>)}</div>
        {f.mode === 'online' && <p className="om-soft">If it can be taken at any time that day, leave the timings empty.</p>}
      </fieldset>
      <fieldset className="om-mode">
        <legend className="field__label">Is it free or paid?</legend>
        <div>
          {[['free', 'Free'], ['paid', 'Paid']].map(([k, t]) => <label key={k}><input type="radio" name="fee" value={k} checked={f.fee === k} onChange={set('fee')} required /><span>{t}</span></label>)}
          {f.fee === 'paid' && <span className="om-price"><i aria-hidden>₹</i><input value={f.price} onChange={(e) => put('price')(e.target.value.replace(/\D/g, ''))} inputMode="numeric" pattern="[1-9][0-9]*" title="The price in rupees, in digits" maxLength={5} required placeholder="Price" aria-label="Price in rupees" autoComplete="off" /></span>}
        </div>
      </fieldset></div>
      {offline && <label className="field"><span className="field__label">Cities with a centre <em>separate them with commas</em></span><textarea rows="2" value={f.places} onChange={set('places')} required maxLength={2000} placeholder="Delhi, Hyderabad, Pune" /></label>}
      </section>
      <section><h3>More details</h3>
      <label className="field"><span className="field__label">Link to register <em>optional</em></span><input type="url" value={f.link} onChange={set('link')} maxLength={300} pattern="https://.+" title="The link must start with https://" placeholder="https://" /></label>
      <label className="field"><span className="field__label">Additional information <em>optional</em></span><textarea rows="3" value={f.info} onChange={set('info')} maxLength={600} placeholder="Last date to register, language, discussion after the test" /></label>
      </section>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      <div className="om-actions"><button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Send for checking'}</button><button type="button" className="btn" onClick={onClose}>Cancel</button></div>
    </form>
  )
}

const PITCH = { eyebrow: 'Open mocks', title: 'Help others find a mock near them.', points: ['Add a mock in a minute', 'Checked before it shows', 'Your name is never shown'] }

export default function OpenMocksPage() {
  const { user, loading } = useAccount()
  const [data, setData] = useState(null), [error, setError] = useState(''), [adding, setAdding] = useState(false), [sent, setSent] = useState('')
  const [find, setFind] = useState(''), [tags, setTags] = useState([])
  const panel = useRef(null)
  const load = useCallback(() => call('open_mocks_list').then((d) => { setData(d); setError('') }, (e) => setError(e.message)), [])
  useEffect(() => { if (!loading) load() }, [load, loading, user?.id])
  useEffect(() => { if (adding) panel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [adding])

  const q = find.trim().toLowerCase()
  const list = (data?.mocks || []).filter((m) => TAGS.every(([id, , has]) => !tags.includes(id) || has(m)) && (!q || [m.institute, ...m.places].some((x) => x.toLowerCase().includes(q))))
  const onTag = (id) => setTags((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  const months = Object.entries(list.reduce((a, m) => { (a[m.date.slice(0, 7)] ??= []).push(m); return a }, {}))
  const mine = (data?.mine || []).filter((m) => m.status !== 'approved')
  return (
    <div className="page om">
      <section className="om-head">
        <div><h1 className="display">Open mocks</h1>
          <p className="lede">Full-length Prelims mocks that institutes hold across India, added by aspirants. Dates can change, so check with the institute before you go.</p></div>
        {!adding && <button type="button" className="btn btn--primary om-add" onClick={() => { setAdding(true); setSent('') }}>Add an open mock</button>}
        {data?.mocks?.length > 0 && <Facts mocks={data.mocks} />}
      </section>
      {sent && <p className="auth__msg om-sent" role="status">{sent === 'approved' ? 'Added. It is on the page now.' : 'Thank you. We will check it, and then everyone will see it here.'}</p>}
      {adding && <div ref={panel} className="om-panel">{user ? <Form onSent={(s) => { setAdding(false); setSent(s); load() }} onClose={() => setAdding(false)} />
        : <><div className="om-first"><p>Sign in to add a mock. You can see the list without an account.</p><button type="button" className="btn" onClick={() => setAdding(false)}>Cancel</button></div><AuthShell pitch={PITCH}><AccountForm /></AuthShell></>}</div>}
      {mine.length > 0 && <section className="om-month"><h2>Sent by you</h2><ul>{mine.map((m) => <Mock key={m.id} m={m} note={m.status === 'waiting' ? 'Being checked' : 'Not added'} />)}</ul></section>}
      {error ? <div className="om-none"><p>{error}</p><button type="button" className="btn" onClick={load}>Try again</button></div>
        : !data ? <p className="om-none" role="status">Loading…</p>
        : !data.mocks.length ? <div className="om-none"><p><b>No open mocks yet.</b> Know of one? Add it, and others can take it too.</p></div>
        : <>
          <div className="om-bar">
            <label className="om-find"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a city or institute" aria-label="Find a city or institute" /></label>
            <div role="group" aria-label="Show only mocks with these tags">
              {TAGS.map(([id, t]) => <button key={id} type="button" className={`om-pick om-tag--${id}`} aria-pressed={tags.includes(id)} onClick={() => onTag(id)}>{t}</button>)}
              {(tags.length > 0 || q) && <button type="button" className="om-clear" onClick={() => { setTags([]); setFind('') }}>Clear</button>}
            </div>
          </div>
          {months.map(([month, mocks]) => <section key={month} className="om-month"><h2>{part(`${month}-01`, { month: 'long', year: 'numeric' })}<small>{mocks.length} {mocks.length === 1 ? 'mock' : 'mocks'}</small></h2><ul>{mocks.map((m) => <Mock key={m.id} m={m} tags={tags} q={q} onTag={onTag} onCity={setFind} />)}</ul></section>)}
          {!list.length && <p className="om-none">No mock fits this search.</p>}
        </>}
    </div>
  )
}
