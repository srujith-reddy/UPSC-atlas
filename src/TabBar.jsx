import { useEffect, useLayoutEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './icons.jsx'
import { useSupport } from './support.js'
import './tabbar.css'

// Phones only: the most used pages and the menu, within reach of the thumb.
const TABS = [
  ['/', 'Home', 'home'],
  ['/prelims/pyq', 'PYQs', 'questions'],
  ['/prelims/daily', 'Daily 10', 'target'],
  ['/prelims/active-recall', 'Recall', 'recall'],
]
// Here the bar goes away while a test or a game is running, so nothing sits under the answers.
const PLAY = ['/prelims/pyq/test', '/prelims/daily', '/prelims/practice/', '/essentials/economy']
const PHONE = '(max-width: 720px) and (min-height: 400px)' // not on a phone held sideways: no height to spare
const SHORT = '(max-height: 620px)' // a page opened inside X or Telegram

function useMedia(query) {
  const [on, setOn] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query), read = () => setOn(m.matches)
    read()
    m.addEventListener('change', read)
    return () => m.removeEventListener('change', read)
  }, [query])
  return on
}

/** Is the bar on screen? `plain` pages (maps, timelines, notes, lessons) use the whole height themselves. */
export function useTabBar(pathname, plain) {
  const phone = useMedia(PHONE)
  const { quiet } = useSupport()
  const on = phone && !plain && !(quiet > 0 && PLAY.some((p) => pathname.startsWith(p)))
  useLayoutEffect(() => {
    if (!on) return
    document.documentElement.dataset.tabbar = 'on'
    return () => { delete document.documentElement.dataset.tabbar }
  }, [on])
  return on
}

export default function TabBar({ pathname, menu, toggleMenu }) {
  const short = useMedia(SHORT)
  // on a short screen the bar slides away while you read down, and comes back as soon as you scroll up
  useEffect(() => {
    const root = document.documentElement
    if (!short || menu) { root.dataset.tabbar = 'on'; return }
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      root.dataset.tabbar = y > last && y > 60 ? 'away' : 'on'
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [short, menu, pathname])
  return (
    <nav className="tabbar" aria-label="Quick links">
      {TABS.map(([to, label, icon]) => {
        const here = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
        return (
          <Link key={to} to={to} className={here && !menu ? 'is-on' : ''} aria-current={pathname === to ? 'page' : undefined}
            onClick={(e) => {
              if (menu) toggleMenu()
              if (pathname !== to) return
              e.preventDefault() // already here: back to the top, with the chosen filters kept
              window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
            }}>
            <Icon name={icon} size={22} /><span>{label}</span>
          </Link>
        )
      })}
      <button type="button" className={menu ? 'is-on' : ''} onClick={toggleMenu} aria-expanded={menu} aria-controls="mobile-menu">
        <Icon name={menu ? 'close' : 'menu'} size={22} /><span>Menu</span>
      </button>
    </nav>
  )
}
