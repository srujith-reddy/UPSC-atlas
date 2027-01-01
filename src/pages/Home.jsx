import { useState } from 'react'
import { Link } from 'react-router-dom'
import { dayNumber, today } from '../daily/day.js'
import { quitLine } from '../daily/quit.js'
import { useDaily } from '../daily/useDaily.js'
import { readRecents } from '../recents.js'
import { startTour } from '../tour/Tour.jsx'
import Icon from '../icons.jsx'
import { TELEGRAM_URL } from '../telegram.js'
import { HeroSigns, LightFall } from '../HeroArt.jsx'
import { useAccount } from '../AccountContext.jsx'
import ReviseStrip from '../revise/ReviseStrip.jsx'
import WelcomeHero, { savedSignIn } from './WelcomeHero.jsx'

const PHASES = [
  {
    to: '/prelims',
    k: '01',
    title: 'Prelims',
    blurb: 'General Studies & CSAT. Previous-year questions, timed tests and active recall.',
    status: 'PYQs live',
    live: true,
  },
  {
    to: '/mains',
    k: '02',
    title: 'Mains',
    blurb: 'Every GS question since 2011, mapped to syllabus pointers and micro-themes, year by year.',
    status: 'PYQs live',
    live: true,
  },
  {
    to: '/essentials',
    k: '03',
    title: 'Essentials',
    blurb: 'Tools you use across both stages: the interactive Atlas and the history timeline.',
    status: 'Atlas live',
    live: true,
  },
]

// everything on the site, grouped by what the aspirant is doing; `tag` is the concrete number or proof
const OFFER = [
  {
    group: 'Practise',
    lead: 'Questions, tests and the tricks behind them',
    items: [
      { to: '/prelims/pyq', icon: 'questions', title: 'Prelims PYQs & timed tests', tag: '5,800+ questions',
        text: 'Every UPSC Prelims GS and CSAT question from 1990 to 2026, by year, subject and topic. Practise with answers or take a test marked the UPSC way.' },
      { to: '/prelims/tricks', icon: 'target', title: 'Elimination tricks, tested', tag: '48 tricks · New',
        text: 'Popular guessing tricks checked against every answer key since 2011: which work, which fail, and which option is right most often.' },
      { to: '/prelims/active-recall', icon: 'recall', title: 'Active Recall', tag: 'Chapter-wise',
        text: 'Questions that make you retrieve, not reread, so revision sticks.' },
      { to: '/prelims/practice', icon: 'play', title: 'Map games & Polity Recall', tag: 'Timed games',
        text: 'Find states, rivers, passes and straits against the clock, and drill every Article, Part and Schedule.' },
    ],
  },
  {
    group: 'Learn',
    lead: 'See it on a map or a timeline',
    items: [
      { to: '/essentials/maps/india', icon: 'map', title: 'India & World Atlas', tag: 'Interactive',
        text: 'States, rivers, passes, national parks, UNESCO sites, seas, straits and HQs, each with exam-ready notes.' },
      { to: '/essentials/timeline', icon: 'timeline', title: 'Ancient & Medieval timeline', tag: 'With kingdom maps',
        text: 'Dynasties, rulers, battles and travellers side by side.' },
      { to: '/essentials/modern-history', icon: 'book', title: 'Modern India, 1498–1950', tag: 'Year by year',
        text: 'Governors-General, Acts, revolts, reformers and the freedom struggle, with what led to what.' },
      { to: '/essentials/environment', icon: 'globe', title: 'Environment & climate conventions', tag: '1945 to COP31',
        text: 'Every summit, treaty and COP on a timeline and a flowchart.' },
    ],
  },
  {
    group: 'Plan & track',
    lead: 'Know where you stand',
    items: [
      { to: '/prelims/planner', icon: 'target', title: 'Syllabus tracker & planner', tag: 'Daily plan',
        text: 'Every Prelims subtopic with one-tap status, revision dates, PYQ accuracy and a coverage heatmap.' },
      { to: '/prelims/syllabus', icon: 'layers', title: 'Prelims & Mains syllabus', tag: 'Full syllabus',
        text: 'The official syllabus, broken into topics you can actually tick off.' },
      { to: '/notes', icon: 'pen', title: 'Notes & mistakes notebook', tag: 'Auto-saved',
        text: 'Write notes, bookmark questions, and every wrong answer lands in a notebook to revisit.' },
      { to: '/account', icon: 'compass', title: 'Progress & leaderboards', tag: 'Free account',
        text: 'Your accuracy, tests and streaks on every device, and where you rank.' },
    ],
  },
]

const FACTS = [
  ['5,800+', 'Prelims PYQs, 1990–2026'],
  ['48', 'guessing tricks tested on real keys'],
  ['India + World', 'interactive maps & games'],
  ['Free', 'no sign-up to start'],
]

// for a returning reader: the last pages opened on this device, one tap away
function Resume() {
  const [recent] = useState(() => readRecents().slice(0, 3))
  if (!recent.length) return null
  return (
    <nav className="resume" aria-labelledby="resume-title">
      <h2 id="resume-title">Continue</h2>
      {recent.map((r) => (
        <Link key={r.key} to={r.to} title={r.note || undefined}><Icon name={r.icon} size={16} /><span>{r.title}</span></Link>
      ))}
    </nav>
  )
}

// one row of the quiet list under the hero: what it is, one line about it, and where it leads
function Row({ to, href, icon, title, text, action }) {
  const inner = (
    <>
      <Icon name={icon} size={20} className="now__icon" />
      <span className="now__body"><strong>{title}</strong><span>{text}</span></span>
      <span className="now__go">{action}<Icon name="arrow" size={15} /></span>
    </>
  )
  return <li>{href ? <a href={href} target="_blank" rel="noopener">{inner}</a> : <Link to={to}>{inner}</Link>}</li>
}

function DailyRow() {
  const { score, done } = useDaily()   // done: a set left halfway
  return (
    <Row to="/prelims/daily" icon="target" title="Daily 10"
      text={done ? quitLine(done, dayNumber(today())) : score == null ? 'Ten questions a day, and then it roasts your score. Warning: get 0 or 1 and you will be emotionally damaged. 🔥' : `You got ${score} of 10 today. A new set comes at midnight.`}
      action={done ? 'Finish the set' : score == null ? 'Play today’s set' : 'Leaderboard'} />
  )
}

export default function Home() {
  const { user, loading } = useAccount()
  // the sign-in saved in this browser decides until the account is read, so a learner never sees the guest page flash by
  const [saved] = useState(savedSignIn)
  const member = user || (loading && saved)
  return (
    <div className="page home">
      {member ? <WelcomeHero user={member} /> : <section className="hero hero--art">
        <LightFall />
        <HeroSigns />
        <div className="hero__text">
        <p className="eyebrow">Free for every UPSC aspirant</p>
        <h1 className="display">
          <span className="lit" style={{ '--n': 0 }}>Prepare</span> <span className="lit" style={{ '--n': 1 }}>smart.</span>
          <br />
          <span className="lit lit--2" style={{ '--n': 2 }}>Map</span> <span className="lit lit--2" style={{ '--n': 3 }}>it</span>{' '}
          <span className="lit lit--2" style={{ '--n': 4 }}>all.</span>
        </h1>
        <p className="lede hero__lines">
          <span>Every Prelims question since 1990. 48 tricks put to the test.</span>
          <span>Maps you play. Timelines you see. Revision that sticks.</span>
          <strong>One app. Zero fees.</strong>
        </p>
        <div className="hero__cta">
          <Link to="/prelims/pyq" className="btn btn--primary">Practise Prelims PYQs</Link>
          <Link to="/essentials/maps/india" className="btn">Look at the India atlas</Link>
          <Link to="/prelims/tricks" className="btn">See which tricks work</Link>
          <button type="button" className="hero__more tour-link" onClick={startTour}>Take a 2-minute tour</button>
          <a href="#home-offer" className="hero__more">Everything inside ↓</a>
        </div>
        </div>
      </section>}

      {!member && <ReviseStrip />}
      {!member && <Resume />}

      <ul className="now">
        {!member && <DailyRow />}
        <Row to="/groups" icon="users" title="Study groups" text="Prepare with friends: see each other’s progress and share notes." action="Start a group" />
        <Row href={TELEGRAM_URL} icon="telegram" title="Current affairs and updates" text="Short notes with GS paper tags, quizzes and what’s new here, on our free Telegram channel." action="Join Telegram" />
      </ul>

      <section className="home__section" id="home-offer" aria-labelledby="home-offer-title">
        <h2 id="home-offer-title" className="section-title">Everything inside, free</h2>
        <div className="offer">
          {OFFER.map((g) => (
            <div key={g.group} className="offer__group">
              <div className="offer__head"><h3>{g.group}</h3><p>{g.lead}</p></div>
              <div className="offer__list">
                {g.items.map((t) => (
                  <Link key={t.to} to={t.to} className="offer__card">
                    <span className="offer__icon"><Icon name={t.icon} /></span>
                    <span className="offer__body">
                      <span className="offer__top"><strong>{t.title}</strong><em>{t.tag}</em></span>
                      <span className="offer__text">{t.text}</span>
                    </span>
                    <Icon name="arrow" size={16} className="offer__go" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <dl className="facts">
        {FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>

      <section className="home__section" aria-labelledby="home-phases">
        <h2 id="home-phases" className="section-title">Your preparation, by stage</h2>
        <div className="phase-grid">
          {PHASES.map((p) => (
            <Link key={p.to} to={p.to} className={`phase-card ${p.live ? 'is-live' : ''}`}>
              <span className="phase-card__k">{p.k}</span>
              <h3>{p.title}</h3>
              <p>{p.blurb}</p>
              <span className="phase-card__foot">
                <span className={`pill ${p.live ? 'pill--live' : ''}`}>{p.status}</span>
                <Icon name="arrow" size={18} className="phase-card__go" />
              </span>
            </Link>
          ))}
        </div>
      </section>

    </div>
  )
}
