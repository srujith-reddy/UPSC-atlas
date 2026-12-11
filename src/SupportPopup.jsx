import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

// A small "Buy me a coffee" card, shown once someone has spent 3 minutes on the site.
// Time counts only while the tab is visible and adds up across pages and visits.
// "Maybe later" hides it for a week; opening the link hides it for 60 days.
const LINK = 'https://buymeacoffee.com/srujithredp'
const AFTER_MS = 3 * 60 * 1000
const TIME_KEY = 'upscatlas.support.time'
const HIDE_KEY = 'upscatlas.support.hideUntil'
const DAY = 24 * 60 * 60 * 1000

const read = (key) => Number(localStorage.getItem(key)) || 0
// never interrupt a timed test
const quietPath = (path) => path.startsWith('/prelims/pyq/test')

export default function SupportPopup() {
  const { pathname } = useLocation()
  const [due, setDue] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (due || read(HIDE_KEY) > Date.now()) return
    let last = Date.now()
    const tick = () => {
      const now = Date.now()
      if (document.visibilityState === 'visible') {
        const spent = read(TIME_KEY) + Math.min(now - last, 5000)
        localStorage.setItem(TIME_KEY, String(spent))
        if (spent >= AFTER_MS) setDue(true)
      }
      last = now
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [due])

  const hide = (days) => {
    localStorage.setItem(HIDE_KEY, String(Date.now() + days * DAY))
    localStorage.setItem(TIME_KEY, '0')
    setClosing(true)
    setTimeout(() => { setDue(false); setClosing(false) }, 200)
  }

  useEffect(() => {
    if (!due) return
    const onKey = (e) => { if (e.key === 'Escape') hide(7) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [due])

  if (!due || quietPath(pathname)) return null

  return (
    <aside className={`support${pathname.startsWith('/essentials/maps') ? ' support--map' : ''}${(pathname.startsWith('/essentials/environment') || pathname.startsWith('/essentials/modern-history')) ? ' support--env' : ''}${closing ? ' is-closing' : ''}`} role="dialog" aria-labelledby="support-title" aria-describedby="support-text">
      <button type="button" className="support__x" aria-label="Close" onClick={() => hide(7)}>×</button>
      <div className="support__body">
        <span className="support__icon" aria-hidden><CupIcon /></span>
        <div>
          <h2 id="support-title" className="support__title">Love UPSCAtlas?</h2>
          <p id="support-text" className="support__text">
            Support me on Buy Me a Coffee so I can keep UPSCAtlas free for every aspirant. No sign-up needed.
          </p>
        </div>
      </div>
      <div className="support__actions">
        <a className="support__cta" href={LINK} target="_blank" rel="noopener noreferrer" onClick={() => hide(60)}>
          <CupIcon /> Buy me a coffee
        </a>
        <button type="button" className="support__later" onClick={() => hide(7)}>Maybe later</button>
      </div>
    </aside>
  )
}

function CupIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 3v2.5M12 3v2.5" />
    </svg>
  )
}
