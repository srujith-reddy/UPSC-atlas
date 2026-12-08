import { Link, useSearchParams } from 'react-router-dom'
import syllabus from '../data/cse-syllabus.json'

export default function Syllabus() {
  const [params] = useSearchParams()
  const stage = params.get('stage') === 'mains' ? 'mains' : 'prelims'

  return (
    <div className="page syllabus">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> / Syllabus</p>
        <h1 className="display">UPSC CSE Syllabus</h1>
        <a className="link" href={syllabus.notice + '#page=32'} target="_blank" rel="noreferrer">
          Official UPSC 2026 syllabus (PDF)
        </a>
      </section>

      <nav className="syllabus__stages" aria-label="Syllabus stage">
        <Link className="btn" to="/prelims/syllabus" aria-current={stage === 'prelims' ? 'page' : undefined}>Prelims</Link>
        <Link className="btn" to="?stage=mains" aria-current={stage === 'mains' ? 'page' : undefined}>Mains</Link>
      </nav>

      <section aria-label={stage === 'mains' ? 'Mains papers' : 'Prelims papers'} className="syllabus__papers" key={stage}>
        {syllabus[stage].map(({ title, meta, sections }, index) => (
          <details className="syllabus__paper" key={title} open={stage === 'prelims' || index === 3}>
            <summary>
              <span>{title}</span>
              <small>{meta}</small>
            </summary>
            <div className="syllabus__groups">
              {sections.map(({ title: name, items }) => (
                <section key={name}>
                  <h2>{name}</h2>
                  <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              ))}
            </div>
          </details>
        ))}
        {stage === 'mains' && (
          <details className="syllabus__paper">
            <summary>
              <span>Papers VI &amp; VII · Optional Subject</span>
              <small>250 marks per paper</small>
            </summary>
            <div className="syllabus__groups">
              <p>Choose one optional subject. Each link opens the official syllabus for its two papers.</p>
              <OptionalLinks title="Subjects" subjects={syllabus.optionalSubjects} />
              <OptionalLinks title="Literature by language" subjects={syllabus.optionalLiterature} />
            </div>
          </details>
        )}
      </section>
    </div>
  )
}

function OptionalLinks({ title, subjects }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul className="syllabus__optional">
        {subjects.map(({ title: subject, page }) => (
          <li key={subject}>
            <a className="link" href={`${syllabus.notice}#page=${page}`} target="_blank" rel="noreferrer">
              {subject}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
