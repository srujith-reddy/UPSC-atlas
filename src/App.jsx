import { memo, Suspense, useContext, useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, UNSAFE_LocationContext as LocationContext, useNavigate, useParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Phase from './pages/Phase.jsx'
import Essentials from './pages/Essentials.jsx'
import Spinner from './Spinner.jsx'
import { PAGE_YEARS, questionId } from './pyqLinks.js'
import CommandBar from './CommandBar.jsx'
import Timer from './Timer.jsx'
import { useRouteScroll } from './useRouteScroll.js'
import { useAccount } from './AccountContext.jsx'
import { joinLiveVisitors } from './liveVisitors.js'
import MessageBar from './MessageBar.jsx'
import SupportPopup from './SupportPopup.jsx'
import ReviewCard from './ReviewCard.jsx'
import logo from './logo.svg'
import { supportOpened, useQuiet } from './support.js'
import Icon from './icons.jsx'
import SignupNudge from './SignupNudge.jsx'
import GuestWall from './GuestWall.jsx'
import SiteFooter from './SiteFooter.jsx'
import { useTheme } from './theme.js'
import { usePlannerSync } from './planner/sync.js'
import { useNotesSync } from './notes/sync.js'
import { useStudyTimer } from './studyTime.js'
import Tour from './tour/Tour.jsx'
import { NAV } from './nav.js'
import BackButton from './BackButton.jsx'
import TabBar, { useTabBar } from './TabBar.jsx'
import Bell from './news/Bell.jsx'
import { Page } from './pageLoaders.js'
import { recordPage } from './recents.js'

const {
  Pyq, ActiveRecall, Tricks, PrelimsAnalysis, CsatGuide, CsatCheck, CsatLesson, CsatFacts, Planner, Syllabus, PracticeHub, PolityPractice, BoxGame, DailyPage, RevisePage, SpeciesPage, OpenMocksPage, MainsPage,
  MapLearn, MapLesson, MapPractice, MapsPage, TerrainPage, TimelinePage, EnvTimeline, ModernTimeline, DefencePage, EconomyPage, MuseumPage, PolityPage, GeoHome, GeoWorld, LookalikesPage, NotesPage, GroupsPage, Account, About, Privacy, SupportPage,
} = Page

// Geography is listed under Essentials but has its own address
const inSection = (n, pathname) => [n.to, n.to === '/essentials' ? '/geography' : n.to].some((to) => pathname === to || pathname.startsWith(`${to}/`))
// a dropdown item with a query (e.g. /mains?view=year) is current only when the URL's view matches too
function dropMatch(to, search) {
  const [, query = ''] = to.split('?')
  const want = new URLSearchParams(query), have = new URLSearchParams(search)
  return [...new Set([...want.keys(), 'view', 'stage'])].every((k) => (want.get(k) ?? '') === (have.get(k) ?? ''))
}

export default function App() {
  // The address changes at once, but the page on screen stays until the next one is ready to show in full
  // (its code may still be downloading); a thin bar at the top shows that it is coming.
  const live = useContext(LocationContext)
  const late = useDeferredValue(live)
  const shown = late.location.pathname === live.location.pathname ? live : late
  const { search } = live.location
  const { pathname } = shown.location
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
  const fullBleed = (pathname.startsWith('/essentials/maps') && (!/^\/essentials\/maps\/learn(\/((india|world)\.[\w-]+|seas|countries|rivers|passes))?$/.test(pathname) || pathname.endsWith('-test'))) || pathname.startsWith('/essentials/timeline') || pathname.startsWith('/essentials/environment') || pathname.startsWith('/essentials/modern-history') || pathname.startsWith('/essentials/museum') || pathname.startsWith('/prelims/active-recall/')
  const geo = pathname.startsWith('/geography/') // full width, but it scrolls
  const tabs = useTabBar(pathname, fullBleed || notes || geo)
  // Focus mode: a timeline fills the whole screen, without the site's bar, its own bars or the browser's.
  // Where a browser has no full screen (iPhone), it still fills the page.
  // Every section opens in normal mode; focus lasts only while you stay in the section where you turned it on.
  const focusPage = FOCUS_PAGES.find((p) => pathname.startsWith(p))
  const focusable = !!focusPage
  const [focus, setFocus] = useState(false)
  useEffect(() => { setFocus(false) }, [focusPage])
  useEffect(() => { try { localStorage.removeItem('upscatlas.focus') } catch { /* private mode */ } }, [])
  const toggleFocus = () => {
    if (!focus) document.documentElement.requestFullscreen?.().catch(() => {}) // asked here: it needs the click itself
    setFocus(!focus)
  }
  useQuiet(focus) // no support card over the timeline
  useEffect(() => {
    if (!focus) return
    const onChange = () => { if (!document.fullscreenElement) setFocus(false) } // Esc, or the phone's Back
    document.addEventListener('fullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }
  }, [focus])
  // phones: the main links sit in a menu; it closes on every page change and on Escape
  const [menu, setMenu] = useState(false)
  const toggleMenu = () => setMenu((m) => !m)
  const [shutMenu, setShutMenu] = useState(null)
  useEffect(() => { setMenu(false) }, [live.location])
  // Home: at the very top the bar is clear, so the hero's light starts behind it; it turns to glass on scroll
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    if (pathname !== '/') return
    const onScroll = () => setAtTop(window.scrollY < 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])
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
  const phoneMenu = <PhoneMenu pathname={live.location.pathname} search={search} user={user} close={() => setMenu(false)} sheet={tabs} />
  return (
    <div className={`app ${fullBleed ? 'app--full' : ''}`}>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to the page</a>
      {shown !== live && <div className="going" role="progressbar" aria-label="Loading the page" />}
      <header className={`topbar${pathname === '/' && atTop && !menu ? ' is-clear' : ''}`}>
        <NavLink to="/" className="brand">
          <span className="brand__mark" aria-hidden>
            <img src={logo} width="30" height="30" alt="" />
          </span>
          <span className="brand__name">UPSCAtlas</span>
        </NavLink>
        <nav className="topnav" aria-label="Site">
          <div className="topnav__links">
          {NAV.map((n) => n.items ? (
            // hover or keyboard focus opens a list of the section's pages; it shuts after a pick until the pointer leaves
            <div key={n.to} className={`topnav__item${n.items.length > 6 ? ' is-wide' : ''}${shutMenu === n.to ? ' is-shut' : ''}`} onMouseLeave={() => setShutMenu(null)}>
              <NavLink to={n.to} className={({ isActive }) => `topnav__link ${isActive || inSection(n, pathname) ? 'is-active' : ''}`} aria-haspopup="true">
                {n.label}
                <svg className="topnav__chev" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
              </NavLink>
              <div className="topnav__drop" role="menu" aria-label={n.label} style={{ '--rows': Math.ceil(n.items.length / 2) }}>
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
          </div>
          <div className="topnav__tools">
          {focusable && !focus && <FocusButton on={false} toggle={toggleFocus} />}
          <Link className="coffee-link" to="/support" onClick={supportOpened} aria-label="Buy me a chai" title="Buy me a chai">
            <Icon name="coffee" size={17} /><span>Buy me a chai</span>
          </Link>
          <button type="button" className="theme-switch search-switch" onClick={() => window.dispatchEvent(new Event('commandbar:open'))}
            aria-label="Search the site" title="Search · Ctrl+Space">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
          </button>
          <Bell />
          <ThemeSwitch />
          <Link to="/account" className={`topnav__link topnav__account${user ? ' is-user' : ''}`} aria-label={user ? 'My progress' : 'Sign in'}>{user
            ? <><span className="topnav__avatar" aria-hidden>{(user.name || user.email || '?').trim()[0].toUpperCase()}</span><span className="topnav__long">My progress</span><span className="topnav__short">Progress</span></>
            : 'Sign in'}</Link>
          <MenuButton open={menu} toggle={toggleMenu} />
          </div>
        </nav>
        {menu && !tabs && phoneMenu}
      </header>
      {menu && <button type="button" className="mnav__scrim" aria-label="Close menu" onClick={() => setMenu(false)} />}
      {menu && tabs && phoneMenu}
      {tabs && <TabBar pathname={live.location.pathname} menu={menu} toggleMenu={toggleMenu} />}
      {focusable && focus && <FocusButton on toggle={toggleFocus} />}
      <CommandBar />
      <SupportPopup />
      <ReviewCard />
      <SignupNudge />
      <Tour />
      <Timer />
      <Pages shown={shown} plain={fullBleed || notes || geo} />
      {!fullBleed && !notes && !geo && <MessageBar />}
      {!fullBleed && !notes && <SiteFooter />}
    </div>
  )
}

// The page itself. It reads `shown`, not the live address (see App), and draws again only when that changes.
const Pages = memo(function Pages({ shown, plain }) {
  const { pathname } = shown.location
  const box = useRef(null)
  const before = useRef(null)
  const [heard, setHeard] = useState('')
  // a new page fades in; moving inside one tool (a note, a chapter, a question) does not
  useLayoutEffect(() => {
    const family = pathname.split('/').slice(0, pathname.startsWith('/prelims/csat') ? 5 : 3).join('/')
    const prior = before.current
    before.current = { family, pathname }
    if (!prior || prior.pathname === pathname) return
    setHeard(window.__pageTitleFor?.(pathname) || '')
    if (prior.family !== family && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.current?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' })
    }
  }, [pathname])
  useEffect(() => {
    const t = setTimeout(() => recordPage(shown.location), 1500) // a page only passed through is not remembered
    return () => clearTimeout(t)
  }, [shown])
  return (
    <LocationContext.Provider value={shown}>
      <p className="sr-only" role="status">{heard}</p>
      <main className="main" id="main" tabIndex={-1} ref={box}>
        {/* Back sits at the top of the page, not in the navbar; full-screen tools keep their own controls */}
        {pathname !== '/' && !plain && <div className="backrow"><BackButton pathname={pathname} /></div>}
        <Suspense fallback={<PageLoader label="Loading…" />}>
        <GuestWall pathname={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prelims" element={<Phase phase="prelims" />} />
          <Route path="/prelims/syllabus" element={<Syllabus />} />
          <Route path="/prelims/active-recall/:subject?/:chapter?/:section?" element={<ActiveRecall />} />
          <Route path="/prelims/planner" element={<Planner />} />
          <Route path="/prelims/tricks" element={<Tricks />} />
          <Route path="/prelims/analysis" element={<PrelimsAnalysis />} />
          <Route path="/prelims/csat" element={<CsatGuide />} />
          <Route path="/prelims/csat/facts" element={<CsatFacts />} />
          <Route path="/prelims/csat/check" element={<CsatCheck />} />
          <Route path="/prelims/csat/learn/:id" element={<CsatLesson />} />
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
          <Route path="/notes/:pageId?" element={<NotesPage />} />
          <Route path="/account" element={<Account />} />
          <Route path="/groups" element={<GroupsPage view="list" />} />
          <Route path="/groups/join/:code" element={<GroupsPage view="join" />} />
          <Route path="/groups/:id" element={<GroupsPage view="group" />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/mains" element={<MainsPage />} />
          <Route path="/essentials" element={<Essentials />} />
          <Route path="/prelims/daily" element={<DailyPage />} />
          <Route path="/prelims/revise" element={<RevisePage />} />
          <Route path="/prelims/practice" element={<PracticeHub />} />
          <Route path="/prelims/practice/polity" element={<PolityPractice />} />
          <Route path="/prelims/practice/which-box" element={<BoxGame />} />
          <Route path="/essentials/practice" element={<Navigate to="/prelims/practice" replace />} />
          <Route path="/essentials/practice/polity" element={<Navigate to="/prelims/practice/polity" replace />} />
          <Route path="/essentials/maps/learn" element={<MapLearn />} />
          <Route path="/essentials/maps/learn/:lesson" element={<MapLesson />} />
          <Route path="/essentials/maps/:region/practice" element={<MapPractice />} />
          <Route path="/essentials/practice/map/:region" element={<OldGameRedirect />} />
          <Route path="/essentials/games" element={<Navigate to="/prelims/practice" replace />} />
          <Route path="/essentials/games/polity" element={<Navigate to="/prelims/practice/polity" replace />} />
          <Route path="/essentials/maps" element={<ThemedMaps />} />
          <Route path="/essentials/maps/india/3d" element={<TerrainPage />} />
          <Route path="/essentials/maps/:region" element={<ThemedMaps />} />
          <Route path="/essentials/maps/:region/game" element={<OldGameRedirect />} />
          <Route path="/essentials/timeline" element={<TimelinePage />} />
          <Route path="/essentials/environment" element={<EnvTimeline />} />
          <Route path="/essentials/modern-history" element={<ModernTimeline />} />
          <Route path="/essentials/defence" element={<DefencePage />} />
          <Route path="/essentials/economy" element={<EconomyPage />} />
          <Route path="/essentials/museum/:hall?" element={<MuseumPage />} />
          <Route path="/geography" element={<GeoHome />} />
          <Route path="/geography/:world" element={<GeoWorld />} />
          <Route path="/essentials/polity" element={<PolityPage />} />
          <Route path="/prelims/open-mocks" element={<OpenMocksPage />} />
          <Route path="/essentials/look-alikes" element={<LookalikesPage />} />
          <Route path="/essentials/species" element={<SpeciesPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
        </GuestWall>
        </Suspense>
      </main>
      <PageScroll />
    </LocationContext.Provider>
  )
})

function PageScroll() {
  useRouteScroll('page')
  return null
}

// Phones: every section opens to its own pages, so any tool is two taps away
function PhoneMenu({ pathname, search, user, close, sheet }) {
  const [open, setOpen] = useState(() => NAV.find((n) => n.items && inSection(n, pathname))?.to ?? null)
  return (
    <nav className={`mnav${sheet ? ' is-sheet' : ''}`} id="mobile-menu" aria-label="Main menu">
      {NAV.map((n) => (
        <div key={n.to} className="mnav__sec">
          <div className="mnav__row">
            {/* the page already open: a tap only closes the menu */}
            <NavLink to={n.to} className={({ isActive }) => `mnav__link ${isActive || (n.items && inSection(n, pathname)) ? 'is-active' : ''}`} onClick={close}>
              <span>{n.label}</span><small>{n.hint}</small>
            </NavLink>
            {n.items && (
              <button type="button" className={`mnav__more${open === n.to ? ' is-on' : ''}`} aria-expanded={open === n.to}
                aria-label={`${open === n.to ? 'Hide' : 'Show'} the pages in ${n.label}`} onClick={() => setOpen(open === n.to ? null : n.to)}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
              </button>
            )}
          </div>
          {open === n.to && (
            <div className="mnav__sub">
              {n.items.map(([to, label]) => (
                <NavLink key={to} to={to} onClick={close} className={({ isActive }) => (isActive && dropMatch(to, search) ? 'is-active' : '')}>{label}</NavLink>
              ))}
            </div>
          )}
        </div>
      ))}
      <NavLink to="/account" onClick={close} className={({ isActive }) => `mnav__link ${isActive ? 'is-active' : ''}`}>
        <span>{user ? 'My progress' : 'Sign in'}</span><small>{user ? 'Your tests, notes and plan' : 'Save progress across devices'}</small>
      </NavLink>
      <Link className="coffee-link mnav__coffee" to="/support" onClick={() => { supportOpened(); close() }}>
        <Icon name="coffee" size={18} /><span>Buy me a chai</span>
      </Link>
    </nav>
  )
}

// Goes back one step in the app's own history (the page keeps its scroll position), or up to the parent
// section when the page was opened directly.
// Pages whose top bars fold away in focus mode.
const FOCUS_PAGES = ['/essentials/timeline', '/essentials/modern-history', '/essentials/environment']

function FocusButton({ on, toggle }) {
  return (
    <button type="button" className={`focus-switch${on ? ' is-on' : ''}`} onClick={toggle} aria-pressed={on}
      title={on ? 'Leave the whole screen · Esc' : 'Focus mode: the timeline fills the whole screen'}>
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
  return <MapsPage key={theme} />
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

// Shown while the first page's code is downloading (later pages load behind the page on screen)
function PageLoader({ label }) {
  return <div className="page-loader" role="status"><Spinner size={26} /><span>{label}</span></div>
}

function OldGameRedirect() {
  const { region } = useParams()
  return <Navigate to={`/essentials/maps/${region === 'world' ? 'world' : 'india'}/practice`} replace />
}
