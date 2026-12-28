import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'
import { POLITY_MODULES } from '../data/polity-bank.js'
import { useDaily } from '../daily/useDaily.js'
import { CoverageBar, sumCoverage, useCoverage } from './coverage.jsx'

const PRACTICE = [
  { to: '/prelims/daily', cov: 'daily:', icon: 'target', title: 'Daily 10',
    text: 'Ten questions a day, the same for everyone: past Prelims questions, the Constitution and the map. Warning: it roasts your score, and 0 or 1 will hurt.',
    tags: ['New set at midnight', 'Leaderboard', 'Roasts included 🔥'] },
  { to: '/essentials/maps/india/practice', cov: 'map:india:', icon: 'map', title: 'Map practice · India',
    text: 'National parks, tiger reserves, rivers, passes, ranges, dams, power plants, crops and more, on their real boundaries.',
    tags: ['Identify', 'Type it', 'Locate', 'Which state'] },
  { to: '/essentials/maps/world/practice', cov: 'map:world:', icon: 'globe', title: 'Map practice · World',
    text: 'Countries, oceans, seas, straits, gulfs, rivers, lakes and landforms across the world map.',
    tags: ['Identify', 'Type it', 'Locate'] },
  { to: '/prelims/practice/polity', cov: 'polity:', icon: 'scale', title: 'Polity Recall',
    text: 'Articles, landmark Amendments, Parts and Schedules of the Constitution, with your own answer timer.',
    tags: ['390+ questions', 'Timed', 'Review'] },
  { to: '/prelims/practice/which-box', cov: 'box:', icon: 'layers', title: 'Which box?',
    text: 'An economy card game. Drop each card in the right box: revenue or capital, current or capital account, asset or liability.',
    tags: ['60 cards', 'Drag or tap', 'Full explanations'] },
]
const ELSEWHERE = [
  { to: '/prelims/pyq', icon: 'questions', title: 'Prelims PYQs', text: 'Timed tests from 1991 to 2026, marked the UPSC way.' },
  { to: '/prelims/active-recall', icon: 'recall', title: 'Active Recall', text: 'Chapter-wise questions for every subject.' },
]

// Polity chapters are known up front; map topics count once they have been played
const POLITY_TOTALS = Object.fromEntries(POLITY_MODULES.flatMap((m) => m.chapters.map((c) => [`polity:${m.id}:${c.id}`, c.items.length])))
const BOX_TOTALS = Object.fromEntries(['budget', 'bop', 'gdp', 'bank', 'tax'].map((id) => [`box:${id}`, 12]))

function HubCoverage({ prefix }) {
  const cov = useCoverage()
  const boxes = prefix === 'box:'
  const keys = boxes ? Object.keys(BOX_TOTALS) : prefix === 'polity:' ? Object.keys(POLITY_TOTALS) : Object.keys(cov).filter((k) => k.startsWith(prefix))
  const c = sumCoverage(cov, keys, boxes ? BOX_TOTALS : prefix === 'polity:' ? POLITY_TOTALS : {})
  if (!c.asked) return null
  return <CoverageBar c={c} label={boxes ? 'cards played' : prefix === 'polity:' ? 'items asked' : `features asked in ${keys.length} played ${keys.length === 1 ? 'topic' : 'topics'}`} />
}

export default function PracticeHub() {
  const { score, done } = useDaily()
  return (
    <div className="page practice-hub">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link></p>
        <h1 className="display">Practice</h1>
        <p className="lede">Short rounds that make maps, the Constitution and economy basics stick. Every round ends with a review of what you missed.</p>
      </section>
      <section className="practice-grid" aria-label="Practice sets">
        {PRACTICE.map((p) => (
          <Link key={p.to} to={p.to} className="practice-card">
            <span className="practice-card__icon"><Icon name={p.icon} size={22} /></span>
            <span className="practice-card__title">{p.title}</span>
            <span className="practice-card__text">{p.cov === 'daily:' && score != null ? `You got ${score} of 10 today. A new set comes at midnight.` : p.text}</span>
            <HubCoverage prefix={p.cov} />
            <span className="practice-card__tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</span>
            <span className="practice-card__go">{p.cov !== 'daily:' ? 'Start' : score != null ? 'See your result' : done ? 'Finish the set' : 'Start'} <Icon name="arrow" size={16} /></span>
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
