import { Link } from 'react-router-dom'

const CONTENT = {
  prelims: {
    title: 'Prelims',
    lede: 'Objective-stage preparation: breadth, recall and elimination.',
    live: [
      { label: 'Previous year questions', to: '/prelims/pyq', note: 'GS + CSAT' },
      { label: 'Syllabus', to: '/prelims/syllabus', note: 'Prelims + Mains' },
      { label: 'Active Recall', to: '/prelims/active-recall', note: 'Practice' },
    ],
  },
  mains: {
    title: 'Mains',
    lede: 'Descriptive-stage preparation: depth, structure and answer writing.',
    modules: ['GS I–IV syllabus tracker', 'Essay', 'Optional subject', 'Answer-writing practice'],
  },
}

export default function Phase({ phase }) {
  const c = CONTENT[phase]
  return (
    <div className="page">
      <section className="hero hero--sm">
        <p className="eyebrow">Phase</p>
        <h1 className="display">{c.title}</h1>
        <p className="lede">{c.lede}</p>
      </section>
      <section className="module-list">
        {(c.live || []).map((m) => (
          <Link key={m.to} to={m.to} className="module module--live">
            <span>{m.label}</span>
            <span className="pill pill--live">{m.note}</span>
          </Link>
        ))}
        {c.modules?.map((m) => (
          <div key={m} className="module module--soon">
            <span>{m}</span>
            <span className="pill">Coming soon</span>
          </div>
        ))}
      </section>
      <p className="note">
        The interactive Atlas is already live under <Link to="/essentials">Essentials</Link>.
      </p>
    </div>
  )
}
