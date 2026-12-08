import { Link } from 'react-router-dom'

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
    blurb: 'Tools you use across both stages, starting with the interactive Atlas.',
    status: 'Atlas live',
    live: true,
  },
]

export default function Home() {
  return (
    <div className="page">
      <section className="hero">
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
          <Link to="/essentials/maps/india" className="btn btn--primary">Open the India Atlas</Link>
          <Link to="/essentials/maps/world" className="btn">World map</Link>
        </div>
      </section>

      <section className="phase-grid">
        {PHASES.map((p) => (
          <Link key={p.to} to={p.to} className={`phase-card ${p.live ? 'is-live' : ''}`}>
            <span className="phase-card__k">{p.k}</span>
            <h2>{p.title}</h2>
            <p>{p.blurb}</p>
            <span className={`pill ${p.live ? 'pill--live' : ''}`}>{p.status}</span>
          </Link>
        ))}
      </section>
    </div>
  )
}
