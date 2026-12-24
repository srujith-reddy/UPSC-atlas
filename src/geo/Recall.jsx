import { Link } from 'react-router-dom'
import DATA from './recall.json'

// Cards from Active Recall that belong to one story. Think first, then open the answer.
export default function Recall({ world }) {
  const groups = DATA[world]
  return (
    <section>
      <h2>Say the answer in your head</h2>
      <p className="geo-lead">{groups.reduce((n, g) => n + g[1].length, 0)} questions from Active Recall. Answer first, then open each one to check.</p>
      {groups.map(([name, cards]) => (
        <div key={name} className="geo-recall">
          <h3>{name}</h3>
          <div className="geo-sums">{cards.map(([q, a]) => <details key={q}><summary>{q}</summary>{a.split('\n').filter(Boolean).map((p) => <p key={p}>{p}</p>)}</details>)}</div>
        </div>
      ))}
      <Link className="geo-all" to="/prelims/active-recall/geography">All geography questions</Link> <Link className="geo-all" to="/geography">More 3D stories</Link>
    </section>
  )
}
