import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { clock } from './api.js'

// The calendar and the clock of the open mocks form. The whole box opens them; they sit in a <dialog>, so nothing cuts them off.
const p2 = (n) => String(n).padStart(2, '0')
const iso = (y, m, d) => { const x = new Date(Date.UTC(y, m, d)); return `${x.getUTCFullYear()}-${p2(x.getUTCMonth() + 1)}-${p2(x.getUTCDate())}` }
const say = (day, options) => new Date(`${day}T00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', ...options })

function Box({ id, label, name, value, empty, icon, open, setOpen, children }) {
  const button = useRef(null), sheet = useRef(null)
  useLayoutEffect(() => {
    const d = sheet.current
    if (!open || !d) return
    d.showModal()
    // under the box where there is room, else above it, always inside the screen; phones show it in the middle (CSS)
    const b = button.current.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight
    if (window.innerWidth > 640) {
      const under = b.bottom + 8, fits = under + h < window.innerHeight - 8
      d.style.left = `${Math.max(8, Math.min(b.left, window.innerWidth - w - 8))}px`
      d.style.top = `${Math.max(8, fits ? under : b.top - h - 8 > 8 ? b.top - h - 8 : window.innerHeight - h - 8)}px`
    }
    d.querySelector('[data-first]')?.focus()
    const shut = () => setOpen(false)
    const start = window.scrollY
    const moved = () => { if (Math.abs(window.scrollY - start) > 40) shut() }
    window.addEventListener('scroll', moved, { passive: true }); window.addEventListener('resize', shut)
    return () => { window.removeEventListener('scroll', moved); window.removeEventListener('resize', shut) }
  }, [open, setOpen])
  return (
    <div className="field">
      <span className="field__label" aria-hidden>{label}</span>
      <button ref={button} id={id} type="button" className={`pk${value ? '' : ' is-empty'}`} aria-haspopup="dialog" aria-expanded={open} aria-label={`${name}: ${value || 'not chosen'}`} onClick={() => setOpen(true)}>
        <span>{value || empty}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{icon}</svg>
      </button>
      {open && <dialog ref={sheet} className="pk-sheet" aria-label={name} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}><div>{children}</div></dialog>}
    </div>
  )
}

const CALENDAR = <><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>
const CLOCK = <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>

export function DatePicker({ id, label, value, onChange, min, max }) {
  const [open, setOpen] = useState(false)
  return <Box id={id} label={label} name={label} value={value && say(value, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })} empty="Choose a date" icon={CALENDAR} open={open} setOpen={setOpen}>
    <Calendar value={value} min={min} max={max} pick={(d) => { onChange(d); setOpen(false) }} />
  </Box>
}

/** Several dates: a tap adds a day or takes it away, and the calendar stays open until Done. value: sorted days. */
export function DatesPicker({ id, label, value, onChange, min, max, most }) {
  const [open, setOpen] = useState(false)
  const toggle = (d) => onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d].sort())
  const text = value.length === 1 ? '1 date chosen' : `${value.length} dates chosen`
  return <Box id={id} label={label} name={label} value={value.length ? text : ''} empty="Choose the dates" icon={CALENDAR} open={open} setOpen={setOpen}>
    <Calendar value={value} min={min} max={max} pick={toggle} full={value.length >= most} />
    <footer className="pk-foot"><span className="pk-count" aria-live="polite">{value.length >= most ? `${most} dates is the most` : value.length ? text : 'Tap each date'}</span><button type="button" className="btn btn--primary" disabled={!value.length} onClick={() => setOpen(false)}>Done</button></footer>
  </Box>
}

function Calendar({ value, min, max, pick, full }) {
  const chosen = [value].flat()
  const [at, setAt] = useState(chosen[0] || min), [keys, setKeys] = useState(false) // at: the day the arrow keys stand on
  const grid = useRef(null)
  const [y, m] = at.split('-').map(Number), month = at.slice(0, 7), lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), count = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const inside = (d) => (d < min ? min : d > max ? max : d)
  const turn = (n) => { setKeys(false); setAt(inside(iso(y, m - 1 + n, 1))) }
  useEffect(() => { if (keys) grid.current.querySelector('[tabindex="0"]')?.focus() }, [at, keys])
  const move = (e) => {
    const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (!n) return
    e.preventDefault(); setKeys(true)
    const [a, b, c] = at.split('-').map(Number)
    setAt(inside(iso(a, b - 1, c + n)))
  }
  const arrow = (n, text, off) => <button type="button" className="pk-turn" onClick={() => turn(n)} disabled={off} aria-label={text}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={n < 0 ? 'm14.5 6-6 6 6 6' : 'm9.5 6 6 6-6 6'} /></svg></button>
  return <>
    <header className="pk-month">{arrow(-1, 'Month before', month <= min.slice(0, 7))}<strong aria-live="polite">{say(`${month}-01`, { month: 'long', year: 'numeric' })}</strong>{arrow(1, 'Next month', month >= max.slice(0, 7))}</header>
    <div className="pk-days" ref={grid} onKeyDown={move}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <small key={d} aria-hidden>{d}</small>)}
      {Array.from({ length: count }, (_, i) => { const d = `${month}-${p2(i + 1)}`; return <button key={d} type="button" style={i ? undefined : { gridColumnStart: lead + 1 }} disabled={d < min || d > max || (full && !chosen.includes(d))} tabIndex={d === at ? 0 : -1} data-first={d === at || undefined}
        className={d === min ? 'is-today' : ''} aria-pressed={chosen.includes(d)} aria-label={say(d, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => pick(d)}>{i + 1}</button> })}
    </div>
  </>
}

export function TimePicker({ id, label, paper, value, onChange }) {
  const [open, setOpen] = useState(false)
  return <Box id={id} label={label} name={`${paper} ${label.toLowerCase()}`} value={value && clock(value)} empty="Choose" icon={CLOCK} open={open} setOpen={setOpen}>
    <Dial value={value} onChange={onChange} done={() => setOpen(false)} />
  </Box>
}

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], MINUTES = HOURS.map((_, i) => i * 5)
const spot = (i, r) => { const a = (i / 12) * 2 * Math.PI; return [Math.sin(a) * r, -Math.cos(a) * r] }

function Dial({ value, onChange, done }) {
  const [part, setPart] = useState('hour')
  const [h, m] = value ? value.split(':').map(Number) : [null, 0]
  const pm = h !== null && h >= 12
  const set = (hour, minute) => onChange(`${p2(hour)}:${p2(minute)}`)
  // a first tap on 12 or 1 to 6 means the afternoon, 7 to 11 the morning, as mocks are held in the day
  const hour = (n) => { const late = h === null ? n === 12 || n < 7 : pm; set((n % 12) + (late ? 12 : 0), m); setPart('minute') }
  const list = part === 'hour' ? HOURS : MINUTES
  const at = h === null ? -1 : part === 'hour' ? h % 12 : m / 5
  const [x, y] = spot(Math.max(at, 0), 84)
  return <>
    <header className="pk-time">
      <div><button type="button" aria-pressed={part === 'hour'} aria-label="Hour" onClick={() => setPart('hour')}>{h === null ? '--' : h % 12 || 12}</button><b>:</b><button type="button" aria-pressed={part === 'minute'} aria-label="Minutes" disabled={h === null} onClick={() => setPart('minute')}>{h === null ? '--' : p2(m)}</button></div>
      <div className="pk-half" role="group" aria-label="Morning or afternoon">{['am', 'pm'].map((t, i) => <button key={t} type="button" disabled={h === null} aria-pressed={h !== null && pm === !!i} onClick={() => set((h % 12) + i * 12, m)}>{t}</button>)}</div>
    </header>
    <p className="pk-hint" aria-live="polite">{part === 'hour' ? 'Tap the hour' : 'Tap the minutes'}</p>
    <div className="pk-dial" role="group" aria-label={part === 'hour' ? 'Hours' : 'Minutes'}>
      <svg viewBox="-110 -110 220 220" aria-hidden>{at >= 0 && <g><line x2={x} y2={y} /><circle r="4" /></g>}</svg>
      {list.map((n, i) => { const [a, b] = spot(i, 84); return <button key={`${part}${n}`} type="button" data-first={(at >= 0 ? i === at : i === 0) || undefined} aria-pressed={i === at} style={{ left: `calc(50% + ${a}px)`, top: `calc(50% + ${b}px)` }} onClick={() => (part === 'hour' ? hour(n) : set(h, n))}>{part === 'hour' ? n : p2(n)}</button> })}
    </div>
    <footer className="pk-foot">{value && <button type="button" className="pk-clear" onClick={() => { onChange(''); done() }}>Clear</button>}<button type="button" className="btn btn--primary" disabled={!value} onClick={done}>Done</button></footer>
  </>
}
