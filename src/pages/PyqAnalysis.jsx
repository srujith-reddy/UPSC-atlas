import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

export default function PyqAnalysis({ questions, years, subjects, questionUrl }) {
  const [topicYear, setTopicYear] = useState('')
  const [topicSubject, setTopicSubject] = useState('')

  const yearCounts = useMemo(() => {
    const counts = new Map(years.map((year) => [year, new Map()]))
    for (const question of questions) {
      const row = counts.get(question.year)
      row.set(question.majorSubject, (row.get(question.majorSubject) ?? 0) + 1)
    }
    return counts
  }, [questions, years])

  const topicCounts = useMemo(() => {
    const counts = new Map()
    for (const question of questions) {
      if (!question.topicId || (topicYear && question.year !== Number(topicYear)) ||
        (topicSubject && question.majorSubject !== topicSubject)) continue
      const row = counts.get(question.topicId) ?? {
        id: question.topicId, label: question.parentTopic, subject: question.subject, count: 0,
      }
      row.count += 1
      counts.set(row.id, row)
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  }, [questions, topicYear, topicSubject])

  return (
    <section className="pyq__analysis" aria-labelledby="pyq-analysis-title">
      <h2 id="pyq-analysis-title">Analysis</h2>
      <section className="pyq__analysis-panel" aria-labelledby="pyq-year-analysis-title">
        <h3 id="pyq-year-analysis-title">Subjects by year</h3>
        <div className="pyq__analysis-scroll" tabIndex={0} role="region" aria-label="Year-by-subject question counts">
          <table>
            <thead>
              <tr>
                <th scope="col">Year</th>
                {subjects.map((subject) => <th key={subject} scope="col">{subject}</th>)}
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {years.map((year) => {
                const counts = yearCounts.get(year)
                const total = [...counts.values()].reduce((sum, count) => sum + count, 0)
                return (
                  <tr key={year}>
                    <th scope="row">{year}</th>
                    {subjects.map((subject) => {
                      const count = counts.get(subject) ?? 0
                      return (
                        <td key={subject}>
                          {count > 0 ? (
                            <Link to={questionUrl({ years: [year], subjects: [subject] })} aria-label={`${year} ${subject}: ${count} questions`}>
                              {count}
                            </Link>
                          ) : '—'}
                        </td>
                      )
                    })}
                    <td><Link to={questionUrl({ years: [year] })} aria-label={`${year}: ${total} questions`}>{total}</Link></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pyq__analysis-panel" aria-labelledby="pyq-topic-analysis-title">
        <h3 id="pyq-topic-analysis-title">Topics by question count</h3>
        <div className="pyq__topic-filters">
          <label>
            Analysis year
            <select value={topicYear} onChange={(event) => setTopicYear(event.target.value)}>
              <option value="">All years</option>
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
          <label>
            Analysis subject
            <select value={topicSubject} onChange={(event) => setTopicSubject(event.target.value)}>
              <option value="">All subjects</option>
              {subjects.map((subject) => <option key={subject}>{subject}</option>)}
            </select>
          </label>
        </div>
        {topicCounts.length ? (
          <ul className="pyq__topic-counts">
            {topicCounts.map((topic) => (
              <li key={topic.id}>
                <Link to={questionUrl({ years: topicYear ? [topicYear] : [], topic: topic.id })}>
                  <span>{topic.label}<small>{topic.subject}</small></span>
                  <span>{topic.count} {topic.count === 1 ? 'question' : 'questions'} <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="empty">No tagged topics for this selection.</p>}
      </section>
    </section>
  )
}
