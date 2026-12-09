import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'
import { HeroObjects, PixelField } from '../HeroArt.jsx'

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
    blurb: 'GS I–IV, Essay and Optional. Answer writing, structure, enrichment.',
    status: 'Planned',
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

const TOOLS = [
  { to: '/prelims/pyq', icon: 'questions', title: 'Prelims PYQs', text: 'UPSC Prelims questions from 1991 to 2026, by year, subject and topic, with timed tests.' },
  { to: '/prelims/active-recall', icon: 'recall', title: 'Active Recall', text: 'Chapter-wise questions that make you retrieve, not just reread.' },
  { to: '/essentials/maps/india', icon: 'map', title: 'India & World Atlas', text: 'States, rivers, passes, parks, seas and straits, each with exam-ready notes.' },
  { to: '/essentials/timeline', icon: 'timeline', title: 'History timeline', text: 'Ancient and medieval India side by side: dynasties, rulers, battles and travellers.' },
]

const FACTS = [
  ['1991–2026', 'Prelims papers'],
  ['India + World', 'interactive maps'],
  ['GS + CSAT', 'with timed tests'],
  ['Free', 'no sign-up needed'],
]

export default function Home() {
  return (
    <div className="page home">
      <section className="hero hero--art">
        <PixelField />
        <div className="hero__text">
        <p className="eyebrow">Civil Services Examination</p>
        <h1 className="display">
          Prepare smart.
          <br />
          <span className="muted">Map it all.</span>
        </h1>
        <p className="lede">
          A focused workspace for UPSC aspirants. Your preparation is split into Prelims, Mains and the Essentials you
          rely on throughout.
        </p>
        <div className="hero__cta">
          <Link to="/prelims/pyq" className="btn btn--primary">Practise Prelims PYQs</Link>
          <Link to="/essentials/maps/india" className="btn">Open the India Atlas</Link>
        </div>
        </div>
        <HeroObjects />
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

      <section className="home__section" aria-labelledby="home-tools">
        <h2 id="home-tools" className="section-title">Jump straight in</h2>
        <div className="tool-grid">
          {TOOLS.map((t) => (
            <Link key={t.to} to={t.to} className="tool-card">
              <span className="tool-card__icon"><Icon name={t.icon} /></span>
              <span className="tool-card__body">
                <strong>{t.title}</strong>
                <span>{t.text}</span>
              </span>
              <Icon name="arrow" size={18} className="tool-card__go" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
