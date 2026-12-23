import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Phase from './pages/Phase.jsx'
import Syllabus from './pages/Syllabus.jsx'
import Essentials from './pages/Essentials.jsx'
import PracticeHub from './practice/PracticeHub.jsx'
import Spinner from './Spinner.jsx'
import Pyq from './pages/Pyq.jsx'
import { PAGE_YEARS, questionId } from './pyqLinks.js'
import CommandBar from './CommandBar.jsx'
import Timer from './Timer.jsx'
import Account from './pages/Account.jsx'
import About from './pages/About.jsx'
import { useRouteScroll } from './useRouteScroll.js'
import { useAccount } from './AccountContext.jsx'
import { joinLiveVisitors } from './liveVisitors.js'
import MessageBar from './MessageBar.jsx'
import SupportPopup from './SupportPopup.jsx'
import SignupNudge from './SignupNudge.jsx'
import SiteFooter from './SiteFooter.jsx'
import { useTheme } from './theme.js'
import { usePlannerSync } from './planner/sync.js'
import { useNotesSync } from './notes/sync.js'
import { useStudyTimer } from './studyTime.js'
import Tour from './tour/Tour.jsx'

const ActiveRecall = lazy(() => import('./pages/ActiveRecall.jsx'))
const Tricks = lazy(() => import('./pages/Tricks.jsx'))
const PrelimsAnalysis = lazy(() => import('./pages/PrelimsAnalysis.jsx'))
const CsatGuide = lazy(() => import('./pages/CsatGuide.jsx'))
const CsatLesson = lazy(() => import('./pages/CsatLesson.jsx'))
// the map library is large: it loads with the map pages, and is fetched quietly once the first page is idle
const loadMaps = () => import('./maps/MapsPage.jsx')
const MapsPage = lazy(loadMaps)
if (typeof window !== 'undefined') {
  const warm = () => loadMaps().catch(() => {})
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 6000 })
  else setTimeout(warm, 3000)
}
const PolityPractice = lazy(() => import('./practice/PolityPractice.jsx'))
const MapPractice = lazy(() => import('./practice/MapPractice.jsx'))
const TimelinePage = lazy(() => import('./timeline/TimelinePage.jsx'))
const EnvTimeline = lazy(() => import('./climate/EnvTimeline.jsx'))
const ModernTimeline = lazy(() => import('./history/ModernTimeline.jsx'))
const DefencePage = lazy(() => import('./defence/DefencePage.jsx'))
const Planner = lazy(() => import('./planner/Planner.jsx'))
const NotesPage = lazy(() => import('./notes/NotesPage.jsx'))
const MainsPage = lazy(() => import('./mains/MainsPage.jsx'))
const GroupsPage = lazy(() => import('./groups/GroupsPage.jsx'))

const NAV = [
  { to: '/prelims', label: 'Prelims', hint: 'PYQs, tests, practice games, tricks, planner', items: [
    ['/prelims/pyq', 'Previous year questions', 'GS + CSAT, tests and sub-topic sets'],
    ['/prelims/practice', 'Practice games', 'Map games and Polity Recall'],
    ['/prelims/active-recall', 'Active Recall', 'Chapter-wise self-test'],
    ['/prelims/tricks', 'Elimination tricks', '49 tricks tested on PYQs'],
    ['/prelims/analysis', 'PYQ trend analysis', 'Weightage, static vs current, micro-topics'],
    ['/prelims/csat', 'CSAT guide', 'How the paper changed, a method for each type'],
    ['/prelims/planner', 'Syllabus tracker & planner', 'Status, revisions, daily plan'],
    ['/prelims/syllabus', 'Syllabus', 'Prelims and Mains, paper by paper'],
  ] },
  { to: '/mains', label: 'Mains', hint: 'GS PYQs 2011–2026 by syllabus, year, theme and subject', items: [
    ['/mains', 'Syllabus tree', 'Pointer → micro-theme → questions'],
    ['/mains?view=year', 'Year-wise', 'Each year in paper order'],
    ['/mains?view=theme', 'Theme-wise', 'Questions grouped by theme'],
    ['/mains?view=subject', 'Subject-wise', 'History, polity, economy and more'],
    ['/prelims/syllabus?stage=mains', 'Mains syllabus', 'GS I–IV, Essay and Optional'],
  ] },
  { to: '/essentials', label: 'Essentials', hint: 'Maps, timelines, defence', items: [
    ['/essentials/maps/india', 'India Atlas', 'States, rivers, parks, passes'],
    ['/essentials/maps/world', 'World Atlas', 'Countries, straits, seas, places in news'],
    ['/essentials/timeline', 'Ancient & Medieval timeline', 'Kingdoms with maps'],
    ['/essentials/modern-history', 'Modern India timeline', '1498 to 1950, year by year'],
    ['/essentials/environment', 'Environment conventions', 'Summits, treaties and COPs'],
    ['/essentials/defence', 'Defence technology', 'Missiles, aircraft, navy, space'],
  ] },
  { to: '/notes', label: 'Notes', hint: 'Your notes and mistakes notebook' },
  { to: '/groups', label: 'Groups', hint: 'Private study groups: progress and resources' },
  { to: '/about', label: 'About', hint: 'About UPSCAtlas' },
]

// a dropdown item with a query (e.g. /mains?view=year) is current only when the URL's view matches too
function dropMatch(to, search) {
  const [, query = ''] = to.split('?')
  const want = new URLSearchParams(query), have = new URLSearchParams(search)
  return [...new Set([...want.keys(), 'view', 'stage'])].every((k) => (want.get(k) ?? '') === (have.get(k) ?? ''))
}

export default function App() {
  const { pathname, search } = useLocation()
  useRouteScroll('page')
  useEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = previous }
  }, [])
  useEffect(() => { joinLiveVisitors() }, [])
  const { user } = useAccount()
  usePlannerSync(user?.id)
  useNotesSync(user?.id)
  useStudyTimer(user?.id)
  const notes = pathname === '/notes' || pathname.startsWith('/notes/')
  const fullBleed = pathname.startsWith('/essentials/maps') || pathname.startsWith('/essentials/timeline') || pathname.startsWith('/essentials/environment') || pathname.startsWith('/essentials/modern-history') || pathname.startsWith('/prelims/active-recall/')
  // Focus mode: the timelines can hide their own top bars to give the reading area more room.
  // Every section opens in normal mode; focus lasts only while you stay in the section where you turned it on.
  const focusPage = FOCUS_PAGES.find((p) => pathname.startsWith(p))
  const focusable = !!focusPage
  const [focus, setFocus] = useState(false)
  useEffect(() => { setFocus(false) }, [focusPage])
  useEffect(() => { try { localStorage.removeItem('upscatlas.focus') } catch { /* private mode */ } }, [])
  const toggleFocus = () => setFocus((on) => !on)
  // phones: the main links sit in a menu; it closes on every page change and on Escape
  const [menu, setMenu] = useState(false)
  const [shutMenu, setShutMenu] = useState(null)
  useEffect(() => { setMenu(false) }, [pathname])
  useEffect(() => {
    if (!menu) return
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])
  useEffect(() => {
    const root = document.documentElement
    if (focusable && focus) root.dataset.focus = 'on'
    else delete root.dataset.focus
  }, [focusable, focus])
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
          {NAV.map((n) => n.items ? (
            // hover or keyboard focus opens a list of the section's pages; it shuts after a pick until the pointer leaves
            <div key={n.to} className={`topnav__item${shutMenu === n.to ? ' is-shut' : ''}`} onMouseLeave={() => setShutMenu(null)}>
              <NavLink to={n.to} className={({ isActive }) => `topnav__link ${isActive ? 'is-active' : ''}`} aria-haspopup="true">
                {n.label}
              </NavLink>
              <div className="topnav__drop" role="menu" aria-label={n.label}>
                {n.items.map(([to, label, note]) => (
                  <NavLink key={to} to={to} role="menuitem" className={({ isActive }) => `topnav__dropitem${isActive && dropMatch(to, search) ? ' is-active' : ''}`}
                    onClick={(event) => { setShutMenu(n.to); event.currentTarget.blur() }}>
                    <strong>{label}</strong><span>{note}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ) : (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `topnav__link ${isActive ? 'is-active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
          {focusable && <FocusButton on={focus} toggle={toggleFocus} />}
          <ThemeSwitch />
          <Link to="/account" className={`topnav__link topnav__account${user ? ' is-user' : ''}`}>{user
            ? <><span className="topnav__avatar" aria-hidden>{(user.name || user.email || '?').trim()[0].toUpperCase()}</span><span className="topnav__long">My progress</span><span className="topnav__short">Progress</span></>
            : 'Sign in'}</Link>
          <MenuButton open={menu} toggle={() => setMenu((m) => !m)} />
        </nav>
        {menu && (
          <>
            <nav className="mnav" id="mobile-menu" aria-label="Main menu">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} className={({ isActive }) => `mnav__link ${isActive ? 'is-active' : ''}`}>
                  <span>{n.label}</span><small>{n.hint}</small>
                </NavLink>
              ))}
              <NavLink to="/account" className={({ isActive }) => `mnav__link ${isActive ? 'is-active' : ''}`}>
                <span>{user ? 'My progress' : 'Sign in'}</span><small>{user ? 'Your tests, notes and plan' : 'Save progress across devices'}</small>
              </NavLink>
            </nav>
          </>
        )}
      </header>
      {menu && <button type="button" className="mnav__scrim" aria-label="Close menu" onClick={() => setMenu(false)} />}
      <CommandBar />
      <SupportPopup />
      <SignupNudge />
      <Tour />
      <Timer />
      <main className="main">
        {/* Back sits at the top of the page, not in the navbar; full-screen tools keep their own controls */}
        {pathname !== '/' && !fullBleed && !notes && <div className="backrow"><BackButton pathname={pathname} /></div>}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prelims" element={<Phase phase="prelims" />} />
          <Route path="/prelims/syllabus" element={<Syllabus />} />
          <Route path="/prelims/active-recall/:subject?/:chapter?/:section?" element={<Suspense fallback={<PageLoader label="Loading Active Recall…" />}><ActiveRecall /></Suspense>} />
          <Route path="/prelims/planner" element={<Suspense fallback={<PageLoader label="Loading the planner…" />}><Planner /></Suspense>} />
          <Route path="/prelims/tricks" element={<Suspense fallback={<PageLoader label="Loading the tricks…" />}><Tricks /></Suspense>} />
          <Route path="/prelims/analysis" element={<Suspense fallback={<PageLoader label="Loading the analysis…" />}><PrelimsAnalysis /></Suspense>} />
          <Route path="/prelims/csat" element={<Suspense fallback={<PageLoader label="Loading the CSAT guide…" />}><CsatGuide /></Suspense>} />
          <Route path="/prelims/csat/learn/:id" element={<Suspense fallback={<PageLoader label="Loading the lesson…" />}><CsatLesson /></Suspense>} />
          {/* current affairs was removed (Dec 2026): old links go to Essentials */}
          <Route path="/essentials/current-affairs/*" element={<Navigate to="/essentials" replace />} />
          <Route path="/prelims/current-affairs/*" element={<Navigate to="/essentials" replace />} />
          <Route path="/prelims/pyq" element={<Pyq />} />
          <Route path="/prelims/pyq/questions" element={<Pyq showQuestions />} />
          <Route path="/prelims/pyq/test" element={<Pyq takeTest />} />
          <Route path="/prelims/pyq/csat" element={<Navigate to="/prelims/pyq?paper=csat" replace />} />
          <Route path="/prelims/pyq/csat/:year/:q" element={<PyqQuestionPage paper="csat" />} />
          <Route path="/prelims/pyq/csat/:year" element={<PyqYearPage paper="csat" />} />
          <Route path="/prelims/pyq/:year/:q" element={<PyqQuestionPage />} />
          <Route path="/prelims/pyq/:year" element={<PyqYearPage />} />
          <Route path="/notes/:pageId?" element={<Suspense fallback={<PageLoader label="Loading your notes…" />}><NotesPage /></Suspense>} />
          <Route path="/account" element={<Account />} />
          <Route path="/groups" element={<Suspense fallback={<PageLoader label="Loading study groups…" />}><GroupsPage view="list" /></Suspense>} />
          <Route path="/groups/join/:code" element={<Suspense fallback={<PageLoader label="Opening the invite…" />}><GroupsPage view="join" /></Suspense>} />
          <Route path="/groups/:id" element={<Suspense fallback={<PageLoader label="Loading the group…" />}><GroupsPage view="group" /></Suspense>} />
          <Route path="/about" element={<About />} />
          <Route path="/mains" element={<Suspense fallback={<PageLoader label="Loading Mains questions…" />}><MainsPage /></Suspense>} />
          <Route path="/essentials" element={<Essentials />} />
          <Route path="/prelims/practice" element={<PracticeHub />} />
          <Route path="/prelims/practice/polity" element={<Suspense fallback={<PageLoader label="Loading Polity Recall…" />}><PolityPractice /></Suspense>} />
          <Route path="/essentials/practice" element={<Navigate to="/prelims/practice" replace />} />
          <Route path="/essentials/practice/polity" element={<Navigate to="/prelims/practice/polity" replace />} />
          <Route path="/essentials/maps/:region/practice" element={<Suspense fallback={<PageLoader label="Loading map practice…" />}><MapPractice /></Suspense>} />
          <Route path="/essentials/practice/map/:region" element={<OldGameRedirect />} />
          <Route path="/essentials/games" element={<Navigate to="/prelims/practice" replace />} />
          <Route path="/essentials/games/polity" element={<Navigate to="/prelims/practice/polity" replace />} />
          <Route path="/essentials/maps" element={<ThemedMaps />} />
          <Route path="/essentials/maps/:region" element={<ThemedMaps />} />
          <Route path="/essentials/maps/:region/game" element={<OldGameRedirect />} />
          <Route path="/essentials/timeline" element={<Suspense fallback={<PageLoader label="Loading the timeline…" />}><TimelinePage /></Suspense>} />
          <Route path="/essentials/environment" element={<Suspense fallback={<PageLoader label="Loading the conventions timeline…" />}><EnvTimeline /></Suspense>} />
          <Route path="/essentials/modern-history" element={<Suspense fallback={<PageLoader label="Loading the modern history timeline…" />}><ModernTimeline /></Suspense>} />
          <Route path="/essentials/defence" element={<Suspense fallback={<PageLoader label="Loading Defence Technology…" />}><DefencePage /></Suspense>} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!fullBleed && !notes && <MessageBar />}
      {!fullBleed && !notes && <SiteFooter />}
    </div>
  )
}

// Goes back one step in the app's own history (the page keeps its scroll position), or up to the parent
// section when the page was opened directly.
function BackButton({ pathname }) {
  const navigate = useNavigate()
  const goBack = () => {
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1)
    else navigate(pathname.replace(/\/[^/]+\/?$/, '') || '/')
  }
  return (
    <button type="button" className="backbtn" onClick={goBack} aria-label="Go back" title="Back">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 18l-6-6 6-6" />
      </svg>
      <span>Back</span>
    </button>
  )
}

// Pages whose top bars fold away in focus mode.
const FOCUS_PAGES = ['/essentials/timeline', '/essentials/modern-history', '/essentials/environment']

function FocusButton({ on, toggle }) {
  return (
    <button type="button" className={`focus-switch${on ? ' is-on' : ''}`} onClick={toggle} aria-pressed={on}
      title={on ? 'Show the page’s top bar again' : 'Focus mode: hide the top bar for more reading space'}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {on
          ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
          : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
      </svg>
      <span className="focus-switch__t">{on ? 'Exit focus' : 'Focus'}</span>
    </button>
  )
}

function MenuButton({ open, toggle }) {
  return (
    <button type="button" className={`menu-switch${open ? ' is-on' : ''}`} onClick={toggle} aria-expanded={open} aria-controls="mobile-menu"
      aria-label={open ? 'Close menu' : 'Open menu'}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
      </svg>
    </button>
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
  return <Suspense fallback={<PageLoader label="Loading the Atlas…" />}><MapsPage key={theme} /></Suspense>
}

// one question (/prelims/pyq/2024/q49, /prelims/pyq/csat/2024/q49) or one year's paper (/prelims/pyq/2024,
// /prelims/pyq/csat/2024): pages Google can index
function pageYear(y, paper) {
  const n = /^\d{4}$/.test(y || '') ? Number(y) : 0
  return n >= PAGE_YEARS[paper][0] && n <= PAGE_YEARS[paper][1] ? n : 0
}
function PyqQuestionPage({ paper = 'gs' }) {
  const { year, q } = useParams()
  const id = questionId(year, q, paper)
  if (!id) return <Navigate to={`/prelims/pyq?paper=${paper}`} replace />
  return <Pyq showQuestions fixedPaper={paper} onlyId={id} />
}
function PyqYearPage({ paper = 'gs' }) {
  const y = pageYear(useParams().year, paper)
  if (!y) return <Navigate to={`/prelims/pyq?paper=${paper}`} replace />
  return <Pyq showQuestions fixedPaper={paper} yearPage={y} />
}

// Shown while a section's code is downloading
function PageLoader({ label }) {
  return <div className="page-loader" role="status"><Spinner size={26} /><span>{label}</span></div>
}

function OldGameRedirect() {
  const { region } = useParams()
  return <Navigate to={`/essentials/maps/${region === 'world' ? 'world' : 'india'}/practice`} replace />
}
