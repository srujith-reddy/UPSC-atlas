import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'

const CONTENT = {
  prelims: {
    title: 'Prelims',
    lede: 'Objective-stage preparation: breadth, recall and elimination.',
    live: [
      { label: 'Syllabus', to: '/prelims/syllabus', note: 'Prelims + Mains', icon: 'book',
        text: 'The official UPSC CSE syllabus for both stages, laid out paper by paper.' },
      { label: 'Syllabus tracker & planner', to: '/prelims/planner', note: 'New', icon: 'target',
        text: 'Every Prelims subtopic with one-tap status, revision dates, PYQ accuracy, a coverage heatmap and a daily plan.' },
      { label: 'Previous year questions', to: '/prelims/pyq', note: 'GS + CSAT', icon: 'questions',
        text: 'Filter by year, subject and topic, practise with answers, or take a timed test marked the UPSC way.' },
      { label: 'Elimination tricks', to: '/prelims/tricks', note: 'New', icon: 'target',
        text: '43 Prelims tricks tested on every PYQ since 2011, which option was right most often, and PYQs to practise on.' },
      { label: 'Active Recall', to: '/prelims/active-recall', note: 'Practice', icon: 'recall',
        text: 'Chapter-by-chapter questions to test yourself, so revision sticks instead of fading.' },
    ],
  },
  mains: {
    title: 'Mains',
    lede: 'Descriptive-stage preparation: depth, structure and answer writing.',
    modules: [
      { label: 'GS I–IV syllabus tracker', icon: 'target', text: 'Tick off topics across the four General Studies papers.' },
      { label: 'Essay', icon: 'essay', text: 'Themes, structures and past essay topics.' },
      { label: 'Optional subject', icon: 'layers', text: 'Syllabus and question trends for your optional.' },
      { label: 'Answer-writing practice', icon: 'pen', text: 'Past questions with frameworks for writing answers.' },
    ],
    live: [
      { label: 'Mains syllabus', to: '/prelims/syllabus?stage=mains', note: 'Live', icon: 'book',
        text: 'The official GS I–IV, Essay and Optional syllabus is already available.' },
    ],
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

      <section className="tool-grid tool-grid--phase">
        {(c.live || []).map((m) => (
          <Link key={m.to + m.label} to={m.to} className="tool-card">
            <span className="tool-card__icon"><Icon name={m.icon} /></span>
            <span className="tool-card__body">
              <strong>{m.label} <span className="pill pill--live">{m.note}</span></strong>
              <span>{m.text}</span>
            </span>
            <Icon name="arrow" size={18} className="tool-card__go" />
          </Link>
        ))}
        {c.modules?.map((m) => (
          <div key={m.label} className="tool-card is-soon" aria-disabled="true">
            <span className="tool-card__icon"><Icon name={m.icon} /></span>
            <span className="tool-card__body">
              <strong>{m.label} <span className="pill">Coming soon</span></strong>
              <span>{m.text}</span>
            </span>
          </div>
        ))}
      </section>

      <Link to="/essentials" className="crosslink">
        <Icon name="compass" size={18} />
        <span>Also live: the interactive <strong>Atlas</strong> and <strong>history timeline</strong> under Essentials</span>
        <Icon name="arrow" size={16} />
      </Link>
    </div>
  )
}
