import { lazy, Suspense, useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Phase from './pages/Phase.jsx'
import Syllabus from './pages/Syllabus.jsx'
import Essentials from './pages/Essentials.jsx'
import Pyq from './pages/Pyq.jsx'
import CommandBar from './CommandBar.jsx'
import Timer from './Timer.jsx'
import Account from './pages/Account.jsx'
import About from './pages/About.jsx'
import { useRouteScroll } from './useRouteScroll.js'
import { useAccount } from './AccountContext.jsx'
import { joinLiveVisitors } from './liveVisitors.js'
import MessageBar from './MessageBar.jsx'
import SupportPopup from './SupportPopup.jsx'
import SiteFooter from './SiteFooter.jsx'

const ActiveRecall = lazy(() => import('./pages/ActiveRecall.jsx'))
// the map library is large: it loads with the map pages, and is fetched quietly once the first page is idle
const loadMaps = () => import('./maps/MapsPage.jsx')
const MapsPage = lazy(loadMaps)
if (typeof window !== 'undefined') {
  const warm = () => loadMaps().catch(() => {})
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 6000 })
  else setTimeout(warm, 3000)
}
const TimelinePage = lazy(() => import('./timeline/TimelinePage.jsx'))

const NAV = [
  { to: '/prelims', label: 'Prelims' },
  { to: '/mains', label: 'Mains' },
  { to: '/essentials', label: 'Essentials' },
  { to: '/about', label: 'About' },
]

export default function App() {
  const { pathname } = useLocation()
  useRouteScroll('page')
  useEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = previous }
  }, [])
  useEffect(() => { joinLiveVisitors() }, [])
  const { user } = useAccount()
  const fullBleed = pathname.startsWith('/essentials/maps') || pathname.startsWith('/essentials/timeline') || pathname.startsWith('/prelims/active-recall/')
  return (
    <div className={`app ${fullBleed ? 'app--full' : ''}`}>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand__mark" aria-hidden>
            <svg viewBox="0 0 32 32" width="22" height="22"><path d="M7 24 L16 7 L25 24 Z" fill="currentColor" /></svg>
          </span>
          <span className="brand__name">UPSCAtlas</span>
        </NavLink>
        <nav className="topnav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `topnav__link ${isActive ? 'is-active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
          <Link to="/account" className="topnav__link topnav__account">{user ? 'My progress' : 'Sign in'}</Link>
        </nav>
      </header>
      <CommandBar />
      <SupportPopup />
      <Timer />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prelims" element={<Phase phase="prelims" />} />
          <Route path="/prelims/syllabus" element={<Syllabus />} />
          <Route path="/prelims/active-recall/:subject?/:chapter?/:section?" element={<Suspense fallback={null}><ActiveRecall /></Suspense>} />
          <Route path="/prelims/pyq" element={<Pyq />} />
          <Route path="/prelims/pyq/questions" element={<Pyq showQuestions />} />
          <Route path="/prelims/pyq/test" element={<Pyq takeTest />} />
          <Route path="/account" element={<Account />} />
          <Route path="/about" element={<About />} />
          <Route path="/mains" element={<Phase phase="mains" />} />
          <Route path="/essentials" element={<Essentials />} />
          <Route path="/essentials/maps" element={<Suspense fallback={null}><MapsPage /></Suspense>} />
          <Route path="/essentials/maps/:region" element={<Suspense fallback={null}><MapsPage /></Suspense>} />
          <Route path="/essentials/timeline" element={<Suspense fallback={null}><TimelinePage /></Suspense>} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!fullBleed && <MessageBar />}
      {!fullBleed && <SiteFooter />}
    </div>
  )
}
