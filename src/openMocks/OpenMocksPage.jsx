import { useCallback, useEffect, useRef, useState } from 'react'
import { useAccount } from '../AccountContext.jsx'
import { AccountForm, AuthShell } from '../pages/Account.jsx'
import { MODES, call, hours } from './api.js'
import { DatePicker, TimePicker } from './Pickers.jsx'
import './openMocks.css'

// Open mocks of institutes across India. People send them through a form; the owner approves each before it shows (/adminassrujith).

const WHERE = [['', 'All'], ['online', 'Online'], ['offline', 'Offline']]
const part = (day, options) => new Date(`${day}T00:00`).toLocaleDateString('en-IN', options)
const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const later = (day, n) => { const d = new Date(`${day}T00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }

const site = (link) => { try { return new URL(link).hostname.replace(/^www\./, '') } catch { return 'the institute’s page' } }

function Mock({ m, note }) {
  return (
    <li className="om-mock">
      <time dateTime={m.date}><b>{part(m.date, { day: 'numeric' })}</b>{part(m.date, { month: 'short' })}<small>{part(m.date, { weekday: 'short' })}</small></time>
      <div>
        <h3>{m.institute}{note && <span className={`om-note om-note--${m.status}`}>{note}</span>}</h3>
        <dl>
          {m.gs && <div><dt>GS</dt><dd>{hours(m.gs_start, m.gs_end)}</dd></div>}
          {m.csat && <div><dt>CSAT</dt><dd>{hours(m.csat_start, m.csat_end)}</dd></div>}
          <div><dt>{MODES[m.mode]}</dt>{m.places.length > 0 && <dd>{m.places.join(', ')}</dd>}</div>
        </dl>
        {m.info && <p>{m.info}</p>}
        {m.link && <a href={m.link} target="_blank" rel="noopener noreferrer nofollow ugc">Register at {site(m.link)}</a>}
      </div>
    </li>
  )
}

const EMPTY = { institute: '', date: '', gs: true, csat: true, gs_start: '', gs_end: '', csat_start: '', csat_end: '', mode: '', places: '', link: '', info: '' }

function Form({ onSent, onClose }) {
  const [f, setF] = useState(EMPTY), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const put = (k) => (x) => setF((now) => ({ ...now, [k]: x }))
  const offline = f.mode === 'offline' || f.mode === 'both', first = todayIST()
  async function send(e) {
    e.preventDefault()
    if (busy) return
    // the calendar and the clocks are not form fields of the browser, so what is missing there is said here
    const missing = !f.date ? ['date', 'Choose the date of the mock.'] : ['gs', 'csat'].filter((p) => f[p]).flatMap((p) => {
      const a = f[`${p}_start`], b = f[`${p}_end`], name = p.toUpperCase()
      if (!a && !b && !offline) return []
      return !a ? [[`${p}_start`, `Choose when the ${name} paper starts.`]] : !b ? [[`${p}_end`, `Choose when the ${name} paper ends.`]] : b <= a ? [[`${p}_end`, `The ${name} paper must end after it starts.`]] : []
    })[0]
    if (missing) { setError(missing[1]); const box = document.getElementById(`om-${missing[0]}`); box.scrollIntoView({ block: 'center' }); box.focus({ preventScroll: true }); return }
    setBusy(true); setError('')
    const t = (paper, k) => (f[paper] && f[k]) || null
    try {
      onSent(await call('open_mock_add', {
        p_institute: f.institute, p_date: f.date, p_gs: f.gs, p_csat: f.csat, p_mode: f.mode,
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
      <h2>Add an open mock</h2>
      <p className="om-soft">Only full-length Prelims mocks open to everyone. We check each one before it shows on this page.</p>
      <div className="field__row">
        <label className="field"><span className="field__label">Institute conducting it</span><input value={f.institute} onChange={set('institute')} required minLength={2} maxLength={80} autoComplete="off" /></label>
        <DatePicker id="om-date" label="Date of the mock" value={f.date} onChange={put('date')} min={first} max={later(first, 400)} />
      </div>
      <div className="om-papers" role="group" aria-label="Papers and timings">{paper('gs', 'GS paper')}{paper('csat', 'CSAT paper')}</div>
      <fieldset className="om-mode">
        <legend className="field__label">Where is it held?</legend>
        <div>{Object.entries(MODES).map(([k, t]) => <label key={k}><input type="radio" name="mode" value={k} checked={f.mode === k} onChange={set('mode')} required /><span>{t}</span></label>)}</div>
        {f.mode === 'online' && <p className="om-soft">If it can be taken at any time that day, leave the timings empty.</p>}
      </fieldset>
      {offline && <label className="field"><span className="field__label">Cities with a centre <em>separate them with commas</em></span><textarea rows="2" value={f.places} onChange={set('places')} required maxLength={2000} placeholder="Delhi, Hyderabad, Pune" /></label>}
      <label className="field"><span className="field__label">Link to register <em>optional</em></span><input type="url" value={f.link} onChange={set('link')} maxLength={300} pattern="https://.+" title="The link must start with https://" placeholder="https://" /></label>
      <label className="field"><span className="field__label">Additional information <em>optional</em></span><textarea rows="3" value={f.info} onChange={set('info')} maxLength={600} placeholder="Fee, last date to register, language, discussion after the test" /></label>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      <div className="om-actions"><button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Send'}</button><button type="button" className="btn" onClick={onClose}>Cancel</button></div>
    </form>
  )
}

const PITCH = { eyebrow: 'Open mocks', title: 'Help others find a mock near them.', points: ['Add a mock in a minute', 'Checked before it shows', 'Your name is never shown'] }

export default function OpenMocksPage() {
  const { user, loading } = useAccount()
  const [data, setData] = useState(null), [error, setError] = useState(''), [adding, setAdding] = useState(false), [sent, setSent] = useState('')
  const [find, setFind] = useState(''), [where, setWhere] = useState('')
  const panel = useRef(null)
  const load = useCallback(() => call('open_mocks_list').then((d) => { setData(d); setError('') }, (e) => setError(e.message)), [])
  useEffect(() => { if (!loading) load() }, [load, loading, user?.id])
  useEffect(() => { if (adding) panel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [adding])

  const q = find.trim().toLowerCase()
  const list = (data?.mocks || []).filter((m) => (!where || m.mode === where || m.mode === 'both') && (!q || [m.institute, ...m.places].some((x) => x.toLowerCase().includes(q))))
  const months = Object.entries(list.reduce((a, m) => { (a[m.date.slice(0, 7)] ??= []).push(m); return a }, {}))
  const mine = (data?.mine || []).filter((m) => m.status !== 'approved')
  return (
    <div className="page om">
      <section className="hero hero--sm">
        <h1 className="display">Open mocks</h1>
        <p className="lede">Full-length Prelims mocks that institutes hold across India, added by aspirants. Dates can change, so check with the institute before you go.</p>
        {!adding && <button type="button" className="btn btn--primary om-add" onClick={() => { setAdding(true); setSent('') }}>Add an open mock</button>}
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
            <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a city or institute" aria-label="Find a city or institute" />
            <div role="group" aria-label="Online or offline">{WHERE.map(([k, t]) => <button key={k} type="button" aria-pressed={where === k} onClick={() => setWhere(k)}>{t}</button>)}</div>
          </div>
          {months.map(([month, mocks]) => <section key={month} className="om-month"><h2>{part(`${month}-01`, { month: 'long', year: 'numeric' })}</h2><ul>{mocks.map((m) => <Mock key={m.id} m={m} />)}</ul></section>)}
          {!list.length && <p className="om-none">No mock fits this search.</p>}
        </>}
    </div>
  )
}
