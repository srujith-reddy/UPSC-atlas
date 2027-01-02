import { useEffect, useMemo, useState } from 'react'
import { FRESH, getData } from '../getData.js'
import { Link, useSearchParams } from 'react-router-dom'
import { search, wordSet } from './search.js'
import { hindiName, hindiText, nameOf, say, setLang, useHindi } from './lang.js'
import VALUE_IDS from './valueIds.json'
import './mains.css'

// Mains: every GS question from 2011 to 2026, by syllabus tree (paper → syllabus pointer → micro-theme), by year
// (paper order), by theme and by subject. Data: public/data/mains/mains.json, built by scripts/mains.mjs.

const VIEWS = [['tree', 'Syllabus tree', 'पाठ्यक्रम के अनुसार'], ['year', 'Year-wise', 'वर्षवार'], ['theme', 'Theme-wise', 'थीम के अनुसार'], ['subject', 'Subject-wise', 'विषयवार']]
const ROMAN = ['', 'I', 'II', 'III', 'IV']
const gs = (p) => say(`GS ${ROMAN[p]}`, `पेपर ${ROMAN[p]}`)
const gsPaper = (p) => say(`GS Paper ${ROMAN[p]}`, `सामान्य अध्ययन पेपर ${ROMAN[p]}`)
const count = (n) => `${n} ${say(n === 1 ? 'question' : 'questions', 'प्रश्न')}`
// word limits that are more than a number
const LIMITS = {
  '100 words each part': 'प्रत्येक भाग 100 शब्द',
  '150 words each part': 'प्रत्येक भाग 150 शब्द',
  '150 words for (a), 200 for (b)': '(a) के लिए 150 शब्द, (b) के लिए 200',
  '150 words for (a), 30 for each note in (b)': '(a) के लिए 150 शब्द, (b) की प्रत्येक टिप्पणी के लिए 30',
  '250 words for (a), 100 for (b)': '(a) के लिए 250 शब्द, (b) के लिए 100',
  'one or two sentences': 'एक या दो वाक्य',
  'one sentence': 'एक वाक्य',
}
const PAGE = 40 // search results shown at a time

let cache = null
function useMains() {
  const [data, setData] = useState(cache)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (cache) return
    getData('/data/mains/mains.json', FRESH)
      .then((d) => { cache = index(d); setData(cache) }).catch(() => setError(true))
  }, [])
  return { data, error }
}

function index(d) {
  const theme = Object.fromEntries(d.themes.map((t) => [t.id, t]))
  const micro = Object.fromEntries(d.micro.map((m) => [m.id, m]))
  const old = new Set(d.papers.filter((p) => p.old).map((p) => `${p.year}-${p.paper}`))
  const byMicro = {}, byTheme = {}, byPointer = {} // byPointer: questions on a pointer that none of its micro-themes covers
  const entries = []
  for (const q of d.questions) {
    for (const m of q.mt || []) (byMicro[m] ||= []).push(q)
    for (const p of q.pt || []) (byPointer[p] ||= []).push(q)
    if (q.t) (byTheme[q.t] ||= []).push(q)
    // 2011 and 2012 had two GS papers with a different split, so there the paper filter goes by the topic's paper today
    q.old = old.has(`${q.y}-${q.p}`)
    q.in = q.old ? theme[q.t]?.paper || 0 : q.p
    entries.push({ q, text: wordSet(q.q), topics: wordSet([theme[q.t]?.name, ...(q.mt || []).map((m) => micro[m]?.name)].join(' ')) })
  }
  const years = [...new Set(d.questions.map((q) => q.y))].sort((a, b) => b - a)
  return { ...d, theme, microById: micro, byMicro, byTheme, byPointer, entries, years, loose: d.questions.filter((q) => !q.t) }
}

// the same search entry with the Hindi words of the question and its topics added
const inHindi = new Map()
function hindiEntry(e, data) {
  const { q } = e
  if (!inHindi.has(q.id)) {
    const topics = [data.theme[q.t]?.name, ...(q.mt || []).map((m) => data.microById[m]?.name)].filter(Boolean)
    inHindi.set(q.id, { q, text: [...e.text, ...wordSet(hindiText(q.id) || '')], topics: [...e.topics, ...wordSet(topics.map(hindiName).join(' '))] })
  }
  return inHindi.get(q.id)
}

const newest = (a, b) => b.y - a.y || a.p - b.p || a.n - b.n || (a.s || '').localeCompare(b.s || '')

export default function MainsPage() {
  const { data, error } = useMains()
  const { hi, failed } = useHindi()
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some(([k]) => k === params.get('view')) ? params.get('view') : 'tree'
  const paper = Number(params.get('paper')) || 0
  const [query, setQuery] = useState('')
  const set = (k, v) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }) }

  const searching = Boolean(query.trim())
  const match = useMemo(() => (q) => !paper || q.in === paper, [paper])

  return (
    <div className="page mains" lang={hi ? 'hi' : undefined}>
      <header className="mains__head">
        <p className="eyebrow">{say('Mains', 'मुख्य परीक्षा')}</p>
        <h1 className="display mains__title">{say('Mains PYQs, 2011–2026', 'मुख्य परीक्षा के पिछले वर्षों के प्रश्न, 2011–2026')}</h1>
        <p className="lede">{say(
          'Every General Studies question from 60 papers, mapped to the official syllabus: browse by syllabus pointer and micro-theme, by year in paper order, by theme or by subject.',
          'सामान्य अध्ययन के 60 प्रश्न-पत्रों का हर प्रश्न, आधिकारिक पाठ्यक्रम से जोड़ा हुआ: पाठ्यक्रम के बिंदु और उप-विषय, वर्ष, थीम या विषय के अनुसार देखें।',
        )}</p>
        {data && (
          <dl className="mains__facts">
            <div><dt>{data.questions.length.toLocaleString('en-IN')}</dt><dd>{say('questions', 'प्रश्न')}</dd></div>
            <div><dt>{data.papers.length}</dt><dd>{say('GS papers', 'प्रश्न-पत्र')}</dd></div>
            <div><dt>{data.pointers.length}</dt><dd>{say('syllabus pointers', 'पाठ्यक्रम के बिंदु')}</dd></div>
            <div><dt>{data.micro.length}</dt><dd>{say('micro-themes', 'उप-विषय')}</dd></div>
          </dl>
        )}
        <p className="mains__links"><Link to={`/prelims/syllabus?stage=mains${hi ? '&lang=hi' : ''}`}>{say('Full Mains syllabus (GS I–IV, Essay, Optional) →', 'मुख्य परीक्षा का पूरा पाठ्यक्रम (सामान्य अध्ययन I–IV, निबंध, वैकल्पिक विषय) →')}</Link></p>
      </header>

      <div className="mains__bar">
        <div className="lb__tabs" role="tablist" aria-label={say('View', 'देखने का तरीका')}>
          {VIEWS.map(([k, english, hindi]) => <button key={k} type="button" role="tab" aria-selected={!searching && view === k} className={!searching && view === k ? 'is-on' : ''} onClick={() => { setQuery(''); set('view', k === 'tree' ? '' : k) }}>{say(english, hindi)}</button>)}
        </div>
        <div className="seg seg--inline mains__papers" role="group" aria-label={say('Paper', 'प्रश्न-पत्र')}>
          {[0, 1, 2, 3, 4].map((p) => <button key={p} type="button" className={paper === p ? 'is-on' : ''} aria-pressed={paper === p} onClick={() => set('paper', p ? String(p) : '')}>{p ? gs(p) : say('All papers', 'सभी पेपर')}</button>)}
        </div>
        <input className="mains__search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={say('Search all years, e.g. federalism', 'सभी वर्षों में खोजें, जैसे संघवाद')} aria-label={say('Search questions from all years', 'सभी वर्षों के प्रश्नों में खोजें')} />
        <button type="button" className="lang-btn" lang={hi ? 'en' : 'hi'} onClick={() => setLang(hi ? 'en' : 'hi')}
          title={hi ? 'Show this page in English' : 'यह पेज हिंदी में देखें'}>{hi ? 'English' : 'हिंदी'}</button>
      </div>

      {failed && <p className="auth__msg auth__msg--error" role="alert">The Hindi version could not be loaded. Check your connection and try again.</p>}
      {error && <p className="auth__msg auth__msg--error" role="alert">{say('The Mains questions could not be loaded. Check your connection and reload.', 'प्रश्न लोड नहीं हो सके। अपना इंटरनेट कनेक्शन जाँचें और पेज फिर से लोड करें।')}</p>}
      {!data ? !error && <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> {say('Loading Mains questions…', 'प्रश्न लोड हो रहे हैं…')}</p> : (
        <>
          {searching ? <Results key={`${query}|${paper}`} data={data} paper={paper} match={match} query={query} /> : (
            <>
              {view === 'tree' && <Tree data={data} paper={paper} match={match} />}
              {view === 'year' && <Years data={data} paper={paper} match={match} />}
              {view === 'theme' && <Themes data={data} paper={paper} match={match} />}
              {view === 'subject' && <Subjects data={data} paper={paper} match={match} />}
            </>
          )}
          <p className="mains__note">{say(
            'Themes, micro-themes and subjects are study aids, not official. Check the official UPSC paper before relying on exact wording.',
            'थीम, उप-विषय और विषय केवल पढ़ाई में सहायता के लिए हैं, आधिकारिक नहीं हैं। सटीक शब्दावली के लिए UPSC का आधिकारिक प्रश्न-पत्र देखें।',
          )}</p>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ search */

function Results({ data, paper, match, query }) {
  const [limit, setLimit] = useState(PAGE)
  const { hi } = useHindi()
  const { byText, byTopic } = useMemo(() => {
    const found = search(data.entries.filter((e) => match(e.q)).map((e) => (hi ? hindiEntry(e, data) : e)), query)
    return { byText: found.byText.sort(newest), byTopic: found.byTopic.sort(newest) }
  }, [data, match, query, hi])
  const total = byText.length + byTopic.length
  const where = paper ? say(`in GS ${ROMAN[paper]}`, `पेपर ${ROMAN[paper]} में`) : say('in all papers', 'सभी पेपरों में')
  if (!total) {
    return (
      <p className="mains__empty" role="status">
        {say(
          `No question ${where} matches “${query.trim()}”. ${paper ? 'Try All papers, or use fewer words.' : 'Try fewer words, or a different one.'}`,
          `${where} “${query.trim()}” से मेल खाता कोई प्रश्न नहीं मिला। ${paper ? '“सभी पेपर” चुनें या कम शब्दों से खोजें।' : 'कम शब्दों से या किसी दूसरे शब्द से खोजें।'}`,
        )}
      </p>
    )
  }
  const text = byText.slice(0, limit)
  const topic = byTopic.slice(0, Math.max(0, limit - byText.length))
  return (
    <section className="mains__paper" aria-label={say('Search results', 'खोज के परिणाम')}>
      <h2 className="mains__paperhead" role="status">{count(total)} <small>{where}, 2011–2026, {say('newest first', 'सबसे नए पहले')}</small></h2>
      {text.length > 0 && <QuestionList qs={text} data={data} />}
      {topic.length > 0 && <h3 className="mains__sub">{byText.length ? say('Also on this topic, without the exact words', 'इसी विषय पर अन्य प्रश्न, जिनमें ये शब्द नहीं हैं') : say('On this topic, without the exact words', 'इसी विषय पर प्रश्न, जिनमें ये शब्द नहीं हैं')}</h3>}
      {topic.length > 0 && <QuestionList qs={topic} data={data} />}
      {limit < total && <button type="button" className="mains__more" onClick={() => setLimit(limit + PAGE)}>{say(`Show ${Math.min(PAGE, total - limit)} more of ${total}`, `${total} में से ${Math.min(PAGE, total - limit)} और दिखाएं`)}</button>}
    </section>
  )
}

/* ------------------------------------------------------------------ syllabus tree */

const elsewhere = (paper) => say(`Asked in GS ${ROMAN[paper]}, on a topic from another paper`, `पेपर ${ROMAN[paper]} में पूछे गए, पर किसी दूसरे पेपर के विषय पर`)

const onPointer = (pt, data) => [...pt.micro.flatMap((id) => data.byMicro[id] || []), ...(data.byPointer[pt.id] || [])]

function Tree({ data, paper, match }) {
  const papers = paper ? [paper] : [1, 2, 3, 4]
  const others = paper ? data.pointers.filter((x) => x.paper !== paper && onPointer(x, data).some(match)) : []
  const loose = data.loose.filter(match)
  return (
    <>
      {papers.map((p) => {
        const pointers = data.pointers.filter((x) => x.paper === p)
        return (
          <section key={p} className="mains__paper">
            <h2 className="mains__paperhead">{gsPaper(p)} <small>{pointers.length} {say('syllabus pointers', 'पाठ्यक्रम के बिंदु')}</small></h2>
            <ol className="tree">{pointers.map((pt) => <Pointer key={pt.id} pt={pt} data={data} match={match} />)}</ol>
          </section>
        )
      })}
      {others.length > 0 && (
        <section className="mains__paper">
          <h2 className="mains__paperhead">{elsewhere(paper)}</h2>
          <ol className="tree">{others.map((pt) => <Pointer key={pt.id} pt={pt} data={data} match={match} onlyAsked />)}</ol>
        </section>
      )}
      {loose.length > 0 && <Loose qs={loose} data={data} />}
    </>
  )
}

// questions that no topic on the current syllabus covers; all of them are from the old 2011 and 2012 papers
function Loose({ qs, data }) {
  return (
    <section className="mains__paper">
      <h2 className="mains__paperhead">{say('Not on today’s GS syllabus', 'सामान्य अध्ययन के वर्तमान पाठ्यक्रम से बाहर')}</h2>
      <ul className="mains__groups"><Group title={say('Statistics, first aid and names in the news (2011 and 2012)', 'सांख्यिकी, प्राथमिक उपचार और चर्चित नाम (2011 और 2012)')} qs={qs} data={data} years={data.years} /></ul>
    </section>
  )
}

function Pointer({ pt, data, match, onlyAsked }) {
  const [open, setOpen] = useState(false)
  const micros = pt.micro.map((id) => ({ m: data.microById[id], qs: (data.byMicro[id] || []).filter(match) }))
  const rest = (data.byPointer[pt.id] || []).filter(match)
  const total = new Set([...micros.flatMap((x) => x.qs), ...rest].map((q) => q.id)).size
  return (
    <li className={`tree__pointer${open ? ' is-open' : ''}`}>
      <button type="button" className="tree__ptbtn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="tree__id">{pt.id.replace('GS', '').replace('.', '·')}</span>
        <span className="tree__text">{nameOf(pt.text)}</span>
        <span className="tree__count">{total} <small>{say('Qs', 'प्रश्न')}</small></span>
        <span className="tree__chev" aria-hidden>▸</span>
      </button>
      {open && (
        <ul className="tree__micros">
          {micros.map(({ m, qs }) => (!onlyAsked || qs.length > 0) && <Micro key={m.id} m={m} qs={qs} data={data} />)}
          {rest.length > 0 && <Micro m={{ id: pt.id, name: say('Other questions on this pointer', 'इस बिंदु पर अन्य प्रश्न') }} qs={rest} data={data} />}
        </ul>
      )}
    </li>
  )
}

function Micro({ m, qs, data }) {
  const [open, setOpen] = useState(false)
  const years = new Set(qs.map((q) => q.y))
  return (
    <li className={`tree__micro${open ? ' is-open' : ''}`}>
      <button type="button" className="tree__mbtn" onClick={() => setOpen(!open)} aria-expanded={open} disabled={!qs.length}>
        <span className="tree__dot" aria-hidden />
        <span className="tree__mname">{nameOf(m.name)}</span>
        <span className="tree__mmeta">{qs.length ? `${count(qs.length)} · ${years.size} ${say(years.size === 1 ? 'year' : 'years', 'वर्ष')}` : say('no question found', 'कोई प्रश्न नहीं मिला')}</span>
      </button>
      {open && <QuestionList qs={[...qs].sort(newest)} data={data} hideMicro={m.id} />}
    </li>
  )
}

/* ------------------------------------------------------------------ year-wise */

function Years({ data, paper, match }) {
  const [year, setYear] = useState(data.years[0])
  const papers = data.papers.filter((p) => p.year === year)
    .map((p) => ({ ...p, qs: data.questions.filter((q) => q.y === year && q.p === p.paper && match(q)) })).filter((p) => p.qs.length)
  return (
    <>
      <div className="mains__years" role="group" aria-label={say('Year', 'वर्ष')}>
        {data.years.map((y) => <button key={y} type="button" className={year === y ? 'is-on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
      </div>
      {papers.map((p) => (
        <section key={p.paper} className="mains__paper">
          <h2 className="mains__paperhead">{year} · {p.old ? say(`General Studies Paper ${ROMAN[p.paper]} (old pattern)`, `सामान्य अध्ययन पेपर ${ROMAN[p.paper]} (पुराना पैटर्न)`) : gsPaper(p.paper)} <small>{count(p.qs.length)}</small></h2>
          {p.old && (
            <p className="mains__old">{say('Until 2012 Mains had two GS papers, with a choice inside most questions.', '2012 तक मुख्य परीक्षा में सामान्य अध्ययन के दो पेपर होते थे और अधिकतर प्रश्नों में विकल्प मिलता था।')}
              {paper > 0 && say(` Showing only the questions on today’s GS ${ROMAN[paper]} topics.`, ` यहां केवल वे प्रश्न हैं जो आज के पेपर ${ROMAN[paper]} के विषयों पर हैं।`)}</p>
          )}
          {p.groups ? p.groups.map((g) => {
            const qs = p.qs.filter((q) => q.n === g.n)
            return qs.length > 0 && (
              <div key={g.n} className="mains__section">
                <h3 className="mains__instr"><b>{say('Q', 'प्र. ')}{g.n}</b> <Instruction id={`${year}-${p.paper}-${g.n}`} text={g.text} /></h3>
                <QuestionList qs={qs} data={data} numbered />
              </div>
            )
          }) : <QuestionList qs={p.qs} data={data} numbered />}
        </section>
      ))}
      {!papers.length && <p className="mains__empty">{say(`No ${year} question is on a GS ${ROMAN[paper]} topic.`, `${year} का कोई प्रश्न पेपर ${ROMAN[paper]} के विषय पर नहीं है।`)}</p>}
    </>
  )
}

/* ------------------------------------------------------------------ theme-wise and subject-wise */

function Themes({ data, paper, match }) {
  const papers = paper ? [paper] : [1, 2, 3, 4]
  const group = (t) => <Group key={t.id} title={nameOf(t.name)} tag={paper && t.paper !== paper ? gs(t.paper) : ''} qs={(data.byTheme[t.id] || []).filter(match)} data={data} years={data.years} />
  const others = paper ? data.themes.filter((t) => t.paper && t.paper !== paper && (data.byTheme[t.id] || []).some(match)) : []
  const loose = data.loose.filter(match)
  return (
    <>
      {papers.map((p) => {
        const sections = [...new Set(data.themes.filter((t) => t.paper === p).map((t) => t.section))]
        return (
          <section key={p} className="mains__paper">
            <h2 className="mains__paperhead">{gsPaper(p)}</h2>
            {sections.map((s) => (
              <div key={s} className="mains__section">
                <h3>{nameOf(s)}</h3>
                <ul className="mains__groups">{data.themes.filter((t) => t.paper === p && t.section === s).map(group)}</ul>
              </div>
            ))}
          </section>
        )
      })}
      {others.length > 0 && (
        <section className="mains__paper">
          <h2 className="mains__paperhead">{elsewhere(paper)}</h2>
          <ul className="mains__groups">{others.map(group)}</ul>
        </section>
      )}
      {loose.length > 0 && <Loose qs={loose} data={data} />}
    </>
  )
}

function Subjects({ data, paper, match }) {
  const subjects = useMemo(() => {
    const out = new Map()
    for (const t of data.themes) {
      if (!t.paper) continue
      const key = `${t.paper}|${t.section}`
      if (!out.has(key)) out.set(key, { paper: t.paper, name: t.section, qs: [] })
      out.get(key).qs.push(...(data.byTheme[t.id] || []).filter(match))
    }
    return [...out.values()].sort((a, b) => a.paper - b.paper) // stable: keeps syllabus order within a paper
  }, [data, match])
  const group = (s) => <Group key={`${s.paper}${s.name}`} title={nameOf(s.name)} tag={gs(s.paper)} qs={s.qs} data={data} years={data.years} />
  const others = paper ? subjects.filter((s) => s.paper !== paper && s.qs.length) : []
  const loose = data.loose.filter(match)
  return (
    <>
      <ul className="mains__groups mains__groups--subjects">{subjects.filter((s) => !paper || s.paper === paper).map(group)}</ul>
      {others.length > 0 && (
        <section className="mains__paper">
          <h2 className="mains__paperhead">{elsewhere(paper)}</h2>
          <ul className="mains__groups">{others.map(group)}</ul>
        </section>
      )}
      {loose.length > 0 && <Loose qs={loose} data={data} />}
    </>
  )
}

function Group({ title, tag, qs, data, years }) {
  const [open, setOpen] = useState(false)
  const per = Object.fromEntries(years.map((y) => [y, 0]))
  for (const q of qs) per[q.y]++
  const max = Math.max(1, ...Object.values(per))
  return (
    <li className={`mains__group${open ? ' is-open' : ''}`}>
      <button type="button" className="mains__gbtn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="mains__gname">{tag && <em>{tag}</em>}{title}</span>
        <span className="mains__spark" aria-label={say('Questions per year, 2011 to 2026', 'प्रति वर्ष प्रश्न, 2011 से 2026')}>
          {[...years].reverse().map((y) => <i key={y} title={`${y}: ${per[y]}`} style={{ height: `${Math.max(8, (per[y] / max) * 100)}%` }} className={per[y] ? '' : 'is-zero'} />)}
        </span>
        <span className="tree__count">{qs.length} <small>{say('Qs', 'प्रश्न')}</small></span>
        <span className="tree__chev" aria-hidden>▸</span>
      </button>
      {open && <QuestionList qs={[...qs].sort(newest)} data={data} />}
    </li>
  )
}

/* ------------------------------------------------------------------ questions */

const label = (q) => `${say('Q', 'प्र. ')}${q.n}${q.s ? `(${q.s})` : ''}`

function Instruction({ id, text }) {
  const { hi } = useHindi()
  const h = hi && hindiText(id)
  return h ? <span lang="hi">{h}</span> : text
}

function QuestionList({ qs, data, numbered, hideMicro }) {
  const { hi } = useHindi()
  return (
    <ol className={`mq${numbered ? ' mq--numbered' : ''}`}>
      {qs.map((q) => (
        <li key={q.id} className="mq__item">
          {numbered && <span className="mq__n">{label(q)}</span>}
          <div className="mq__body">
            {hi && hindiText(q.id) ? <div className="mq__hi" lang="hi"><QuestionText text={hindiText(q.id)} /></div> : <QuestionText text={q.q} />}
            {hi && !hindiText(q.id) && <p className="mq__nohi" lang="hi">इस प्रश्न का हिंदी पाठ उपलब्ध नहीं है।</p>}
            <p className="mq__meta">
              {!numbered && <span className="mq__src">{q.y} · {q.old && say('old ', 'पुराना ')}{gs(q.p)} · {label(q)}</span>}
              {(q.m || q.w) && <span className="mq__marks">{[q.m && `${q.m} ${say(q.m === 1 ? 'mark' : 'marks', 'अंक')}`, q.w && (typeof q.w === 'number' ? `${q.w} ${say('words', 'शब्द')}` : say(q.w, LIMITS[q.w] || q.w))].filter(Boolean).join(' · ')}</span>}
              {q.t && data.theme[q.t] && <span className="mq__chip">{nameOf(data.theme[q.t].name)}</span>}
              {(q.mt || []).filter((id) => id !== hideMicro).map((id) => <span key={id} className="mq__chip mq__chip--micro">{nameOf(data.microById[id]?.name)}</span>)}
            </p>
            {HAS_VALUE.has(q.id) && <ValueAddition q={q} />}
          </div>
        </li>
      ))}
    </ol>
  )
}

// Value addition: sourced points a student can add to an answer, by kind. Loaded a year at a time, when first opened.
const HAS_VALUE = new Set(VALUE_IDS)
const KINDS = [
  ['committee', 'Committee recommendations', 'समितियों की सिफारिशें'],
  ['data', 'Data', 'आंकड़े'],
  ['judgement', 'Judgements', 'न्यायालय के निर्णय'],
  ['case', 'Case studies and examples', 'केस स्टडी और उदाहरण'],
  ['report', 'Reports and quotes', 'रिपोर्ट और उद्धरण'],
  ['practice', 'Better practices', 'बेहतर कार्यप्रणालियां'],
  ['scheme', 'Schemes, laws and rules', 'योजनाएं, कानून और नियम'],
  ['way', 'Way forward', 'आगे की राह'],
]
// A point's kind is either one of KINDS or a heading written for that question, such as "Travellers' accounts".
// Written headings show in the order they were written, with the way forward last.
const headings = (points) => {
  const own = [...new Set(points.map((p) => p.k))].filter((k) => !KINDS.some(([kind]) => kind === k))
  return [...own.map((k) => [k, k, k]), ...KINDS]
}
function ValueAddition({ q }) {
  const [open, setOpen] = useState(false)
  const [points, setPoints] = useState(null)
  const [error, setError] = useState(false)
  const toggle = () => {
    setOpen(!open)
    if (open || points) return
    setError(false)
    getData(`/data/mains/value/${q.y}.json`, FRESH).then((d) => setPoints(d[q.id])).catch(() => setError(true))
  }
  return (
    <>
      <button type="button" className="va__btn" aria-expanded={open} onClick={toggle}>{open ? say('Hide value addition', 'वैल्यू एडिशन छिपाएं') : say('Value addition', 'वैल्यू एडिशन')}</button>
      {open && error && <p className="auth__msg auth__msg--error" role="alert">{say('The points could not be loaded. Check your connection, then close and open this again.', 'बिंदु लोड नहीं हो सके। अपना इंटरनेट कनेक्शन जांचें, फिर इसे बंद करके दोबारा खोलें।')}</p>}
      {open && points && (
        <div className="va">
          <p className="va__key"><b className="va__top">{say('Use first', 'पहले लिखें')}</b> {say('marks the strongest points, for when you have space for only a few.', 'सबसे मज़बूत बिंदु, जब जगह कम हो। बिंदु अभी अंग्रेज़ी में हैं।')}</p>
          {headings(points).map(([k, english, hindi]) => {
            const list = points.filter((p) => p.k === k)
            return list.length > 0 && (
              <section key={k} className="va__kind">
                <h4>{say(english, hindi)}</h4>
                <ul lang="en">
                  {list.map((p) => (
                    <li key={p.h}>
                      <b>{p.h}</b>{p.top && <span className="va__top">{say('Use first', 'पहले लिखें')}</span>}
                      <p>{p.t}</p>
                      <p className="va__src">{say('Source', 'स्रोत')}: {p.s.map(([name, url], i) => <span key={url + name}>{i > 0 && ' · '}<a href={url} target="_blank" rel="noopener noreferrer">{name}</a></span>)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

// Lines that start with "|" are table rows; the first row of each table is its heading.
function QuestionText({ text }) {
  if (!text.includes('\n|') && !text.startsWith('|')) return <p className="mq__text">{text}</p>
  const blocks = []
  for (const line of text.split('\n')) {
    const table = line.startsWith('|')
    const last = blocks[blocks.length - 1]
    if (last && last.table === table) last.lines.push(line)
    else blocks.push({ table, lines: [line] })
  }
  const cells = (line) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
  return blocks.map((b, i) => (b.table ? (
    <div key={i} className="mq__tablewrap">
      <table className="mq__table">
        <thead><tr>{cells(b.lines[0]).map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead>
        <tbody>{b.lines.slice(1).map((l, k) => <tr key={k}>{cells(l).map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  ) : <p key={i} className="mq__text">{b.lines.join('\n')}</p>))
}
