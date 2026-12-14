import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { useHistoryView } from '../useRouteScroll.js'
import Spinner from '../Spinner.jsx'
import { QuestionTable, noteMistake } from './Pyq.jsx'
import AnswerPatterns from './AnswerPatterns.jsx'
import './tricks.css'

// Prelims elimination tricks, each tested against every CSE Prelims GS question since 2011.
// The numbers come from scripts/analyse_tricks.py (public/data/pyq/tricks.json).

// plain-words verdicts; `group` decides which tab a trick sits in
const VERDICT = {
  strong: { label: 'Use it', tone: 'good', group: 'use', text: 'Works most of the time.' },
  useful: { label: 'Tie-breaker', tone: 'ok', group: 'use', text: 'Works more often than not. Use it when you’re stuck between two options.' },
  signal: { label: 'Just a hint', tone: 'warn', group: 'careful', text: 'Makes a statement a bit suspicious, but it’s still wrong about half the time. Don’t cut an option on this alone.' },
  weak: { label: 'Last resort', tone: 'muted', group: 'skip', text: 'Barely better than a blind guess. Use it only when nothing else is left.' },
  fails: { label: 'Backfires', tone: 'bad', group: 'skip', text: 'You’d do better without it. Avoid it.' },
  'too-few': { label: 'High risk', tone: 'risk', group: 'unclear', text: 'UPSC has used this pattern too rarely to trust. Even where the numbers look good, a few lucky questions could explain them, so leaning on it is a gamble.' },
}
const ORDER = ['strong', 'useful', 'signal', 'weak', 'fails', 'too-few']
const TABS = [
  { id: 'use', label: 'Use these', hint: 'They do clearly better than not using a trick at all.' },
  { id: 'careful', label: 'Be careful', hint: 'A hint at best. Don’t cut options on these alone.' },
  { id: 'skip', label: 'Last resort', hint: 'Popular, but the answer keys say they barely beat a blind guess, and the ones marked “Backfires” do worse. Use them only when nothing else is left.' },
  { id: 'unclear', label: 'High risk', hint: 'UPSC has used these too rarely to judge. Some look good, but on so few PYQs that could be luck. Using them is a gamble.' },
]
const SOURCE = (t) => (t.found ? 'Found in the data' : 'Common trick')
const LETTER = ['a', 'b', 'c', 'd']
const qn = (n) => (n === 1 ? 'question' : 'questions')
const times = (n) => (n === 1 ? 'time' : 'times')

// the page is read one chapter at a time, in three parts; ?c=<id> in the URL says which, so Back and links work
const CHAPTERS = [
  { id: 'start', part: 'The tricks', label: 'The short version', blurb: 'What works, what doesn’t, in two minutes' },
  { id: 'tricks', part: 'The tricks', label: 'All tricks, tested', blurb: 'Every trick with its score, by result or by subject' },
  { id: 'practice', part: 'The tricks', label: 'Practise on PYQs', blurb: 'Real questions where a trick gets you there' },
  { id: 'combine', part: 'In the exam hall', label: 'Two tricks, one question', blurb: 'Score the options, don’t cut with every trick' },
  { id: 'knowledge', part: 'In the exam hall', label: 'Knowing one statement', blurb: 'What partial knowledge is worth' },
  { id: 'lean-true', part: 'In the exam hall', label: 'Guess the rest as true?', blurb: 'When you are sure of some statements' },
  { id: 'marks', part: 'The evidence', label: 'Marks from tricks alone', blurb: 'Group by group, trick by trick, subject by subject' },
  { id: 'answers', part: 'The evidence', label: 'Is any letter luckier?', blurb: 'Answer patterns by question type' },
  { id: 'if-upsc-changes', part: 'The evidence', label: 'If UPSC changes', blurb: 'What would break, and how to stay safe' },
]
const PARTS = [...new Set(CHAPTERS.map((c) => c.part))]
// links between chapters: <ToChapter to="marks">…</ToChapter>
const GoTo = createContext(() => {})
function ToChapter({ to, children }) {
  const go = useContext(GoTo)
  return <a href={`?c=${to}`} className="tkc__xref" onClick={(e) => { e.preventDefault(); go(to) }}>{children}</a>
}
const chapterName = (id) => CHAPTERS.find((c) => c.id === id)?.label

export default function Tricks() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  // The view, the open trick and any open popup (step by step, practice) belong to this history entry, so Back from a
  // question link brings the page back exactly as it was, popup and step included (the page's scroll is restored by App).
  const [tab, setTab] = useHistoryView('tricks-tab', 'use', true)
  const [by, setBy] = useHistoryView('tricks-by', 'result', true)
  const [subject, setSubject] = useHistoryView('tricks-subject', null, true)
  const [row, setRow] = useHistoryView('tricks-row', null, true)
  // a compact list, or every trick as a full card with its score, bar and real example showing (the older layout)
  const [layout, setLayout] = useHistoryView('tricks-layout', 'list', true)
  // null | { kind: 'walk', id, step } | { kind: 'practice' | 'newp', id, idx, cut, shown } | { kind: 'mixed', idx, cut, shown }
  const [open, setOpen] = useHistoryView('tricks-open', null)
  const returning = useNavigationType() === 'POP' && (window.history.state?.idx ?? 0) > 0
  const { search, hash } = useLocation()
  const navigate = useNavigate()
  const topRef = useRef(null)
  const asked = new URLSearchParams(search).get('c')
  // old links to a section (#marks, #knowledge…) still land on the right chapter
  const fromHash = CHAPTERS.find((c) => `#${c.id}` === hash)?.id
  const sec = CHAPTERS.some((c) => c.id === asked) ? asked : fromHash || (hash.startsWith('#trick-') ? 'tricks' : 'start')
  const go = (id) => {
    if (id === sec) return
    navigate({ search: id === 'start' ? '' : `?c=${id}` }, { state: { keepScroll: true } })
    // the chapter starts at the top of the reading area, not the top of the page
    requestAnimationFrame(() => {
      const el = topRef.current
      if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72), behavior: 'instant' })
    })
  }
  useEffect(() => {
    fetch('/data/pyq/tricks.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setError(true))
  }, [])
  // a link to #trick-<id> opens the tab that trick is in, and the trick itself
  useEffect(() => {
    if (!data) return
    const id = decodeURIComponent(window.location.hash.replace('#trick-', ''))
    const t = data.tricks.find((x) => x.id === id)
    if (t) {
      setBy('result')
      setTab(VERDICT[t.verdict].group)
      setRow(t.id)
      if (!returning) setTimeout(() => document.getElementById(`trick-${id}`)?.scrollIntoView({ block: 'start' }), 50)
    }
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  if (error) return <div className="page"><p className="empty">The tricks could not be loaded. Reload to try again.</p></div>
  if (!data) return <div className="page"><Spinner label="Loading the tricks…" /></div>
  const { meta } = data
  const sorted = [...data.tricks].sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) || (b.rate ?? 0) - (a.rate ?? 0))
  const inTab = (id) => sorted.filter((t) => VERDICT[t.verdict].group === id)
  const ext = data.tricks.find((t) => t.id === 'extremes')
  const rng = data.tricks.find((t) => t.id === 'range-data')
  const practiceTrick = open?.kind === 'practice' ? data.tricks.find((t) => t.id === open.id) : null
  const practiceNew = open?.kind === 'newp' ? data.new.find((x) => x.id === open.id) : null
  const marksOf = Object.fromEntries((data.combine?.marks?.per_trick || []).map((x) => [x.id, x]))
  const rowProps = (t) => ({
    t, open: row === t.id, marksOf: marksOf[t.id], toggle: () => setRow(row === t.id ? null : t.id),
    onPractise: () => setOpen({ kind: 'practice', id: t.id, idx: 0 }),
    walk: open?.kind === 'walk' && open.id === t.id ? open : null,
    setWalk: (w) => setOpen(w ? { kind: 'walk', id: t.id, step: 0, ...w } : null),
  })
  // open one trick in "All tricks"
  const showTrick = (t) => {
    setBy('result'); setTab(VERDICT[t.verdict].group); setRow(t.id); go('tricks')
    setTimeout(() => {
      const el = document.getElementById(`trick-${t.id}`)
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' })
    }, 80)
  }
  const has = (id) => id !== 'combine' && id !== 'marks' && id !== 'knowledge' && id !== 'lean-true' ? true
    : id === 'combine' ? !!data.combine : id === 'marks' ? !!data.combine?.marks : id === 'knowledge' ? !!data.combine?.knowledge : !!data.combine?.knowledge?.fill
  const chapters = CHAPTERS.filter((c) => has(c.id))
  const at = Math.max(0, chapters.findIndex((c) => c.id === sec))
  const ch = chapters[at]

  const body = {
    start: () => <ShortVersion data={data} inTab={inTab} showTrick={showTrick} startPractice={() => { go('practice') }} />,
    tricks: () => (
      <>
        <div className="tkl__viewrow">
          <div className="tkl__view" role="tablist" aria-label="How to list the tricks">
            <button type="button" role="tab" aria-selected={by === 'result'} onClick={() => setBy('result')}>By result</button>
            <button type="button" role="tab" aria-selected={by === 'subject'} onClick={() => setBy('subject')}>By subject</button>
          </div>
          <div className="tkl__view tkl__view--layout" role="group" aria-label="Layout">
            <button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')}>☰ List</button>
            <button type="button" aria-pressed={layout === 'cards'} onClick={() => setLayout('cards')}>▦ Cards</button>
          </div>
        </div>
        {by === 'result' ? (
          <>
            <div className="tkl__tabs" role="tablist" aria-label="Tricks by result">
              {TABS.map((x) => (
                <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={`tkl__tab tkl__tab--${x.id}`} onClick={() => setTab(x.id)}>
                  {x.label} <span>{inTab(x.id).length}</span>
                </button>
              ))}
            </div>
            <p className="tkl__tabhint">{TABS.find((x) => x.id === tab).hint}</p>
            {layout === 'cards'
              ? <div className="tkl__grid" role="tabpanel">{inTab(tab).map((t) => <TrickCard key={t.id} {...rowProps(t)} />)}</div>
              : <ul className="tkr__list" role="tabpanel">{inTab(tab).map((t) => <TrickRow key={t.id} {...rowProps(t)} />)}</ul>}
          </>
        ) : (
          <BySubject data={data} sorted={sorted} subject={subject} setSubject={setSubject} rowProps={rowProps} cards={layout === 'cards'} />
        )}
        <details className="tkl__more tkc__basics">
          <summary>How a trick is tested, and what “without the trick” means</summary>
          <Basics meta={meta} ext={ext} rng={rng} />
        </details>
      </>
    ),
    practice: () => (
      <>
        <div className="tkc__practice">
          <div>
            <b>{data.final.length}</b>
            <span>past questions where a working trick gets you to the answer, or close</span>
          </div>
          <ol>
            <li>See what the trick says about each statement.</li>
            <li>Cross out the options it rules out.</li>
            <li>Reveal the answer. If you narrowed it to one option and it was wrong, it goes to your mistakes notebook in Notes.</li>
          </ol>
          <button type="button" className="btn btn--primary" onClick={() => setOpen({ kind: 'mixed', idx: 0 })}>Start {data.final.length} questions</button>
        </div>
        <p className="tk__note">To practise one trick on its own, open it in <ToChapter to="tricks">All tricks, tested</ToChapter> and tap “Try it on PYQs”.</p>
        <details className="tkl__more">
          <summary>More things the data noticed</summary>
          <NewPatterns items={data.new.filter((x) => x.id !== 'how-many' && x.id !== 'letters')} onPractise={(id) => setOpen({ kind: 'newp', id, idx: 0 })} />
        </details>
      </>
    ),
    combine: () => <Combine c={data.combine} />,
    knowledge: () => <Knowledge k={data.combine.knowledge} use={data.combine.marks?.groups?.use?.cut?.per10} />,
    'lean-true': () => <LeanTrue f={data.combine.knowledge.fill} base={meta.base_true} />,
    marks: () => <Marks m={data.combine.marks} score={data.combine.score_wording} />,
    answers: () => <AnswerPatterns />,
    'if-upsc-changes': () => <IfUpscChanges ext={ext} scoreByYear={data.combine?.score_by_year} base={meta.base_true} />,
  }
  const SUBS = {
    tricks: `${data.tricks.length} tricks, each checked against every answer key from ${meta.years[0]} to ${meta.years[1]}. Sort them by result, or pick a subject to see which work there. Tap a trick to open it.`,
    practice: 'The fastest way to make the working tricks a habit.',
    combine: 'Many questions trigger two or three tricks at once. How you combine them matters more than which tricks you use.',
  }
  const TITLES = {
    start: 'The short version', tricks: 'All tricks, tested', practice: 'Practise on real past questions',
    combine: 'When two or more tricks fit the same question', marks: 'Will tricks alone get you marks?',
    knowledge: 'You know just one statement. How much does it help?', 'lean-true': 'Know some statements, guess the rest as true: does it work?',
    answers: 'Is any option letter right more often?', 'if-upsc-changes': 'What if UPSC changes how it sets questions?',
  }

  return (
    <GoTo.Provider value={go}>
      <div className="page tk tk--lite tkc">
        <header className="tkc__hero">
          <p className="eyebrow"><Link to="/prelims">Prelims</Link> · Elimination tricks</p>
          <h1>Which Prelims tricks actually work?</h1>
          <p className="tkc__lede">
            {data.tricks.length} popular guessing tricks, each checked against every UPSC answer key from {meta.years[0]} to {meta.years[1]}.
          </p>
          <div className="tkc__stats">
            <span><b>{meta.questions.toLocaleString('en-IN')}</b>PYQs checked</span>
            <span className="is-good"><b>{inTab('use').length}</b>work</span>
            <span className="is-warn"><b>{inTab('careful').length}</b>just hints</span>
            <span className="is-bad"><b>{inTab('skip').length + inTab('unclear').length}</b>don’t, or too risky</span>
          </div>
        </header>

        <div className="tkc__layout" ref={topRef}>
          <ChapterNav chapters={chapters} sec={ch.id} go={go} />

          <main className="tkc__main" aria-labelledby="tkc-h">
            <header className="tkc__head">
              <p className="tkc__part">{ch.part} · {at + 1} of {chapters.length}</p>
              <h2 id="tkc-h">{TITLES[ch.id] || ch.label}</h2>
              {SUBS[ch.id] && <p className="tk__sub">{SUBS[ch.id]}</p>}
            </header>
            <div className={`tkc__body tkc__body--${ch.id}`}>{body[ch.id]()}</div>

            <nav className="tkc__foot" aria-label="Previous and next chapter">
              {at > 0 ? (
                <button type="button" className="tkc__step" onClick={() => go(chapters[at - 1].id)}>
                  <small>← Previous</small><b>{chapters[at - 1].label}</b>
                </button>
              ) : <span />}
              {at < chapters.length - 1 && (
                <button type="button" className="tkc__step tkc__step--next" onClick={() => go(chapters[at + 1].id)}>
                  <small>Next →</small><b>{chapters[at + 1].label}</b><span>{chapters[at + 1].blurb}</span>
                </button>
              )}
            </nav>
          </main>
        </div>

        {open?.kind === 'practice' && practiceTrick && (
          <Practice title={practiceTrick.title} items={practiceTrick.practice} trick={practiceTrick} view={open} setView={setOpen} onClose={() => setOpen(null)} />
        )}
        {open?.kind === 'newp' && practiceNew?.practice && (
          <Practice title={practiceNew.title} items={practiceNew.practice} trick={{ id: practiceNew.id, claim: practiceNew.rule, verdict: 'signal' }}
            view={open} setView={setOpen} onClose={() => setOpen(null)} />
        )}
        {open?.kind === 'mixed' && <Practice title="Mixed practice" items={data.final} mixed={data.tricks} view={open} setView={setOpen} onClose={() => setOpen(null)} />}
      </div>
    </GoTo.Provider>
  )
}

// the chapter list: a sticky side menu on wide screens; on phones a bar with the current chapter that opens the list
function ChapterNav({ chapters, sec, go }) {
  const [openNav, setOpenNav] = useState(false)
  const cur = chapters.find((c) => c.id === sec)
  const n = chapters.indexOf(cur) + 1
  const pick = (id) => { setOpenNav(false); go(id) }
  const ref = useRef(null)
  // the phone list closes on a tap outside it, or Escape
  useEffect(() => {
    if (!openNav) return undefined
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpenNav(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpenNav(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [openNav])
  return (
    <aside className={`tkc__nav${openNav ? ' is-open' : ''}`} ref={ref}>
      <button type="button" className="tkc__navbtn" aria-expanded={openNav} onClick={() => setOpenNav(!openNav)}>
        <span className="tkc__navn">{n}/{chapters.length}</span><b>{cur.label}</b><span aria-hidden="true">{openNav ? '▴' : '▾'}</span>
      </button>
      <nav className="tkc__navlist" aria-label="Chapters">
        {PARTS.map((p) => (
          <div key={p} className="tkc__navpart">
            <p>{p}</p>
            <ol>
              {chapters.filter((c) => c.part === p).map((c) => (
                <li key={c.id}>
                  <a href={c.id === 'start' ? '?' : `?c=${c.id}`} className={c.id === sec ? 'is-on' : ''} aria-current={c.id === sec ? 'page' : undefined}
                    onClick={(e) => { e.preventDefault(); pick(c.id) }}>
                    <small>{chapters.indexOf(c) + 1}</small>
                    <span>{c.label}<em>{c.blurb}</em></span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </nav>
    </aside>
  )
}

// chapter 1: the whole page in two minutes
function ShortVersion({ data, inTab, showTrick, startPractice }) {
  const use = inTab('use').filter((t) => t.n >= 20).slice(0, 5)
  const popularBad = [...inTab('skip')].sort((a, b) => b.n - a.n).slice(0, 4)
  const k = data.combine?.knowledge?.rows?.find((r) => r.format === 'which' && r.n === 3 && r.known === 1)
  const score = data.combine?.score_wording
  return (
    <div className="tkc__short">
      <div className="tkc__rules">
        <article>
          <span>1</span>
          <h3>Knowledge first</h3>
          <p>Being sure of just one statement in a three-statement question lifts you from 25% to {k ? Math.round(k.chance) : 47}%. No trick does that.</p>
          <ToChapter to="knowledge">Knowing one statement →</ToChapter>
        </article>
        <article>
          <span>2</span>
          <h3>Tricks break ties</h3>
          <p>When you are stuck between two options, use a trick that works to choose. Never let a trick overrule a fact you know.</p>
          <ToChapter to="tricks">All tricks, tested →</ToChapter>
        </article>
        <article>
          <span>3</span>
          <h3>Score, don’t cut</h3>
          <p>When several tricks fire, give each option +1 or −1 per trick and pick the top score{score ? `: right ${Math.round(score.rate)}% of the time` : ''}.</p>
          <ToChapter to="combine">Two tricks, one question →</ToChapter>
        </article>
      </div>

      <div className="tkc__lists">
        <section className="is-good">
          <h3>Learn these first</h3>
          <p className="tk__sub">The working tricks with the most evidence behind them.</p>
          <ul>{use.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => showTrick(t)}>
                <span>{t.title}</span>
                <b>{Math.round(t.rate)}%{t.base != null && <i>vs {Math.round(t.base)}%</i>}</b>
                <small>right in {t.n} {t.unit === 'questions' ? 'questions' : 'statements'}{t.base != null && `; without the trick, ${Math.round(t.base)}%`}</small>
              </button>
            </li>
          ))}</ul>
        </section>
        <section className="is-bad">
          <h3>Popular, but don’t rely on them</h3>
          <p className="tk__sub">Widely taught; the answer keys say they barely beat a guess.</p>
          <ul>{popularBad.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => showTrick(t)}>
                <span>{t.title}</span>
                <b>{Math.round(t.rate)}%{t.base != null && <i>vs {Math.round(t.base)}%</i>}</b>
                <small>right in {t.n} {t.unit === 'questions' ? 'questions' : 'statements'}{t.base != null && `; without the trick, ${Math.round(t.base)}%`}</small>
              </button>
            </li>
          ))}</ul>
        </section>
      </div>

      <div className="tkc__cta">
        <p><b>Ready to try them?</b> {data.final.length} real PYQs where a working trick gets you to the answer, or close.</p>
        <button type="button" className="btn btn--primary" onClick={startPractice}>Practise on PYQs →</button>
      </div>
    </div>
  )
}

function Basics({ meta, ext, rng }) {
  const guessWrong = Math.round(100 - meta.base_true)
  return (
    <div className="tkl__know">
      <div className="tkl__hundred">
        <div className="tkl__dots" role="img" aria-label={`100 statements: ${Math.round(meta.base_true)} true, ${guessWrong} false`}>
          {Array.from({ length: 100 }, (_, k) => <i key={k} className={k < Math.round(meta.base_true) ? 'is-t' : 'is-f'} />)}
        </div>
        <div>
          <p>
            We checked all {meta.statements.toLocaleString('en-IN')} statements in UPSC Prelims papers from {meta.years[0]} to {meta.years[1]} against the answer keys, and found
            that <b className="is-t">{Math.round(meta.base_true)}% are true</b> and <b className="is-f">{guessWrong}% are false</b>. Picture it as 100 statements:
            about {Math.round(meta.base_true)} true, {guessWrong} false.
          </p>
          <p>
            Now say you knew nothing and simply called <i>every</i> statement false. You’d be right on the {guessWrong} false ones: <b>{guessWrong}%</b>.
            That’s the number to beat. A “this is false” trick is only useful if it’s right <b>more than {guessWrong}%</b> of the time.
          </p>
          <p>
            The same goes the other way: calling every statement true gets you {Math.round(meta.base_true)}%, so a “this is true” trick has to beat {Math.round(meta.base_true)}%.
            And for tricks that pick one option out of four, picking any option at random is right 25% of the time, so they have to beat 25%.
          </p>
          <p className="tkl__itself">
            <b>This is a trick in itself.</b> When you have no idea about a statement and no other trick applies, lean towards <b>true</b>.
            You’ll be right about {Math.round(meta.base_true / 10)} times in 10. Whole questions are a different matter: see <ToChapter to="lean-true">Guess the rest as true?</ToChapter>
          </p>
          <p className="tkl__know-small">
            On each trick, <b>“without the trick”</b> is the number that trick has to beat. It changes from trick to trick because each one is
            measured against its own group: “false” tricks against {guessWrong}%, “true” tricks against {Math.round(meta.base_true)}%, tricks used on one
            subject against that subject’s own share (for example, Science &amp; Tech statements are true more often), and option-picking tricks against 25%.
          </p>
        </div>
      </div>
      <div className="tkl__know-ex">
        {ext && (
          <div className="is-good">
            <span className="tkl__know-mark" aria-hidden>✓</span>
            <p><b>A trick that works:</b> “Statements with <i>only</i>, <i>all</i> or <i>never</i> are false.” Out of {ext.n} such statements,
              {' '}{ext.held} really were false ({Math.round(ext.rate)}%). That beats the {guessWrong}% you’d get calling everything false, so use it.</p>
          </div>
        )}
        {rng && (
          <div className="is-bad">
            <span className="tkl__know-mark" aria-hidden>✗</span>
            <p><b>A trick that doesn’t:</b> “Statements with <i>about</i> or <i>up to</i> are true.” Only {Math.round(rng.rate)}% of them were true,
              {' '}while {Math.round(meta.base_true)}% of all statements are true anyway. The trick does worse than not using it, so skip it.</p>
          </div>
        )}
      </div>
      <p className="tkl__know-small">No trick is right every time. Use them only when you’re stuck between two options, never against what you actually know.</p>
    </div>
  )
}

// one trick as a single line; tap to open the full card under it
function TrickRow({ t, open, toggle, sub, subMarks, ...card }) {
  const d = VERDICT[t.verdict] || VERDICT.weak
  const pr = t.practice?.length || 0
  const { walk, setWalk, onPractise } = card
  const rate = sub ? sub[2] : t.rate
  const n = sub ? sub[1] : t.n
  const beat = rate != null && t.base != null && !sub ? rate - t.base : null
  return (
    <li className={`tkr tkr--${d.tone}${open ? ' is-open' : ''}`} id={`trick-${t.id}`}>
      <button type="button" className="tkr__head" onClick={toggle} aria-expanded={open}>
        <span className="tkr__main">
          <b>{t.title}</b>
          <small>{t.claim}</small>
        </span>
        <span className="tkr__side">
          <span className={`tk__v tk__v--${d.tone}`}>{d.label}</span>
          {rate != null && n > 0 && (
            <span className="tkr__num">
              <b>{Math.round(rate)}%</b>
              <small>{sub ? `right, of ${n} here` : beat != null ? `${beat >= 0 ? '+' : '−'}${Math.abs(Math.round(beat))} vs without` : `of ${n}`}</small>
            </span>
          )}
        </span>
        <span className="tkr__chev" aria-hidden="true">›</span>
        {rate != null && n > 0 && (
          <span className="tkr__bar" aria-hidden="true">
            <i className={rate > (sub ? 50 : t.base ?? 50) ? 'is-up' : 'is-down'} style={{ width: `${rate}%` }} />
            {!sub && t.base != null && <em style={{ left: `${t.base}%` }} title="without the trick" />}
          </span>
        )}
        {subMarks && (
          <span className={`tkr__marks ${subMarks.per10 > 0 ? 'is-p' : subMarks.per10 < 0 ? 'is-m' : ''}`}>
            <b>{subMarks.per10 > 0 ? '+' : ''}{subMarks.per10.toFixed(1)}</b> marks per 10 questions here{subMarks.questions < 15 ? ' · too few to trust' : ''}
          </span>
        )}
      </button>
      {(t.walk || pr > 0) && (
        <div className="tkl__actions tkr__actions">
          {t.walk && <button type="button" className="btn btn--primary tkl__walk-btn" onClick={() => setWalk({})}>▶ Show me step by step</button>}
          {pr > 0 && (
            <button type="button" className="btn tkl__try" onClick={onPractise}>
              {d.group === 'skip' ? `See where it fails on ${pr} PYQ${pr > 1 ? 's' : ''} →` : `Try it on ${pr} PYQ${pr > 1 ? 's' : ''} →`}
            </button>
          )}
        </div>
      )}
      {open && <TrickCard t={t} bare noActions {...card} walk={null} />}
      {walk && <Walkthrough t={t} group={d.group} step={walk.step || 0} setStep={(f) => setWalk({ step: typeof f === 'function' ? f(walk.step || 0) : f })} onClose={() => setWalk(null)} />}
    </li>
  )
}

// every trick seen from one subject: which groups pay there, and each trick's own record in that subject
function BySubject({ data, sorted, subject, setSubject, rowProps, cards }) {
  const marks = data.combine?.marks?.by_subject || []
  const fill = data.combine?.knowledge?.fill?.by_subject || []
  const count = {}
  for (const t of data.tricks) for (const [s, n] of t.by_subject || []) if (s !== 'Misc' && n >= 3) count[s] = (count[s] || 0) + 1
  for (const t of data.tricks) for (const s of t.subjects || []) if (!(t.by_subject || []).some(([x]) => x === s)) count[s] = (count[s] || 0) + 1
  const subjects = Object.keys(count).sort((a, b) => count[b] - count[a])
  const cur = subjects.includes(subject) ? subject : subjects[0]
  const m = marks.find((r) => r.subject === cur)
  const lean = fill.find((r) => r.subject === cur)
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const here = sorted.map((t) => {
    const rec = (t.by_subject || []).find(([s]) => s === cur)
    if (rec && rec[1] >= 3) return { t, sub: rec }
    if (t.subjects?.includes(cur) && !rec) return { t, sub: null }
    return null
  }).filter(Boolean)
  const groups = TABS.map((g) => ({ ...g, items: here.filter((x) => VERDICT[x.t.verdict].group === g.id) })).filter((g) => g.items.length)
  const best = here.filter((x) => VERDICT[x.t.verdict].group === 'use' && x.sub && x.sub[1] >= 15).sort((a, b) => b.sub[2] - a.sub[2])[0]
  const leanWay = lean && (lean.true.per10 - lean.random.per10 >= 0.8 ? 'true' : lean.false.per10 - lean.random.per10 >= 0.8 ? 'false' : 'none')
  return (
    <div className="tkb">
      <div className="tkb__chips" role="tablist" aria-label="Subjects">
        {subjects.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={s === cur} onClick={() => setSubject(s)}>{s}<span>{count[s]}</span></button>
        ))}
      </div>

      <div className="tkb__sum">
        <h3>{cur}<small>{here.length} tricks used here</small></h3>
        <div className="tkb__stats">
          {m?.use?.questions > 0 && (
            <div className={m.use.per10 > 0 ? 'is-p' : 'is-m'}><b>{sign(m.use.per10)}</b>
              <span>marks per 10 questions from the “Use these” tricks<small>{m.use.questions} questions</small></span></div>
          )}
          {m?.skip?.questions > 0 && (
            <div className={m.skip.per10 > 0.5 ? 'is-p' : m.skip.per10 < 0 ? 'is-m' : ''}><b>{sign(m.skip.per10)}</b>
              <span>from the last resorts<small>{m.skip.questions} questions</small></span></div>
          )}
          {leanWay && (
            <div className={leanWay === 'none' ? '' : 'is-p'}><b>{leanWay === 'true' ? 'Lean true' : leanWay === 'false' ? 'Lean false' : 'No lean'}</b>
              <span>for statements you don’t know, once one is sure<small>chapter “{chapterName('lean-true')}”</small></span></div>
          )}
        </div>
        {best && <p className="tk__note">Strongest here: <b>{best.t.title}</b>, right {Math.round(best.sub[2])}% of {best.sub[1]} times in {cur}.</p>}
      </div>

      {groups.map((g) => (
        <div key={g.id} className="tkb__group">
          <h4 className={`tkb__gh tkb__gh--${g.id}`}>{g.label} <span>{g.items.length}</span></h4>
          {cards ? <div className="tkl__grid">{g.items.map(({ t }) => <TrickCard key={t.id} {...rowProps(t)} />)}</div> : <ul className="tkr__list">
            {g.items.map(({ t, sub }) => {
              const p = rowProps(t)
              return <TrickRow key={t.id} {...p} sub={sub} subMarks={p.marksOf?.by_subject?.find((x) => x.subject === cur)} />
            })}
          </ul>}
        </div>
      ))}
      <p className="tk__note">
        The percentage on each trick is how often it was right in {cur} questions alone; below about 15 questions that is mostly luck.
        Tricks UPSC has not used in {cur} are left out. Switch to “By result” to see all {data.tricks.length}.
      </p>
    </div>
  )
}

// knowledge plus "lean true": you are sure of some statements and call the rest true. Does it pay?
const LEAN_COLS = [['true', 'Rest true'], ['random', 'Random pick'], ['false', 'Rest false']]
function LeanCell({ r, x }) {
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const best = Math.max(r.true.per10, r.random.per10, r.false.per10)
  return <td className={r[x].per10 >= best - 0.01 ? 'is-p' : ''}><b>{Math.round(r[x].chance)}%</b> <small>{sign(r[x].per10)}</small></td>
}

function LeanTrue({ f, base }) {
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const k = (n) => f.by_known.find((r) => r.known === n)
  const k0 = k(0), k1 = k(1), k2 = k(2)
  const hm = f.howmany_all
  const plus = f.by_subject.filter((r) => r.true.per10 - r.random.per10 >= 0.8)
  const minus = f.by_subject.filter((r) => r.false.per10 - r.random.per10 >= 0.8)
  const [show, setShow] = useState('all')
  const shown = f.by_subject.filter((r) => show === 'all' || (show === 'true' ? plus : minus).includes(r))
  return (
    <div className="tkt">
      <p className="tk__sub">
        {Math.round(base)}% of statements are true. So once you have used what you know, should you call every other statement true and mark the option that says so?
        We tried it on every “which of the statements” question since 2011, for every way of being sure of one, two or three of its statements.
      </p>

      <div className="tkl__agree tkt__big">
        <div className="is-ok"><b>{Math.round(k1.true.chance)}%</b><span>right when you are sure of <b>one</b> statement and call the rest true
          <small>{sign(k1.true.per10)} marks per 10 · random pick among what’s left: {Math.round(k1.random.chance)}%</small></span></div>
        <div className="is-good"><b>{Math.round(k2.true.chance)}%</b><span>sure of <b>two or more</b>, the rest called true
          <small>{sign(k2.true.per10)} marks per 10 · random pick: {Math.round(k2.random.chance)}%</small></span></div>
        <div className="is-bad"><b>{Math.round(k0.true.chance)}%</b><span>sure of <b>none</b>, everything called true
          <small>{sign(k0.true.per10)} per 10: the same as a blind guess</small></span></div>
      </div>

      <div className="tkl__marks-say">
        <p><b>Short answer: yes, it earns marks, but almost all of them come from the fact you know.</b> Being sure of one statement already takes you from 25% to
          about {Math.round(k1.random.chance)}% with a random pick among the options left. Calling the rest true on top of that adds about {Math.max(1, Math.round(k1.true.chance - k1.random.chance))} more
          points ({sign(k1.true.per10 - k1.random.per10)} marks per 10 questions). Calling the rest <i>false</i> does worse than a random pick.</p>
        <p><b>Why so little, when {Math.round(base)}% of statements are true?</b> That {Math.round(base)}% is one statement at a time. For “call the rest true” to be right,
          {' '}<i>all</i> the statements you don’t know have to be true together. Once you know one, the others were all true only {Math.round(f.rest_all_true)}% of the time,
          because UPSC nearly always puts a wrong statement in the question. With nothing known, “all true” is just one of four options: {Math.round(k0.true.chance)}%.</p>
      </div>

      <h3 className="tkl__marks-h">Which subjects it works in</h3>
      <p className="tk__sub">The lean depends a lot on the subject. Sure of one statement, then: call the rest true, pick at random among the options left, or call the rest false.</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label="Subjects to show">
        <button type="button" role="tab" aria-selected={show === 'all'} onClick={() => setShow('all')}>All subjects<span>{f.by_subject.length}</span></button>
        <button type="button" role="tab" aria-selected={show === 'true'} onClick={() => setShow('true')}>Lean true<span>{plus.length}</span></button>
        <button type="button" role="tab" aria-selected={show === 'false'} onClick={() => setShow('false')}>Lean false<span>{minus.length}</span></button>
      </div>
      <div className="tkl__overlap-table tkt__table">
        <table>
          <thead><tr><th scope="col">Subject</th>{LEAN_COLS.map(([x, l]) => <th key={x} scope="col">{l}</th>)}<th scope="col">Verdict</th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.subject}>
                <td>{r.subject}<small className="tkt__n">{r.tries} tries</small></td>
                {LEAN_COLS.map(([x]) => <LeanCell key={x} r={r} x={x} />)}
                <td className="tkt__do">{plus.includes(r) ? 'Lean true' : minus.includes(r) ? 'Lean false' : 'No lean'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tk__note">“Rest true” and “Rest false”: call every statement you don’t know true (or false) and mark the option that fits best. “Random pick”: pick at random among the options
        your one fact leaves. Each cell is the chance of being right, then marks per 10 questions (+2 right, −0.67 wrong); green is the best of the three. “Tries” counts every statement you could be the one sure of.</p>

      {hm?.questions > 0 && (
        <>
          <h3 className="tkl__marks-h">In “how many are correct” questions: don’t do it</h3>
          <p className="tk__sub">Here calling the rest true means marking “all of them”. Across all {hm.questions} “how many” questions UPSC has set, “all” was the answer
            only <b>{hm.top_n} times ({Math.round(hm.all)}%)</b>, below the 25% of a blind guess: <b className="is-m">{sign(hm.top_per10)}</b> marks per 10.</p>
          <div className="tkt__dist">
            {hm.by_n.filter((r) => r.n <= 4).map((r) => {
              const top = Math.max(...r.dist.map(([, c]) => c))
              return (
                <div key={r.n}>
                  <h4>{r.n} statements · {r.questions} questions</h4>
                  {r.dist.map(([c, q]) => (
                    <p key={c} className={`${q === top ? 'is-top' : ''}${c === r.n ? ' is-all' : ''}`}>
                      <span>{c === 0 ? 'None' : c === r.n ? `All ${r.n}` : `Only ${c}`}</span>
                      <i><em style={{ width: `${(100 * q) / r.questions}%` }} /></i>
                      <b>{q}</b>
                    </p>
                  ))}
                </div>
              )
            })}
          </div>
          <p className="tk__note">In “how many” questions, judge each statement and expect about two to be correct; never fill the gaps with “true”.</p>
        </>
      )}

      <h3 className="tkl__marks-h">Has it worked every year?</h3>
      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">Years</th>{LEAN_COLS.map(([x, l]) => <th key={x} scope="col">{l}</th>)}</tr></thead>
          <tbody>{f.by_year.map((r) => <tr key={r.from}><td>{r.from}–{String(r.to).slice(2)}</td>{LEAN_COLS.map(([x]) => <LeanCell key={x} r={r} x={x} />)}</tr>)}</tbody>
        </table>
      </div>
      <p className="tk__note">Sure of one or more statements, “which” questions. A small, uneven edge from block to block, not a rule.</p>

      {f.examples?.length > 0 && (
        <>
          <h3 className="tkl__marks-h">Two real questions</h3>
          <div className="tkl__overlap-ex tkt__ex">{f.examples.map((e) => <LeanExample key={e.q} e={e} />)}</div>
        </>
      )}

      <h3 className="tkl__marks-h">What to do in the exam</h3>
      <ul className="tkl__rules">
        <li><b>Cut with what you know first.</b> That is where the marks come from: one sure statement lifts you to about {Math.round(k1.random.chance)}%.</li>
        <li><b>Two or more options left in a “which” question?</b> Pick the one that calls more of the remaining statements true
          {plus.length > 0 && <>, especially in {plus.slice(0, 3).map((r) => r.subject).join(', ')}</>}.</li>
        {minus.length > 0 && <li><b>In {minus.map((r) => r.subject).join(', ')}, lean the other way.</b> There the statements people didn’t know were more often wrong, so leaning true loses marks.</li>}
        <li><b>Know nothing? Don’t mark “all of the above” for that reason alone.</b> With no fact to cut with, leaning true is a blind guess ({Math.round(k0.true.chance)}%).</li>
        {hm?.questions > 0 && <li><b>Never in “how many” questions.</b> “All correct” was right only {Math.round(hm.all)}% of the time.</li>}
      </ul>
    </div>
  )
}

function LeanExample({ e }) {
  const known = e.statements[e.known]
  const pick = e.pick.length === 1 ? e.pick[0] : null
  return (
    <figure className={`tkl__oex is-${e.ok ? 'good' : 'bad'}`}>
      <figcaption>{e.ok ? 'Leaning true got it' : 'Leaning true slipped'} · <QLink id={e.q} year={e.year} /></figcaption>
      <p>{e.stem}</p>
      <ol className="tkt__sts">
        {e.statements.map((s, i) => (
          <li key={i} className={i === e.known ? 'is-known' : ''}>
            {s.text.length > 130 ? `${s.text.slice(0, 128)}…` : s.text}{' '}
            {i === e.known ? <em className={`tkw__chip is-${s.true ? 't' : 'f'}`}>you know: {s.true ? 'correct' : 'wrong'}</em>
              : <em className="tkw__chip">called true</em>}
          </li>
        ))}
      </ol>
      <p className="tkt__opts">{e.options.map((o, k) => (
        <span key={k} className={`${e.left.includes(k) ? '' : 'is-cut'}${k === pick ? ' is-pick' : ''}${k === e.answer ? ' is-ans' : ''}`}>({LETTER[k]}) {o}</span>
      ))}</p>
      <p className="tkl__oex-key">
        Knowing statement {e.known + 1} leaves {e.left.length} options. Calling the rest true picks {pick != null ? `(${LETTER[pick]})` : 'a tie'};
        the answer was <b className={e.ok ? 'is-t' : 'is-f'}>({LETTER[e.answer]})</b>.
        {!e.ok && <> A random pick among the {e.left.length} would have had a 1-in-{e.left.length} chance.</>}
      </p>
    </figure>
  )
}

// one real PYQ on the card itself: where the trick worked (or, for tricks that don't work, where it slipped)
function Example({ t }) {
  const good = ['strong', 'useful', 'signal'].includes(t.verdict)
  const e = (good ? t.examples_held : t.examples_failed)?.[0] || t.examples_held?.[0]
  if (!e) return null
  const worked = t.examples_held?.includes(e)
  return (
    <figure className={`tkl__ex ${worked ? 'is-hit' : 'is-miss'}`}>
      <figcaption>{worked ? 'Real example: it worked' : 'Real example: it slipped'} · <QLink id={e.q} year={e.year} /></figcaption>
      {'option' in e ? (
        <p>{e.text.length > 160 ? `${e.text.slice(0, 158)}…` : e.text}<br />
          <span className="tkl__ex-out">Trick picks “{e.option}”{worked ? ', and that was the answer.' : <>, but the answer was “{e.answer}”.</>}</span></p>
      ) : (
        <p>“{e.text.length > 200 ? `${e.text.slice(0, 198)}…` : e.text}”<br />
          <span className="tkl__ex-out">The trick says {t.predicts}. Answer key: <b>{e.true ? 'correct' : 'wrong'}</b>.</span>
          {e.caught_by?.length > 0 && <span className="tkl__ex-save">But “{e.caught_by[0]}” gets it right. See “When two tricks say opposite things” in <ToChapter to="combine">{chapterName('combine')}</ToChapter>.</span>}</p>
      )}
    </figure>
  )
}

// using several tricks on one question
function Combine({ c }) {
  const cut = c.cut_wording
  return (
    <div className="tkl__combine">

      <div className="tkl__vs">
        <div className="tkl__way is-bad">
          <h3>✗ Wrong way: cross out every option a trick doesn’t like</h3>
          <p>
            Every trick slips sometimes, and when you cut with several, any one slip throws out the right answer.
            Across {cut.questions} questions where the working tricks flag something, this threw out the right answer <b>{cut.misled} times ({Math.round((100 * cut.misled) / cut.questions)}%)</b>.
          </p>
        </div>
        <div className="tkl__way is-good">
          <h3>✓ Right way: give each option points</h3>
          <p>
            Give each option +1 for every trick it agrees with and −1 for every trick it goes against. Pick the highest score.
            This picked the right answer <b>{c.score_wording.right} times out of {c.score_wording.questions} ({Math.round(c.score_wording.rate)}%)</b>, more than twice
            the 25% of a random pick. When two or more of the strongest tricks flag the question, it was right <b>{c.score_strong2.right} of {c.score_strong2.questions}</b>.
          </p>
        </div>
      </div>

      {c.walks?.length > 0 && <StepByStep walks={c.walks} />}

      {c.overlap && <Overlap o={c.overlap} score={c.score_wording} byYear={c.score_by_year} />}

      {c.fights?.length > 0 && (
        <div className="tkl__fights" id="disagree">
          <h3>When two tricks say opposite things</h3>
          <p className="tk__sub">Sometimes one trick says true and another says false about the same statement. Here’s which one was usually right.</p>
          <div className="tkl__fight-list">
            {c.fights.map((f, k) => (
              <div key={k} className="tkl__fight">
                <p className="tkl__fight-who">
                  <span className={f.winner === 'true' ? 'is-win' : ''}>{f.true_trick}</span>
                  <em>vs</em>
                  <span className={f.winner === 'false' ? 'is-win' : ''}>{f.false_trick}</span>
                </p>
                <p className="tkl__fight-res">
                  <b>{f.winner === 'true' ? f.true_trick : f.false_trick}</b> was right {f.won} of {f.n} times ({Math.round(f.rate)}%).
                </p>
                {f.example && <p className="tkl__fight-ex"><QLink id={f.example.q} year={f.example.year} /> “{f.example.text.length > 140 ? `${f.example.text.slice(0, 138)}…` : f.example.text}” <small>{f.example.true ? 'true' : 'false'}</small></p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const pc = (a, b) => (b ? Math.round((100 * a) / b) : 0)

// friendly tab names for the worked examples, in teaching order
const WALK_TABS = {
  simple: 'The basics', 'cut-fails': 'Why cutting fails', 'cut-empty': 'When cutting leaves nothing', three: 'Every statement flagged',
  clash: 'Two tricks disagree', neg: '“NOT correct” questions', miss: 'When it goes wrong',
}
const ROMAN_N = ['I', 'II', 'III', 'IV', 'V']
const signed = (n) => (n > 0 ? `+${n}` : n === 0 ? '0' : `−${-n}`)

// both ways (cut with every trick, then score the options) on real PYQs, one step at a time
function StepByStep({ walks }) {
  const [at, setAt] = useState(0)
  const [step, setStep] = useState(0)
  const w = walks[at]
  const roman = w.options.some((o) => /\bI\b|\bII\b/.test(o.text))
  const name = (i) => `Statement ${roman ? ROMAN_N[i] : i + 1}`
  const live = w.flags.filter((f) => !f.clash)
  const kept = w.options.map((o, k) => k).filter((k) => !w.options[k].cut)
  const top = Math.max(...w.options.map((o) => o.score))
  const STEPS = ['Read the question', 'Note what each trick says', 'Way 1: cut', 'Way 2: score', 'Check the answer key']
  const pick = (k) => { setAt(k); setStep(0) }
  // why an option gets cut: the first flagged statement it disagrees with
  const why = (o) => {
    const f = live.find((x) => o.says[x.i] !== x.by[0].says)
    return f && `treats ${name(f.i).toLowerCase()} as ${o.says[f.i] ? 'correct' : 'wrong'}, but the trick says ${f.by[0].says ? 'correct' : 'wrong'}`
  }
  return (
    <div className="tkl__sbs" id="step-by-step">
      <h3>Both ways on real questions, step by step</h3>
      <p className="tk__sub">Real PYQs, worked out both ways. Start with “The basics”, then see what goes wrong when you cut.</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label="Worked examples">
        {walks.map((x, k) => (
          <button key={x.q} type="button" role="tab" aria-selected={k === at} onClick={() => pick(k)}>
            <span>{k + 1}</span>{WALK_TABS[x.tag] || x.head}
          </button>
        ))}
      </div>

      <div className="tkl__sbs-card">
        <ol className="tkl__sbs-steps" aria-label="Steps">
          {STEPS.map((s, k) => (
            <li key={s} className={k === step ? 'is-on' : k < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(k)}><b>{k + 1}</b>{s}</button>
            </li>
          ))}
        </ol>

        <div className="tkl__sbs-body">
          <p className="tkl__sbs-q"><QLink id={w.q} year={w.year} /> {w.stem}</p>

          {step === 0 && (
            <>
              <ul className="tkl__sbs-flags">
                {w.flags.map((f) => <li key={f.i}><b>{name(f.i)}</b> “{f.text}”</li>)}
              </ul>
              {w.options.length === 4 && <p className="tkl__sbs-opts">{w.options.map((o, k) => <span key={k}>({LETTER[k]}) {o.text}</span>)}</p>}
              <p className="tkl__sbs-tip">
                Only the statements a working trick flags are shown.
                {' '}Any other statement in the question gets no say in the tricks; leave it to what you know.
                {w.neg && <><br /><b>Careful: this question asks which are NOT correct.</b> Here an option that lists a statement is calling it wrong.</>}
              </p>
            </>
          )}

          {step === 1 && (
            <>
              <ul className="tkl__sbs-flags">
                {w.flags.map((f) => (
                  <li key={f.i} className={f.clash ? 'is-clash' : ''}>
                    <b>{name(f.i)}</b>
                    {f.by.map((b, k) => <span key={k} className="tkl__sbs-said">{b.trick} → says <em className={b.says ? 'is-t' : 'is-f'}>{b.says ? 'correct' : 'wrong'}</em></span>)}
                    {f.clash && <span className="tkl__sbs-note">The tricks disagree, so leave this statement out. Neither wins by default.</span>}
                  </li>
                ))}
              </ul>
              <p className="tkl__sbs-tip">Write this down next to each statement, like “2 ✗ (only)”. It takes seconds and you use it for both ways.</p>
            </>
          )}

          {step === 2 && (
            <>
              <p className="tkl__sbs-lead">Go through the options. Cross out any option that goes against even one trick.</p>
              <ul className="tkl__sbs-cut">
                {w.options.map((o, k) => (
                  <li key={k} className={o.cut ? 'is-cut' : 'is-kept'}>
                    <span className="tkl__sbs-opt">({LETTER[k]}) {o.text}</span>
                    <span>{o.cut ? `✗ ${why(o)}` : '✓ agrees with every trick'}</span>
                  </li>
                ))}
              </ul>
              <p className="tkl__sbs-tip">
                {kept.length === 0 ? 'Every option is crossed out. You are stuck, with no option left to mark.'
                  : kept.length === 1 ? `Only (${LETTER[kept[0]]}) is left, so cutting picks (${LETTER[kept[0]]}).`
                    : `${kept.length} options are left; you would guess between ${kept.map((k) => `(${LETTER[k]})`).join(' and ')}.`}
                {' '}Keep this in mind; the answer comes in step 5.
              </p>
            </>
          )}

          {step === 3 && (
            <>
              <p className="tkl__sbs-lead">
                Now score instead. For each option and each flagged statement: <b>+1</b> if the option agrees with the trick, <b>−1</b> if it goes against it. Add up each row.
              </p>
              <div className="tkl__sbs-grid">
                <table>
                  <thead>
                    <tr><th scope="col">Option</th>{w.flags.map((f) => <th key={f.i} scope="col">{roman ? ROMAN_N[f.i] : f.i + 1}<small>{f.clash ? 'left out' : f.by[0].says ? 'trick: correct' : 'trick: wrong'}</small></th>)}<th scope="col">Score</th></tr>
                  </thead>
                  <tbody>
                    {w.options.map((o, k) => (
                      <tr key={k} className={o.score === top ? 'is-top' : ''}>
                        <th scope="row">({LETTER[k]}) {o.text}</th>
                        {w.flags.map((f) => {
                          const v = f.clash ? 0 : o.says[f.i] === f.by[0].says ? 1 : -1
                          return <td key={f.i} className={v > 0 ? 'is-p' : v < 0 ? 'is-m' : ''}>{f.clash ? '–' : signed(v)}</td>
                        })}
                        <td><b>{signed(o.score)}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="tkl__sbs-tip">
                {w.pick != null ? <>The top score is <b>({LETTER[w.pick]}) {w.options[w.pick].text}</b> with {signed(top)}, so scoring picks ({LETTER[w.pick]}).</>
                  : 'Two options tie for the top score: the tricks can’t separate them, so use what you know.'}
                {' '}An option is never thrown out for one disagreement; it just scores lower.
              </p>
            </>
          )}

          {step === 4 && (
            <>
              <p className="tkl__sbs-key">Answer key: <b>({LETTER[w.answer]}) {w.options[w.answer].text}</b></p>
              <ul className="tkl__sbs-flags">
                {w.flags.map((f) => <li key={f.i}><b>{name(f.i)}</b> was <em className={f.true ? 'is-t' : 'is-f'}>{f.true ? 'correct' : 'wrong'}</em>{!f.clash && (f.by[0].says === f.true ? ' — the trick was right.' : ' — the trick slipped here.')}</li>)}
              </ul>
              <div className="tkl__sbs-result">
                <p className={kept.includes(w.answer) && kept.length === 1 ? 'is-good' : kept.includes(w.answer) ? 'is-ok' : 'is-bad'}>
                  <b>Cutting:</b> {kept.length === 0 ? 'crossed out all four, the answer too.'
                    : !kept.includes(w.answer) ? `threw out the answer and kept (${kept.map((k) => LETTER[k]).join(', ')}).`
                      : kept.length === 1 ? 'got it.' : `kept the answer, but you had to guess among ${kept.length}.`}
                </p>
                <p className={w.pick === w.answer ? 'is-good' : 'is-bad'}>
                  <b>Scoring:</b> {w.pick === w.answer ? 'got it.' : w.pick == null ? 'tied, so no pick.' : `picked (${LETTER[w.pick]}), which was wrong.`}
                </p>
              </div>
              <p className="tkl__sbs-tip">{WALK_LESSON[w.tag]}</p>
            </>
          )}
        </div>

        <div className="tkl__sbs-nav">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
          {step < STEPS.length - 1
            ? <button type="button" className="btn btn--primary" onClick={() => setStep(step + 1)}>Next: {STEPS[step + 1].toLowerCase()} →</button>
            : at < walks.length - 1
              ? <button type="button" className="btn btn--primary" onClick={() => pick(at + 1)}>Next example: {WALK_TABS[walks[at + 1].tag] || walks[at + 1].head} →</button>
              : <button type="button" className="btn" onClick={() => pick(0)}>Start again</button>}
        </div>
      </div>
    </div>
  )
}

const WALK_LESSON = {
  simple: 'Here both ways agree. The difference shows up when a trick slips, as in the next example.',
  'cut-fails': 'One trick slipped, and cutting let that one slip throw out the answer. Scoring only marked the answer down by one, and the other tricks outvoted the slip.',
  'cut-empty': 'One trick slipped (it called the correct statement wrong), so cutting crossed out every option. Scoring still ranked the answer first, because it agreed with more tricks than it disagreed with.',
  three: 'With every statement flagged, scoring gives a clear winner. Even so, read the statements: if you know one fact, it beats every trick.',
  clash: 'When two tricks say opposite things about the same statement, leave that statement out of the scores and let the other flags decide.',
  neg: 'In a “NOT correct” question, flip it: the statements the tricks call wrong are the ones the answer should list.',
  miss: 'The only trick that fired slipped, so both ways failed. One trick on its own is a hint, not proof. That is why scoring is right about half the time, not every time.',
}

const GROUP_TABS = [['use', 'Use these'], ['careful', 'Be careful'], ['skip', 'Last resort'], ['unclear', 'High risk']]
const GROUP_SAY = {
  use: 'Every one of these is in profit on its own. The big ones, “only / all / never” and “statement in 3 of the 4 options”, are the ones to learn first because they come up most.',
  careful: 'Still in profit, but by less, and each is right only a little more often than not. Use them to choose between two options you can’t separate, never to cut on their own.',
  skip: 'Most sit near zero and several are below it. Using them is close to guessing blind: you add risk, not marks.',
  unclear: 'Some numbers look big, but nearly all rest on fewer than 20 questions. One or two lucky questions can make them, which is what makes them high risk. Wait until UPSC has used them more.',
}

// marks per 10 questions for every trick inside one subject (pick the subject)
function TrickSubjects({ m, sign }) {
  const withSubj = m.per_trick.filter((x) => x.by_subject?.length)
  const count = {}
  for (const x of withSubj) for (const r of x.by_subject) count[r.subject] = (count[r.subject] || 0) + 1
  const subjects = Object.keys(count).sort((a, b) => count[b] - count[a])
  const [sub, setSub] = useState(subjects[0])
  const [all, setAll] = useState(false)
  const rows = withSubj.map((x) => ({ x, r: x.by_subject.find((r) => r.subject === sub) })).filter((o) => o.r && (all || o.r.questions >= 8))
    .sort((a, b) => b.r.per10 - a.r.per10)
  const hidden = withSubj.filter((x) => x.by_subject.some((r) => r.subject === sub && r.questions < 8)).length
  const max = Math.max(5, ...rows.map((o) => Math.abs(o.r.per10)))
  return (
    <div className="tkts">
      <p className="tk__sub">Pick a subject to see how many marks each trick earned there, per 10 questions where it applied. Green earns marks, red loses them, and anything near zero is no better than a blind guess.</p>
      <div className="tkb__chips" role="tablist" aria-label="Subject">
        {subjects.map((s) => <button key={s} type="button" role="tab" aria-selected={s === sub} onClick={() => setSub(s)}>{s}<span>{count[s]}</span></button>)}
      </div>
      <ul className="tkts__rows">
        {rows.map(({ x, r }) => (
          <li key={x.id} className={r.questions < 15 ? 'is-few' : ''}>
            <span className="tkts__name">{x.trick}
              <small><span className={`tkts__g tkts__g--${x.group}`}>{GROUP_TABS.find(([k]) => k === x.group)[1]}</span> {r.questions} {qn(r.questions)}, right {Math.round(r.rate)}%{r.questions < 15 ? ' · too few to trust' : ''}</small></span>
            <i className="tkts__bar" aria-hidden="true"><em className={r.per10 >= 0 ? 'is-p' : 'is-m'} style={{ width: `${(50 * Math.abs(r.per10)) / max}%`, [r.per10 >= 0 ? 'left' : 'right']: '50%' }} /></i>
            <b className={r.per10 > 0.5 ? 'is-p' : r.per10 < -0.5 ? 'is-m' : ''}>{sign(r.per10)}</b>
          </li>
        ))}
      </ul>
      {hidden > 0 && <button type="button" className="link tkts__more" onClick={() => setAll(!all)}>{all ? 'Hide' : 'Show'} {hidden} {hidden === 1 ? 'trick' : 'tricks'} used fewer than 8 times in {sub}</button>}
      <p className="tk__note">Statement tricks: cross out what the trick rules out, then guess among what is left. Option tricks: mark the option the trick picks. +2 for a right answer, −0.67 for a wrong one.</p>
    </div>
  )
}

// inside a trick's card: the marks it earned in each subject
function TrickMarks({ x }) {
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const max = Math.max(5, ...x.by_subject.map((r) => Math.abs(r.per10)))
  return (
    <div className="tkts tkts--card">
      <h4>Marks per 10 questions, by subject</h4>
      <ul className="tkts__rows">
        {[...x.by_subject].sort((a, b) => (b.questions >= 15) - (a.questions >= 15) || b.per10 - a.per10).map((r) => (
          <li key={r.subject} className={r.questions < 15 ? 'is-few' : ''}>
            <span className="tkts__name">{r.subject}<small>{r.questions} {qn(r.questions)}{r.questions < 15 ? ' · too few to trust' : ''}</small></span>
            <i className="tkts__bar" aria-hidden="true"><em className={r.per10 >= 0 ? 'is-p' : 'is-m'} style={{ width: `${(50 * Math.abs(r.per10)) / max}%`, [r.per10 >= 0 ? 'left' : 'right']: '50%' }} /></i>
            <b className={r.per10 > 0.5 ? 'is-p' : r.per10 < -0.5 ? 'is-m' : ''}>{sign(r.per10)}</b>
          </li>
        ))}
      </ul>
      <p className="tk__note">All subjects together: {sign(x.per10)} on {x.questions} {qn(x.questions)}.</p>
    </div>
  )
}

// a few plain-words lines about the subject table: where the working tricks pay most and least
function SubjectSay({ rows, sign }) {
  const ok = rows.filter((r) => r.subject !== 'Misc' && r.use?.questions >= 20)
  if (ok.length < 3) return null
  const best = [...ok].sort((a, b) => b.use.per10 - a.use.per10)
  const lr = rows.filter((r) => r.skip?.questions >= 20)
  const lrNeg = lr.filter((r) => r.skip.per10 < 0)
  return (
    <div className="tkl__marks-say">
      <p><b>“Use these” pay off in {ok.every((r) => r.use.per10 > 0) ? 'every subject' : 'most subjects'}</b> with enough questions to judge. They pay most in {best.slice(0, 2).map((r) => `${r.subject} (${sign(r.use.per10)})`).join(' and ')},
        and least in {best.slice(-2).map((r) => `${r.subject} (${sign(r.use.per10)})`).join(' and ')}, where UPSC writes statements in ways the tricks read less well. In those subjects, lean on facts.</p>
      {lr.length > 0 && <p><b>Last resorts stay near zero everywhere.</b>{lrNeg.length > 0 && <> In {lrNeg.length > 1 ? `${lrNeg.slice(0, -1).map((r) => r.subject).join(', ')} and ${lrNeg[lrNeg.length - 1].subject}` : lrNeg[0].subject} they lose marks.</>} No subject turns them into a good bet.</p>}
    </div>
  )
}

// can tricks alone still earn marks? +2 right, -2/3 wrong
function Marks({ m, score }) {
  const g = m.groups
  const rows = [
    ['use', 'Use these'], ['careful', 'Be careful'], ['skip', 'Last resort'], ['unclear', 'High risk'],
  ].filter(([k]) => g[k]?.cut?.questions)
  const [grp, setGrp] = useState('use')
  const [subjBy, setSubjBy] = useState('trick')
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  return (
    <div className="tkl__marks">
      <p className="tk__sub">
        A right answer earns {m.right} marks and a wrong one costs a third of that ({m.wrong}). So a guess pays off only if it is right <b>more than 1 time in 4</b>.
        A blind guess among four options is right exactly 1 time in 4, so on average it earns nothing and loses nothing.
      </p>

      <div className="tkl__marks-steps">
        <div><b>1</b><p>Take every statement question where the tricks in a group flag something.</p></div>
        <div><b>2</b><p>Cross out the options those tricks rule out, then pick one of the rest at random.</p></div>
        <div><b>3</b><p>Add +{m.right} for each right answer and −{m.wrong} for each wrong one, and scale it to 10 questions.</p></div>
      </div>

      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">Tricks used</th><th scope="col">Questions</th><th scope="col">Right</th><th scope="col">Marks per 10 questions</th></tr></thead>
          <tbody>
            {rows.map(([k, label]) => (
              <tr key={k}>
                <td>{label}</td>
                <td>{g[k].cut.questions}</td>
                <td>{Math.round(g[k].cut.rate)}%</td>
                <td className={g[k].cut.per10 >= 1 ? 'is-p' : g[k].cut.per10 < 0 ? 'is-m' : ''}><b>{sign(g[k].cut.per10)}</b></td>
              </tr>
            ))}
            <tr className="is-ref"><td>Blind guess</td><td>–</td><td>25%</td><td><b>0.0</b></td></tr>
          </tbody>
        </table>
      </div>
      <p className="tk__note">
        This counts every question a group flags, even when its tricks leave two or three options and you have to guess among them. That is why “Use these” is
        right {Math.round(g.use.cut.rate)}% of the time here, against {Math.round(score.rate)}% for scoring (in <ToChapter to="combine">{chapterName('combine')}</ToChapter>), which counts only the questions where one option clearly scores highest.
      </p>

      <div className="tkl__marks-say">
        <p><b>Last resort tricks, on statement questions:</b> about {sign(g.skip.cut.per10)} marks per 10 questions. On average that is almost exactly what a blind guess earns.
          You end up close to zero, not clearly in profit, and some of these tricks are below zero on their own (list below). So yes, you can end slightly positive, but only by luck;
          they add risk, not marks.</p>
        <p><b>High risk tricks:</b> {sign(g.unclear.cut.per10)} per 10 looks good, but it comes from only {g.unclear.cut.questions} questions over 16 years. A handful of lucky
          questions can make that number. Treat them like last resorts until UPSC has used them more.</p>
        <p><b>What beats both:</b> real knowledge that rules out even one option. With one option gone, a guess among three earns about +2.2 per 10 questions;
          with two gone, a guess between two earns about +6.7. That is more than any last-resort or high-risk trick.</p>
      </div>

      <h3 className="tkl__marks-h">Marks from each trick</h3>
      <p className="tk__sub">The same sum for every trick on its own. Pick a group.</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label="Trick groups">
        {GROUP_TABS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={grp === k} onClick={() => setGrp(k)}>{label}<span>{m.per_trick.filter((x) => x.group === k).length}</span></button>
        ))}
      </div>
      <div className="tkl__marks-group">
        <p className="tkl__marks-sum">
          <b>{GROUP_TABS.find(([k]) => k === grp)[1]}, together:</b> {g[grp] ? <>{sign(g[grp].cut.per10)} marks per 10 questions on {g[grp].cut.questions} statement questions. </> : null}
          {GROUP_SAY[grp]}
        </p>
        <ul className="tkl__marks-rows">{m.per_trick.filter((x) => x.group === grp).map((x) => (
          <li key={x.trick} className={x.questions < 20 ? 'is-few' : ''}>
            <span>{x.trick}<small>{x.questions} {qn(x.questions)}, right {Math.round(x.rate)}%{x.questions < 20 ? ' · too few to trust' : ''}</small></span>
            <i className="tkl__marks-bar" aria-hidden="true"><em className={x.per10 >= 0 ? 'is-p' : 'is-m'} style={{ width: `${Math.min(100, Math.abs(x.per10) * 5)}%` }} /></i>
            <b className={x.per10 > 0 ? 'is-p' : x.per10 < 0 ? 'is-m' : ''}>{sign(x.per10)}</b>
          </li>
        ))}</ul>
        <p className="tk__note">Marks per 10 questions. Option-picking tricks count the option they pick; statement tricks cut and guess among the rest. Below 20 questions, the number is mostly luck.</p>
      </div>

      {m.by_subject?.length > 0 && (
        <>
          <h3 className="tkl__marks-h">Marks in each subject</h3>
          <div className="tkl__sbs-tabs" role="tablist" aria-label="Show subjects by">
            <button type="button" role="tab" aria-selected={subjBy === 'trick'} onClick={() => setSubjBy('trick')}>Each trick</button>
            <button type="button" role="tab" aria-selected={subjBy === 'group'} onClick={() => setSubjBy('group')}>Each group</button>
          </div>
          {subjBy === 'trick' ? <TrickSubjects m={m} sign={sign} /> : <>
          <p className="tk__sub">Marks per 10 statement questions for each group, in each subject. The small number is how many questions it is based on; pale cells rest on fewer than 15, so read them as noise.</p>
          <div className="tkl__overlap-table tkl__marks-subj">
            <table>
              <thead><tr><th scope="col">Subject</th>{GROUP_TABS.map(([k, label]) => <th key={k} scope="col">{label}</th>)}</tr></thead>
              <tbody>
                {m.by_subject.filter((r) => r.subject !== 'Misc').map((r) => (
                  <tr key={r.subject}>
                    <td>{r.subject}</td>
                    {GROUP_TABS.map(([k]) => {
                      const c = r[k]
                      if (!c?.questions) return <td key={k} className="is-none">–</td>
                      return (
                        <td key={k} className={`${c.questions < 15 ? 'is-few ' : ''}${c.per10 >= 1 ? 'is-p' : c.per10 < 0 ? 'is-m' : ''}`}>
                          <b>{sign(c.per10)}</b> <small>{c.questions}</small>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SubjectSay rows={m.by_subject} sign={sign} />
          </>}
        </>
      )}
    </div>
  )
}

// knowledge instead of tricks: what being sure of some statements is worth, worked out on real PYQ options
function Knowledge({ k, use }) {
  const [fmt, setFmt] = useState('which')
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const rows = k.rows.filter((r) => r.format === fmt && r.tries >= 20)
  const ns = [...new Set(rows.map((r) => r.n))]
  const w3 = k.rows.find((r) => r.format === 'which' && r.n === 3 && r.known === 1)
  const w32 = k.rows.find((r) => r.format === 'which' && r.n === 3 && r.known === 2)
  const h41 = k.rows.find((r) => r.format === 'howmany' && r.n === 4 && r.known === 1)
  const subj = k.by_subject_one || []
  return (
    <div className="tkl__marks tkl__know2">
      <p className="tk__sub">
        You rarely know every statement in a question. But being sure of just one or two, and crossing out the options that disagree with them, changes the odds far more than any trick.
      </p>

      <h3 className="tkl__marks-h">Every option you cross out raises your chance</h3>
      <div className="tkl__know2-ladder">
        {k.options_out.map((o) => (
          <div key={o.out} className={o.out === 3 ? 'is-top' : ''}>
            <span className="tkl__know2-dots" aria-hidden="true">{[0, 1, 2, 3].map((x) => <i key={x} className={x < o.out ? 'is-out' : ''} />)}</span>
            <b>{o.out === 0 ? 'Nothing ruled out' : o.out === 3 ? 'Three ruled out' : `${o.out === 1 ? 'One' : 'Two'} ruled out`}</b>
            <span>{Math.round(o.chance)}% chance</span>
            <em className={o.per10 > 0 ? 'is-p' : ''}>{sign(o.per10)} per 10</em>
          </div>
        ))}
      </div>
      <p className="tkl__sbs-tip">A blind guess earns nothing on average. Rule out one option and a guess is already in profit (+2.2 per 10 questions); rule out two and it earns +6.7, more than
        the {use != null ? sign(use) : '+3.6'} that all the working tricks together earn.</p>

      <h3 className="tkl__marks-h">How many options one sure statement removes</h3>
      <p className="tk__sub">We took every statement question since 2011 and, for each statement, asked: if you knew only this one for sure, which options would be left? Then the same for two, three.</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label="Question format">
        <button type="button" role="tab" aria-selected={fmt === 'which'} onClick={() => setFmt('which')}>“Which of the statements” questions</button>
        <button type="button" role="tab" aria-selected={fmt === 'howmany'} onClick={() => setFmt('howmany')}>“How many are correct” questions</button>
      </div>
      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">Statements in the question</th><th scope="col">You are sure of</th><th scope="col">Chance of getting it right</th>{fmt === 'which' && <th scope="col">Only one option left (no guessing)</th>}<th scope="col">Marks per 10</th></tr></thead>
          <tbody>
            {ns.map((n) => rows.filter((r) => r.n === n).map((r, j) => (
              <tr key={`${n}-${r.known}`} className={j === 0 ? 'is-first' : ''}>
                <td>{j === 0 ? `${n} statements` : ''}</td>
                <td>{r.known === 0 ? 'none' : `${r.known} of ${n}`}</td>
                <td><b>{Math.round(r.chance)}%</b></td>
                {fmt === 'which' && <td>{r.known ? `${Math.round(r.outright)}%` : '–'}</td>}
                <td className={r.per10 >= 1 ? 'is-p' : ''}><b>{sign(r.per10)}</b></td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <p className="tk__note">{fmt === 'which' && '“Only one option left” is how often what you know crosses out three options, so the last one must be the answer and you don’t need to guess at all. '}The chance assumes you guess at random among whatever is left.</p>

      <div className="tkl__marks-say">
        {fmt === 'which' ? (
          <>
            {w3 && <p><b>One sure statement out of three</b> lifts you from 25% to {Math.round(w3.chance)}%: {sign(w3.per10)} marks per 10 questions, more than every working trick put together.
              {w32 && <> Sure of two out of three, and it is {Math.round(w32.chance)}%; about half the time ({Math.round(w32.outright)}%) only the answer is left.</>}</p>}
            <p><b>Why it works so well:</b> UPSC builds the four options from combinations like “1 only”, “1 and 2”, “2 and 3”, “1, 2 and 3”. Each statement is in some options and
              not others, so knowing it splits the options roughly in half.</p>
          </>
        ) : (
          <>
            <p><b>“How many” questions are different.</b> The options are just counts (only one, only two, all, none), so knowing one statement removes at most one count.
              {h41 && <> With four statements, being sure of one leaves you at {Math.round(h41.chance)}%, no better than a blind guess.</>} You need to be sure of all but one or two statements
              before it pays.</p>
            <p><b>What to do:</b> in a “how many” question, attempt it only if you are sure of most statements. In a “which” question, one sure statement is already enough to attempt.</p>
          </>
        )}
      </div>

      <h3 className="tkl__marks-h">A worked example</h3>
      <div className="tkl__know2-ex">
        <p>Three statements, and the options are <b>(a) 1 only · (b) 1 and 2 · (c) 2 and 3 · (d) 1, 2 and 3</b>.</p>
        <ol>
          <li>You are sure statement 2 is <em className="is-f">wrong</em>. Cross out every option that includes 2: (b), (c) and (d). Only <b>(a) 1 only</b> is left; the answer, without knowing 1 or 3.</li>
          <li>Suppose instead you are sure statement 1 is <em className="is-t">correct</em>. Cross out (c), which leaves 1 out. Three options left: 33%, and the guess is now worth marks.</li>
          <li>Now add one trick. If statement 3 says “only”, the trick calls it wrong, so (d) scores lowest. You are down to (a) and (b): 50%.</li>
        </ol>
        <p className="tk__note">Knowledge first, tricks last: use what you know to cut, then use the tricks only to choose among what is left.</p>
      </div>

      {subj.length > 0 && (
        <p className="tk__note">Subject by subject, one sure statement gives about the same lift everywhere ({Math.round(subj[subj.length - 1].chance)}–{Math.round(subj[0].chance)}%), because it depends on how
          the options are built, not on the subject. So the subjects you know best are where partial knowledge pays most often.</p>
      )}
    </div>
  )
}

// what happens to all of this if UPSC changes how it writes questions
function IfUpscChanges({ ext, scoreByYear, base }) {
  const late = scoreByYear?.[scoreByYear.length - 1]
  const mid = scoreByYear?.[scoreByYear.length - 2]
  const extLate = ext?.by_year?.[ext.by_year.length - 1]
  return (
    <div className="tkl__change">
      <p className="tk__sub">
        It can, and in part it already has. To see what a change would break, first ask why these tricks work at all.
      </p>

      <h3>Why the tricks work at all</h3>
      <p>
        UPSC has to make about three of every four options wrong. Usually it does that by changing a correct statement slightly.
        The easiest ways to do that leave marks behind:
      </p>
      <ul className="tkl__change-list">
        <li><b>It adds a word that overreaches.</b> “Some listed companies” becomes “<i>all</i> listed companies”. That is why “only / all / never” statements are usually wrong.</li>
        <li><b>It swaps who does what.</b> The RBI’s job is given to SEBI, or one ministry’s scheme to another ministry.</li>
        <li><b>It adds a second fact that is wrong.</b> A correct first half, then “while…” or “but…” carrying the error.</li>
        <li><b>True statements are written carefully.</b> The key has to survive objections from lakhs of candidates, so a statement meant to be true is hedged: “may”, “can”, “generally”.</li>
      </ul>

      <h3>Four things UPSC could change</h3>
      <div className="tkl__change-grid">
        <div>
          <h4>1. Put absolute words in correct statements</h4>
          <p>Write true statements like “A Money Bill can be introduced <i>only</i> in the Lok Sabha”, and false ones without “only” or “all”.</p>
          <p className="tkl__change-so"><b>The catch:</b> this needs facts that really are absolute, and there aren’t many. It already happens sometimes, which is why
            the “only / all / never” trick is right about {extLate ? Math.round(extLate.rate) : 60}% of the time in recent papers, not 100%.</p>
        </div>
        <div>
          <h4>2. Hide the error in soft wording</h4>
          <p>Write wrong statements with “may” or “can”.</p>
          <p className="tkl__change-so"><b>The catch:</b> “X can do Y” is hard to prove wrong: one example makes it true. A wrong statement with “can” invites objections to the key,
            so UPSC can only do this with facts that are clearly impossible.</p>
        </div>
        <div>
          <h4>3. Change the format so options can’t be cut</h4>
          <p>This has already happened. In 2023, “how many of the above are correct” took 47 of 100 questions and the new Statement I / II (assertion–reason) format took 18.
            Neither lets you cut options using one statement, so tricks help less.</p>
          <p className="tkl__change-so"><b>What followed:</b> by 2026 the paper swung back to classic “which statements” questions (63 of 100). Scoring the options was right
            {' '}{late ? `${Math.round(late.rate)}% in ${late.from}–${String(late.to).slice(2)}` : 'less often'}{mid ? `, down from ${Math.round(mid.rate)}% in ${mid.from}–${String(mid.to).slice(2)}` : ''},
            still well above the 25% of a blind guess.</p>
        </div>
        <div>
          <h4>4. Make the correct-answer pattern random</h4>
          <p>Use “all correct” and “none correct” as often as “two correct”, so “lean true” and “usually two are right” stop working.</p>
          <p className="tkl__change-so"><b>The catch:</b> this is the easiest change for UPSC, and the first that would bite. Watch the “Which option is usually right?” numbers for the latest
            year; if “none correct” starts to win, the leaning rules have stopped working.</p>
        </div>
      </div>

      <h3>How to stay safe</h3>
      <ul className="tkl__rules">
        <li><b>The page re-checks every year.</b> Each card’s “See the proof” shows how the trick did in each four-year block, and new answer keys are added when they come out.
          If a trick drops toward its “without the trick” number ({Math.round(base)}% for “lean true”), it has stopped working.</li>
        <li><b>Tricks tied to how facts are written last longest.</b> Absolute words being rarely exactly true is a fact about knowledge, not a UPSC habit. Habits like letter
          patterns and option length are the first to go, and most of them already don’t work.</li>
        <li><b>Never let a trick overrule what you know.</b> If UPSC flips a pattern, the student who used tricks only as a tie-breaker loses a mark or two;
          the student who answered whole questions on tricks loses many.</li>
        <li><b>Trust tricks less in a new format.</b> In the first year of a new format, there is no answer-key evidence yet. Answer those questions on knowledge alone.</li>
      </ul>
    </div>
  )
}

// how often tricks pile up on one question, whether they agree, how that went over the years, real examples, rules of thumb
function Overlap({ o, score, byYear }) {
  const rows = o.coverage.map((cv, k) => ({ ...cv, one: o.one.by_year[k], agree: o.agree.by_year[k], score: byYear?.[k] }))
  const rates = (byYear || []).filter((r) => r.n >= 10).map((r) => Math.round(r.rate))
  return (
    <div className="tkl__overlap">
      <h3>How often two tricks fit the same question</h3>
      <p className="tk__sub">
        Out of {o.statement_questions} statement questions since 2011, at least one working trick flags a statement in <b>{o.q_one} ({pc(o.q_one, o.statement_questions)}%)</b>.
        Two or more tricks flag the same question in <b>{o.q_two} ({pc(o.q_two, o.statement_questions)}%)</b>, and three or more in {o.q_three}.
      </p>
      <div className="tkl__agree">
        <div className="is-ok"><b>{Math.round(o.one.rate)}%</b><span>right when <b>one</b> working trick flags a statement<small>{o.one.n.toLocaleString('en-IN')} statements</small></span></div>
        <div className="is-good"><b>{Math.round(o.agree.rate)}%</b><span>right when <b>two or more agree</b> on the same statement<small>{o.agree.n} statements</small></span></div>
        <div className="is-bad"><b>{Math.round(o.clash.rate_true)}%</b><span>true when tricks <b>disagree</b> (one says true, one false)<small>{o.clash.n} statements: close to a coin flip</small></span></div>
      </div>

      <h4>Over the years</h4>
      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">Years</th><th scope="col">Questions with 2+ tricks</th><th scope="col">One trick right</th><th scope="col">Tricks agreeing right</th><th scope="col">Scoring the options right</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.from}>
                <td>{r.from}–{String(r.to).slice(2)}</td>
                <td>{r.two} of {r.questions} ({pc(r.two, r.questions)}%)</td>
                <td>{r.one.n ? `${Math.round(r.one.rate)}%` : '–'} <small>of {r.one.n}</small></td>
                <td>{r.agree.n ? `${Math.round(r.agree.rate)}%` : '–'} <small>of {r.agree.n}</small></td>
                <td>{r.score?.n ? `${Math.round(r.score.rate)}%` : '–'} <small>of {r.score?.n || 0}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tk__note">“Scoring the options right” is how often the option with the best score (below) was the answer; a random pick gets 25%.</p>

      <h4>Real examples</h4>
      <div className="tkl__overlap-ex">
        {o.ex_agree_right[0] && <OverlapEx e={o.ex_agree_right[0]} tone="good" head="Tricks agreed, and they were right" />}
        {o.ex_agree_wrong[0] && <OverlapEx e={o.ex_agree_wrong[0]} tone="bad" head="Tricks agreed, and they were wrong" />}
        {o.ex_clash[0] && <OverlapEx e={o.ex_clash[0]} tone="ok" head="Tricks disagreed" />}
      </div>

      <h4>Simple rules for using several tricks</h4>
      <ul className="tkl__rules">
        <li><b>One trick is a hint; two agreeing tricks are much stronger.</b> One trick alone was right {Math.round(o.one.rate)}% of the time; two agreeing on the same statement, {Math.round(o.agree.rate)}%.</li>
        <li><b>Score the options, don’t cut with every trick.</b> Give +1 or −1 per trick, pick the top score. Cutting with every trick threw out the answer far more often.</li>
        <li><b>When two tricks disagree, neither wins by default.</b> Those statements were true only {Math.round(o.clash.rate_true)}% of the time. Check “When two tricks say opposite things” below for the pair you have; if it isn’t listed, judge the fact.</li>
        <li><b>Even agreeing tricks miss about 1 time in {Math.max(2, Math.round(100 / (100 - o.agree.rate)))}.</b> If you actually know the fact, the fact wins.</li>
        <li><b>Flip it for “NOT correct” questions.</b> The statements the tricks call false are the ones the answer should include.</li>
        {rates.length > 1 && <li><b>Scoring is uneven from period to period.</b> The best-scored option was right between {Math.min(...rates)}% and {Math.max(...rates)}% of the time
          in four-year blocks ({Math.round(score.rate)}% overall, against 25% for a random pick). Use it to break a tie between two options, not to answer a question you haven’t read.</li>}
        <li><b>Stop when only “Last resort” tricks fire.</b> They do little better than not using a trick, so adding them to the score adds noise. See <ToChapter to="marks">{chapterName('marks')}</ToChapter>.</li>
      </ul>
    </div>
  )
}

function OverlapEx({ e, tone, head }) {
  return (
    <figure className={`tkl__oex is-${tone}`}>
      <figcaption>{head} · <QLink id={e.q} year={e.year} /></figcaption>
      <p>“{e.text}”</p>
      <ul>{e.by.map((b, k) => <li key={k}>{b.trick} → <b>{b.says ? 'true' : 'false'}</b></li>)}</ul>
      <p className="tkl__oex-key">Answer key: <b className={e.true ? 'is-t' : 'is-f'}>{e.true ? 'true' : 'false'}</b></p>
    </figure>
  )
}

function Verdict({ v }) {
  const d = VERDICT[v] || VERDICT.weak
  return <span className={`tk__v tk__v--${d.tone}`}>{d.label}</span>
}

function TrickCard({ t, bare, noActions, marksOf, onPractise, walk, setWalk }) {
  const pr = t.practice?.length || 0
  const d = VERDICT[t.verdict] || VERDICT.weak
  const thing = t.unit === 'questions' ? 'questions' : 'statements'
  return (
    <article className={`tkl__card tkl__card--${d.tone}${bare ? ' is-bare' : ''}`} id={bare ? undefined : `trick-${t.id}`}>
      {bare ? <p className="tkl__src tkl__src--bare">{SOURCE(t)}</p> : (
        <>
          <div className="tkl__top">
            <span className="tkl__src">{SOURCE(t)}</span>
            <Verdict v={t.verdict} />
          </div>
          <h3>{t.title}</h3>
          <p className="tkl__claim">{t.claim}</p>
        </>
      )}

      {t.rate != null && t.n > 0 && (
        <div className="tkl__score">
          <b>{Math.round(t.rate)}%</b>
          <span>worked {t.held} of {t.n} {times(t.n)}{t.base != null && <><br />without the trick: {Math.round(t.base)}%</>}</span>
        </div>
      )}
      {t.n > 0 && <Bar held={t.held} failed={t.failed} base={t.base} />}
      {t.base_why && (
        <details className="tkl__why">
          <summary>Why is it {Math.round(t.base)}% without the trick?</summary>
          <p>{t.base_why}</p>
        </details>
      )}
      <p className="tkl__verdict">{t.verdict_note || d.text}</p>
      {t.how?.length > 0 && (
        <div className={`tkl__how${d.group === 'skip' ? ' is-skip' : ''}`}>
          <h4>{d.group === 'skip' ? 'What to do instead' : 'How to use it'}</h4>
          <ol>{t.how.map((x, k) => <li key={k}>{x}</li>)}</ol>
        </div>
      )}
      {marksOf?.by_subject?.length > 0 && <TrickMarks x={marksOf} />}
      <Example t={t} />

      <details className="tkl__proof">
        <summary>See the proof</summary>
        <div className="tkl__proof-body">
          {t.by_year && <YearBars rows={t.by_year} base={t.base} />}
          <p>Checked on <b>{t.n}</b> {thing}{t.subjects?.length ? ` in ${t.subjects.join(' and ')}` : ''}: it was right <b>{t.held}</b> {times(t.held)} and wrong <b>{t.failed}</b>.</p>
          {t.note && <p className="tk__note">{t.note}</p>}
          {t.extra_line && <p className="tk__note">{t.extra_line}</p>}
          {t.compare && <p className="tk__note">{t.compare.label}: {t.compare.rate}% (of {t.compare.n}).</p>}

          {t.elim && t.elim.questions > 0 && (
            <div className="tk__elim">
              <h4>If you used only this trick ({t.elim.questions} {qn(t.elim.questions)})</h4>
              <ul>
                <li className="is-good"><b>{t.elim.decisive}</b> {times(t.elim.decisive)} it led straight to the answer<ElimQs list={t.elim.qs?.decisive} /></li>
                <li className="is-ok"><b>{t.elim.narrowed}</b> {times(t.elim.narrowed)} it cut some wrong options<ElimQs list={t.elim.qs?.narrowed} /></li>
                <li className="is-bad"><b>{t.elim.misled}</b> {times(t.elim.misled)} it threw out the right answer<ElimQs list={t.elim.qs?.misled} /></li>
              </ul>
            </div>
          )}

          {t.table && <PairTable rows={t.table} />}
          {t.pairs?.length > 0 && (
            <div className="tk__examples">
              <h4>The opposite pairs UPSC has set</h4>
              <ul>{t.pairs.map((p, k) => (
                <li key={k}><QLink id={p.q} year={p.year} /> “{p.a}” / “{p.b}” <small>{p.both_true ? 'both correct' : 'not both correct'}</small></li>
              ))}</ul>
            </div>
          )}

          {t.by_subject?.length > 1 && (
            <div className="tk__subjects">
              <h4>How often it was right, by subject</h4>
              <div className="tk__chips">
                {t.by_subject.map(([s, n, r]) => <span key={s} className="tk__chip">{s} <b>{Math.round(r)}%</b> <small>of {n}</small></span>)}
              </div>
            </div>
          )}

          {(t.examples_held?.length > 0 || t.examples_failed?.length > 0) && (
            <div className="tk__examples tk__examples--two">
              {t.examples_held?.length > 0 && <Examples title="Where it worked" items={t.examples_held} />}
              {t.examples_failed?.length > 0 && <Examples title="Where it slipped" items={t.examples_failed} />}
            </div>
          )}
        </div>
      </details>

      {!noActions && <div className="tkl__actions">
        {t.walk && <button type="button" className="btn btn--primary tkl__walk-btn" onClick={() => setWalk({})}>▶ Show me step by step</button>}
        {pr > 0 && (
          <button type="button" className="btn tkl__try" onClick={onPractise}>
            {d.group === 'skip' ? `See where it fails on ${pr} PYQ${pr > 1 ? 's' : ''} →` : `Try it on ${pr} PYQ${pr > 1 ? 's' : ''} →`}
          </button>
        )}
      </div>}
      {walk && <Walkthrough t={t} group={d.group} step={walk.step || 0} setStep={(f) => setWalk({ step: typeof f === 'function' ? f(walk.step || 0) : f })} onClose={() => setWalk(null)} />}
    </article>
  )
}

function Bar({ held, failed, base }) {
  const n = held + failed
  if (!n) return null
  return (
    <div className="tk__bar" aria-hidden="true">
      <span className="tk__bar-held" style={{ width: `${(100 * held) / n}%` }} />
      <span className="tk__bar-failed" style={{ width: `${(100 * failed) / n}%` }} />
      {base != null && <i className="tkl__guess" style={{ left: `${base}%` }} />}
    </div>
  )
}

function Examples({ title, items }) {
  return (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((e, k) => (
          <li key={k}>
            <QLink id={e.q} year={e.year} />{' '}
            {'option' in e ? <>{e.text} <i>Trick’s pick: {e.option}{e.answer ? `; answer: ${e.answer}` : ''}</i></>
              : <>“{e.text}” <small className={e.true ? 'is-true' : 'is-false'}>{e.true ? 'correct' : 'wrong'}</small></>}
          </li>
        ))}
      </ul>
    </div>
  )
}

// highlight the clue words inside a statement
function Marked({ text, marks }) {
  if (!marks?.length) return text
  const esc = marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length)
  const parts = text.split(new RegExp(`(${esc.join('|')})`, 'g'))
  return parts.map((p, k) => (marks.includes(p) ? <mark key={k} className="tkw__mark">{p}</mark> : p))
}

const ROMAN = ['1', '2', '3', '4', '5', '6']
const LET = ['a', 'b', 'c', 'd']

// a tutorial on one real PYQ: read, spot the clue, decide, cut, check
function Walkthrough({ t, group, step, setStep, onClose }) {
  const w = t.walk
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, steps.length - 1))
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden' // on html: locking body (height 100%) would jump the page to the top
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' }
  })
  const how = t.how || []
  const isSt = w.kind === 'statements'
  const flagged = isSt ? w.statements.map((x, i) => [x, i]).filter(([x]) => 'says' in x) : []
  const countTrick = t.id.startsWith('option-count')
  const ansCut = isSt && w.options[w.answer]?.cut != null
  const steps = isSt
    ? [
        { title: 'Read the question', text: 'Start like you would in the exam: read the question and each statement. Don’t look at the options yet.' },
        { title: 'Spot the clue', text: countTrick
            ? 'Now look at the options and count how many of them include each statement.'
            : how[0] || 'Look for the clue words.' },
        { title: 'Decide what the trick says', text: flagged.map(([x, i]) => `Statement ${ROMAN[i]} is probably ${x.says ? 'true' : 'false'}.`).join(' ') +
            (how[1] && !countTrick ? ` ${how[1]}` : '') },
        { title: 'Cut the options', text: `Cross out every option that disagrees. ${w.left === 1 ? 'Only one option is left.' : `${w.left} options are left; pick between them with what you know.`}` },
        { title: 'Check with the answer key', text: ansCut
            ? `The answer is (${LET[w.answer]}), and the trick crossed it out. Across all PYQs it worked only ${t.held} of ${t.n} times. That’s why it is a “Last resort”: judge the facts instead.`
            : `The answer is (${LET[w.answer]}). ${w.left === 1 ? 'The trick alone got you there.' : 'The trick narrowed it down and the answer was among the options left.'}` +
            (group !== 'use' ? ` It worked here, but across all PYQs it worked only ${t.held} of ${t.n} times, so don’t lean on it.` : '') },
      ]
    : [
        { title: 'Read the question', text: 'Read the question and all four options first.' },
        { title: 'Apply the trick', text: how.slice(0, 2).join(' ') || t.claim },
        { title: 'Check with the answer key', text: `The answer is (${LET[w.answer]}). ${w.pick === w.answer ? 'The trick picked it.' : 'The trick picked the wrong option here.'}` +
            (group === 'skip' ? ` Across all PYQs it worked only ${t.held} of ${t.n} times, no better than a random pick. That’s why it is a “Last resort”.`
              : group !== 'use' ? ` Across all PYQs it worked ${t.held} of ${t.n} times, so treat it as a hint only.` : '') },
      ]
  const last = steps.length - 1
  const S = steps[step]
  const showOptions = isSt ? step >= 1 : true
  return (
    <div className="tk__modal" role="dialog" aria-modal="true" aria-label={`Step by step: ${t.title}`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="tk__panel tkw">
        <header className="tk__panel-head">
          <div>
            <p className="eyebrow">Step by step · <QLink id={w.q} year={w.year} /></p>
            <h2>{t.title}</h2>
          </div>
          <button type="button" className="tk__close" onClick={onClose} aria-label="Close">×</button>
        </header>

        <ol className="tkw__dots" aria-label="Steps">
          {steps.map((x, k) => (
            <li key={k} className={k === step ? 'is-on' : k < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(k)} aria-label={`Step ${k + 1}: ${x.title}`}>{k + 1}</button>
            </li>
          ))}
        </ol>

        <div className="tkw__say" aria-live="polite">
          <b>Step {step + 1} of {steps.length}: {S.title}</b>
          <p>{S.text}</p>
        </div>

        <div className="tkw__q">
          <p className="tkw__stem">{w.stem}</p>
          {isSt && (
            <ol className="tkw__sts">
              {w.statements.map((x, i) => {
                const hit = 'says' in x
                const dim = step >= 1 && step < last && !hit
                const verdict = step === last ? (x.true ? 'true' : 'false') : null
                return (
                  <li key={i} className={`${hit && step >= 1 ? 'is-hit' : ''}${dim ? ' is-dim' : ''}`}>
                    <span className="tkw__n">{ROMAN[i]}</span>
                    <span className="tkw__t">
                      {step >= 1 && hit ? <Marked text={x.text} marks={x.marks} /> : x.text}
                      {step >= 1 && countTrick && x.in != null && <> <em className="tkw__chip">in {x.in} of 4 options</em></>}
                      {step >= 2 && hit && step < last && <em className={`tkw__chip is-${x.says ? 't' : 'f'}`}>probably {x.says ? 'true' : 'false'}</em>}
                      {verdict && <em className={`tkw__chip is-${x.true ? 't' : 'f'}`}>answer key: {verdict}</em>}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
          {showOptions && (
            <ul className="tkw__opts">
              {w.options.map((o, k) => {
                const text = typeof o === 'string' ? o : o.text
                const cut = isSt && step >= 3 && o.cut != null
                const picked = !isSt && step >= 1 && k === w.pick
                const ans = step === last && k === w.answer
                return (
                  <li key={k} className={`${cut ? 'is-cut' : ''}${picked ? ' is-pick' : ''}${ans ? ' is-ans' : ''}`}>
                    <b>({LET[k]})</b> <span>{text}</span>
                    {cut && <small>cut: says statement {ROMAN[o.cut]} is {w.statements[o.cut].says ? 'false' : 'true'}</small>}
                    {picked && <small>the trick picks this</small>}
                    {ans && <small className="is-ans">answer</small>}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="tkw__nav">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
          {step < last
            ? <button type="button" className="btn btn--primary" onClick={() => setStep(step + 1)}>Next →</button>
            : <button type="button" className="btn btn--primary" onClick={onClose}>Got it</button>}
        </div>
      </div>
    </div>
  )
}

// how the trick did in each four-year block, with the "without the trick" line
function YearBars({ rows, base }) {
  const shown = rows.filter((r) => r.n > 0)
  if (shown.length < 2) return null
  return (
    <div className="tkl__years">
      <h4>How it did over the years</h4>
      {rows.map((r) => (
        <div key={r.from} className="tkl__year">
          <span className="tkl__year-l">{r.from}–{String(r.to).slice(2)}</span>
          {r.n >= 5 ? (
            <>
              <span className="tkl__year-bar">
                <i className={r.rate > (base ?? 0) ? 'is-up' : 'is-down'} style={{ width: `${r.rate}%` }} />
                {base != null && <em style={{ left: `${base}%` }} />}
              </span>
              <span className="tkl__year-v"><b>{Math.round(r.rate)}%</b> of {r.n}</span>
            </>
          ) : (
            <span className="tkl__year-few">{r.n === 0 ? 'not used' : `only ${r.n}, too few`}</span>
          )}
        </div>
      ))}
      {base != null && <p className="tkl__year-key"><em /> line = without the trick ({Math.round(base)}%). Green bars beat it, red bars don’t.</p>}
    </div>
  )
}

// up to four of the questions behind a number, so people can open and see them
function ElimQs({ list }) {
  if (!list?.length) return null
  return <span className="tk__elim-qs"><span className="tk__eg">e.g.</span>{list.map((x) => <QLink key={x.q} id={x.q} year={x.year} />)}</span>
}

function QLink({ id, year }) {
  return <Link className="tk__q" to={`/prelims/pyq/questions?paper=gs&id=${encodeURIComponent(id)}`}>{year} Q{Number(id.split('-').pop())}</Link>
}

function PairTable({ rows }) {
  return (
    <div className="tk__pairs">
      <h4>How many pairs were correct</h4>
      <table>
        <thead><tr><th scope="col">Pairs in the question</th><th scope="col">Questions</th><th scope="col">Correct pairs (how often)</th><th scope="col">Your rule</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.pairs}>
              <td>{r.pairs}</td><td>{r.questions}</td>
              <td>{r.dist.filter(([, c]) => c).map(([k, c]) => <span key={k} className={k === r.mode ? 'is-mode' : ''}>{k}: {c}</span>)}</td>
              <td>{r.claim != null ? `${r.claim} correct: ${r.claim_hit} of ${r.questions}` : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function NewPatterns({ items, onPractise }) {
  return (
    <div className="tk__newgrid">
      {items.map((n) => (
        <article key={n.id} className="tk__card tk__card--small">
          <h3>{n.title}</h3>
          <p>{n.text}</p>
          {n.kind === 'words' && (
            <div className="tk__words">
              {n.false_words.length > 0 && <p>Leans wrong: {n.false_words.map((w) => <span key={w.word} className="tk__chip">{w.word} <b>{w.true_rate}%</b> correct <small>of {w.n}</small></span>)}</p>}
              {n.true_words.length > 0 && <p>Leans correct: {n.true_words.map((w) => <span key={w.word} className="tk__chip">{w.word} <b>{w.true_rate}%</b> correct <small>of {w.n}</small></span>)}</p>}
            </div>
          )}
          {n.kind === 'table' && (
            <table className="tk__mini">
              <thead><tr><th scope="col">Items</th><th scope="col">Questions</th><th scope="col">How many were correct</th></tr></thead>
              <tbody>{n.rows.map((r) => (
                <tr key={r.items}><td>{r.items}</td><td>{r.questions}</td><td>{r.dist.filter(([, c]) => c).map(([k, c]) => <span key={k}>{k}: {c} </span>)}</td></tr>
              ))}</tbody>
            </table>
          )}
          {n.practice?.length > 0 && (
            <button type="button" className="btn tkl__try" onClick={() => onPractise(n.id)}>Try it on {n.practice.length} PYQs →</button>
          )}
        </article>
      ))}
    </div>
  )
}

// "Try it on PYQs": one question at a time. First see what the trick says, then cross out options, then reveal the answer.
let gsCache = null
function loadGs() {
  gsCache ??= fetch('/data/pyq/gs.json').then((r) => r.json()).then((d) => Object.fromEntries(d.questions.map((q) => [q.id, q])))
  return gsCache
}

const ST_LINE = /^(\d{1,2}|I{1,3}|IV|V|VI{0,2})[.)]\s+(.*)/

// the options the trick itself would cross out on this question
function trickCuts(it) {
  if (it.cuts) return it.cuts
  if (it.opt != null) return [0, 1, 2, 3].filter((k) => k !== it.opt)
  return []
}

function Practice({ title, items, trick, mixed, view, setView, onClose }) {
  const [qs, setQs] = useState(null)
  const idx = view.idx || 0
  const cutAll = view.cut || {}
  const shownAll = view.shown || {}
  const setIdx = (f) => setView((v) => ({ ...v, idx: f(v.idx || 0) }))
  useEffect(() => { loadGs().then(setQs) }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden' // on html: locking body (height 100%) would jump the page to the top
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' }
  }, [onClose])
  const byId = useMemo(() => Object.fromEntries((mixed || []).map((t) => [t.id, t])), [mixed])
  const list = items.filter((it) => qs?.[it.q])
  const at = Math.min(idx, list.length - 1)
  const it = list[at]
  const q = it && qs[it.q]
  const t = trick || byId[it?.trick]
  const group = VERDICT[t?.verdict]?.group
  const cut = (q && cutAll[q.id]) || []
  const shown = q && shownAll[q.id]
  const left = [0, 1, 2, 3].filter((k) => !cut.includes(k))

  const toggle = (k) => {
    if (shown) return
    setView((v) => {
      const c = (v.cut || {})[q.id] || []
      return { ...v, cut: { ...(v.cut || {}), [q.id]: c.includes(k) ? c.filter((x) => x !== k) : [...c, k].sort() } }
    })
  }
  const followTrick = () => setView((v) => ({ ...v, cut: { ...(v.cut || {}), [q.id]: trickCuts(it) } }))
  const reveal = () => {
    setView((v) => ({ ...v, shown: { ...(v.shown || {}), [q.id]: true } }))
    if (left.length === 1) noteMistake(q, LETTER[left[0]], 'gs', `tricks:${LETTER[left[0]]}:${new Date().toDateString()}`)
  }
  // the running score: how often the trick helped, and how often the one option you left was right
  const revealed = list.filter((x) => shownAll[x.q])
  const helped = revealed.filter((x) => ['decisive', 'narrowed', 'hit'].includes(x.outcome)).length
  const picked = revealed.filter((x) => (4 - (cutAll[x.q] || []).length) === 1)
  const right = picked.filter((x) => LETTER[[0, 1, 2, 3].find((k) => !(cutAll[x.q] || []).includes(k))] === qs[x.q].answer).length

  return (
    <div className="tk__modal" role="dialog" aria-modal="true" aria-label={`Try it on PYQs: ${title}`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="tk__panel tkp">
        <header className="tk__panel-head">
          <div>
            <p className="eyebrow">{group === 'skip' ? 'See where it fails' : 'Try it on PYQs'} · {at + 1} of {list.length}</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="tk__close" onClick={onClose} aria-label="Close">×</button>
        </header>
        {!qs ? <Spinner label="Loading questions…" /> : !q ? <p className="empty">No questions to practise.</p> : (
          <>
            {group === 'skip' && (
              <p className="tkp__warn">This trick is a “Last resort”. Apply it the way people usually do, then reveal the answer and see how often it lets you down.</p>
            )}
            <div className="tkp__steps"><div className="tkp__step is-on">
              <b>1 · What the trick says here</b>
              {t?.claim && <p className="tkp__claim">Trick: {t.claim}</p>}
              <TrickSays it={it} q={q} t={t} />
            </div></div>
            <TryQuestion q={q} it={it} t={t} cut={cut} shown={shown} trickCut={shown ? trickCuts(it) : []} onToggle={toggle} />
            <div className="tkp__steps">
              <div className={`tkp__step${shown ? '' : ' is-on'}`}>
                <b>2 · Cross out options</b>
                <p>Tap an option to cross it out (tap again to bring it back). Leave one option to count it as your answer.
                  {!shown && trickCuts(it).length > 0 && <> <button type="button" className="link" onClick={followTrick}>Cross out what the trick rules out</button></>}</p>
              </div>
              <div className={`tkp__step${shown ? ' is-on' : ''}`}>
                <b>3 · Reveal the answer</b>
                {!shown
                  ? <p><button type="button" className="btn btn--primary" onClick={reveal}>Reveal answer</button></p>
                  : <Outcome it={it} q={q} t={t} group={group} cut={cut} left={left} />}
              </div>
            </div>

            <div className="practice__nav">
              <button className="btn" disabled={at === 0} onClick={() => setIdx((i) => Math.min(i, list.length - 1) - 1)}>Previous</button>
              <span>
                {revealed.length > 0 ? <>Trick helped {helped} of {revealed.length}{picked.length > 0 && <> · you got {right} of {picked.length} right</>}</> : 'Nothing revealed yet'}
              </span>
              <button className="btn btn--primary" disabled={at >= list.length - 1} onClick={() => setIdx((i) => Math.min(i, list.length - 1) + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// the question, with the statements the trick flags highlighted, and options you can cross out
function TryQuestion({ q, it, t, cut, shown, trickCut, onToggle }) {
  const lines = q.stem.split('\n').map((l) => l.trim()).filter(Boolean)
  let n = -1
  return (
    <div className="tkw__q tkp__q">
      <p className="tkp__src"><QLink id={q.id} year={q.year} />{q.subject && <span> · {q.subject}</span>}</p>
      {lines.map((l, k) => {
        const m = ST_LINE.exec(l)
        if (!m) return <p key={k} className="tkw__stem">{l}</p>
        n += 1
        const i = n
        const hit = it.flags?.includes(i)
        const says = it.says?.[i] ?? (t?.predicts ? t.predicts === 'correct' : null)
        return (
          <div key={k} className={`tkp__st${hit ? ' is-hit' : ''}`}>
            <span className="tkw__n">{m[1]}</span>
            <span className="tkw__t">
              {hit ? <Marked text={m[2]} marks={it.marks?.[i]} /> : m[2]}
              {hit && says != null && <em className={`tkw__chip is-${says ? 't' : 'f'}`}>trick: probably {says ? 'true' : 'false'}</em>}
            </span>
          </div>
        )
      })}
      {q.table && <QuestionTable table={q.table} />}
      {q.img && <img className="qcard__img" src={`/data/pyq/${q.img}`} alt={`Figure for ${q.year} question ${q.num}`} loading="lazy" />}
      <ul className="tkw__opts tkp__opts">
        {q.options.map((o, k) => {
          const isCut = cut.includes(k)
          const ans = shown && LETTER[k] === q.answer
          const pointed = it.opt === k || it.twins?.includes(k)
          return (
            <li key={k} className={`${isCut ? 'is-cut' : ''}${pointed ? ' is-pick' : ''}${ans ? ' is-ans' : ''}`}>
              <button type="button" onClick={() => onToggle(k)} disabled={shown} aria-pressed={isCut}>
                <b>({LETTER[k]})</b> <span>{o}</span>
                {pointed && !shown && <small>{it.twins ? 'look-alike pair' : 'the trick points here'}</small>}
                {shown && trickCut.includes(k) && <small>the trick cuts this</small>}
                {ans && <small className="is-ans">answer</small>}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// step 1: what the trick says about this question, before the answer is shown
function TrickSays({ it, q, t }) {
  const n = it.flags?.length || 0
  if (n) {
    return (
      <p>
        It flags {n === 1 ? 'statement' : 'statements'} {it.flags.map((i) => i + 1).join(' and ')} (highlighted below).
        {' '}{it.neg
          ? 'This question asks which statements are NOT correct, so the statements the trick calls false are the ones the answer should include.'
          : 'Cross out every option that disagrees with what the trick says about them.'}
      </p>
    )
  }
  if (it.opt != null) {
    return (
      <p>
        It points to <b>({LETTER[it.opt]})</b>.
        {it.before && (it.before.q?.includes('-A-')
          ? <> That option was also the answer to an earlier PYQ: <QLink id={it.before.q} year={it.before.year} />.</>
          : <> That option was also the answer to a {it.before.year} PYQ.</>)}
        {' '}Lean towards it only if you can’t rule it out on facts.
      </p>
    )
  }
  if (it.twins) {
    return <p>The look-alike pair is <b>({LETTER[it.twins[0]]})</b> and <b>({LETTER[it.twins[1]]})</b>. The trick says the answer is one of them; cross out the other two.</p>
  }
  if (it.pairs) {
    return <p>This question has {it.pairs} pairs, so the trick expects about <b>{it.expect}</b> of them to be correct. Judge the pairs you’re surest of, then cross out the options far from {it.expect} correct.</p>
  }
  return <p>{t?.claim || 'Apply the trick to this question.'}</p>
}

const OUTCOME = {
  decisive: 'Using only the trick, one option is left, and it is the answer.',
  narrowed: 'The trick cut some options and kept the answer. Choose from what is left with what you know.',
  misled: 'The trick cut the right answer here.',
  none: 'The trick doesn’t cut any option here, so it can’t help on its own.',
  hit: 'The trick’s pick was the answer.',
  miss: 'The trick’s pick was wrong here.',
}

// step 3: the answer, what the trick did, and how your own crossing-out went
function Outcome({ it, q, t, group, cut, left }) {
  const mine = left.length === 1 ? LETTER[left[0]] : null
  const bad = it.outcome === 'misled' || it.outcome === 'miss'
  const score = t?.n ? `Across all PYQs it worked ${t.held} of ${t.n} times (${Math.round(t.rate)}%); without the trick: ${Math.round(t.base)}%.` : ''
  const tail = !score ? ''
    : group === 'skip' ? ` ${score} ${t.verdict === 'fails' ? 'It does worse than not using it.' : 'No real gain.'}`
      : group === 'careful' || group === 'unclear' ? ` ${score} A hint, not a rule.`
        : bad ? ` No trick is right every time. ${score}` : ''
  return (
    <div className={`tkp__out ${bad ? 'is-bad' : 'is-good'}`}>
      <p>The answer is <b>({q.answer})</b> {q.options[LETTER.indexOf(q.answer)]}.</p>
      {it.outcome && <p>{OUTCOME[it.outcome]}{tail}</p>}
      {mine ? <p>You left <b>({mine})</b>: {mine === q.answer ? 'right.' : 'not the answer. It’s saved to your mistakes notebook in Notes.'}</p>
        : cut.length > 0 ? <p>You left {left.length} options.</p> : null}
    </div>
  )
}
