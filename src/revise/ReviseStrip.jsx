import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'
import { liveMistakes, useNotes } from '../notes/store.js'
import { minutes, pile } from './schedule.js'
import './strip.css'

/** One line on Home, only on days when there is something to revise. */
export default function ReviseStrip() {
  const { due, today } = pile(liveMistakes(useNotes()))
  if (!today) return null
  return (
    <Link className="rvs-strip" to="/prelims/revise">
      <Icon name="recall" size={22} />
      <span><strong>{today} to revise today</strong><small>Questions you got wrong, about {minutes(due.slice(0, today))} min</small></span>
      <em>Start<Icon name="arrow" size={15} /></em>
    </Link>
  )
}
