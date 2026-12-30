import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './tour.css'

// A guided tour of everything on UPSCAtlas. It opens by itself once for first-time visitors on the home page,
// and again whenever startTour() is called (the "Take the tour" links on the home page and in the footer).
// Each step lights up the part of the page it talks about (on phones, the menu button stands in for the top links).

// Paused on 30 Dec 2026: the tour no longer opens by itself. Set to true to switch that back on.
// The "Take the tour" links work either way.
const AUTO_OPEN = false

const SEEN = 'upscatlas.tour.v1'
const EVENT = 'upscatlas:tour'
export const startTour = () => window.dispatchEvent(new Event(EVENT))

const nav = (path) => [`.topnav a.topnav__link[href="${path}"]`, '.menu-switch']

const STEPS = [
  { title: 'Welcome to UPSCAtlas', icon: '👋',
    text: 'A free workspace for UPSC Civil Services preparation: every Prelims PYQ, timed tests, maps, timelines, games, a planner, notes and study groups. This tour shows you everything in about two minutes.' },
  { target: nav('/prelims'), title: 'Prelims PYQs & timed tests', icon: '📝', to: '/prelims/pyq',
    text: 'Every UPSC Prelims GS and CSAT question from 1990 to 2026 (5,800+), sorted by year, subject and topic. Practise with answers and explanations, or take a timed test marked the UPSC way, with negative marking, and review every answer afterwards.' },
  { target: nav('/prelims'), title: 'Elimination tricks, tested', icon: '🎯', to: '/prelims/tricks',
    text: '48 popular guessing tricks, such as “statements with absolute words like only or always are wrong”, checked against every answer key since 2011: which ones work, which fail, and which option is right most often.' },
  { target: nav('/prelims'), title: 'Active Recall', icon: '🧠', to: '/prelims/active-recall',
    text: 'Chapter-wise questions that make you pull facts out of memory instead of rereading. Questions you have seen are marked, so revision picks up where you stopped.' },
  { target: nav('/prelims'), title: 'Syllabus tracker & planner', icon: '🗓️', to: '/prelims/planner',
    text: 'Every Prelims subtopic with one-tap status (read, notes, revised ×1–3), revision dates, confidence, PYQ accuracy and a coverage heatmap. The Today view tells you what to read and revise next. The full Prelims and Mains syllabus is under Prelims too.' },
  { target: nav('/mains'), title: 'Mains PYQs', icon: '✍️', to: '/mains',
    text: 'Every GS question from 2011 to 2026. Browse a syllabus tree (paper → syllabus pointer → micro-theme → questions), each year in paper order, or by theme and subject, with how often each topic has been asked.' },
  { target: nav('/essentials'), title: 'India & World Atlas', icon: '🗺️', to: '/essentials/maps/india',
    text: 'Interactive maps with layers for states, rivers, passes, national parks, tiger reserves, Ramsar and UNESCO sites, seas, straits and HQs. Tap any place for exam-ready notes.' },
  { target: nav('/prelims'), title: 'Practice games', icon: '🎮', to: '/prelims/practice',
    text: 'Map games for India and the World: identify, locate, pick the state or type the name, against the clock. Polity Recall drills every Article, all 107 Amendments, the Parts and the Schedules. Each answer is marked straight away.' },
  { target: nav('/essentials'), title: 'Timelines', icon: '⏳', to: '/essentials/timeline',
    text: 'Ancient & Medieval India with kingdom maps, Modern India from 1498 to 1950 year by year, and every environment summit, treaty and COP from 1945 to COP31. Use Focus mode to read on the whole screen.' },
  { target: nav('/essentials'), title: 'Defence technology', icon: '🛡️', to: '/essentials/defence',
    text: 'A dense handbook for Prelims: missiles, air defence, aircraft, drones, the Navy and submarines, space, nuclear doctrine, exercises and arms control, with every related PYQ and current affairs.' },
  { target: nav('/notes'), title: 'Notes & mistakes notebook', icon: '📒', to: '/notes',
    text: 'Write notes in pages and sub-pages, bookmark questions, and every PYQ you get wrong lands in a mistakes notebook to revisit. Notes save as you type.' },
  { target: nav('/groups'), title: 'Study groups', icon: '👥', to: '/groups',
    text: 'Make a private group and invite friends with a link. See each other’s PYQs, tests, consistency and study time, and share progress updates, notes and resources. Other students can’t see it.' },
  { target: ['.topnav__account'], title: 'Your free account', icon: '📈', to: '/account',
    text: 'Sign in to keep your progress on every device. My progress shows your tests and accuracy, a consistency heatmap with streaks, time spent studying, and the leaderboards. Everything works as a guest too; an account only saves it.' },
  { target: ['.search-switch', '.cmd-cube'], title: 'Search and commands', icon: '🔎',
    text: 'Tap here (or press Ctrl + Space) to jump anywhere: type tricks, percentages, Gujarat or any word from a question. On a map, /show Kaziranga finds a place and /np turns on national parks; /timer 25 starts a study timer.' },
  { target: ['.theme-switch:not(.search-switch)'], title: 'Light or dark', icon: '🌗',
    text: 'Switch between the dark and light theme. Your choice is remembered.' },
  { title: 'You are all set', icon: '🚀', last: true,
    text: 'Start with a few PYQs, or make a free account to save your progress. Found a mistake or have an idea? Use the message bar at the bottom of every page. You can take this tour again from the footer.' },
]

// the first selector that matches something visible
function findTarget(list) {
  for (const sel of list || []) {
    const el = document.querySelector(sel)
    if (!el) continue
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) return el
  }
  return null
}

export default function Tour() {
  const { pathname } = useLocation()
  const [step, setStep] = useState(-1)
  const [rect, setRect] = useState(null)
  const open = step >= 0
  const s = STEPS[step]

  const close = useCallback(() => {
    try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ }
    setStep(-1)
  }, [])

  // first visit: open once on the home page (returning visitors, who already have saved progress, are skipped)
  useEffect(() => {
    if (!AUTO_OPEN) return
    let seen = true
    try {
      seen = Boolean(localStorage.getItem(SEEN) || localStorage.getItem('pyq-progress-v1') || localStorage.getItem('upscatlas.activity.v1') || Number(localStorage.getItem('upscatlas.support.time')) > 60000)
    } catch { /* private mode: never auto-open */ }
    // search engines render the home page like a first visit: no tour for them, or its welcome text becomes the search snippet
    const bot = /bot|crawl|spider|slurp|lighthouse|headless|preview|inspect/i.test(navigator.userAgent) || navigator.webdriver
    if (seen || bot || pathname !== '/') return
    const t = setTimeout(() => setStep(0), 1200)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const go = () => { window.scrollTo({ top: 0 }); setStep(0) }
    window.addEventListener(EVENT, go)
    return () => window.removeEventListener(EVENT, go)
  }, [])

  // other pop-ups wait while the tour is open
  useEffect(() => {
    const root = document.documentElement
    if (open) root.dataset.tour = 'on'
    else delete root.dataset.tour
    return () => { delete root.dataset.tour }
  }, [open])

  // where the highlighted element is, kept up to date on resize and scroll
  useLayoutEffect(() => {
    if (!open) return
    const measure = () => {
      const el = findTarget(s.target)
      if (!el) { setRect(null); return }
      const r = el.getBoundingClientRect()
      setRect({ x: r.left, y: r.top, w: r.width, h: r.height })
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    const t = setInterval(measure, 500) // the command cube can be dragged
    return () => { window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); clearInterval(t) }
  }, [open, step]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') setStep((x) => Math.min(x + 1, STEPS.length - 1))
      else if (e.key === 'ArrowLeft') setStep((x) => Math.max(x - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  if (!open) return null

  const pad = 6
  const hole = rect && { left: rect.x - pad, top: rect.y - pad, width: rect.w + pad * 2, height: rect.h + pad * 2 }
  // the card sits below the highlight (or above it near the bottom), kept on screen; centred when nothing is lit
  const vw = window.innerWidth, vh = window.innerHeight
  const cardW = Math.min(380, vw - 24)
  let cardStyle = { width: cardW }
  if (hole) {
    const below = hole.top + hole.height + 12
    const left = Math.min(Math.max(hole.left + hole.width / 2 - cardW / 2, 12), vw - cardW - 12)
    cardStyle = below + 300 < vh ? { ...cardStyle, left, top: below } : { ...cardStyle, left, bottom: vh - hole.top + 12 }
  }

  return (
    <div className="tour" data-nosnippet role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      {hole ? (
        <>
          {[
            { left: 0, top: 0, width: vw, height: Math.max(0, hole.top) },
            { left: 0, top: hole.top + hole.height, width: vw, height: Math.max(0, vh - hole.top - hole.height) },
            { left: 0, top: hole.top, width: Math.max(0, hole.left), height: hole.height },
            { left: hole.left + hole.width, top: hole.top, width: Math.max(0, vw - hole.left - hole.width), height: hole.height },
          ].map((st, i) => <div key={i} className="tour__shade" style={st} aria-hidden />)}
          <div className="tour__hole" style={hole} aria-hidden />
        </>
      ) : <div className="tour__dim" aria-hidden onClick={close} />}
      <section className={`tour__card${hole ? '' : ' tour__card--center'}`} style={cardStyle} key={step}>
        <div className="tour__top">
          <span className="tour__icon" aria-hidden>{s.icon}</span>
          <span className="tour__count">{step + 1} of {STEPS.length}</span>
          <button type="button" className="tour__x" onClick={close} aria-label="Close the tour">×</button>
        </div>
        <h2 id="tour-title">{s.title}</h2>
        <p id="tour-text">{s.text}</p>
        <div className="tour__bar" aria-hidden><i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <div className="tour__actions">
          {step === 0 ? <button type="button" className="tour__skip" onClick={close}>Skip tour</button>
            : <button type="button" className="btn" onClick={() => setStep(step - 1)}>Back</button>}
          <span className="tour__spacer" />
          {s.to && <Link className="tour__open" to={s.to} onClick={close}>Open it →</Link>}
          {s.last ? (
            <>
              <Link className="btn" to="/account?signup=1" onClick={close}>Create account</Link>
              <Link className="btn btn--primary" to="/prelims/pyq" onClick={close}>Start PYQs</Link>
            </>
          ) : <button type="button" className="btn btn--primary" onClick={() => setStep(step + 1)} autoFocus>{step === 0 ? 'Start the tour' : 'Next'}</button>}
        </div>
      </section>
    </div>
  )
}
