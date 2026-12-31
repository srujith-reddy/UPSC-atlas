import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from './icons.jsx'
import { COFFEE_URL, LEFT_KEY, clickedLately, closeSupport, coffeeClicked, dropSupport, isQuiet, setTimeLeft, showSupport, timeLeft, useSupport } from './support.js'

// A small "Buy me a coffee" card. When it appears is set in support.js.
export default function SupportPopup() {
  const { pathname } = useLocation()
  const { due, quiet } = useSupport()
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (due) return
    let last = Date.now()
    const id = setInterval(() => {
      const now = Date.now()
      const spent = Math.min(now - last, 5000) // a sleeping laptop does not count
      last = now
      if (document.visibilityState !== 'visible' || clickedLately()) return
      const left = timeLeft() - spent
      setTimeLeft(left)
      if (left <= 0 && !isQuiet()) showSupport()
    }, 1000)
    return () => clearInterval(id)
  }, [due])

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
          <h2 id="support-title" className="support__title">{good ? `Well done, you scored ${due.score}%!` : 'Love UPSCAtlas?'}</h2>
          <p id="support-text" className="support__text">
            {good
              ? 'If UPSCAtlas helped you get here, a coffee helps keep it free for every aspirant.'
              : 'I build it alone and keep it free for every aspirant. A coffee helps me keep it going.'}
          </p>
          <p className="support__by">Srujith, creator of UPSCAtlas</p>
        </div>
      </div>
      <div className="support__actions">
        <a className="support__cta" href={COFFEE_URL} target="_blank" rel="noopener noreferrer" onClick={coffeeClicked}>
          <Icon name="coffee" size={18} /> Buy me a coffee
        </a>
        <button type="button" className="support__later" onClick={close}>Maybe later</button>
      </div>
      <p className="support__note">Opens Buy Me a Coffee. No sign-up needed.</p>
    </aside>
  )
}
