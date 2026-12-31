import logo from './logo.svg'
import { Link } from 'react-router-dom'
import Icon from './icons.jsx'
import { COFFEE_URL, coffeeClicked } from './support.js'
import { startTour } from './tour/Tour.jsx'

const COLUMNS = [
  { title: 'Prelims', links: [['/prelims/syllabus', 'Syllabus'], ['/prelims/planner', 'Syllabus tracker'], ['/prelims/pyq', 'Previous year questions'], ['/prelims/active-recall', 'Active Recall'], ['/prelims/practice', 'Practice games']] },
  { title: 'Essentials', links: [['/essentials/maps/india', 'India Atlas'], ['/essentials/maps/world', 'World Atlas'], ['/essentials/timeline', 'History timeline']] },
  { title: 'UPSCAtlas', links: [['/about', 'About'], ['/privacy', 'Privacy'], ['/account', 'My progress'], ['/mains', 'Mains PYQs']] },
]

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden>
              <img src={logo} width="30" height="30" alt="" />
            </span>
            <span className="brand__name">UPSCAtlas</span>
          </Link>
          <p>A free, focused workspace for UPSC Civil Services aspirants.</p>
          <div className="site-footer__actions">
            <a href="mailto:sruzyth@gmail.com"><Icon name="mail" size={16} /> sruzyth@gmail.com</a>
            <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer" onClick={coffeeClicked}><Icon name="coffee" size={16} /> Buy me a coffee</a>
          </div>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} className="site-footer__col" aria-label={c.title}>
            <h2>{c.title}</h2>
            {c.links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          </nav>
        ))}
      </div>
      <div className="site-footer__base">
        <span>© {new Date().getFullYear()} UPSCAtlas</span>
        <button type="button" className="tour-link" onClick={startTour}>Take the tour</button>
        <span>Made for aspirants, one map at a time.</span>
      </div>
    </footer>
  )
}
