import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'

// Read / Practice switch shown over the Atlas map: Read is the explorable atlas, Practice the map games on the same map.
export default function ModeSwitch({ region, mode }) {
  return (
    <nav className="mode-switch" aria-label="Map mode">
      <Link to={`/essentials/maps/${region}`} className={mode === 'read' ? 'is-on' : ''} aria-current={mode === 'read' ? 'page' : undefined}>
        <Icon name="book" size={15} /> Read
      </Link>
      <Link to={`/essentials/maps/${region}/practice`} className={mode === 'practice' ? 'is-on' : ''} aria-current={mode === 'practice' ? 'page' : undefined}>
        <Icon name="target" size={15} /> Practice
      </Link>
    </nav>
  )
}
