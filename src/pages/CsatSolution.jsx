import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Paper from './Paper.jsx'
import { loadHindiSolution, loadSolution } from './csatSolved/index.js'

// the rough-sheet solution under a CSAT maths or reasoning PYQ; `otherwise` is shown for questions without one.
// hi: the Hindi sheet, or the English one with a note where the Hindi is not written yet
export default function CsatSolution({ q, hi = false, otherwise = null }) {
  const [s, setS] = useState()
  useEffect(() => {
    let live = true
    setS(undefined)
    const english = () => loadSolution(q).catch(() => null)
    const load = hi ? loadHindiSolution(q).catch(() => null).then((x) => (x ? { ...x, hi } : english())) : english()
    load.then((x) => { if (live) setS(x) })
    return () => { live = false }
  }, [q, hi])
  if (s === undefined) return null
  if (!s) return otherwise
  if (s.hi) {
    return (
      <section className="qcard__sheet" lang="hi" aria-label="रफ़ शीट पर हल">
        <h4>रफ़ शीट पर हल, हर कदम के कारण के साथ</h4>
        <Paper hi work={s.paper} q={q} small why={[]} see={s.see} tip={s.tip} />
        {s.check && <p><b>जाँच:</b> {s.check}</p>}
        {q.answer_src === 'provisional' && <p className="qcard__explain-note">यह हल अनंतिम उत्तर कुंजी पर आधारित है। अंतिम कुंजी में उत्तर बदल सकता है।</p>}
      </section>
    )
  }
  return (
    <section className="qcard__sheet" aria-label="Solution on a rough sheet">
      {hi && <p className="qcard__nohi" lang="hi">इस प्रश्न का हल अभी केवल अंग्रेज़ी में उपलब्ध है।</p>}
      <p><b>What do you notice?</b> {s.see}</p>
      <h4>On your rough sheet, with the reason for each line</h4>
      <Paper work={s.paper} q={q} small why={s.why || []} />
      {s.check && <p><b>Check:</b> {s.check}</p>}
      {s.lesson && <p>Learn this type from the basics: <Link to={`/prelims/csat/learn/${s.lesson.id}`}>{s.lesson.title}</Link></p>}
      {q.answer_src === 'provisional' && <p className="qcard__explain-note">Based on the provisional answer key. The final key may change an answer.</p>}
    </section>
  )
}
