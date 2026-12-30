import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Spinner from '../Spinner.jsx'

// Sub-topic sets: every sub-topic as one or more short timed tests, with questions from all exams mixed.
// sets: { [microTopicId]: { exams: [...], sets: [[questionId, ...], ...] } } from /data/pyq/sets.json
export default function SubtopicSets({ paper, catalog, sets, failed, groups, subjectLabels, exams, setUrl, fromFilters, cseOnly = false }) {
  const [picked, setPicked] = useState('')
  const [query, setQuery] = useState('')

  // subject group -> catalog subjects -> topics -> sub-topics that have sets
  const tree = useMemo(() => {
    if (!catalog || !sets) return []
    return Object.entries(groups).map(([group, labels]) => {
      const subjects = labels.map((label) => catalog.find((s) => s.label === label)).filter(Boolean).map((subject) => ({
        ...subject,
        topics: subject.topics.map((topic) => ({
          ...topic,
          micros: topic.microTopics.filter((m) => sets[m.id]).map((m) => ({
            ...m, ...sets[m.id], questions: sets[m.id].sets.reduce((n, s) => n + s.length, 0),
          })),
        })).filter((topic) => topic.micros.length),
      })).filter((subject) => subject.topics.length)
      const setCount = subjects.reduce((n, s) => n + s.topics.reduce((m, t) => m + t.micros.reduce((k, x) => k + x.sets.length, 0), 0), 0)
      return { group, subjects, setCount }
    }).filter((g) => g.subjects.length)
  }, [catalog, sets, groups])

  const active = tree.find((g) => g.group === picked) ?? tree[0]
  const q = query.trim().toLowerCase()
  const matches = (text) => !q || text.toLowerCase().includes(q)

  return (
    <section className="psets" aria-labelledby={`psets-${paper}`}>
      <div className="psets__head">
        <div>
          <h2 id={`psets-${paper}`} className="pyqx__h">Sub-topic sets</h2>
          <p className="psets__sub">{cseOnly ? 'यूपीएससी सिविल सेवा के 2011–2026 के प्रश्न, उप-विषय के अनुसार छोटे टेस्ट में। शुरू करने के लिए कोई सेट चुनें।' : <>Every sub-topic as short timed tests of up to 25 questions, with questions from all exams
            mixed ({paper === 'csat' ? 'UPSC CSE, CAPF and CISF' : 'UPSC CSE, CDS, CAPF, NDA, UPPCS and more'}). Tap a set to start.</>}</p>
        </div>
        {tree.length > 0 && (
          <input className="psets__search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a sub-topic…" aria-label="Find a sub-topic" />
        )}
      </div>

      {!tree.length ? (
        <p className="psets__msg" role="status">{failed ? 'Sets could not be loaded. Reload to try again.' : <><Spinner size={14} /> Loading sets…</>}</p>
      ) : (<>
        <div className="psets__tabs" role="tablist" aria-label="Subject">
          {tree.map((g) => (
            <button key={g.group} type="button" role="tab" aria-selected={g === active} className="psets__tab"
              onClick={() => setPicked(g.group)}>
              {subjectLabels[g.group] ?? g.group} <span>{g.setCount}</span>
            </button>
          ))}
        </div>

        <div className="psets__body" role="tabpanel">
          {active.subjects.map((subject) => {
            const topics = subject.topics.map((topic) => ({
              ...topic, shown: matches(topic.label) ? topic.micros : topic.micros.filter((m) => matches(m.label)),
            })).filter((topic) => topic.shown.length)
            if (!topics.length) return null
            return (
              <div key={subject.id} className="psets__subject">
                {active.subjects.length > 1 && <h3 className="psets__subject-h">{subject.label}</h3>}
                {topics.map((topic) => (
                  <details key={topic.id} className="psets__topic" open={Boolean(q) || undefined}>
                    <summary>
                      <span className="psets__topic-name">{topic.label}</span>
                      <span className="psets__topic-n">{topic.shown.length} sub-topic{topic.shown.length === 1 ? '' : 's'} ·{' '}
                        {topic.shown.reduce((n, m) => n + m.sets.length, 0)} sets</span>
                    </summary>
                    <ul className="psets__list">
                      {topic.shown.map((m) => (
                        <li key={m.id} className="psets__row">
                          <div className="psets__name">
                            <strong>{m.label}</strong>
                            <span title={m.exams.map((e) => exams[e] ?? e).join(', ')}>
                              {m.questions} question{m.questions === 1 ? '' : 's'} · {m.exams.length === 1 ? exams[m.exams[0]] : `${m.exams.length} exams`}
                            </span>
                          </div>
                          <div className="psets__sets">
                            {m.sets.map((s, i) => (
                              <Link key={i} className="psets__set" to={setUrl(m.id, i + 1, m.exams)} state={fromFilters}
                                aria-label={`${m.label}: set ${i + 1}, ${s.length} questions`}>
                                {m.sets.length > 1 ? `Set ${i + 1}` : 'Start'} <span>{s.length} Q</span>
                              </Link>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            )
          })}
          {q && !active.subjects.some((s) => s.topics.some((t) => matches(t.label) || t.micros.some((m) => matches(m.label)))) && (
            <p className="psets__msg">No sub-topic in {subjectLabels[active.group] ?? active.group} matches “{query}”.</p>
          )}
        </div>
      </>)}
    </section>
  )
}
