import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import syllabus from '../data/cse-syllabus.json'
import { FRESH, getData } from '../getData.js'
import { loadHindiFont } from '../mains/lang.js'

// Opens in English; the small button in the heading switches this page, and only this page, to Hindi (?lang=hi).
let cache = null // { lines: { [English line]: Hindi }, optional: { [English subject]: { name, page in the Hindi notice } } }

export default function Syllabus() {
  const [params, setParams] = useSearchParams()
  const stage = params.get('stage') === 'mains' ? 'mains' : 'prelims'
  const wanted = params.get('lang') === 'hi'
  const [data, setData] = useState(cache)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!wanted) return
    setFailed(false)
    loadHindiFont()
    if (!cache) getData('/data/syllabus-hindi.json', FRESH).then((d) => { cache = d; setData(d) }).catch(() => setFailed(true))
  }, [wanted])

  const hi = wanted && Boolean(data)
  const tr = (english, hindi) => (hi ? hindi : english)
  const name = (text) => (hi && data.lines[text]) || text
  const go = (to, lang) => { const p = new URLSearchParams(); if (to === 'mains') p.set('stage', 'mains'); if (lang) p.set('lang', 'hi'); return p }
  const link = (to) => `/prelims/syllabus${String(go(to, wanted)) && `?${go(to, wanted)}`}`

  return (
    <div className="page syllabus" lang={hi ? 'hi' : undefined}>
      <section className="hero hero--sm">
        <p className="eyebrow">{stage === 'mains' ? <Link to="/mains">{tr('Mains', 'मुख्य परीक्षा')}</Link> : <Link to="/prelims">{tr('Prelims', 'प्रारंभिक परीक्षा')}</Link>} / {tr('Syllabus', 'पाठ्यक्रम')}</p>
        <h1 className="display">{tr('UPSC CSE Syllabus', 'UPSC सिविल सेवा परीक्षा का पाठ्यक्रम')}</h1>
        <a className="link" href={hi ? `${syllabus.noticeHindi}#page=44` : `${syllabus.notice}#page=32`} target="_blank" rel="noreferrer">
          {tr('Official UPSC 2026 syllabus (PDF)', 'UPSC का आधिकारिक पाठ्यक्रम 2026 (PDF)')}
        </a>
      </section>

      <nav className="syllabus__stages" aria-label={tr('Syllabus stage', 'परीक्षा का चरण')}>
        <Link className="btn" to={link('prelims')} aria-current={stage === 'prelims' ? 'page' : undefined}>{tr('Prelims', 'प्रारंभिक परीक्षा')}</Link>
        <Link className="btn" to={link('mains')} aria-current={stage === 'mains' ? 'page' : undefined}>{tr('Mains', 'मुख्य परीक्षा')}</Link>
        <button type="button" className="lang-icon" lang={wanted ? 'en' : 'hi'} onClick={() => setParams(go(stage, !wanted), { replace: true })}
          title={wanted ? 'Show the syllabus in English' : 'पाठ्यक्रम हिंदी में देखें'} aria-label={wanted ? 'Show the syllabus in English' : 'पाठ्यक्रम हिंदी में देखें'}>{wanted ? 'A' : 'अ'}</button>
      </nav>
      {failed && <p className="auth__msg auth__msg--error" role="alert">The Hindi version could not be loaded. Check your connection and try again.</p>}

      <section aria-label={stage === 'mains' ? tr('Mains papers', 'मुख्य परीक्षा के प्रश्न-पत्र') : tr('Prelims papers', 'प्रारंभिक परीक्षा के प्रश्न-पत्र')} className="syllabus__papers" key={stage}>
        {syllabus[stage].map(({ title, meta, sections }, index) => (
          <details className="syllabus__paper" key={title} open={stage === 'prelims' || index === 3}>
            <summary>
              <span>{name(title)}</span>
              <small>{name(meta)}</small>
            </summary>
            <div className="syllabus__groups">
              {sections.map(({ title: section, items }) => (
                <section key={section}>
                  <h2>{name(section)}</h2>
                  <ul>{items.map((item) => <li key={item}>{name(item)}</li>)}</ul>
                </section>
              ))}
            </div>
          </details>
        ))}
        {stage === 'mains' && (
          <details className="syllabus__paper">
            <summary>
              <span>{tr('Papers VI & VII · Optional Subject', 'प्रश्न पत्र VI और VII · वैकल्पिक विषय')}</span>
              <small>{tr('250 marks per paper', 'प्रत्येक पेपर 250 अंक')}</small>
            </summary>
            <div className="syllabus__groups">
              <p>{tr('Choose one optional subject. Each link opens the official syllabus for its two papers.', 'एक वैकल्पिक विषय चुनें। हर लिंक से उस विषय के दोनों पेपरों का आधिकारिक पाठ्यक्रम खुलता है।')}</p>
              <OptionalLinks hindi={hi && data.optional} title={tr('Subjects', 'विषय')} subjects={syllabus.optionalSubjects} />
              <OptionalLinks hindi={hi && data.optional} title={tr('Literature by language', 'भाषाओं का साहित्य')} subjects={syllabus.optionalLiterature} />
            </div>
          </details>
        )}
      </section>
    </div>
  )
}

function OptionalLinks({ hindi: names, title, subjects }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul className="syllabus__optional">
        {subjects.map(({ title: subject, page }) => {
          const hindi = names && names[subject]
          return (
            <li key={subject}>
              <a className="link" href={hindi ? `${syllabus.noticeHindi}#page=${hindi.page}` : `${syllabus.notice}#page=${page}`} target="_blank" rel="noreferrer">
                {hindi ? hindi.name : subject}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
