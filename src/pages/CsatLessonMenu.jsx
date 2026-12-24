import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CSAT_LESSONS } from '../nav.js'
import { SECTIONS } from './csatMethods.js'
import { LESSONS } from './csatLessons/index.js'

// Every CSAT lesson, one tap away: the list at the top of the CSAT guide, and the "All lessons" menu inside each lesson.

const LAST = 'csat-last-lesson'
export const rememberLesson = (id) => { try { localStorage.setItem(LAST, id) } catch { /* private browsing */ } }
export function lastLesson() {
  try { return CSAT_LESSONS.find(([id]) => id === localStorage.getItem(LAST)) } catch { return undefined }
}

// cards: csat-guide.json's cards (they say which section each lesson belongs to)
export function LessonList({ cards, current, onPick }) {
  const card = (id) => cards.find((c) => c.id === id)
  return (
    <div className="cs-m">
      {[...SECTIONS].reverse().map((s) => (
        <div key={s.id} className="cs-m__group">
          <h3><i className={`cs--${s.id}`} aria-hidden />{s.label}</h3>
          <ul>
            {CSAT_LESSONS.filter(([id]) => card(id)?.section === s.id).map(([id, title]) => (
              <li key={id}>
                <Link to={`/prelims/csat/learn/${id}`} aria-current={id === current ? 'page' : undefined} onClick={onPick}>
                  <span>{title}</span><small>{LESSONS[id]} PYQs</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function LessonMenu({ cards, current }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const button = useRef(null)
  useEffect(() => {
    if (!open) return
    box.current.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
    const away = (e) => { if (!box.current.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key) }
  }, [open])
  const at = CSAT_LESSONS.findIndex(([id]) => id === current)
  const step = (l, label, mark) => (l
    ? <Link className="cs-m__step" to={`/prelims/csat/learn/${l[0]}`} aria-label={`${label}: ${l[1]}`} title={`${label}: ${l[1]}`}>{mark}</Link>
    : <span className="cs-m__step" aria-hidden>{mark}</span>)
  return (
    <div className="cs-m__bar" ref={box}>
      <button ref={button} type="button" className="cs-m__open" aria-expanded={open} aria-controls="csat-lessons" onClick={() => setOpen(!open)}>
        All lessons <b>{at + 1}/{CSAT_LESSONS.length}</b>
      </button>
      {step(CSAT_LESSONS[at - 1], 'Previous lesson', '‹')}
      {step(CSAT_LESSONS[at + 1], 'Next lesson', '›')}
      {open && <div id="csat-lessons" className="cs-m__pop"><LessonList cards={cards} current={current} onPick={() => setOpen(false)} /></div>}
    </div>
  )
}
