import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlanner } from '../planner/store.js'
import { AGAIN_DAYS, EACH, PARTS, checkDue } from './sets.js'

// The CSAT check inside the planner: a line on top of Today while one is due, and the last marks beside the plan.
const KEY = 'upscatlas.csatCheck.later'
const PATH = '/prelims/csat/check'
const later = () => { try { return Number(localStorage.getItem(KEY)) > Date.now() } catch { return false } }

export function CheckStrip() {
  const plan = usePlanner()
  const check = plan.ck?.at(-1)
  const [hidden, setHidden] = useState(later)
  if (hidden || plan.auto?.papers === 'gs' || !checkDue(check)) return null
  const hide = () => { setHidden(true); try { localStorage.setItem(KEY, String(Date.now() + AGAIN_DAYS * 864e5)) } catch { /* private mode: hidden for this visit */ } }
  return (
    <section className="pw-strip2" aria-label="CSAT check">
      <p><b>{check ? 'A month since your CSAT check' : 'How good are you at CSAT?'}</b><span>{check ? '15 new questions show if you have improved.' : '15 recent questions show which part needs more time.'}</span></p>
      <div><Link className="btn btn--primary" to={PATH}>Take the check</Link><button type="button" className="pw-link" onClick={hide}>Not now</button></div>
    </section>
  )
}

export function CheckMarks() {
  const plan = usePlanner()
  const check = plan.ck?.at(-1)
  if (plan.auto?.papers === 'gs') return null
  return (
    <div><h3>CSAT check</h3>
      {check && <dl className="pw-marks">{PARTS.map(([p, name]) => <div key={p}><dt>{name}</dt><dd>{check.r[p].known} of {EACH}</dd></div>)}</dl>}
      <p className="pw-check"><Link to={PATH}>{check ? 'Take another check' : 'Take the check'}</Link></p></div>
  )
}
