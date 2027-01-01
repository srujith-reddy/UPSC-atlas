import { createContext, Fragment, useContext, useId, useState } from 'react'
import { findTerms } from './glossary.js'
import { SECTIONS } from './chapters.js'

export const PyqContext = createContext({ list: [], byId: new Map(), open: () => {} })
export const usePyqs = () => useContext(PyqContext)

// questions point at a section by id; a few topics share a section
const SECTION_OF = { radar: 'stealth' }
export const sectionFor = (s) => SECTION_OF[s] || s
export const sectionTitle = (id) => SECTIONS.find((s) => s.id === sectionFor(id))?.short || ''

// Words already explained in the current card: each glossary word is underlined only the first time.
export const TermSeen = createContext(null)

// marks glossary words in plain text; tapping one shows its meaning (TermTip in DefencePage)
// seen: Map word -> id of the Rich that marks it (an id, not a flag, so React's double render in
// development marks the same words again instead of none)
function terms(text, seen, id, local) {
  const out = []
  let last = 0
  for (const { i, len, w } of findTerms(text)) {
    if (local.has(w)) continue
    const owner = seen.get(w)
    if (owner && owner !== id) continue
    seen.set(w, id)
    local.add(w)
    if (i > last) out.push(text.slice(last, i))
    out.push(<button key={i} type="button" className="dfn-term" data-term={w}>{text.slice(i, i + len)}</button>)
    last = i + len
  }
  if (!out.length) return text
  if (last < text.length) out.push(text.slice(last))
  return out
}

// **bold** and *italic*, with glossary words marked
export function Rich({ text, plain }) {
  const ctx = useContext(TermSeen)
  const id = useId()
  const seen = ctx || new Map()
  const local = new Set()
  const mark = (t) => (plain ? t : terms(t, seen, id, local))
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <b key={i}>{mark(p.slice(2, -2))}</b>
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <i key={i}>{mark(p.slice(1, -1))}</i>
    return <Fragment key={i}>{mark(p)}</Fragment>
  })
}

export function PyqCard({ q, compact }) {
  const { show } = usePyqs()
  const [pick, setPick] = useState(null)
  const shown = pick !== null
  const go = (e) => {
    const id = sectionFor(q.section)
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    document.querySelector('.dfn-modal__x')?.click()
    if (show) { show(id); return } // phones: open that chapter
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }
  return (
    <article className={`dfn-q${compact ? ' dfn-q--compact' : ''}`}>
      <p className="dfn-q__meta">UPSC CSE Prelims {q.year} · Q{Number(q.id.split('-').pop())}</p>
      <p className="dfn-q__stem">{q.stem}</p>
      <ol className="dfn-q__opts">
        {q.options.map((o, i) => {
          const letter = 'abcd'[i]
          const cls = !shown ? '' : letter === q.answer ? ' is-right' : letter === pick ? ' is-wrong' : ''
          return (
            <li key={i}>
              <button type="button" className={`dfn-q__opt${cls}`} onClick={() => setPick(letter)} disabled={shown}>
                <span>({letter})</span>{o}
              </button>
            </li>
          )
        })}
      </ol>
      {!shown && <button type="button" className="dfn-q__reveal" onClick={() => setPick('')}>Show answer</button>}
      {shown && (
        <div className="dfn-q__why">
          <p className="dfn-q__verdict">{pick === q.answer ? 'Correct. ' : pick ? 'Not quite. ' : ''}Answer: ({q.answer})</p>
          <p><Rich text={q.lesson} /></p>
          {q.explanation && <details><summary>Full explanation</summary>{q.explanation.map((p, i) => <p key={i}>{p}</p>)}</details>}
          <a href={`#${sectionFor(q.section)}`} onClick={go} className="dfn-q__learn">Learn it: {sectionTitle(q.section)} →</a>
        </div>
      )}
    </article>
  )
}

