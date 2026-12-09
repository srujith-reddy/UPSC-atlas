import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'

const PRACTICE = [
  { to: '/essentials/maps/india/practice', icon: 'map', title: 'Map practice · India',
    text: 'National parks, tiger reserves, rivers, passes, ranges, dams, power plants, crops and more, on their real boundaries.',
    tags: ['Identify', 'Type it', 'Locate', 'Which state'] },
  { to: '/essentials/maps/world/practice', icon: 'globe', title: 'Map practice · World',
    text: 'Countries, oceans, seas, straits, gulfs, rivers, lakes and landforms across the world map.',
    tags: ['Identify', 'Type it', 'Locate'] },
  { to: '/essentials/practice/polity', icon: 'scale', title: 'Polity Recall',
    text: 'Articles, landmark Amendments, Parts and Schedules of the Constitution, with your own answer timer.',
    tags: ['390+ questions', 'Timed', 'Review'] },
]
const ELSEWHERE = [
  { to: '/prelims/pyq', icon: 'questions', title: 'Prelims PYQs', text: 'Timed tests from 1991 to 2026, marked the UPSC way.' },
  { to: '/prelims/active-recall', icon: 'recall', title: 'Active Recall', text: 'Chapter-wise questions for every subject.' },
]

export default function PracticeHub() {
  return (
    <div className="page practice-hub">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/essentials">Essentials</Link></p>
        <h1 className="display">Practice</h1>
        <p className="lede">Short, timed rounds that make maps and the Constitution stick. Every round ends with a review of what you missed.</p>
      </section>
      <section className="practice-grid" aria-label="Practice sets">
        {PRACTICE.map((p) => (
          <Link key={p.to} to={p.to} className="practice-card">
            <span className="practice-card__icon"><Icon name={p.icon} size={22} /></span>
            <span className="practice-card__title">{p.title}</span>
            <span className="practice-card__text">{p.text}</span>
            <span className="practice-card__tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</span>
            <span className="practice-card__go">Start <Icon name="arrow" size={16} /></span>
          </Link>
        ))}
      </section>
      <h2 className="section-title">More practice in Prelims</h2>
      <div className="tool-grid">
        {ELSEWHERE.map((t) => (
          <Link key={t.to} to={t.to} className="tool-card">
            <span className="tool-card__icon"><Icon name={t.icon} /></span>
            <span className="tool-card__body"><strong>{t.title}</strong><span>{t.text}</span></span>
            <Icon name="arrow" size={18} className="tool-card__go" />
          </Link>
        ))}
      </div>
    </div>
  )
}
