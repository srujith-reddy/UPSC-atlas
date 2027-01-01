import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import Spinner from '../Spinner.jsx'
import { FRESH, useData } from '../getData.js'
import { CSAT_LESSONS } from '../nav.js'
import { loadLesson } from './csatLessons/index.js'
import { METHODS } from './csatMethods.js'
import Paper from './Paper.jsx'
import { FactLists } from './CsatFacts.jsx'
import { FACTS } from './csatFacts.js'
import { LessonMenu, rememberLesson } from './CsatLessonMenu.jsx'
import { hindiPassage, hindiQuestion, isHindi, say, tr, useCsatLang } from './csatHindi/index.js'
import { hindiMarks } from './csatHindi/text.js'
import LangButton from './csatHindi/LangButton.jsx'
import './csat.css'

// One CSAT question type taught from zero (/prelims/csat/learn/:id): the basics, how to spot which tool a question needs,
// each tool step by step, real PYQs from easy to hard solved from the first thought, then traps.
// Lesson text: csatLessons/<id>.js. Questions: csat.json. Counts and practice links: csat-guide.json.

const LETTER = ['a', 'b', 'c', 'd']
const LEVELS = [
  ['level-0', 'Level 0', 'The basics', 'स्तर 0', 'मूल बातें'],
  ['level-1', 'Level 1', 'Spot it', 'स्तर 1', 'पहचानें'],
  ['level-2', 'Level 2', 'The tools', 'स्तर 2', 'तरीके'],
  ['by-heart', 'By heart', 'Ready facts', 'याद करें', 'तैयार तथ्य'], // only in lessons with lists in csatFacts.js
  ['level-3', 'Level 3', 'Solve PYQs', 'स्तर 3', 'PYQ हल करें'],
  ['level-4', 'Level 4', 'Traps', 'स्तर 4', 'आम गलतियाँ'],
]
const DIFFICULTY = { Easy: 'आसान', Medium: 'मध्यम', Hard: 'कठिन' }
const Work = (props) => <Paper {...props} hi={isHindi()} />
// a reading sheet beside a Hindi passage: the phrases to underline are the Hindi ones
const onHindi = (work, dict, passage) => work.map((b) => (b.mark && !b.text ? { ...b, mark: hindiMarks(b.mark, dict, passage) } : b))
const practiseLink = (p) => `/prelims/pyq/questions?${new URLSearchParams({ paper: 'csat', topic: p.topic, micro: p.micro })}`

// a question stem: plain lines become paragraphs, runs of markdown table lines (| a | b |) become a table
function Stem({ text }) {
  const blocks = []
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('|')) {
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      const last = blocks.at(-1)
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue
      if (last?.rows) last.rows.push(cells)
      else blocks.push({ rows: [cells] })
    } else blocks.push({ line })
  }
  return (
    <div className="cs__stem">
      {blocks.map((b, i) => (b.rows ? <Table key={i} columns={b.rows[0]} rows={b.rows.slice(1)} /> : <p key={i}>{b.line}</p>))}
    </div>
  )
}

function Table({ columns, rows }) {
  return (
    <div className="cs-l__qtable">
      <table>
        <thead><tr>{columns.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export default function CsatLesson() {
  const { id } = useParams()
  const { hi } = useCsatLang()
  const [lesson, setLesson] = useState(undefined)
  const [bank, bankFailed] = useData('/data/pyq/csat.json', FRESH)
  const [guide, guideFailed] = useData('/data/pyq/csat-guide.json', FRESH)
  const [error, setError] = useState(false)
  useEffect(() => {
    let live = true
    setError(false)
    setLesson((l) => (l?.id === id ? l : undefined)) // changing the language keeps the page in place
    loadLesson(id, hi).then((l) => { if (live) setLesson(l && { ...l, id }); if (l) rememberLesson(id) }).catch(() => live && setError(true))
    return () => { live = false }
  }, [id, hi])
  if (lesson === null) {
    return (
      <div className="page" lang={hi ? 'hi' : undefined}><p className="empty">{say('This lesson doesn’t exist yet.', 'यह पाठ अभी नहीं बना है।')} <Link to="/prelims/csat#methods">{say('See all CSAT question types', 'CSAT के सभी प्रकार देखें')}</Link></p></div>
    )
  }
  if (error || bankFailed || guideFailed) return <div className="page" lang={hi ? 'hi' : undefined}><p className="empty">{say('The lesson could not be loaded. Reload to try again.', 'पाठ लोड नहीं हो सका। पेज दोबारा लोड करके देखें।')}</p></div>
  if (!lesson || !bank || !guide) return <div className="page"><Spinner label={say('Loading the lesson…', 'पाठ लोड हो रहा है…')} /></div>
  const card = guide.cards.find((c) => c.id === id)
  const at = CSAT_LESSONS.findIndex(([x]) => x === id)
  const around = [[say('Previous lesson', 'पिछला पाठ'), CSAT_LESSONS[at - 1]], [say('Next lesson', 'अगला पाठ'), CSAT_LESSONS[at + 1]]]
  const byId = new Map(bank.questions.map((q) => [q.id, q]))
  const toolName = Object.fromEntries(lesson.tools.map((t) => [t.id, t.name]))
  return (
    <div className="page cs cs-l" lang={hi ? 'hi' : undefined}>
      <section className="hero hero--sm">
        <div className="cs__top"><p className="eyebrow"><Link to="/prelims">{say('Prelims', 'प्रारंभिक परीक्षा')}</Link> · <Link to="/prelims/csat">CSAT</Link> · {say('Lesson', 'पाठ')}</p><LangButton /></div>
        <h1 className="display">{say(<>{lesson.title}, step by step</>, <>{lesson.title}: चरण-दर-चरण</>)}</h1>
        <p className="lede">{lesson.intro}</p>
        {card && (
          <div className="cs__stats">
            <span>{say(<><b>{card.new}</b> questions a paper since {guide.meta.new_years[0]}</>, <>{guide.meta.new_years[0]} से <b>{card.new}</b> प्रश्न प्रति पेपर</>)}</span>
            <span>{say(<><b>{card.total}</b> PYQs since {guide.meta.years[0]}</>, <>{guide.meta.years[0]} से अब तक <b>{card.total}</b> PYQ</>)}</span>
            <span>{say(<><b>{lesson.ladder.length}</b> solved here, easy to hard</>, <><b>{lesson.ladder.length}</b> यहाँ हल किए हुए, आसान से कठिन</>)}</span>
          </div>
        )}
      </section>

      <div className="cs-l__bar">
        <LessonMenu cards={guide.cards} current={id} />
        <nav className="cs-l__nav" aria-label={say('Levels', 'स्तर')}>
          {LEVELS.filter(([anchor]) => anchor !== 'by-heart' || FACTS[id]).map(([anchor, n, label, hiN, hiLabel]) => <a key={anchor} href={`#${anchor}`}><b>{say(n, hiN)}</b>{say(label, hiLabel)}</a>)}
        </nav>
      </div>

      {/* ---------------------------------------------------------- level 0 */}
      <section className="cs__sec" id="level-0">
        <h2 className="cs__h2"><span className="cs-l__lv">{say('Level 0', 'स्तर 0')}</span>{say('The basics, from zero', 'मूल बातें, बिलकुल शुरू से')}</h2>
        <p className="cs__sub">{say('Learn these basics first. Already know a topic? Answer its “Check yourself” question. If you get it right, skip to the next topic.', 'पहले ये मूल बातें सीखें। कोई विषय पहले से आता है? तो उसका “खुद को जाँचें” वाला प्रश्न हल करें। उत्तर सही आए तो अगले विषय पर बढ़ जाएँ।')}</p>
        <div className="cs-l__basics">
          {lesson.basics.map((b, i) => (
            <article key={b.h} className="cs-l__block">
              <h3>{b.h}</h3>
              {b.text?.slice(0, b.table ? 0 : undefined).map((t) => <p key={t}>{t}</p>)}
              {b.table && (
                <table className="cs-l__table">
                  {b.head && <thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>}
                  <tbody>{b.table.map(([n, r]) => <tr key={n}><td>{n}</td><td>{r}</td></tr>)}</tbody>
                </table>
              )}
              {b.table && b.text?.map((t) => <p key={t}>{t}</p>)}
              {b.paper && <Work work={b.paper} small why={lesson.detail && (lesson.detail.basics?.[`${i}p`] || [])} />}
              {b.check && (
                <details className="cs-l__check">
                  <summary><b>{say('Check yourself:', 'खुद को जाँचें:')}</b> {b.check.q}</summary>
                  {b.check.paper ? <Work work={b.check.paper} small why={lesson.detail && (lesson.detail.basics?.[`${i}c`] || [])} /> : <p>{b.check.a}</p>}
                </details>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- level 1 */}
      <section className="cs__sec" id="level-1">
        <h2 className="cs__h2"><span className="cs-l__lv">{say('Level 1', 'स्तर 1')}</span>{say('Spot it: which tool does this question need?', 'पहचानें: इस प्रश्न में कौन-सा तरीका लगेगा?')}</h2>
        <p className="cs__sub">{say('Before solving anything, decide the tool. This first thought is what saves time in the exam.', 'हल शुरू करने से पहले तय करें कि कौन-सा तरीका लगेगा। परीक्षा में समय इसी पहले विचार से बचता है।')}</p>
        <h3 className="cs-l__h3">{say('The first 15 seconds', 'पहले 15 सेकंड')}</h3>
        <ol className="cs__steps">{lesson.spot.routine.map((s) => <li key={s}>{s}</li>)}</ol>
        <h3 className="cs-l__h3">{say('Clue in the question → tool to use', 'प्रश्न में संकेत → कौन-सा तरीका')}</h3>
        <div className="cs-l__cues" role="table">
          <div className="cs-l__cue cs-l__cue--head" role="row"><span role="columnheader">{say('If the question says…', 'प्रश्न में यह लिखा हो…')}</span><span role="columnheader">{say('Use', 'तो यह तरीका')}</span></div>
          {lesson.spot.cues.map(([see, tool, anchor]) => (
            <div key={see} className="cs-l__cue" role="row">
              <span role="cell">{see}</span>
              <span role="cell"><a href={`#tool-${anchor}`}>{tool}</a></span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- level 2 */}
      <section className="cs__sec" id="level-2">
        <h2 className="cs__h2"><span className="cs-l__lv">{say('Level 2', 'स्तर 2')}</span>{say('The tools, one at a time', 'तरीके, एक-एक करके')}</h2>
        <p className="cs__sub">
          {lesson.detail
            ? say('Each tool: when to use it, why it works, the steps, two examples with the reason for every line, the usual mistake, and one for you to try.', 'हर तरीके में: कब लगाएँ, क्यों काम करता है, चरण, हर पंक्ति के कारण के साथ दो उदाहरण, आम गलती, और आपके हल करने के लिए एक प्रश्न।')
            : say('Each tool: when to use it, the steps, and a tiny example to try in your head.', 'हर तरीके में: कब लगाएँ, चरण, और मन में हल करने के लिए एक छोटा उदाहरण।')}
        </p>
        <div className="cs-l__tools">
          {lesson.tools.map((t, k) => {
            const d = lesson.detail?.tools[t.id]
            const used = lesson.ladder.map((x, i) => ({ ...x, i, q: byId.get(x.id) })).filter((x) => x.tool === t.id && x.q)
            return (
            <article key={t.id} id={`tool-${t.id}`} className="cs-l__tool">
              <h3><span>{k + 1}</span>{t.name}</h3>
              <p className="cs-l__when"><b>{say('Use it when:', 'कब लगाएँ:')}</b> {t.when}</p>
              {d && <><h4>{say('Why it works', 'यह क्यों काम करता है')}</h4><p>{d.why}</p><h4>{say('The steps', 'चरण')}</h4></>}
              <ol className="cs__steps">{t.steps.map((s, i) => <li key={s}>{s}{d && <span className="cs-l__more">{d.steps[i]}</span>}</li>)}</ol>
              {t.paper ? (
                <div className="cs-l__egp"><p><b>{d ? say('Example 1', 'उदाहरण 1') : say('Tiny example', 'छोटा उदाहरण')}:</b> {t.eg}</p><Work work={t.paper} small why={d?.words} /></div>
              ) : <p className="cs-l__eg"><b>{say('Tiny example:', 'छोटा उदाहरण:')}</b> {t.eg}</p>}
              {d && (
                <>
                  <div className="cs-l__egp"><p><b>{say('Example 2:', 'उदाहरण 2:')}</b> {d.more.q}</p><Work work={d.more.paper} small why={[]} /></div>
                  <p className="cs__trap"><b>{say('The usual mistake:', 'आम गलती:')}</b> {d.slip}</p>
                  <details className="cs-l__check">
                    <summary><b>{say('Your turn:', 'अब आपकी बारी:')}</b> {d.try.q}</summary>
                    <Work work={d.try.paper} small why={[]} />
                    <p>{d.try.a}</p>
                  </details>
                </>
              )}
              {used.length > 0 && (
                <p className="cs-l__used"><span>{say('PYQs that use this tool:', 'इस तरीके वाले PYQ:')}</span>
                  {used.map((x) => <a key={x.id} href={`#pyq-${x.i + 1}`}>UPSC {x.q.year}, {say('Q', 'प्रश्न ')}{x.q.num}</a>)}
                </p>
              )}
            </article>
            )
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------- facts to know by heart */}
      {FACTS[id] && (
        <section className="cs__sec" id="by-heart">
          <h2 className="cs__h2"><span className="cs-l__lv">{say('By heart', 'याद करें')}</span>{say('Ready facts that save time', 'समय बचाने वाले तैयार तथ्य')}</h2>
          <p className="cs__sub">{say('Learn these, and you can write the result down instead of working it out. Read a list, hide the answers, and test yourself.', 'इन्हें याद कर लें, तो परिणाम निकालना नहीं पड़ेगा, सीधे लिख सकेंगे। सूची पढ़ें, उत्तर छिपाएँ और खुद को परखें।')}</p>
          <FactLists key={id} id={id} />
        </section>
      )}

      {/* ---------------------------------------------------------- level 3 */}
      <section className="cs__sec" id="level-3">
        <h2 className="cs__h2"><span className="cs-l__lv">{say('Level 3', 'स्तर 3')}</span>{say('Real PYQs, easy to hard', 'असली PYQ, आसान से कठिन')}</h2>
        <p className="cs__sub">
          {say('Try each one before opening the solution. Every solution starts where you should start: what do you notice, and which tool does that point to?', 'हल खोलने से पहले हर प्रश्न खुद करके देखें। हर हल वहीं से शुरू होता है जहाँ से आपको सोचना चाहिए: प्रश्न में क्या दिख रहा है, और वह किस तरीके की ओर इशारा करता है?')}
        </p>
        <div className="cs-l__ladder">
          {lesson.ladder.map((x, k) => {
            const q = byId.get(x.id)
            if (!q) return null
            const path = questionPath(q.id)
            const own = hi ? hindiQuestion(q.id) : null
            const english = bank.passages?.[q.passage]
            // a Hindi passage is used on the sheet only when every phrase to underline is known in it
            const hiPassage = own && hindiPassage(q.passage)
            const sheet = hiPassage && lesson.dict ? onHindi(x.paper, lesson.dict, hiPassage) : x.paper
            const ready = hiPassage && sheet.every((b) => typeof b === 'string' || !('mark' in b) || b.mark)
            const { stem, options, table } = own ? { table: q.table, ...own } : q
            const pen = x.full && !hi // a full English sheet: the first thought and the check are written on the paper too
            return (
              <article key={x.id} id={`pyq-${k + 1}`} className="cs-l__q">
                <header>
                  <span className={`cs-l__diff cs-l__diff--${x.level.toLowerCase()}`}>{say(x.level, DIFFICULTY[x.level])}</span>
                  <span className="cs-l__qn">{say(<>Question {k + 1} of {lesson.ladder.length} · UPSC {q.year}, Q{q.num}</>, <>{lesson.ladder.length} में से प्रश्न {k + 1} · UPSC {q.year}, प्रश्न {q.num}</>)}</span>
                </header>
                {hi && !own && <p className="cs__nohi">यह प्रश्न अभी केवल अंग्रेज़ी में उपलब्ध है।</p>}
                {q.passage && english && (
                  <details className="cs-l__passage" open>
                    <summary>{say('Passage', 'परिच्छेद')}</summary>
                    <p>{hiPassage || english}</p>
                  </details>
                )}
                <Stem text={stem} />
                {table && <Table columns={table.columns} rows={table.rows} />}
                <ol className="cs__opts">{options.map((o, i) => <li key={i}><span>({LETTER[i]})</span>{o}</li>)}</ol>
                <details className="cs-l__sol">
                  <summary>{say('Show the solution', 'हल देखें')}</summary>
                  <div className="cs-l__think">
                    {!pen && <p><b>{say('1. What do you notice?', '1. आपको क्या दिख रहा है?')}</b> {x.notice}</p>}
                    <p><b>{pen ? 'Which tool?' : say('2. Which tool?', '2. कौन-सा तरीका?')}</b> <a href={`#tool-${x.tool}`}>{toolName[x.tool]}</a></p>
                    {pen ? (
                      <div>
                        <b>Solved on paper, step by step</b>
                        <Work work={x.paper} q={{ ...q, stem, options, passage: english }} why={[]} see={x.notice} check={x.check} tip={x.tip} />
                      </div>
                    ) : x.paper ? (
                      <div>
                        <b>{say(
                          <>3. On your {x.steps ? 'rough sheet' : 'question paper'}{lesson.detail && ', with the reason for each line'}</>,
                          <>3. आपकी {x.steps ? 'रफ़ शीट' : 'प्रश्न-पुस्तिका'} पर{lesson.detail && ', हर पंक्ति के कारण के साथ'}</>,
                        )}</b>
                        <Work work={ready ? sheet : x.paper} q={{ ...q, stem, options, passage: ready ? hiPassage : english }} why={lesson.detail?.why[x.id]} tip={x.tip} />
                        {!lesson.detail && x.steps && <><h4>{say('In words', 'शब्दों में')}</h4><ol className="cs__steps cs__steps--worked">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol></>}
                      </div>
                    ) : <div><b>{say('3. Step by step', '3. चरण-दर-चरण')}</b><ol className="cs__steps cs__steps--worked">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>}
                    {!pen && <p><b>{say('4. Check:', '4. जाँच:')}</b> {x.check}</p>}
                  </div>
                  <p className="cs__ans">{say('Answer', 'उत्तर')}: ({q.answer}) {options[LETTER.indexOf(q.answer)]}{path && <> · <Link to={path}>{say('Open this question', 'यह प्रश्न खोलें')}</Link></>}</p>
                </details>
              </article>
            )
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------- level 4 */}
      <section className="cs__sec" id="level-4">
        <h2 className="cs__h2"><span className="cs-l__lv">{say('Level 4', 'स्तर 4')}</span>{say('Traps and checks', 'आम गलतियाँ और जाँच')}</h2>
        <div className="cs-l__traps">
          {lesson.traps.map(([h, t]) => <div key={h} className="cs__trap"><b>{h}{say('.', '।')}</b> {t}</div>)}
        </div>
        <p className="cs__take"><span>{say('Time', 'समय')}</span>{lesson.speed}</p>
        {card && (
          <div className="cs__practise">
            <span>{say(<>Practise all {card.total} PYQs:</>, <>सभी {card.total} PYQ का अभ्यास करें:</>)}</span>
            {card.parts.map((p) => <Link key={p.micro} to={practiseLink(p)}>{tr(p.label)} <i>{p.n}</i></Link>)}
          </div>
        )}
        <nav className="cs-l__around" aria-label={say('Other lessons', 'दूसरे पाठ')}>
          {around.map(([label, l]) => (l
            ? <Link key={label} to={`/prelims/csat/learn/${l[0]}`}><small>{label}</small><strong>{tr(l[1])}</strong></Link>
            : <span key={label} />))}
        </nav>
        <p className="cs__note"><Link to={`/prelims/csat#csat-${id}`}>{say(<>Back to the {METHODS[id]?.title || 'CSAT'} card</>, <>वापस “{tr(METHODS[id]?.title || 'CSAT')}” कार्ड पर</>)}</Link> · <Link to="/prelims/csat#methods">{say('All CSAT question types', 'CSAT के सभी प्रकार')}</Link></p>
      </section>
    </div>
  )
}
