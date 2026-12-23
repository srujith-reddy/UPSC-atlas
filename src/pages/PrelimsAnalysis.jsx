import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { pyqQuestionLink } from '../pyqLinks.js'
import Spinner from '../Spinner.jsx'
import './prelims-analysis.css'

// ---------- labels and colours ----------
const NATURE = [
  { id: 'S', label: 'Static', color: 'var(--pa-s1)', hint: 'Textbook knowledge that would be asked in any year' },
  { id: 'D', label: 'Static + news hook', color: 'var(--pa-s3)', hint: 'A static concept, picked because it was in the news' },
  { id: 'C', label: 'Current affairs', color: 'var(--pa-s2)', hint: 'Answerable only from the news of the last year or two' },
]
const FORMATS = [
  { id: 'direct', label: 'Direct question', color: 'var(--pa-s1)' },
  { id: 'multi', label: 'Statements (1, 2, 3…)', color: 'var(--pa-s2)' },
  { id: 'pairs', label: 'Pairs and match lists', color: 'var(--pa-s3)', also: ['match'] },
  { id: 'howmany', label: '“How many” of the above', color: 'var(--pa-s4)' },
  { id: 'statement12', label: 'Statement I / Statement II', color: 'var(--pa-s5)' },
]
const DEPTH = [
  { id: '1', label: 'NCERT level', color: 'var(--pa-o1)' },
  { id: '2', label: 'Standard books', color: 'var(--pa-o2)' },
  { id: '3', label: 'Specialist / niche', color: 'var(--pa-o3)' },
]
const SKILL = [
  { id: 'R', label: 'Recall a fact', color: 'var(--pa-s1)' },
  { id: 'U', label: 'Understand a concept', color: 'var(--pa-s2)' },
  { id: 'A', label: 'Apply or reason', color: 'var(--pa-s3)' },
]
const SCOPE = [
  { id: 'I', label: 'India', color: 'var(--pa-s1)' },
  { id: 'B', label: 'India and the world', color: 'var(--pa-s2)' },
  { id: 'W', label: 'World', color: 'var(--pa-s3)' },
]
const HOOKS = {
  scitech: 'Science and tech', economy: 'Economy and finance', org: 'Organisations', scheme: 'Schemes and missions',
  place: 'Places in the news', law: 'Laws and judgments', event: 'Summits and events', report: 'Reports and indices',
  species: 'Species in the news', award: 'Awards and people', other: 'Other news',
}
const CSAT_GROUPS = [
  { id: 'comp', label: 'Comprehension', color: 'var(--pa-s1)', subjects: ['Comprehension'] },
  { id: 'reason', label: 'Reasoning and decision-making', color: 'var(--pa-s2)', subjects: ['Logical Reasoning and Analytical Ability', 'General Mental Ability', 'Decision-Making and Problem-Solving'] },
  { id: 'num', label: 'Maths and numeracy', color: 'var(--pa-s3)', subjects: ['Basic Numeracy', 'Arithmetic', 'Time and Distance & Time and Work', 'Geometry & Mensuration', 'Permutation, Combination & Probability'] },
  { id: 'di', label: 'Data interpretation', color: 'var(--pa-s4)', subjects: ['Data Interpretation'] },
]

// what the numbers say about each subject, and what to do about it (written from the data on this page)
const NOTES = {
  'gs/environment': {
    say: 'Still the largest block of the paper, but shrinking: about 20 questions a paper in 2011–15, about 13 since 2021, and just 8 in 2026.',
    do: ['Species in the news: habitat, IUCN status, behaviour and what makes them unusual', 'Air and water pollution: pollutants, sources, standards (air pollution came up in 12 different years)', 'Climate conventions, carbon markets, carbon credits and REDD+', 'Environmental bodies and Indian laws; protected areas and ecology basics have nearly vanished since 2021'],
  },
  'gs/economics': {
    say: 'The steadiest big subject at about 14 questions a paper. Money and banking is the core every year; financial markets went from 1 question in 2011–15 to 20 since 2021.',
    do: ['Bonds, government securities, money-market instruments, SEBI and mutual funds', 'RBI tools, banking regulation, inflation measures and digital payments (UPI, CBDC, tokenisation)', 'Deficits, public debt and taxation terms', 'Ports, logistics and industry in the news; balance of payments and FDI have not come since 2020'],
  },
  'gs/polity': {
    say: 'The most static subject: almost every question is from the Constitution and how institutions work. Its count swings a lot — 22 in 2017, 6 in 2026.',
    do: ['Parliament: money bills, motions, sessions, committees and the presiding officers', 'President, Governor and Centre–State relations', 'Fifth and Sixth Schedules and special provisions', 'Features and making of the Constitution; read the bare text, not just summaries'],
  },
  'gs/science-tech': {
    say: 'Rising (about 11 a paper in 2011–15, nearly 14 since 2021) and the most news-driven subject after IR. School physics has almost disappeared; technology in the news has replaced it.',
    do: ['Defence platforms and missiles (1 question in 2011–15, 18 since 2021)', 'AI, quantum, blockchain, LLMs and semiconductors', 'Batteries, EVs, green hydrogen and nuclear energy', 'Biotechnology, gene editing and vaccines, asked in 10 different years'],
  },
  'gs/geography': {
    say: 'Fell to about 6 a paper in 2016–20, then came back strongly (18 in 2024). The comeback is in physical geography and world places.',
    do: ['Climatology: insolation, heat budget, pressure belts, winds and clouds', 'Geomorphology: plates, volcanoes, rocks (0 in 2016–20, 9 since 2021)', 'World map: straits, seas, canals, lakes and countries in the news', 'Minerals, especially critical minerals'],
  },
  'gs/international-relations': {
    say: 'More than doubled after 2015 (about 4 a paper to about 8–9). Almost none of it is static: every question has a news hook.',
    do: ['UN bodies and other international organisations: members, mandates, headquarters', 'Trade agreements and groupings; IMF, World Bank and development banks', 'West Asia and Africa in the news, on the map', 'India’s neighbourhood groupings: BIMSTEC, ASEAN, SCO'],
  },
  'gs/modern-history': {
    say: 'Slowly falling, from about 8 a paper to about 5 since 2021, and almost entirely static.',
    do: ['Gandhian phase: satyagrahas, Non-Cooperation, Civil Disobedience', 'Constitutional development: 1909, 1919 and 1935 Acts, Cripps and Cabinet Mission', 'Land revenue systems and colonial economy', 'Socio-religious reformers and their organisations'],
  },
  'gs/ancient-history': {
    say: 'Rising: about 3 a paper until 2020, over 5 since 2021, and 8 in 2026. Entirely static.',
    do: ['Jainism and Buddhism: teachings, councils, texts and sites', 'Sangam age and early Tamil kingdoms (0 questions before 2021, 5 since)', 'Vedic literature and society', 'Trade, ports, coinage and Harappan crafts'],
  },
  'gs/medieval-history': {
    say: 'Small but steady at 2–3 a paper, mostly specialist detail.',
    do: ['Delhi Sultanate rulers and administration', 'Cholas and southern kingdoms; Vijayanagara and Bahmani', 'Bhakti and Sufi saints'],
  },
  'gs/art-culture': {
    say: 'About 3–5 a paper with big swings (12 in 2014). Questions are often specialist.',
    do: ['Temple architecture: Nagara, Dravida, Vesara', 'Music and instruments; stupas and Buddhist art', 'UNESCO heritage listings in the news'],
  },
  'gs/governance': {
    say: 'Peaked in 2016–20 (about 8 a paper, mostly schemes) and has halved since.',
    do: ['Flagship schemes in health, farming and skills: objective and nodal ministry', 'Which ministry handles what (allocation of business)', 'Statutory and regulatory bodies'],
  },
  'gs/agriculture': {
    say: 'Fading: about 5 a paper until 2020, under 3 since 2021, and none in 2026. MSP and procurement have not come since 2020.',
    do: ['Seeds, crop varieties and GM crops', 'Organic and sustainable farming practices', 'Plantation and cash crops'],
  },
  'gs/misc': {
    say: 'New since 2021: sports, awards and a few ethics questions, mostly pure current affairs.',
    do: ['Major awards and their 2025–26 winners', 'Big sporting events and records'],
  },
}

// the subject names the PYQ questions page filters by
const PYQ_SUBJECT = {
  'gs/ancient-history': 'Ancient History', 'gs/medieval-history': 'Medieval History', 'gs/modern-history': 'Modern History',
  'gs/art-culture': 'Art & Culture', 'gs/polity': 'Polity & Governance', 'gs/governance': 'Polity & Governance',
  'gs/geography': 'Geography', 'gs/economics': 'Economy & Agriculture', 'gs/agriculture': 'Economy & Agriculture',
  'gs/environment': 'Environment', 'gs/science-tech': 'Science & Technology', 'gs/international-relations': 'International Relations',
  'gs/misc': 'Miscellaneous',
}

// ---------- small helpers ----------
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0)
const sum = (obj = {}) => Object.values(obj).reduce((a, b) => a + b, 0)
const per = (n, papers) => (papers ? n / papers : 0)
const fmt1 = (x) => (Math.round(x * 10) / 10).toString()
const papersIn = (p) => p.to - p.from + 1
const formatCount = (fmtObj, f) => (fmtObj?.[f.id] ?? 0) + (f.also ?? []).reduce((s, k) => s + (fmtObj?.[k] ?? 0), 0)

function useTip() {
  const [tip, setTip] = useState(null)
  const bind = (content) => ({
    onMouseMove: (e) => setTip({ x: e.clientX, y: e.clientY, content }),
    onMouseLeave: () => setTip(null),
    onFocus: (e) => { const r = e.currentTarget.getBoundingClientRect(); setTip({ x: r.left + r.width / 2, y: r.top, content }) },
    onBlur: () => setTip(null),
    tabIndex: 0,
  })
  const node = tip && (
    <div className="pa__tip" role="tooltip" style={{ left: Math.min(tip.x + 14, window.innerWidth - 290), top: tip.y + 16 }}>{tip.content}</div>
  )
  return [bind, node]
}

function Legend({ series }) {
  return (
    <ul className="pa__legend">
      {series.map((s) => <li key={s.id}><i style={{ background: s.color }} aria-hidden="true" />{s.label}</li>)}
    </ul>
  )
}

function TipRows({ title, rows, total }) {
  return (
    <>
      <b>{title}</b>
      {rows.map((r) => (
        <div className="pa__tip-row" key={r.label}>{r.color && <i style={{ background: r.color }} />}{r.label}: {r.value}{total ? ` (${pct(r.value, total)}%)` : ''}</div>
      ))}
    </>
  )
}

// 100% stacked columns, one per year
function StackCols({ rows, series, tipBind, unit = 'questions' }) {
  return (
    <>
      <Legend series={series} />
      <div className="pa__cols" role="img" aria-label={`Share of ${series.map((s) => s.label).join(', ')} by year`}>
        {rows.map((r) => {
          const total = series.reduce((s, x) => s + (r.values[x.id] ?? 0), 0)
          return (
            <div className="pa__col" key={r.key} {...tipBind(<TipRows title={`${r.label}${r.sub ? ` · ${r.sub}` : ''}`} total={total} rows={series.map((s) => ({ label: s.label, value: r.values[s.id] ?? 0, color: s.color }))} />)} aria-label={`${r.label}: ${series.map((s) => `${s.label} ${r.values[s.id] ?? 0}`).join(', ')}`}>
              {series.map((s) => (r.values[s.id] ? <div key={s.id} className="pa__col-seg" style={{ flexGrow: r.values[s.id], flexBasis: 0, background: s.color }} /> : null))}
            </div>
          )
        })}
      </div>
      <div className="pa__xaxis" aria-hidden="true">{rows.map((r) => <span key={r.key}>{r.short ?? r.label}</span>)}</div>
      <DataTable caption={`Counts of ${unit}`} head={['', ...series.map((s) => s.label)]} rows={rows.map((r) => [r.label, ...series.map((s) => r.values[s.id] ?? 0)])} />
    </>
  )
}

// 100% stacked horizontal bars, one per row, labelled
function StackRows({ rows, series, tipBind }) {
  return (
    <>
      <Legend series={series} />
      <div className="pa__bars">
        {rows.map((r) => {
          const total = series.reduce((s, x) => s + (r.values[x.id] ?? 0), 0)
          return (
            <div className="pa__bar" key={r.key} {...tipBind(<TipRows title={r.label} total={total} rows={series.map((s) => ({ label: s.label, value: r.values[s.id] ?? 0, color: s.color }))} />)} aria-label={`${r.label}: ${series.map((s) => `${s.label} ${r.values[s.id] ?? 0}`).join(', ')}`}>
              <span className="pa__bar-label">{r.label}</span>
              <span className="pa__bar-track pa__stackrow">
                {series.map((s) => (r.values[s.id] ? <i key={s.id} style={{ flexGrow: r.values[s.id], background: s.color }} /> : null))}
              </span>
              <span className="pa__bar-value">{r.value}</span>
            </div>
          )
        })}
      </div>
      <DataTable caption="Counts" head={['', ...series.map((s) => s.label)]} rows={rows.map((r) => [r.label, ...series.map((s) => r.values[s.id] ?? 0)])} />
    </>
  )
}

function DataTable({ caption, head, rows }) {
  return (
    <details className="pa__data">
      <summary>Show the numbers as a table</summary>
      <div className="pa__table-wrap">
        <table className="pa__table">
          <caption className="sr-only">{caption}</caption>
          <thead><tr>{head.map((h, i) => <th key={i} className={i ? 'num' : ''}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j ? 'num' : ''}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  )
}

function Bars({ items, max, tipBind, color = 'var(--pa-s1)', suffix = '', className = '' }) {
  const top = max ?? Math.max(...items.map((i) => i.value), 1)
  return (
    <div className={`pa__bars ${className}`}>
      {items.map((i) => (
        <div className="pa__bar" key={i.key ?? i.label} {...(tipBind ? tipBind(i.tip ?? <b>{i.label}: {i.value}</b>) : {})}>
          <span className="pa__bar-label" title={i.label}>{i.label}</span>
          <span className="pa__bar-track"><span className="pa__bar-fill" style={{ display: 'block', width: `${(i.value / top) * 100}%`, background: i.color ?? color }} /></span>
          <span className="pa__bar-value">{i.display ?? i.value}{suffix}</span>
        </div>
      ))}
    </div>
  )
}

// heatmap: subjects x years
function Heatmap({ subjects, years, tipBind }) {
  const max = Math.max(...subjects.flatMap((s) => years.map((y) => s.byYear[y] ?? 0)), 1)
  const step = (v) => (v ? Math.min(7, Math.max(1, Math.ceil((v / max) * 7))) : 0)
  return (
    <div className="pa__heat-wrap">
      <table className="pa__heat">
        <caption className="sr-only">Questions per subject per year, 2011 to 2026</caption>
        <thead>
          <tr><th aria-hidden="true" />{years.map((y) => <th key={y} scope="col">{String(y).slice(2)}</th>)}<th scope="col">Total</th></tr>
        </thead>
        <tbody>
          {subjects.map((s) => (
            <tr key={s.id}>
              <th scope="row">{s.label}</th>
              {years.map((y) => {
                const v = s.byYear[y] ?? 0
                const k = step(v)
                return (
                  <td key={y} className={k >= 5 ? 'is-hi' : ''} style={{ background: k ? `var(--pa-q${k})` : 'var(--pa-cell-0)' }} {...tipBind(<><b>{s.label}, {y}</b>{v} of 100 questions</>)} aria-label={`${s.label} ${y}: ${v}`}>
                    {v || ''}
                  </td>
                )
              })}
              <td className="pa__heat-total">{s.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Dumbbell({ rows, max, from, to, tipBind, unit = '' }) {
  return (
    <>
      <Legend series={[{ id: 'a', label: from, color: 'var(--pa-s1)' }, { id: 'b', label: to, color: 'var(--pa-s2)' }]} />
      <div className="pa__dumb">
        {rows.map((r) => {
          const lo = Math.min(r.a, r.b), hi = Math.max(r.a, r.b)
          const d = r.b - r.a
          return (
            <div className="pa__dumb-row" key={r.id} {...tipBind(<><b>{r.label}</b>{from}: {fmt1(r.a)}{unit ? '%' : ''}<br />{to}: {fmt1(r.b)}{unit ? '%' : ''}</>)} aria-label={`${r.label}: ${fmt1(r.a)} to ${fmt1(r.b)}`}>
              <span className="pa__bar-label">{r.label}</span>
              <span className="pa__dumb-track">
                <span className="pa__dumb-link" style={{ left: `${(lo / max) * 100}%`, width: `${((hi - lo) / max) * 100}%` }} />
                <span className="pa__dumb-dot" style={{ left: `${(r.a / max) * 100}%`, background: 'var(--pa-s1)' }} />
                <span className="pa__dumb-dot" style={{ left: `${(r.b / max) * 100}%`, background: 'var(--pa-s2)' }} />
              </span>
              <span className={`pa__delta ${d > 0.4 ? 'is-up' : d < -0.4 ? 'is-down' : ''}`}>{d > 0 ? '+' : d < 0 ? '−' : ''}{fmt1(Math.abs(d))}{unit}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Spark({ values, years, max, avg, tipBind, label }) {
  const W = 220, H = 70, pad = 4
  const x = (i) => pad + (i / (values.length - 1)) * (W - pad * 2)
  const y = (v) => H - pad - (v / max) * (H - pad * 2)
  const path = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
  const area = `${path}L${x(values.length - 1)},${H - pad}L${x(0)},${H - pad}Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${label}: ${values.join(', ')} questions a year from ${years[0]} to ${years.at(-1)}`}>
      <line className="pa__gridline" x1={pad} x2={W - pad} y1={y(avg)} y2={y(avg)} strokeDasharray="3 3" />
      <path className="pa__area" d={area} />
      <path className="pa__line" d={path} vectorEffect="non-scaling-stroke" />
      {values.map((v, i) => (
        <rect key={i} x={x(i) - (W / values.length) / 2} y={0} width={W / values.length} height={H} fill="transparent" {...tipBind(<><b>{label}, {years[i]}</b>{v} questions</>)} />
      ))}
    </svg>
  )
}

function CutoffChart({ data, tipBind }) {
  const W = 640, H = 230, L = 40, R = 16, T = 18, B = 28
  const lo = 60, hi = 125
  const x = (i) => L + (i / (data.length - 1)) * (W - L - R)
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B)
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.general)}`).join('')
  const maxI = data.reduce((m, d, i) => (d.general > data[m].general ? i : m), 0)
  const minI = data.reduce((m, d, i) => (d.general < data[m].general ? i : m), 0)
  return (
    <div className="pa__chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`General category Prelims cut-off out of 200: ${data.map((d) => `${d.year} ${d.general}`).join(', ')}`}>
        {[60, 80, 100, 120].map((g) => (
          <g key={g}>
            <line className="pa__gridline" x1={L} x2={W - R} y1={y(g)} y2={y(g)} />
            <text className="pa__axis-text" x={L - 8} y={y(g) + 3} textAnchor="end">{g}</text>
          </g>
        ))}
        {data.map((d, i) => <text key={d.year} className="pa__axis-text" x={x(i)} y={H - 8} textAnchor="middle">{d.year}</text>)}
        <path className="pa__line" d={path} />
        {data.map((d, i) => <circle key={d.year} className="pa__dot" cx={x(i)} cy={y(d.general)} r={4.5} />)}
        {[maxI, minI, data.length - 1].map((i) => (
          <text key={i} className="pa__axis-text" style={{ fill: 'var(--text-2)', fontSize: 11 }} x={x(i)} y={y(data[i].general) - 10} textAnchor="middle">{data[i].general}</text>
        ))}
        {data.map((d, i) => (
          <rect key={`h${d.year}`} className="pa__hit" x={x(i) - (W - L - R) / (data.length - 1) / 2} y={T} width={(W - L - R) / (data.length - 1)} height={H - T - B} {...tipBind(<><b>{d.year}</b>General cut-off: {d.general} / 200</>)} />
        ))}
      </svg>
    </div>
  )
}

function YearStrip({ byYear, years }) {
  return (
    <span className="pa__strip" aria-hidden="true">
      {years.map((y) => {
        const v = byYear[y] ?? 0
        return <i key={y} title={`${y}: ${v}`} style={v ? { background: `var(--pa-q${Math.min(7, 2 + v * 2)})` } : undefined} />
      })}
    </span>
  )
}

function NatureSplit({ n }) {
  const total = sum(n)
  return (
    <span className="pa__split" title={NATURE.map((s) => `${s.label}: ${n?.[s.id] ?? 0}`).join(' · ')}>
      {NATURE.map((s) => (n?.[s.id] ? <i key={s.id} style={{ flexGrow: n[s.id], background: s.color }} /> : null))}
      {!total && <i style={{ flexGrow: 1, background: 'var(--pa-cell-0)' }} />}
    </span>
  )
}

function microStatus(m) {
  const restRate = (m.total - m.recent5) / 11
  if (m.recent5 >= 3 && m.recent5 / 5 >= 1.5 * restRate) return { id: 'hot', label: 'Rising' }
  if (m.yearsAsked >= 4 && m.last <= 2022) return { id: 'due', label: 'Quiet since ' + m.last }
  if (m.yearsAsked >= 6) return { id: 'steady', label: 'Regular' }
  return null
}

// ---------- subject deep dive ----------
// One subject at a time: how big it is now vs 2011–15, which topics grew or shrank, how its questions are framed,
// how deep they go, what news feeds it and the latest questions from each of its big topics.
function SubjectDeepDive({ s, all, periods, years, tipBind }) {
  const [p1, , p3] = periods
  const P1 = s.periods.p1, P3 = s.periods.p3
  const per1 = per(s.byPeriod.p1, papersIn(p1)), per3 = per(s.byPeriod.p3, papersIn(p3))
  const rankIn = (pid) => [...all].sort((a, b) => b.byPeriod[pid] - a.byPeriod[pid]).findIndex((x) => x.id === s.id) + 1
  const r1 = rankIn('p1'), r3 = rankIn('p3')
  const share = (o, keys) => pct(keys.reduce((t, k) => t + (o?.[k] ?? 0), 0), sum(o))
  const news1 = share(P1.n, ['D', 'C']), news3 = share(P3.n, ['D', 'C'])
  const niche1 = share(P1.d, ['3']), niche3 = share(P3.d, ['3'])
  const think1 = share(P1.k, ['U', 'A']), think3 = share(P3.k, ['U', 'A'])
  const values = years.map((y) => s.byYear[y] ?? 0)
  const avg = sum(s.byYear) / years.length
  const hi = years[values.indexOf(Math.max(...values))], lo = years[values.indexOf(Math.min(...values))]
  // topics as questions a paper, 2011–15 vs since 2021
  const topicRows = s.topics.filter((t) => !/: other$|^Unclassified/.test(t.label)).slice(0, 10).map((t) => ({
    id: t.id, label: t.label, a: per(t.byPeriod.p1, papersIn(p1)), b: per(t.byPeriod.p3, papersIn(p3)),
  }))
  const maxTopic = Math.max(...topicRows.flatMap((r) => [r.a, r.b]), 1)
  const moved = [...topicRows].sort((a, b) => (b.b - b.a) - (a.b - a.a))
  const up = moved[0], down = moved.at(-1)
  const fmtTop = FORMATS.map((f) => ({ f, c: formatCount(P3.format, f) })).sort((a, b) => b.c - a.c)[0]
  const hooks = Object.entries(s.hook ?? {}).filter(([k]) => HOOKS[k] && k !== 'other').sort((a, b) => b[1] - a[1])
  const byLabel = new Map(s.topics.map((t) => [t.id, t.label]))
  const arrow = (a, b, unit = '') => `${a}${unit} → ${b}${unit}`
  const rowsByPeriod = (key, series) => periods.map((p) => ({ key: p.id, label: p.label, value: s.periods[p.id].total, values: Object.fromEntries(series.map((x) => [x.id, key === 'format' ? formatCount(s.periods[p.id].format, x) : s.periods[p.id][key]?.[x.id] ?? 0])) }))

  return (
    <>
      <div className="pa__tiles">
        <div className="pa__tile"><b>{fmt1(per3)}</b><span>questions a paper since 2021 ({fmt1(per1)} in {p1.label}); {r3 === r1 ? `still no. ${r3}` : `no. ${r1} → no. ${r3}`} of {all.length} subjects</span></div>
        <div className="pa__tile"><b>{news3}%</b><span>came from the news since 2021 ({news1}% in {p1.label})</span></div>
        <div className="pa__tile"><b>{niche3}%</b><span>needed specialist or niche knowledge since 2021 ({niche1}% in {p1.label})</span></div>
        <div className="pa__tile"><b>{think3}%</b><span>test understanding or reasoning, not just recall ({think1}% in {p1.label})</span></div>
      </div>
      <ul className="pa__insights">
        <li><b>Year to year:</b> {fmt1(avg)} questions a paper on average; most in {hi} ({s.byYear[hi]}), fewest in {lo} ({s.byYear[lo]}).</li>
        {up && up.b - up.a > 0.2 && <li><b>Growing:</b> {up.label}, {arrow(fmt1(up.a), fmt1(up.b))} questions a paper.</li>}
        {down && down.b - down.a < -0.2 && <li><b>Shrinking:</b> {down.label}, {arrow(fmt1(down.a), fmt1(down.b))} questions a paper.</li>}
        {fmtTop?.c > 0 && <li><b>Usual format since 2021:</b> {fmtTop.f.label.toLowerCase()} ({pct(fmtTop.c, P3.total)}% of its questions).</li>}
        {hooks[0] && <li><b>When it comes from the news,</b> the hook is most often {HOOKS[hooks[0][0]].toLowerCase()} ({hooks[0][1]} questions since 2011){hooks[1] ? `, then ${HOOKS[hooks[1][0]].toLowerCase()} (${hooks[1][1]})` : ''}.</li>}
      </ul>

      <div className="pa__grid2">
        <div className="pa__card">
          <h3>Questions each year, 2011–2026</h3>
          <p className="pa__note">Dashed line: the 16-paper average ({fmt1(avg)})</p>
          <div className="pa__spark pa__spark--wide"><Spark values={values} years={years} max={Math.max(...values, 1)} avg={avg} tipBind={tipBind} label={s.label} /></div>
          <div className="pa__xaxis" aria-hidden="true">{years.filter((_, i) => i % 3 === 0).map((y) => <span key={y}>{y}</span>)}</div>
          <DataTable caption={`${s.label} questions per year`} head={['Year', 'Questions']} rows={years.map((y) => [y, s.byYear[y] ?? 0])} />
        </div>
        <div className="pa__card">
          <h3>Topics, then and now</h3>
          <p className="pa__note">Questions a paper: {p1.label} vs {p3.label}</p>
          <Dumbbell rows={topicRows} max={maxTopic} from={p1.label} to={p3.label} tipBind={tipBind} />
          <DataTable caption={`${s.label} topics per paper`} head={['Topic', p1.label, p3.label]} rows={topicRows.map((r) => [r.label, fmt1(r.a), fmt1(r.b)])} />
        </div>
      </div>

      <div className="pa__grid3">
        <div className="pa__card">
          <h3>How it is asked</h3>
          <StackRows tipBind={tipBind} series={FORMATS} rows={rowsByPeriod('format', FORMATS)} />
        </div>
        <div className="pa__card">
          <h3>How deep it goes</h3>
          <StackRows tipBind={tipBind} series={DEPTH} rows={rowsByPeriod('d', DEPTH)} />
        </div>
        <div className="pa__card">
          <h3>Static or from the news</h3>
          <StackRows tipBind={tipBind} series={NATURE} rows={rowsByPeriod('n', NATURE)} />
        </div>
      </div>

      <div className="pa__card">
        <h3>Latest questions from each big topic</h3>
        <p className="pa__note">The three most recent PYQs from each of the subject’s largest topics. Open one to attempt it.</p>
        <div className="pa__dd-samples">
          {s.samples.filter((g) => g.qs.length && !/: other$|^Unclassified/.test(byLabel.get(g.topic) ?? '')).map((g) => (
            <div className="pa__dd-topic" key={g.topic}>
              <h4>{byLabel.get(g.topic)}</h4>
              <ul>
                {g.qs.map((q) => (
                  <li key={q.id}>
                    <Link to={pyqQuestionLink(q.id, 'gs')}>
                      <span className="pa__tag">{q.year} · Q{q.num}</span>
                      {q.micro && <span className="pa__muted"> {q.micro}</span>}
                      <span className="pa__dd-q">{q.text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ---------- page ----------
export default function PrelimsAnalysis() {
  const [d, setD] = useState(null)
  const [error, setError] = useState(false)
  const [subject, setSubject] = useState('gs/environment')
  const [hook, setHook] = useState('scitech')
  const [tipBind, tipNode] = useTip()
  useEffect(() => {
    fetch('/data/pyq/prelims-analysis.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setError(true))
  }, [])

  const calc = useMemo(() => {
    if (!d) return null
    const [p1, p2, p3] = d.periods
    const subj = d.subjects.filter((s) => s.id !== 'gs/misc')
    const share = (o, k) => pct(o.n?.[k] ?? 0, sum(o.n))
    const news = (o) => pct((o.n?.D ?? 0) + (o.n?.C ?? 0), sum(o.n))
    const fmtYear = (y) => d.yearly.find((r) => r.year === y)
    const topMicro = d.subjects.flatMap((s) => s.topics.flatMap((t) => t.micro.map((m) => ({ ...m, subject: s.label, topic: t.label }))))
      .filter((m) => !/: other$|^Unclassified/.test(m.label)).sort((a, b) => b.total - a.total || b.yearsAsked - a.yearsAsked)
    const rising = [...topMicro].filter((m) => microStatus(m)?.id === 'hot').sort((a, b) => b.recent5 - a.recent5).slice(0, 14)
    const quiet = [...topMicro].filter((m) => microStatus(m)?.id === 'due').sort((a, b) => b.total - a.total).slice(0, 14)
    return { p1, p2, p3, subj, share, news, fmtYear, topMicro, rising, quiet }
  }, [d])

  if (error) return <div className="page"><p className="empty">The analysis could not be loaded. Reload to try again.</p></div>
  if (!d) return <div className="page"><Spinner label="Loading the analysis…" /></div>

  const { p1, p2, p3, subj, share, news, fmtYear, topMicro, rising, quiet } = calc
  const o = d.overall
  const years = d.years
  const bp = d.byPeriod
  const lead = d.subjects[0]
  const curSubject = d.subjects.find((s) => s.id === subject) ?? d.subjects[0]
  const depthShare = (p) => pct(bp[p.id].d['3'] ?? 0, sum(bp[p.id].d))
  const firstHowMany = d.yearly.find((y) => (y.format.howmany ?? 0) > 0)?.year
  const peakHowMany = d.yearly.reduce((m, y) => ((y.format.howmany ?? 0) > (m.format.howmany ?? 0) ? y : m), d.yearly[0])
  const last = d.yearly.at(-1)

  const TOC = [
    ['overview', 'Overview'], ['weightage', 'Subject weightage'], ['shift', 'What changed'], ['nature', 'Static vs current'],
    ['news', 'What the news hooks are'], ['style', 'How questions are asked'], ['deep', 'Subject deep dives'], ['micro', 'Micro-topics'], ['repeat', 'Most repeated'],
    ['trend', 'Rising and quiet'], ['focus', 'Where to focus'], ['outlook', 'Where it’s heading'], ['csat', 'CSAT'], ['cutoff', 'Cut-offs'], ['method', 'How this was made'],
  ]

  return (
    <div className="page pa">
      <section className="hero hero--sm">
        <p className="eyebrow">Prelims · PYQ analysis</p>
        <h1 className="display">What UPSC Prelims actually asks <span className="muted">2011–2026</span></h1>
        <p className="lede">Every GS Paper I question of the last 16 papers ({d.totals.recent.toLocaleString('en-IN')} questions), read one by one: subject, micro-topic, whether it is static or current, what news it came from, how deep it goes and how it is framed.</p>
      </section>

      <ul className="pa__toc">{TOC.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>

      {/* ---------------- overview ---------------- */}
      <section className="pa__section" id="overview">
        <div className="pa__tiles">
          <div className="pa__tile"><b>{share(o, 'S')}%</b><span>of questions since 2011 are purely static, from standard books</span></div>
          <div className="pa__tile"><b>{news(o)}%</b><span>came from the news: {share(o, 'D')}% a static concept with a news hook, {share(o, 'C')}% pure current affairs</span></div>
          <div className="pa__tile"><b>{fmt1(lead.total / 16)}</b><span>questions a paper on average from {lead.label}, the largest subject</span></div>
          <div className="pa__tile"><b>{pct(o.d['3'] ?? 0, sum(o.d))}%</b><span>need specialist or niche knowledge beyond the standard books ({depthShare(p1)}% in 2011–15, {depthShare(p3)}% since 2021)</span></div>
        </div>
        <ul className="pa__insights">
          <li><b>Five subjects make up about two thirds of the paper.</b> {d.subjects.slice(0, 5).map((s) => s.label).join(', ')}: {pct(d.subjects.slice(0, 5).reduce((s, x) => s + x.total, 0), d.totals.recent)}% of all questions since 2011.</li>
          <li><b>Current affairs rarely comes alone.</b> For every pure current-affairs question there are about {Math.round((o.n.D ?? 0) / Math.max(1, o.n.C ?? 0))} that test a static concept the news brought up. Reading the news is not enough; you need the concept behind it.</li>
          <li><b>The paper got harder, not just more current.</b> Specialist-level questions went from {depthShare(p1)}% (2011–15) to {depthShare(p3)}% (2021–26), and NCERT-level ones fell from {pct(bp.p1.d['1'] ?? 0, sum(bp.p1.d))}% to {pct(bp.p3.d['1'] ?? 0, sum(bp.p3.d))}%.</li>
          <li><b>The format changed in 2022–25.</b> “How many of the above” questions appeared in {firstHowMany} and peaked at {peakHowMany.format.howmany} in {peakHowMany.year}; Statement I / Statement II pairs arrived in 2023. In 2026 UPSC went back to classic statements ({formatCount(last.format, FORMATS[1])}) and match lists.</li>
        </ul>
      </section>

      {/* ---------------- weightage ---------------- */}
      <section className="pa__section" id="weightage">
        <h2>Subject weightage, year by year</h2>
        <p className="pa__sub">Each paper has 100 questions, so every number is also a percentage. The stronger the colour, the more questions.</p>
        <div className="pa__card">
          <Heatmap subjects={d.subjects} years={years} tipBind={tipBind} />
        </div>
        <div className="pa__card">
            <h3>Average questions per paper, 2011–2026</h3>
            <p className="pa__note">Across all 16 papers</p>
            <Bars items={d.subjects.map((s) => ({ key: s.id, label: s.label, value: s.total / 16, display: fmt1(s.total / 16) }))} tipBind={tipBind} />
          </div>
          <div className="pa__card">
            <h3>Each subject, 2011 → 2026</h3>
            <p className="pa__note">Questions per paper. The dashed line is the subject’s 16-year average; all charts share one scale.</p>
            <div className="pa__multiples">
              {d.subjects.map((s) => {
                const vals = years.map((y) => s.byYear[y] ?? 0)
                return (
                  <div className="pa__mini" key={s.id}>
                    <h4>{s.label}</h4>
                    <p>{Math.min(...vals)}–{Math.max(...vals)} a paper · {vals.at(-1)} in 2026</p>
                    <Spark values={vals} years={years} max={25} avg={s.total / 16} tipBind={tipBind} label={s.label} />
                  </div>
                )
              })}
            </div>
          </div>
      </section>

      {/* ---------------- shift ---------------- */}
      <section className="pa__section" id="shift">
        <h2>What changed: early CSAT era vs the last six papers</h2>
        <p className="pa__sub">Average questions per paper in {p1.label} against {p3.label}. Green numbers grew, red shrank.</p>
        <div className="pa__card">
          <h3>{p1.label} → {p3.label}</h3>
          <p className="pa__note">Questions per paper</p>
          <Dumbbell from={p1.label} to={p3.label} max={22} tipBind={tipBind}
            rows={[...d.subjects].map((s) => ({ id: s.id, label: s.label, a: per(s.byPeriod.p1, papersIn(p1)), b: per(s.byPeriod.p3, papersIn(p3)) })).sort((a, b) => (b.b - b.a) - (a.b - a.a))} />
          <DataTable caption="Questions per paper by period" head={['Subject', p1.label, p2.label, p3.label]}
            rows={d.subjects.map((s) => [s.label, fmt1(per(s.byPeriod.p1, papersIn(p1))), fmt1(per(s.byPeriod.p2, papersIn(p2))), fmt1(per(s.byPeriod.p3, papersIn(p3)))])} />
        </div>
        <div className="pa__card pa__prose">
          <p><b>The big movers.</b> Environment is the story of the CSAT era, at about 16% of the paper since 2011, though it is being trimmed back now. International relations and science and technology have been rising, and geography came back after halving in 2016–20.</p>
          <p><b>The slow ones.</b> Polity and economics hardly move year to year on average, which makes them the safest place to put study hours. History in total ({['gs/ancient-history', 'gs/medieval-history', 'gs/modern-history', 'gs/art-culture'].map((id) => d.subjects.find((s) => s.id === id)?.total ?? 0).reduce((a, b) => a + b, 0)} questions since 2011) is steady, but the mix moved from modern to ancient.</p>
        </div>
      </section>

      {/* ---------------- nature ---------------- */}
      <section className="pa__section" id="nature">
        <h2>Static vs current: which one dominates?</h2>
        <p className="pa__sub">Each question is put in one of three groups. <b>Static</b>: would be asked in any year. <b>Static + news hook</b>: tests a textbook concept, but the topic was chosen because it was in the news. <b>Current affairs</b>: needs news from the last year or two.</p>
        <div className="pa__card">
          <h3>Year by year</h3>
          <p className="pa__note">Share of the 100 questions in each paper</p>
          <StackCols tipBind={tipBind} series={NATURE} rows={d.yearly.map((y) => ({ key: y.year, label: String(y.year), short: `’${String(y.year).slice(2)}`, values: y.n }))} />
        </div>
        <div className="pa__grid2">
          <div className="pa__card">
            <h3>By subject, 2011–2026</h3>
            <p className="pa__note">Sorted from most static to most news-driven; the number is the share from the news</p>
            <StackRows tipBind={tipBind} series={NATURE}
              rows={[...d.subjects].sort((a, b) => news(a) - news(b)).map((s) => ({ key: s.id, label: s.label, value: `${news(s)}%`, values: s.n }))} />
          </div>
          <div className="pa__card">
            <h3>Share from the news, by period</h3>
            <p className="pa__note">% of each subject’s questions that were static + news hook or current affairs</p>
            <div className="pa__table-wrap">
              <table className="pa__table" style={{ minWidth: 0 }}>
                <thead><tr><th>Subject</th>{d.periods.map((p) => <th className="num" key={p.id}>{p.label}</th>)}</tr></thead>
                <tbody>
                  {[...d.subjects].sort((a, b) => news(b) - news(a)).map((s) => (
                    <tr key={s.id}><td>{s.label}</td>{d.periods.map((p) => {
                      const n = s.nByPeriod[p.id]; const t = sum(n)
                      return <td className="num" key={p.id}>{t ? `${news({ n })}%` : '–'}</td>
                    })}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="pa__card pa__prose">
          <p><b>Static still wins, but by less.</b> Static questions were {share(bp.p1, 'S')}% of the paper in {p1.label}, fell to {share(bp.p2, 'S')}% in {p2.label}, and stand at {share(bp.p3, 'S')}% in {p3.label}. Pure current affairs went from {share(bp.p1, 'C')}% to {share(bp.p3, 'C')}%.</p>
          <p><b>Where the news turns into questions.</b> International relations is almost entirely news-driven. Science and technology, environment, governance, agriculture and economics draw roughly half their questions from the news. Polity, history, art and culture stay almost fully static, so they reward early, deep preparation rather than last-minute news reading.</p>
        </div>
      </section>

      {/* ---------------- news hooks ---------------- */}
      <section className="pa__section" id="news">
        <h2>What kind of news becomes a question</h2>
        <p className="pa__sub">For the {(o.n.D ?? 0) + (o.n.C ?? 0)} questions since 2011 that came from the news, what the news item was. Pick a type to see the most recent examples.</p>
        <div className="pa__grid2">
          <div className="pa__card">
            <h3>News hooks, 2011–2026</h3>
            <p className="pa__note">Questions per type of news item</p>
            <Bars tipBind={tipBind} items={Object.entries(o.hook).filter(([k]) => k !== 'none').sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ key: k, label: HOOKS[k] ?? k, value: v, tip: <><b>{HOOKS[k] ?? k}</b>{v} questions · {d.periods.map((p) => `${p.label}: ${bp[p.id].hook[k] ?? 0}`).join(' · ')}</> }))} />
          </div>
          <div className="pa__card">
            <h3>Recent examples</h3>
            <div className="pa__chips" role="tablist" aria-label="Type of news">
              {Object.keys(HOOKS).filter((k) => d.hookExamples[k]?.length).map((k) => (
                <button key={k} type="button" role="tab" aria-selected={hook === k} className={`pa__chip ${hook === k ? 'is-on' : ''}`} onClick={() => setHook(k)}>{HOOKS[k]}</button>
              ))}
            </div>
            <ul className="pa__examples">
              {(d.hookExamples[hook] ?? []).map((q) => (
                <li key={q.id}><Link to={pyqQuestionLink(q.id)}>{q.year} Q{q.num}</Link>{q.text}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- style ---------------- */}
      <section className="pa__section" id="style">
        <h2>How questions are asked</h2>
        <p className="pa__sub">The framing, the depth of knowledge needed and the kind of thinking each question tests.</p>
        <div className="pa__card">
          <h3>Question format</h3>
          <p className="pa__note">Share of each paper.</p>
          <StackCols tipBind={tipBind} series={FORMATS} rows={d.yearly.map((y) => ({ key: y.year, label: String(y.year), short: `’${String(y.year).slice(2)}`, values: Object.fromEntries(FORMATS.map((f) => [f.id, formatCount(y.format, f)])) }))} />
        </div>
        <div className="pa__grid2">
          <div className="pa__card">
            <h3>Depth of knowledge needed</h3>
            <p className="pa__note">NCERT level, standard reference books, or specialist and niche</p>
            <StackCols tipBind={tipBind} series={DEPTH} rows={d.yearly.map((y) => ({ key: y.year, label: String(y.year), short: `’${String(y.year).slice(2)}`, values: y.d }))} />
          </div>
          <div className="pa__card">
            <h3>What the question tests</h3>
            <p className="pa__note">Recalling a fact, understanding a concept, or applying and reasoning</p>
            <StackCols tipBind={tipBind} series={SKILL} rows={d.yearly.map((y) => ({ key: y.year, label: String(y.year), short: `’${String(y.year).slice(2)}`, values: y.k }))} />
          </div>
        </div>
        <div className="pa__grid2">
          <div className="pa__card">
            <h3>India or the world</h3>
            <p className="pa__note">Where the subject matter of each question sits</p>
            <StackCols tipBind={tipBind} series={SCOPE} rows={d.yearly.map((y) => ({ key: y.year, label: String(y.year), short: `’${String(y.year).slice(2)}`, values: y.sc }))} />
          </div>
          <div className="pa__card pa__prose">
            <h3>What this means</h3>
            <p><b>Elimination got harder.</b> In a “how many of the above” question you must judge every statement; you cannot rule out one option and guess between the rest. When these peaked ({peakHowMany.year}), the General cut-off fell to its lowest of the decade (75.41 in 2023).</p>
            <p><b>Depth beats breadth of headlines.</b> Specialist questions ({depthShare(p3)}% since 2021) are rarely about obscure facts alone; most combine a static base with one unusual detail. Reading a topic one level deeper than the standard book is what separates scores.</p>
            <p><b>Most questions still test recall</b> ({pct(o.k.R, sum(o.k))}% since 2011), but {pct(bp.p3.k.U ?? 0, sum(bp.p3.k))}% of questions since 2021 test whether you understand a concept, mostly in economics, polity and science, where the statements check why and how, not just what.</p>
            <p><b>The world map matters more.</b> Questions about the world alone went from {pct(bp.p1.sc.W ?? 0, sum(bp.p1.sc))}% in {p1.label} to {pct(bp.p3.sc.W ?? 0, sum(bp.p3.sc))}% in {p3.label}.</p>
          </div>
        </div>
      </section>

      {/* ---------------- subject deep dive ---------------- */}
      <section className="pa__section" id="deep">
        <h2>Subject deep dives</h2>
        <p className="pa__sub">Pick a subject to see its whole profile: how big it is now against 2011–15, which of its topics grew or shrank, how its questions are framed, how deep they go, how much comes from the news, and its latest questions topic by topic. The micro-topic explorer below follows the same choice.</p>
        <div className="pa__card">
          <div className="pa__chips" role="tablist" aria-label="Subject for the deep dive">
            {d.subjects.filter((s) => s.id !== 'gs/misc').map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={subject === s.id} className={`pa__chip ${subject === s.id ? 'is-on' : ''}`} onClick={() => setSubject(s.id)}>{s.label}</button>
            ))}
          </div>
          <h3 style={{ marginTop: 12 }}>{curSubject.label} <span className="pa__muted" style={{ fontWeight: 400 }}>· {curSubject.total} questions since 2011</span>
            {' '}<Link style={{ fontSize: 13, fontWeight: 500 }} to={`/prelims/pyq/questions?paper=gs&subject=${encodeURIComponent(PYQ_SUBJECT[curSubject.id] ?? '')}`}>Practise them →</Link></h3>
        </div>
        <SubjectDeepDive key={curSubject.id} s={curSubject} all={subj} periods={d.periods} years={years} tipBind={tipBind} />
      </section>

      {/* ---------------- micro ---------------- */}
      <section className="pa__section" id="micro">
        <h2>Micro-topic explorer</h2>
        <p className="pa__sub">Every subject broken into its topics and micro-topics, with how often each was asked, in which years, when it last came, and how much of it came from the news.</p>
        <div className="pa__card">
          <div className="pa__chips" role="tablist" aria-label="Subject">
            {d.subjects.map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={subject === s.id} className={`pa__chip ${subject === s.id ? 'is-on' : ''}`} onClick={() => setSubject(s.id)}>{s.label} <span style={{ opacity: 0.7 }}>{s.total}</span></button>
            ))}
          </div>
          <p className="pa__note" style={{ marginBottom: 10 }}>
            {curSubject.label}: {curSubject.total} questions since 2011 ({fmt1(curSubject.total / 16)} a paper). {share(curSubject, 'S')}% static, {share(curSubject, 'D')}% static + news hook, {share(curSubject, 'C')}% current affairs.
            {' '}<Link to={`/prelims/pyq/questions?paper=gs&subject=${encodeURIComponent(PYQ_SUBJECT[curSubject.id] ?? '')}`}>Practise {PYQ_SUBJECT[curSubject.id] ?? 'these'} PYQs</Link>
          </p>
          <Legend series={[...NATURE]} />
          <div className="pa__table-wrap">
            <table className="pa__table">
              <thead>
                <tr><th>Micro-topic</th><th className="num">Since 2011</th><th>2011 → 2026</th><th className="num">Years</th><th className="num">Last</th><th>Static / news</th><th>Trend</th></tr>
              </thead>
              <tbody>
                {curSubject.topics.map((t) => (
                  <Fragment key={t.id}>
                    <tr>
                      <td colSpan={7} style={{ fontWeight: 600, background: 'var(--surface)' }}>{t.label} <span className="pa__muted" style={{ fontWeight: 400 }}>· {t.total} questions · {d.periods.map((p) => `${p.label}: ${t.byPeriod[p.id]}`).join(' · ')}</span></td>
                    </tr>
                    {t.micro.map((m) => {
                      const st = microStatus(m)
                      return (
                        <tr key={m.id}>
                          <td style={{ paddingLeft: 18 }}>{m.label}</td>
                          <td className="num">{m.total}</td>
                          <td><YearStrip byYear={m.byYear} years={years} /></td>
                          <td className="num">{m.yearsAsked}</td>
                          <td className="num">{m.last}</td>
                          <td><NatureSplit n={m.nShare} /></td>
                          <td>{st && <span className={`pa__tag ${st.id === 'hot' ? 'is-hot' : st.id === 'due' ? 'is-due' : ''}`}>{st.label}</span>}</td>
                        </tr>
                      )
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="pa__note" style={{ marginTop: 10 }}>The strip has one square per year from 2011 to 2026, shaded by how many questions came that year (hover a square for the count). <b>Rising</b>: 3 or more questions in 2022–26, asked at least 1.5 times as often as before. <b>Quiet since</b>: asked in 4 or more years but not since that year.</p>
        </div>
      </section>

      {/* ---------------- repeat ---------------- */}
      <section className="pa__section" id="repeat">
        <h2>The most repeated micro-topics</h2>
        <p className="pa__sub">The 30 micro-topics with the most questions since 2011. These are the parts of the syllabus UPSC keeps coming back to.</p>
        <div className="pa__card">
          <Bars className="pa__bars--wide" tipBind={tipBind} items={topMicro.slice(0, 30).map((m) => ({ key: m.id, label: `${m.label}`, value: m.total, tip: <><b>{m.label}</b>{m.subject} › {m.topic}<br />{m.total} questions in {m.yearsAsked} of 16 papers, last in {m.last}<br />{m.recent5} in 2022–26</> }))} />
          <DataTable caption="Most repeated micro-topics" head={['Micro-topic', 'Subject', 'Questions', 'Papers', 'Last asked']} rows={topMicro.slice(0, 30).map((m) => [m.label, m.subject, m.total, m.yearsAsked, m.last])} />
        </div>
      </section>

      {/* ---------------- trend ---------------- */}
      <section className="pa__section" id="trend">
        <h2>Rising and quiet</h2>
        <div className="pa__grid2">
          <div className="pa__card">
            <h3>Rising since 2022</h3>
            <p className="pa__note">Questions in 2022–26 · micro-topics asked far more often lately than before</p>
            <Bars tipBind={tipBind} color="var(--pa-s3)" items={rising.map((m) => ({ key: m.id, label: m.label, value: m.recent5, tip: <><b>{m.label}</b>{m.subject}<br />{m.recent5} in 2022–26, {m.total - m.recent5} in 2011–21</> }))} />
          </div>
          <div className="pa__card">
            <h3>Gone quiet</h3>
            <p className="pa__note">Questions since 2011 · regular once, but not asked since the year shown. Quiet topics often return.</p>
            <Bars className="pa__bars--val" tipBind={tipBind} color="var(--pa-s4)" items={quiet.map((m) => ({ key: m.id, label: m.label, value: m.total, display: `${m.total} · last ${m.last}`, tip: <><b>{m.label}</b>{m.subject}<br />{m.total} questions in {m.yearsAsked} papers, last in {m.last}</> }))} />
          </div>
        </div>
      </section>

      {/* ---------------- focus ---------------- */}
      <section className="pa__section" id="focus">
        <h2>Where to focus, subject by subject</h2>
        <p className="pa__sub">What the numbers say and where the questions are concentrated. Subjects are in order of their weight since 2021.</p>
        <div className="pa__focus">
          {[...d.subjects].sort((a, b) => b.byPeriod.p3 - a.byPeriod.p3).map((s) => NOTES[s.id] && (
            <div className="pa__focus-card" key={s.id}>
              <h4>{s.label}</h4>
              <span className="pa__tag">{fmt1(per(s.byPeriod.p3, papersIn(p3)))} a paper since 2021 · {news({ n: s.nByPeriod.p3 })}% from news</span>
              <p>{NOTES[s.id].say}</p>
              <ul>{NOTES[s.id].do.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- outlook ---------------- */}
      <section className="pa__section" id="outlook">
        <h2>Where the paper may be heading</h2>
        <p className="pa__sub">A reading of the trends above, not a prediction UPSC has made. Single years swing a lot: 2026 alone cut environment to 8 and polity to 6.</p>
        <div className="pa__card pa__prose">
          <p><b>1. Static concepts, picked through the news.</b> The dominant form of “current affairs” is a textbook concept chosen because it was in the news ({share(bp.p3, 'D')}% of questions since 2021), not news trivia ({share(bp.p3, 'C')}%). Prepare the static base, then link each big news item of the year back to it.</p>
          <p><b>2. Economy and technology keep growing.</b> Financial markets, banking regulation, digital finance, defence technology, AI and clean energy are the fastest-rising micro-topics. Expect at least 25–30 questions a year from economy and science combined.</p>
          <p><b>3. Geography is back, and it is physical.</b> Climatology, geomorphology and the world map have returned since 2021. A good atlas habit and core physical geography will pay off.</p>
          <p><b>4. Ancient history and culture are quietly rising</b> while modern history slowly gives up space. Early Tamil kingdoms, Buddhist and Jain detail and Vedic texts are where new questions are coming from.</p>
          <p><b>5. Environment shrinks but stays large.</b> Even at its 2026 low, it is a top-five subject. Species, pollution and climate finance are the core; protected-area lists matter less than they did.</p>
          <p><b>6. Formats will keep changing.</b> UPSC used “how many” and Statement I / II heavily in 2023–25 and pulled back in 2026. Practise all formats; the safe strategy is to know each statement well enough to judge it alone.</p>
          <p><b>7. Lower priority:</b> agriculture (none in 2026), scheme-by-scheme governance, persons in the news and school-level physics and chemistry.</p>
        </div>
      </section>

      {/* ---------------- csat ---------------- */}
      <section className="pa__section" id="csat">
        <h2>CSAT (Paper II) at a glance</h2>
        <p className="pa__sub">Qualifying only (33%), but it decides who gets through. 80 questions a paper, {d.csat.years.reduce((s, y) => s + y.total, 0)} since 2011.</p>
        <div className="pa__grid2">
          <div className="pa__card">
            <h3>What each CSAT paper is made of</h3>
            <p className="pa__note">Share of the 80 questions</p>
            <StackCols tipBind={tipBind} series={CSAT_GROUPS} rows={d.csat.years.map((y) => ({ key: y.year, label: String(y.year), short: `’${String(y.year).slice(2)}`, values: Object.fromEntries(CSAT_GROUPS.map((g) => [g.id, g.subjects.reduce((s, k) => s + (y.bySubject[k] ?? 0), 0)])) }))} />
          </div>
          <div className="pa__card">
            <h3>Most common CSAT question types</h3>
            <p className="pa__note">Questions since 2011</p>
            <Bars tipBind={tipBind} items={d.csat.topics.slice(0, 15).map((t) => ({ key: t.t, label: t.t.split(' › ')[1] ?? t.t, value: t.c, tip: <><b>{t.t.split(' › ')[1]}</b>{t.t.split(' › ')[0]} · {t.c} questions</> }))} />
          </div>
        </div>
        <div className="pa__card pa__prose">
          <p><b>Comprehension is shrinking, maths is growing.</b> Passages made up about 40–50% of the paper in 2011–13 and about a third since 2020, while basic numeracy (numbers, digits, remainders, equations) has become the second-biggest block. Data interpretation, common early on, has almost disappeared. For many aspirants the maths, not the passages, now decides whether they clear 66 marks.</p>
        </div>
      </section>

      {/* ---------------- cutoff ---------------- */}
      <section className="pa__section" id="cutoff">
        <h2>General category cut-off, 2015–2025</h2>
        <p className="pa__sub">Marks out of 200 in GS Paper I. Since 2015 only GS Paper I counts for merit; CSAT is qualifying.</p>
        <div className="pa__card">
          <CutoffChart data={d.cutoffs} tipBind={tipBind} />
          <DataTable caption="General category cut-off" head={['Year', 'Cut-off / 200']} rows={d.cutoffs.map((c) => [c.year, c.general])} />
          <p className="pa__note" style={{ marginTop: 10 }}>Harder papers pull the cut-off down: the specialist-heavy, “how many”-heavy 2023 paper had the lowest cut-off of the decade. The 2026 cut-off is published only after the final result.</p>
        </div>
      </section>

      {/* ---------------- method ---------------- */}
      <section className="pa__section" id="method">
        <h2>How this was made</h2>
        <div className="pa__card pa__method">
          <p>Every GS Paper I question from 2011 to 2026 (16 papers × 100) is tagged on UPSCAtlas with a subject, topic and micro-topic; those tags drive the weightage, micro-topic and trend charts. Each question was also read and labelled for its nature (static, static with a news hook, or current affairs), the type of news behind it, the depth of knowledge needed, what it tests and whether it is about India or the world. For 2011–2026 two separate readings were made and a third settled the {pct(337, 1600)}% of questions where they disagreed; these labels involve judgement, so treat small differences between years with care. Question formats are detected from the wording.</p>
          <p>Counts can differ by a few from other analyses because some questions span two subjects and each is counted once, under its main subject. <Link to="/prelims/pyq">Browse and practise all the PYQs</Link> or see <Link to="/prelims/tricks">which elimination tricks work</Link>.</p>
        </div>
      </section>
      {tipNode}
    </div>
  )
}
