import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Paper from './Paper.jsx'
import { loadSolution } from './csatSolved/index.js'

// the rough-sheet solution under a CSAT maths or reasoning PYQ; `otherwise` is shown for questions without one
export default function CsatSolution({ q, otherwise = null }) {
  const [s, setS] = useState()
  useEffect(() => {
    let live = true
    setS(undefined)
    loadSolution(q).catch(() => null).then((x) => { if (live) setS(x) })
    return () => { live = false }
  }, [q])
  if (s === undefined) return null
  if (!s) return otherwise
  return (
    <section className="qcard__sheet" aria-label="Solution on a rough sheet">
      <p><b>What do you notice?</b> {s.see}</p>
      <h4>On your rough sheet, with the reason for each line</h4>
      <Paper work={s.paper} q={q} small why={s.why || []} />
      {s.check && <p><b>Check:</b> {s.check}</p>}
      {s.lesson && <p>Learn this type from the basics: <Link to={`/prelims/csat/learn/${s.lesson.id}`}>{s.lesson.title}</Link></p>}
      {q.answer_src === 'provisional' && <p className="qcard__explain-note">Based on the provisional answer key. The final key may change an answer.</p>}
    </section>
  )
}
