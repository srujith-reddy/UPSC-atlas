import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext.jsx'
import { guestMs } from './guestTime.js'
import Icon from './icons.jsx'
import { GUEST_FIRST_MS, LEFT_KEY, clickedLately, closeSupport, dropSupport, isQuiet, setTimeLeft, showSupport, supportOpened, timeLeft, useSupport } from './support.js'

// A small "Buy me a chai" card. When it appears is set in support.js.
export default function SupportPopup() {
  const { pathname } = useLocation()
  const { due, quiet } = useSupport()
  const { user, loading, configured } = useAccount()
  const guest = configured && !user
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (due || (configured && loading)) return
    let last = Date.now()
    const id = setInterval(() => {
      const now = Date.now()
      const spent = Math.min(now - last, 5000) // a sleeping laptop does not count
      last = now
      if (document.visibilityState !== 'visible' || clickedLately()) return
      const left = timeLeft() - spent
      setTimeLeft(left)
      if (left <= 0 && !isQuiet() && !(guest && guestMs() < GUEST_FIRST_MS)) showSupport()
    }, 1000)
    return () => clearInterval(id)
  }, [due, guest, loading, configured])

  // closed in another tab: close here too
  useEffect(() => {
    const onStorage = (e) => { if (e.key === LEFT_KEY && Number(e.newValue) > 0) dropSupport() }
    if (!due) return
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [due])

  const close = useCallback(() => {
    setClosing(true)
    setTimeout(() => { closeSupport(); setClosing(false) }, 200)
  }, [])

  const shown = !!due && !quiet
  useEffect(() => {
    if (!shown) return
    const onKey = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, close])

  if (!shown) return null
  const good = due.score !== null

  return (
    <aside className={`support${pathname.startsWith('/essentials/maps') ? ' support--map' : ''}${(pathname.startsWith('/essentials/environment') || pathname.startsWith('/essentials/modern-history')) ? ' support--env' : ''}${closing ? ' is-closing' : ''}`} role="dialog" aria-labelledby="support-title" aria-describedby="support-text">
      <button type="button" className="support__x" aria-label="Close" onClick={close}>×</button>
      <div className="support__body">
        <span className="support__icon" aria-hidden><Icon name="coffee" /></span>
        <div>
          <h2 id="support-title" className="support__title">{good ? `Good work, you scored ${due.score}%` : 'UPSCAtlas is free to use'}</h2>
          <p id="support-text" className="support__text">
            {good
              ? 'If this practice is helping you, you can support the site with a chai.'
              : 'If it is helping your preparation, you can support it with a chai.'}
          </p>
        </div>
      </div>
      <div className="support__actions">
        <Link className="support__cta" to="/support" onClick={supportOpened}>
          <Icon name="coffee" size={18} /> Buy me a chai
        </Link>
        <button type="button" className="support__later" onClick={close}>Maybe later</button>
      </div>
    </aside>
  )
}
