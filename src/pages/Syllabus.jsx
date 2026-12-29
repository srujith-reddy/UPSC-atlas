import { Link, useSearchParams } from 'react-router-dom'
import syllabus from '../data/cse-syllabus.json'
import LanguageButton from '../mains/LanguageButton.jsx'
import { hindiOptional, nameOf, say, useHindi } from '../mains/lang.js'

// Mains is in English and Hindi, Prelims in English only
export default function Syllabus() {
  const [params] = useSearchParams()
  return params.get('stage') === 'mains' ? <MainsSyllabus /> : <SyllabusPage stage="prelims" />
}

function MainsSyllabus() {
  const { hi, failed } = useHindi()
  return <SyllabusPage stage="mains" hi={hi} failed={failed} />
}

function SyllabusPage({ stage, hi = false, failed = false }) {
  const tr = (english, hindi) => (hi ? say(english, hindi) : english)
  const name = (text) => (hi ? nameOf(text) : text)

  return (
    <div className="page syllabus" lang={hi ? 'hi' : undefined}>
      <section className="hero hero--sm">
        <p className="eyebrow">{stage === 'mains' ? <Link to="/mains">{tr('Mains', 'मुख्य परीक्षा')}</Link> : <Link to="/prelims">Prelims</Link>} / {tr('Syllabus', 'पाठ्यक्रम')}</p>
        <h1 className="display">{tr('UPSC CSE Syllabus', 'UPSC सिविल सेवा परीक्षा का पाठ्यक्रम')}</h1>
        <a className="link" href={hi ? `${syllabus.noticeHindi}#page=45` : `${syllabus.notice}#page=32`} target="_blank" rel="noreferrer">
          {tr('Official UPSC 2026 syllabus (PDF)', 'UPSC का आधिकारिक पाठ्यक्रम 2026 (PDF)')}
        </a>
      </section>

      <nav className="syllabus__stages" aria-label={tr('Syllabus stage', 'परीक्षा का चरण')}>
        <Link className="btn" to="/prelims/syllabus" aria-current={stage === 'prelims' ? 'page' : undefined}>{tr('Prelims', 'प्रारंभिक परीक्षा')}</Link>
        <Link className="btn" to="?stage=mains" aria-current={stage === 'mains' ? 'page' : undefined}>{tr('Mains', 'मुख्य परीक्षा')}</Link>
        {stage === 'mains' && <LanguageButton />}
      </nav>
      {failed && <p className="auth__msg auth__msg--error" role="alert">The Hindi version could not be loaded. Check your connection and try again.</p>}

      <section aria-label={stage === 'mains' ? tr('Mains papers', 'मुख्य परीक्षा के प्रश्न-पत्र') : 'Prelims papers'} className="syllabus__papers" key={stage}>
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
              <OptionalLinks hi={hi} title={tr('Subjects', 'विषय')} subjects={syllabus.optionalSubjects} />
              <OptionalLinks hi={hi} title={tr('Literature by language', 'भाषाओं का साहित्य')} subjects={syllabus.optionalLiterature} />
            </div>
          </details>
        )}
      </section>
    </div>
  )
}

function OptionalLinks({ hi, title, subjects }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul className="syllabus__optional">
        {subjects.map(({ title: subject, page }) => {
          const hindi = hi && hindiOptional(subject)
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
