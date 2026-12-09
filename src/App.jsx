import { lazy, Suspense, useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Phase from './pages/Phase.jsx'
import Syllabus from './pages/Syllabus.jsx'
import Essentials from './pages/Essentials.jsx'
import EssentialsGames from './pages/EssentialsGames.jsx'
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
import { useTheme } from './theme.js'

const ActiveRecall = lazy(() => import('./pages/ActiveRecall.jsx'))
// the map library is large: it loads with the map pages, and is fetched quietly once the first page is idle
const loadMaps = () => import('./maps/MapsPage.jsx')
const MapsPage = lazy(loadMaps)
if (typeof window !== 'undefined') {
  const warm = () => loadMaps().catch(() => {})
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 6000 })
  else setTimeout(warm, 3000)
}
const PolityGame = lazy(() => import('./pages/PolityGame.jsx'))
const MapGame = lazy(() => import('./maps/MapGame.jsx'))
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
          <ThemeSwitch />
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
          <Route path="/essentials/games" element={<EssentialsGames />} />
          <Route path="/essentials/games/polity" element={<Suspense fallback={null}><PolityGame /></Suspense>} />
          <Route path="/essentials/maps" element={<ThemedMaps />} />
          <Route path="/essentials/maps/:region" element={<ThemedMaps />} />
          <Route path="/essentials/maps/:region/game" element={<Suspense fallback={null}><MapGame /></Suspense>} />
          <Route path="/essentials/timeline" element={<Suspense fallback={null}><TimelinePage /></Suspense>} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!fullBleed && <MessageBar />}
      {!fullBleed && <SiteFooter />}
    </div>
  )
}

function ThemeSwitch() {
  const [theme, setTheme] = useTheme()
  const light = theme === 'light'
  return (
    <button type="button" className="theme-switch" onClick={() => setTheme(light ? 'dark' : 'light')}
      aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} title={light ? 'Dark theme' : 'Light theme'}>
      {light ? (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </svg>
      )}
    </button>
  )
}

// The map's base colours are baked into its style, so it is rebuilt when the theme changes
function ThemedMaps() {
  const [theme] = useTheme()
  return <Suspense fallback={null}><MapsPage key={theme} /></Suspense>
}
