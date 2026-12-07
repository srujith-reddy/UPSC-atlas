import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

export default function PyqAnalysis({ questions, years, subjects, catalog, majorSubjects, questionUrl }) {
  const [expanded, setExpanded] = useState({})
  const counts = useMemo(() => {
    const result = new Map()
    for (const { majorSubject, topicId, microTopicId, year } of questions) {
      for (const id of [majorSubject, topicId, microTopicId]) {
        if (!id) continue
        if (!result.has(id)) result.set(id, new Map())
        const row = result.get(id)
        row.set(year, (row.get(year) ?? 0) + 1)
      }
    }
    return result
  }, [questions])

  const topicsBySubject = useMemo(() => {
    const result = new Map(subjects.map((subject) => [subject, []]))
    for (const subject of catalog ?? []) {
      const topics = result.get(majorSubjects.get(subject.label))
      if (topics) topics.push(...subject.topics.filter((topic) => counts.has(topic.id)))
    }
    return result
  }, [catalog, subjects, majorSubjects, counts])

  return (
    <section className="pyq__analysis" aria-labelledby="pyq-analysis-title">
      <h2 id="pyq-analysis-title">Analysis</h2>
      <div className="pyq__analysis-panel">
        <div className="pyq__analysis-scroll" tabIndex={0} role="region" aria-label="Question counts by year">
          <table aria-label="Subjects, topics, and sub-topics by year">
            <thead>
              <tr>
                <th scope="col">Subject / topic</th>
                {years.map((year) => <th key={year} scope="col">{year}</th>)}
              </tr>
            </thead>
            <tbody>
              {subjects.map((subject) => {
                const topics = topicsBySubject.get(subject)
                const isOpen = Boolean(expanded[subject])
                const selection = { subjects: [subject] }
                return (
                  <Fragment key={subject}>
                    <tr className="pyq__analysis-subject">
                      <th scope="row">
                        {topics.length ? (
                          <button type="button" aria-expanded={isOpen} onClick={() => setExpanded((current) => ({
                            ...current, [subject]: !current[subject],
                          }))}>
                            <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span> {subject}
                          </button>
                        ) : subject}
                      </th>
                      <YearCounts years={years} counts={counts.get(subject)} label={subject}
                        selection={selection} questionUrl={questionUrl} />
                    </tr>
                    {isOpen && topics.map((topic) => (
                      <Fragment key={topic.id}>
                        <AnalysisRow label={topic.label} years={years} counts={counts.get(topic.id)}
                          selection={{ ...selection, topic: topic.id }} questionUrl={questionUrl} />
                        {topic.microTopics.filter((micro) => counts.has(micro.id)).map((micro) => (
                          <AnalysisRow key={micro.id} label={micro.label} years={years} counts={counts.get(micro.id)}
                            selection={{ ...selection, topic: topic.id, microTopic: micro.id }} questionUrl={questionUrl} subtopic />
                        ))}
                      </Fragment>
                    ))}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function AnalysisRow({ label, years, counts, selection, questionUrl, subtopic }) {
  return (
    <tr className={subtopic ? 'pyq__analysis-micro' : 'pyq__analysis-topic'}>
      <th scope="row"><Link to={questionUrl(selection)}>{label}</Link></th>
      <YearCounts years={years} counts={counts} label={label} selection={selection} questionUrl={questionUrl} />
    </tr>
  )
}

function YearCounts({ years, counts, label, selection, questionUrl }) {
  return years.map((year) => {
    const count = counts?.get(year) ?? 0
    return (
      <td key={year}>
        {count ? (
          <Link to={questionUrl({ ...selection, years: [year] })}
            aria-label={`${year} ${label}: ${count} ${count === 1 ? 'question' : 'questions'}`}>{count}</Link>
        ) : '—'}
      </td>
    )
  })
}
