import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'

const CONTENT = {
  prelims: {
    title: 'Prelims',
    lede: 'Objective-stage preparation: breadth, recall and elimination.',
    groups: [
      { title: 'Practise', lead: 'Questions, tests and games', items: [
        { label: 'Previous year questions', to: '/prelims/pyq', note: 'GS + CSAT', icon: 'questions',
        text: 'Filter by year, subject and topic, practise with answers, or take a timed test marked the UPSC way.' },
        { label: 'Active Recall', to: '/prelims/active-recall', note: 'Practice', icon: 'recall',
        text: 'Chapter-by-chapter questions to test yourself, so revision sticks instead of fading.' },
        { label: 'Revise today', to: '/prelims/revise', note: 'New', icon: 'shuffle',
        text: 'The questions you got wrong come back after 1, 3, 7, 15 and 30 days, until you know them.' },
        { label: 'Practice games', to: '/prelims/practice', note: 'Timed', icon: 'play',
        text: 'Timed map games for India and the World, and Polity Recall for every Article, Amendment, Part and Schedule.' },
        { label: 'Open mocks', to: '/prelims/open-mocks', note: 'New', icon: 'map',
        text: 'Full-length mocks that institutes hold across India: dates, GS and CSAT timings, and the cities with a centre. Add one you know of.' },
      ] },
      { title: 'Learn the method', lead: 'How to solve, guess and study smart', items: [
        { label: 'CSAT guide', to: '/prelims/csat', note: 'New', icon: 'questions',
        text: 'How the CSAT paper has changed since 2011, what to practise first, reading tricks tested on every passage, and a step-by-step lesson for each of 24 question types.' },
        { label: 'Elimination tricks', to: '/prelims/tricks', note: '48 tested', icon: 'target',
        text: '48 Prelims tricks tested on every PYQ since 2011, which option was right most often, and PYQs to practise on.' },
        { label: 'PYQ trend analysis', to: '/prelims/analysis', note: '2011–2026', icon: 'questions',
        text: 'All 1,600 GS questions of 2011–2026 analysed: subject weightage, static vs current, micro-topics, how questions are framed and where the paper is heading.' },
      ] },
      { title: 'Plan', lead: 'What to study, and what is left', items: [
        { label: 'Syllabus tracker & planner', to: '/prelims/planner', note: 'Daily plan', icon: 'target',
        text: 'Every Prelims subtopic with one-tap status, revision dates, PYQ accuracy, a coverage heatmap and a daily plan.' },
        { label: 'Syllabus', to: '/prelims/syllabus', note: 'Prelims + Mains', icon: 'book',
        text: 'The official UPSC CSE syllabus for both stages, laid out paper by paper.' },
      ] },
    ],
  },
}

export default function Phase({ phase }) {
  const c = CONTENT[phase]
  return (
    <div className="page">
      <section className="hero hero--sm">
        <p className="eyebrow">Stage 1</p>
        <h1 className="display">{c.title}</h1>
        <p className="lede">{c.lede}</p>
      </section>

      {c.groups.map((g) => (
        <section key={g.title} className="hub" aria-label={g.title}>
          <h2 className="hub__h">{g.title} <span>{g.lead}</span></h2>
          <div className="tool-grid tool-grid--phase">
            {g.items.map((m) => (
              <Link key={m.to} to={m.to} className="tool-card">
                <span className="tool-card__icon"><Icon name={m.icon} /></span>
                <span className="tool-card__body">
                  <strong>{m.label} <span className="pill pill--live">{m.note}</span></strong>
                  <span>{m.text}</span>
                </span>
                <Icon name="arrow" size={18} className="tool-card__go" />
              </Link>
            ))}
          </div>
        </section>
      ))}

      <Link to="/essentials" className="crosslink">
        <Icon name="compass" size={18} />
        <span>Also live: the interactive <strong>Atlas</strong> and <strong>history timeline</strong> under Essentials</span>
        <Icon name="arrow" size={16} />
      </Link>
    </div>
  )
}
