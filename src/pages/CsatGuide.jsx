import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import { useHistoryView } from '../useRouteScroll.js'
import Spinner from '../Spinner.jsx'
import { FRESH, useData } from '../getData.js'
import { METHODS, SECTIONS } from './csatMethods.js'
import CsatReadingTricks from './CsatReadingTricks.jsx'
import { LESSONS } from './csatLessons/index.js'
import { LessonList, lastLesson } from './CsatLessonMenu.jsx'
import { CSAT_LESSONS } from '../nav.js'
import { hindiPassage, hindiQuestion, say, tr, trAll, useCsatLang } from './csatHindi/index.js'
import LangButton from './csatHindi/LangButton.jsx'
import './csat.css'

// CSAT (GS Paper II): how the paper has changed since 2011, what to practise first, and a method card for every question
// type UPSC repeats, each with a real PYQ worked step by step. Numbers from scripts/analyse_csat.py (csat-guide.json).

const QUESTIONS = 80
const MARK = 2.5
const PENALTY = MARK / 3
const PASS = 66  // 33% of 200
// the passages of the worked reading examples, for their Hindi text
const PASSAGES = { 'csat-2023-A-023': '2023-P09', 'csat-2025-A-014': '2025-P04', 'csat-2022-A-051': '2022-P10', 'csat-2024-A-051': '2024-P11' }
const LETTER = ['a', 'b', 'c', 'd']
const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString('en-IN')
const practiseLink = (p) => `/prelims/pyq/questions?${new URLSearchParams({ paper: 'csat', topic: p.topic, micro: p.micro })}`

const MOVES = ['wheel', 'touchstart', 'keydown', 'pointerdown']
const jumped = new Set()  // history entries whose card link has been followed: Back returns to where the reader was

export default function CsatGuide() {
  const [data, error] = useData('/data/pyq/csat-guide.json', FRESH)
  const { key } = useLocation()
  const { hi } = useCsatLang()
  const [tab, setTab] = useHistoryView('csat-tab', 'maths', true)
  // a link to #csat-<card id> opens that card's tab
  useEffect(() => {
    if (!data) return
    const id = decodeURIComponent(window.location.hash.replace('#csat-', ''))
    const card = data.cards.find((c) => c.id === id)
    if (!card || jumped.has(key)) return
    const mark = setTimeout(() => jumped.add(key))
    setTab(card.section)
    // the parts above the cards load a moment later and push them down, so keep the card at the top until the reader moves
    const show = () => document.getElementById(`csat-${id}`)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    const watch = new ResizeObserver(show)
    const stop = () => { watch.disconnect(); clearTimeout(timer); clearTimeout(mark); MOVES.forEach((e) => window.removeEventListener(e, stop)) }
    const timer = setTimeout(stop, 4000)
    MOVES.forEach((e) => window.addEventListener(e, stop, { passive: true }))
    watch.observe(document.querySelector('.main'))
    return stop
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  if (error) return <div className="page" lang={hi ? 'hi' : undefined}><p className="empty">{say('The CSAT guide could not be loaded. Reload to try again.', 'CSAT गाइड लोड नहीं हो सकी। पेज दोबारा लोड करके देखें।')}</p></div>
  if (!data) return <div className="page"><Spinner label={say('Loading the CSAT guide…', 'CSAT गाइड लोड हो रही है…')} /></div>
  const { meta } = data
  const last = lastLesson()
  const covered = Math.round((100 * data.cards.reduce((s, c) => s + c.total, 0)) / meta.questions)
  const open = (id, section) => {
    setTab(section)
    setTimeout(() => document.getElementById(`csat-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
  }
  return (
    <div className="page cs" lang={hi ? 'hi' : undefined}>
      <section className="hero hero--sm">
        <div className="cs__top"><p className="eyebrow"><Link to="/prelims">{say('Prelims', 'प्रारंभिक परीक्षा')}</Link> · CSAT</p><LangButton /></div>
        <h1 className="display">{say('CSAT: what UPSC asks, and how to solve it', 'CSAT: UPSC क्या पूछता है और उसे कैसे हल करें')}</h1>
        <p className="lede">
          {say(
            <>We sorted all {meta.questions.toLocaleString('en-IN')} CSAT questions from {meta.years[0]} to {meta.years[1]} by type, to show how the paper has changed,
              which question types to practise first, and a method for each one, worked on a real past question.</>,
            <>हमने {meta.years[0]} से {meta.years[1]} तक के CSAT के सभी {meta.questions.toLocaleString('en-IN')} प्रश्नों को प्रकार के अनुसार बाँटा है। इससे पता चलता है कि पेपर कैसे बदला है
              और किन प्रश्नों का अभ्यास पहले करना चाहिए। हर प्रकार को हल करने का तरीका भी दिया है, जिसे पिछले वर्षों के एक असली प्रश्न पर करके दिखाया गया है।</>,
          )}
        </p>
        <div className="cs__stats">
          <span><b>{QUESTIONS}</b> {say('questions, 2 hours', 'प्रश्न, 2 घंटे')}</span>
          <span><b>{MARK}</b> {say('marks each', 'अंक प्रति प्रश्न')}</span>
          <span><b>−{fmt(PENALTY)}</b> {say('for a wrong answer', 'अंक गलत उत्तर पर')}</span>
          <span>{say(<><b>{PASS}</b> of 200 to qualify (33%)</>, <>उत्तीर्ण होने के लिए 200 में से <b>{PASS}</b> अंक (33%)</>)}</span>
        </div>
      </section>

      <section className="cs__sec" id="lessons">
        <h2 className="cs__h2">{say('Step-by-step lessons', 'चरण-दर-चरण पाठ')}</h2>
        <p className="cs__sub">{say(
          <>{CSAT_LESSONS.length} lessons, one for each question type. Each starts from zero and ends with the hardest PYQs. Tap one to open it.</>,
          <>{CSAT_LESSONS.length} पाठ हैं, हर प्रकार के प्रश्न के लिए एक। हर पाठ बिलकुल शुरू से चलता है और सबसे कठिन PYQ पर खत्म होता है। खोलने के लिए किसी पाठ पर टैप करें।</>,
        )}</p>
        {last && <Link className="cs-m__last" to={`/prelims/csat/learn/${last[0]}`}><small>{say('Continue where you left off', 'जहाँ छोड़ा था, वहीं से आगे पढ़ें')}</small><b>{tr(last[1])} →</b></Link>}
        <LessonList cards={data.cards} />
        <Link className="cs__learn cs__learn--facts" to="/prelims/csat/check"><b>{say('CSAT check', 'CSAT जाँच')}</b><span>{say('15 recent questions at exam pace, to see how good you are at comprehension, maths and reasoning', 'परीक्षा की गति से 15 हाल के प्रश्न। इनसे पता चलता है कि गद्यांश, गणित और तर्कशक्ति में आप कैसे हैं')}</span></Link>
        <Link className="cs__learn cs__learn--facts" to="/prelims/csat/facts"><b>{say('Facts to know by heart', 'याद रखने योग्य तथ्य')}</b><span>{say('Primes, digit counts, squares, fractions, clock angles, painted cubes: the lists that save time in the exam, all on one page', 'अभाज्य संख्याएँ, अंकों की गिनती, वर्ग, भिन्न, घड़ी के कोण, रंगे हुए घन: परीक्षा में समय बचाने वाली सभी सूचियाँ एक ही पेज पर')}</span></Link>
      </section>

      <PassMark />

      <PaperShift data={data} />

      <Priorities data={data} onOpen={open} />

      <CsatReadingTricks />

      <section className="cs__sec" id="methods">
        <h2 className="cs__h2">{say('How to solve each type', 'हर प्रकार के प्रश्न को कैसे हल करें')}</h2>
        <p className="cs__sub">
          {say(
            <>{data.cards.length} question types cover {covered}% of every CSAT question since {meta.years[0]}.
              Each card says how to spot the type, how to solve it, the usual trap, and works one real PYQ step by step.</>,
            <>{meta.years[0]} से अब तक के CSAT के {covered}% प्रश्न इन {data.cards.length} प्रकारों में आ जाते हैं।
              हर कार्ड बताता है कि उस प्रकार को कैसे पहचानें, कैसे हल करें और आम गलती क्या होती है। साथ में एक असली PYQ चरण-दर-चरण हल किया गया है।</>,
          )}
        </p>
        <div className="cs__tabs" role="tablist" aria-label={say('Section', 'खंड')}>
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={tab === s.id} onClick={() => setTab(s.id)}>
              {tr(s.label)}<span>{data.cards.filter((c) => c.section === s.id).length}</span>
            </button>
          ))}
        </div>
        <p className="cs__tabhint">{tr(SECTIONS.find((s) => s.id === tab)?.hint)}</p>
        <div className="cs__cards">
          {data.cards.filter((c) => c.section === tab).sort((a, b) => b.new - a.new).map((c) => <MethodCard key={c.id} c={c} meta={meta} />)}
        </div>
      </section>

      <section className="cs__sec cs__foot">
        <h2 className="cs__h2">{say('Not covered by a card', 'जिन पर कार्ड नहीं है')}</h2>
        <ul>
          {data.not_carded.filter((x) => x.label === 'Decision Making').map((x) => (
            <li key={x.label}>{say(
              <><b>Decision making</b> ({x.n} questions) appeared only in {x.years.join(', ')}, when these questions had no negative marks. UPSC has not set this type since.</>,
              <><b>निर्णयन</b> ({x.n} प्रश्न) केवल {x.years.join(', ')} में आया था, और तब इन प्रश्नों में गलत उत्तर पर अंक नहीं कटते थे। उसके बाद UPSC ने यह प्रकार नहीं पूछा।</>,
            )}</li>
          ))}
          {(() => {
            const comm = data.not_carded.filter((x) => x.years.length === 1 && x.years[0] === meta.years[1])
            const n = comm.reduce((s, x) => s + x.n, 0)
            return n > 0 && (
              <li>{say(
                <><b>Communication and interpersonal skills</b> ({n} questions: {comm.map((x) => x.label.toLowerCase()).join(', ')}) are new in {meta.years[1]}.
                  One paper is too few to call a trend; read them in the <Link to={`/prelims/pyq/csat/${meta.years[1]}`}>{meta.years[1]} paper</Link>.</>,
                <><b>संचार और अंतर-वैयक्तिक कौशल</b> ({n} प्रश्न: {comm.map((x) => tr(x.label)).join(', ')}) {meta.years[1]} में पहली बार आए।
                  एक पेपर से रुझान नहीं कहा जा सकता; इन्हें <Link to={`/prelims/pyq/csat/${meta.years[1]}`}>{meta.years[1]} के पेपर</Link> में पढ़ें।</>,
              )}</li>
            )
          })()}
          {data.not_carded.filter((x) => x.label === 'Meaning and Vocabulary').map((x) => (
            <li key={x.label}>{say(
              <><b>Word meaning</b> ({x.n} questions since {x.years[0]}): rare. Read the sentence around the word and pick the meaning that fits there.</>,
              <><b>शब्द का अर्थ</b> ({x.years[0]} से अब तक {x.n} प्रश्न): बहुत कम पूछा जाता है। शब्द जिस वाक्य में आया है उसे पढ़ें और वही अर्थ चुनें जो वहाँ ठीक बैठे।</>,
            )}</li>
          ))}
        </ul>
        <p className="cs__note">
          {say(
            <>Counts use the same topic tags as the <Link to="/prelims/pyq?paper=csat">CSAT PYQs</Link> page, so every “Practise” link opens exactly the questions counted.</>,
            <>यहाँ की गिनती <Link to="/prelims/pyq?paper=csat">CSAT PYQ</Link> पेज के विषय-टैग से ही की गई है, इसलिए “अभ्यास करें” का हर लिंक ठीक वही प्रश्न खोलता है जो गिने गए हैं।</>,
          )}
          {meta.provisional_years.length > 0 && say(
            <> The {meta.provisional_years.join(', ')} answers are from the provisional key.</>,
            <> {meta.provisional_years.join(', ')} के उत्तर अनंतिम उत्तर कुंजी से हैं।</>,
          )}
        </p>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------- pass mark
function PassMark() {
  const [tried, setTried] = useState(35)
  const [right, setRight] = useState(30)
  const r = Math.min(right, tried)
  const wrong = tried - r
  const score = r * MARK - wrong * PENALTY
  const ok = score >= PASS
  // fewest right answers that qualify with this many wrong
  const need = (w) => Math.ceil((PASS + w * PENALTY) / MARK - 1e-9)
  return (
    <section className="cs__sec" id="pass-mark">
      <h2 className="cs__h2">{say('The pass mark in plain numbers', 'उत्तीर्ण अंक, सीधी गिनती में')}</h2>
      <p className="cs__sub">
        {say(
          <>CSAT only has to be cleared, but under {PASS} you are out of Prelims, however well you do in GS Paper I. {Math.ceil(PASS / MARK)} right answers and no wrong ones is enough
            ({fmt(Math.ceil(PASS / MARK) * MARK)} marks). Each wrong answer takes away a third of a right one.</>,
          <>CSAT में केवल उत्तीर्ण होना है। लेकिन {PASS} से कम अंक आए तो आप प्रारंभिक परीक्षा से बाहर हो जाते हैं, चाहे GS पेपर I कितना भी अच्छा गया हो। {Math.ceil(PASS / MARK)} उत्तर सही हों और एक भी गलत न हो, तो
            इतना काफ़ी है ({fmt(Math.ceil(PASS / MARK) * MARK)} अंक)। हर गलत उत्तर एक सही उत्तर के एक-तिहाई अंक काट लेता है।</>,
        )}
      </p>
      <div className="cs__calc">
        <label>
          <span>{say('Questions you attempt', 'आपने कितने प्रश्न हल किए')} <b>{tried}</b></span>
          <input type="range" min="27" max="80" value={tried} onChange={(e) => { const t = Number(e.target.value); setTried(t); if (right > t) setRight(t) }} />
        </label>
        <label>
          <span>{say('Of those, right', 'उनमें से सही')} <b>{r}</b> <i>({Math.round((100 * r) / tried)}% {say('accuracy', 'सही')})</i></span>
          <input type="range" min="0" max={tried} value={r} onChange={(e) => setRight(Number(e.target.value))} />
        </label>
        <div className={`cs__score ${ok ? 'is-ok' : 'is-bad'}`} aria-live="polite">
          <b>{fmt(score)}</b> / 200
          <span>{ok ? say(`Qualifies, ${fmt(score - PASS)} above ${PASS}`, `उत्तीर्ण, ${PASS} से ${fmt(score - PASS)} अधिक`) : say(`${fmt(PASS - score)} short of ${PASS}`, `${PASS} से ${fmt(PASS - score)} कम`)}</span>
          <small>{r} × {MARK} − {wrong} × {fmt(PENALTY)}</small>
        </div>
      </div>
      <table className="cs__need">
        <caption>{say('Right answers you need, by how many you get wrong', 'कितने उत्तर गलत होने पर कितने सही चाहिए')}</caption>
        <thead><tr><th>{say('Wrong', 'गलत')}</th>{[0, 5, 10, 15, 20].map((w) => <th key={w}>{w}</th>)}</tr></thead>
        <tbody><tr><th>{say('Right needed', 'सही चाहिए')}</th>{[0, 5, 10, 15, 20].map((w) => <td key={w}>{need(w)}</td>)}</tr></tbody>
      </table>
      <p className="cs__take">
        <span>{say('In plain words', 'सरल शब्दों में')}</span>
        {say(
          <>Accuracy matters more than attempts. Every 3 wrong answers cancel one right one, so 35 careful attempts with 30 right ({fmt(30 * MARK - 5 * PENALTY)}) beat
            50 rushed attempts with 32 right ({fmt(32 * MARK - 18 * PENALTY)}).</>,
          <>ज़्यादा प्रश्न हल करने से ज़्यादा ज़रूरी है सही हल करना। हर 3 गलत उत्तर एक सही उत्तर के अंक खत्म कर देते हैं। इसलिए ध्यान से हल किए 35 प्रश्न, जिनमें 30 सही हों ({fmt(30 * MARK - 5 * PENALTY)} अंक),
            जल्दबाज़ी में हल किए 50 प्रश्नों से बेहतर हैं, जिनमें 32 सही हों ({fmt(32 * MARK - 18 * PENALTY)} अंक)।</>,
        )}
      </p>
    </section>
  )
}

// ---------------------------------------------------------------- how the paper changed
function PaperShift({ data }) {
  const { by_year: rows, meta } = data
  const avg = (key, from, to) => {
    const r = rows.filter((x) => x.year >= from && x.year <= to)
    return Math.round(r.reduce((s, x) => s + x[key], 0) / r.length)
  }
  const [o0, o1] = meta.old_years
  const [n0, n1] = meta.new_years
  const parts = [['maths', tr('Maths & data')], ['reading', tr('Reading')], ['reasoning', tr('Reasoning')]]
  return (
    <section className="cs__sec" id="paper">
      <h2 className="cs__h2">{say('How the paper has changed', 'पेपर कैसे बदला है')}</h2>
      <p className="cs__sub">{say(<>Questions from each section, out of {QUESTIONS}, every year since {meta.years[0]}.</>, <>{meta.years[0]} से हर वर्ष, {QUESTIONS} में से हर खंड के कितने प्रश्न आए।</>)}</p>
      <div className="cs__legend">{parts.map(([k, l]) => <span key={k}><i className={`cs--${k}`} />{l}</span>)}</div>
      <div className="cs__years" role="table" aria-label={say('Questions per section by year', 'हर वर्ष हर खंड के प्रश्न')}>
        {rows.map((r) => (
          <div key={r.year} className="cs__year" role="row">
            <span role="rowheader">{r.year}</span>
            <div className="cs__stack" role="cell">
              {parts.map(([k, l]) => (
                <i key={k} className={`cs--${k}`} style={{ width: `${(100 * r[k]) / QUESTIONS}%` }} title={say(`${r.year}, ${l}: ${r[k]} of ${QUESTIONS}`, `${r.year}, ${l}: ${QUESTIONS} में से ${r[k]}`)}>{r[k] >= 8 ? r[k] : ''}</i>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="cs__take">
        <span>{say('In plain words', 'सरल शब्दों में')}</span>
        {say(
          <>Maths has grown from about {avg('maths', o0, o1)} questions a paper in {o0}–{o1} to {avg('maths', n0, n1)} in {n0}–{n1}, and is now the biggest section.
            Reading has shrunk from {avg('reading', o0, o1)} to {avg('reading', n0, n1)}, and reasoning from {avg('reasoning', o0, o1)} to {avg('reasoning', n0, n1)}.
            Old CSAT books lean on reading and charts; recent papers want number work.</>,
          <>{o0}–{o1} में गणित के लगभग {avg('maths', o0, o1)} प्रश्न प्रति पेपर आते थे। {n0}–{n1} में ये {avg('maths', n0, n1)} हो गए, और अब यही सबसे बड़ा खंड है।
            परिच्छेद के प्रश्न {avg('reading', o0, o1)} से घटकर {avg('reading', n0, n1)} और तर्कशक्ति के {avg('reasoning', o0, o1)} से घटकर {avg('reasoning', n0, n1)} रह गए हैं।
            CSAT की पुरानी किताबें परिच्छेद और चार्ट पर ज़ोर देती हैं, जबकि हाल के पेपर संख्याओं के प्रश्न पूछते हैं।</>,
        )}
      </p>
    </section>
  )
}

// ---------------------------------------------------------------- what to practise first
function Priorities({ data, onOpen }) {
  const { meta } = data
  const cards = [...data.cards].sort((a, b) => b.new - a.new)
  const max = Math.max(...cards.map((c) => Math.max(c.new, c.old)))
  return (
    <section className="cs__sec" id="priorities">
      <h2 className="cs__h2">{say('What to practise first', 'पहले किसका अभ्यास करें')}</h2>
      <p className="cs__sub">
        {say(
          <>Every question type, by how many questions it gets per paper since {meta.new_years[0]}. The faint bar is {meta.old_years[0]}–{meta.old_years[1]}, for comparison.
            Tap a type to open its method.</>,
          <>प्रश्नों के सभी प्रकार, इस क्रम में कि {meta.new_years[0]} से हर पेपर में औसतन कितने प्रश्न आते हैं। तुलना के लिए हल्के रंग की पट्टी {meta.old_years[0]}–{meta.old_years[1]} की है।
            तरीका देखने के लिए किसी प्रकार पर टैप करें।</>,
        )}
      </p>
      <ol className="cs__prio">
        {cards.map((c) => {
          const m = METHODS[c.id]
          const up = c.new - c.old
          return (
            <li key={c.id}>
              <button type="button" onClick={() => onOpen(c.id, c.section)}>
                <span className="cs__prio-name"><i className={`cs--${c.section}`} aria-hidden />{tr(m?.title || c.id)}</span>
                <span className="cs__prio-bars" aria-hidden>
                  <span className="cs__prio-old" style={{ width: `${(100 * c.old) / max}%` }} />
                  <span className={`cs__prio-new cs--${c.section}`} style={{ width: `${(100 * c.new) / max}%` }} />
                </span>
                <span className="cs__prio-n"><b>{c.new}</b> {say('a paper', 'प्रति पेपर')}</span>
                <span className={`cs__prio-trend ${up >= 1 ? 'is-up' : up <= -1 ? 'is-down' : ''}`}>
                  {up >= 1 ? say(`up from ${c.old}`, `${c.old} से बढ़े`) : up <= -1 ? say(`down from ${c.old}`, `${c.old} से घटे`) : say('steady', 'लगभग उतने ही')}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="cs__take">
        <span>{say('In plain words', 'सरल शब्दों में')}</span>
        {say(
          <>The fastest risers are number questions: remainders and divisibility, digits, counting, and data sufficiency, which barely existed before {meta.new_years[0] - 5}.
            Long puzzles and chart reading, once the core of the paper, now get only a few questions each.</>,
          <>सबसे तेज़ी से संख्याओं के प्रश्न बढ़े हैं: शेषफल और विभाज्यता, अंक, गिनती, और आँकड़ों की पर्याप्तता, जो {meta.new_years[0] - 5} से पहले लगभग आती ही नहीं थी।
            लंबी पहेलियाँ और चार्ट कभी पेपर का मुख्य हिस्सा थे, पर अब इनसे गिने-चुने प्रश्न ही आते हैं।</>,
        )}
      </p>
    </section>
  )
}

// ---------------------------------------------------------------- one method card
function MethodCard({ c, meta }) {
  const m = trAll(METHODS[c.id])
  const own = hindiQuestion(c.example.id)
  const ex = { ...c.example, ...own, passage: c.example.passage && (hindiPassage(PASSAGES[c.example.id]) || c.example.passage) }
  const path = questionPath(ex.id)
  if (!m) return null
  return (
    <article className={`cs__card cs__card--${c.section}`} id={`csat-${c.id}`}>
      <header>
        <h3>{m.title}</h3>
        <span className="cs__card-n">{say(<><b>{c.new}</b> a paper since {meta.new_years[0]} · {c.total} PYQs in all</>, <>{meta.new_years[0]} से <b>{c.new}</b> प्रति पेपर · कुल {c.total} PYQ</>)}</span>
      </header>
      <p className="cs__looks"><b>{say('Looks like:', 'कैसा दिखता है:')}</b> {m.looks}</p>
      {LESSONS[c.id] && (
        <Link className="cs__learn" to={`/prelims/csat/learn/${c.id}`}>
          <b>{say('Learn it step by step', 'चरण-दर-चरण सीखें')}</b><span>{say(<>From the basics to the hardest PYQs: {LESSONS[c.id]} solved, easy to hard</>, <>मूल बातों से सबसे कठिन PYQ तक: {LESSONS[c.id]} हल किए हुए, आसान से कठिन</>)}</span>
        </Link>
      )}
      <h4>{say('How to solve it', 'कैसे हल करें')}</h4>
      <ol className="cs__steps">{m.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="cs__trap"><b>{say('The usual trap:', 'आम गलती:')}</b> {m.trap}</p>
      <details className="cs__ex">
        <summary>{say(<>Worked example: UPSC {ex.year}, question {ex.num}</>, <>हल किया हुआ उदाहरण: UPSC {ex.year}, प्रश्न {ex.num}</>)}</summary>
        {!own && say(null, <p className="cs__nohi">यह प्रश्न अभी केवल अंग्रेज़ी में उपलब्ध है।</p>)}
        {ex.passage && <blockquote className="cs__passage">{ex.passage}</blockquote>}
        <p className="cs__stem">{ex.stem}</p>
        <ol className="cs__opts">
          {ex.options.map((o, k) => <li key={k} className={LETTER[k] === ex.answer ? 'is-ans' : ''}><span>({LETTER[k]})</span>{o}</li>)}
        </ol>
        <h4>{say('Solving it', 'हल')}</h4>
        <ol className="cs__steps cs__steps--worked">{m.worked.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="cs__ans">{say('Answer', 'उत्तर')}: ({ex.answer}){path && <> · <Link to={path}>{say('Open this question', 'यह प्रश्न खोलें')}</Link></>}</p>
      </details>
      <div className="cs__practise">
        <span>{say('Practise:', 'अभ्यास करें:')}</span>
        {c.parts.map((p) => <Link key={p.micro} to={practiseLink(p)}>{tr(p.label)} <i>{p.n}</i></Link>)}
      </div>
    </article>
  )
}
