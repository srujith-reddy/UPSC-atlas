import { createContext, useContext, useState } from 'react'
import { SECTIONS } from './chapters.js'

export const PyqContext = createContext({ list: [], byId: new Map(), open: () => {} })
export const usePyqs = () => useContext(PyqContext)

// questions point at a section by id; a few topics share a section
const SECTION_OF = { radar: 'stealth' }
export const sectionFor = (s) => SECTION_OF[s] || s
export const sectionTitle = (id) => SECTIONS.find((s) => s.id === sectionFor(id))?.short || ''

// **bold** and *italic*
export function Rich({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <b key={i}>{p.slice(2, -2)}</b>
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <i key={i}>{p.slice(1, -1)}</i>
    return p
  })
}

export function PyqCard({ q, compact }) {
  const [pick, setPick] = useState(null)
  const shown = pick !== null
  const go = (e) => {
    const id = sectionFor(q.section)
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    document.querySelector('.dfn-modal__x')?.click()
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

