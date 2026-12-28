import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BOX_ROUNDS } from '../data/box-bank.js'
import { recordRound } from '../progress.js'
import { shuffle } from '../shuffle.js'
import { useQuiet } from '../support.js'
import { recordAsked } from './coverage.jsx'
import { getBest, saveBest, useAnswerKeys } from './kit.jsx'
import './box.css'

// Which box?: a card with something from the economy on it, and the boxes it could belong in. Tap a box or drag the card in.
const MIX = 15
const COLOURS = ['#10b981', '#38bdf8', '#f59e0b', '#a78bfa']
const cards = (round) => round.items.map((item) => ({ ...item, round }))
const deal = (id) => (id === 'mix' ? shuffle(BOX_ROUNDS.flatMap(cards)).slice(0, MIX) : shuffle(cards(BOX_ROUNDS.find((r) => r.id === id))))
const nameOf = (id) => (id === 'mix' ? 'All mixed' : BOX_ROUNDS.find((r) => r.id === id).name)
const starsOf = (pct) => (pct == null ? 0 : pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0)
const boxOf = (card, id) => card.round.boxes.find((b) => b[0] === id)
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function BoxGame() {
  const [run, setRun] = useState(null)   // { id, cards, at, log: [picked box id], again: playing only the mistakes }
  const over = run && run.at >= run.cards.length
  useQuiet(Boolean(run) && !over)
  const start = (id, only) => { setRun({ id, cards: only ? shuffle(only) : deal(id), at: 0, log: [], again: Boolean(only) }); window.scrollTo({ top: 0 }) }
  return (
    <div className="page wb">
      <header className="wb-head">
        <p className="eyebrow"><Link to="/prelims/practice">Practice</Link>{run && <> · Which box?</>}</p>
        {!run && <>
          <h1 className="display">Which box?</h1>
          <p className="lede">A card lands in front of you. Drop it in the right box, then read why it goes there. Five rounds of economy basics, 12 cards each.</p>
        </>}
      </header>
      {!run && <Levels onStart={start} />}
      {run && !over && <Play key={run.at} run={run} setRun={setRun} onQuit={() => setRun(null)} />}
      {over && <End run={run} onStart={start} onLevels={() => { setRun(null); window.scrollTo({ top: 0 }) }} />}
    </div>
  )
}

function Stars({ n, big }) {
  return (
    <span className={`wb-stars${big ? ' wb-stars--big' : ''}`} role="img" aria-label={`${n} of 3 stars`}>
      {[1, 2, 3].map((i) => <svg key={i} viewBox="0 0 24 24" className={i <= n ? 'is-on' : ''} style={{ '--i': i }} aria-hidden><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.500-.9z" /></svg>)}
    </span>
  )
}

function Levels({ onStart }) {
  const levels = [...BOX_ROUNDS, { id: 'mix', name: 'All mixed', line: `${MIX} cards from every round. The boxes change each time.`, items: { length: MIX }, boxes: [] }]
  return (
    <ol className="wb-levels">
      {levels.map((r, i) => {
        const best = getBest(`box:${r.id}`)
        return (
          <li key={r.id}>
            <button type="button" className={`wb-level${r.id === 'mix' ? ' wb-level--mix' : ''}`} onClick={() => onStart(r.id)}>
              <span className="wb-level__n" aria-hidden>{i + 1}</span>
              <span className="wb-level__body">
                <strong>{r.name}</strong>
                <span>{r.line}</span>
              </span>
              <span className="wb-level__foot"><Stars n={starsOf(best)} /><small>{best == null ? 'Not played yet' : `Best ${best}%`}</small></span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function Play({ run, setRun, onQuit }) {
  const card = run.cards[run.at], { boxes } = card.round
  const [pick, setPick] = useState(null)      // the box chosen; the card is on its way
  const [done, setDone] = useState(false)     // it has landed
  const [over, setOver] = useState(null)      // the box under a dragged card
  const cardEl = useRef(null), nextEl = useRef(null), whyEl = useRef(null), drag = useRef(null)
  const ok = pick === card.box
  const before = run.log.filter((p, i) => p === run.cards[i].box).length
  const right = before + (done && ok ? 1 : 0)
  let streak = 0
  for (let i = run.log.length - 1; i >= 0 && run.log[i] === run.cards[i].box; i--) streak++
  if (done) streak = ok ? streak + 1 : 0

  async function choose(id) {
    if (pick) return
    setPick(id); setOver(null)
    recordAsked(`box:${card.round.id}`, card.t, id === card.box)
    const el = cardEl.current, to = document.getElementById(`wb-${id}`)?.querySelector('.wb-box__mouth')
    if (el && to && !calm()) {
      const a = el.getBoundingClientRect(), b = to.getBoundingClientRect(), d = drag.current || { x: 0, y: 0 }
      const x = b.left + b.width / 2 - (a.left + a.width / 2) + d.x, y = b.top + b.height / 2 - (a.top + a.height / 2) + d.y
      // over the box first, then down into it
      await Promise.race([new Promise((r) => setTimeout(r, 900)), el.animate([
        { transform: `translate(${d.x}px, ${d.y}px)`, opacity: 1 },
        { transform: `translate(${x}px, ${y - 46}px) scale(.42) rotate(-5deg)`, opacity: 1, offset: 0.68, easing: 'ease-in' },
        { transform: `translate(${x}px, ${y + 8}px) scale(.3) rotate(0deg)`, opacity: 0 },
      ], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).finished.catch(() => {})])
    }
    setDone(true)
  }
  const next = () => { setRun((r) => ({ ...r, at: r.at + 1, log: [...r.log, pick] })); window.scrollTo({ top: 0 }) }
  useAnswerKeys(boxes.length, (i) => choose(boxes[i][0]), done ? next : null, true)
  useEffect(() => {
    if (!done) return
    nextEl.current?.focus({ preventScroll: true })
    whyEl.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })
  }, [done])

  const under = (e) => document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.closest?.('.wb-box'))?.closest('.wb-box').dataset.box || null
  const down = (e) => {
    if (pick || e.button) return
    drag.current = { sx: e.clientX, sy: e.clientY, x: 0, y: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d || pick) return
    d.x = e.clientX - d.sx; d.y = e.clientY - d.sy
    cardEl.current.style.transform = `translate(${d.x}px, ${d.y}px) rotate(${Math.max(-6, Math.min(6, d.x / 24))}deg)`
    setOver(under(e))
  }
  const up = (e) => {
    if (!drag.current || pick) return
    const id = e.type === 'pointerup' ? under(e) : null
    if (id) { choose(id); return }
    drag.current = null; setOver(null)
    cardEl.current.style.transform = ''
  }

  const last = run.at === run.cards.length - 1
  return (
    <section className={`wb-play${done ? ' is-done' : ''}`} aria-label={`Card ${run.at + 1} of ${run.cards.length}`}>
      <div className="wb-hud">
        <button type="button" className="px-back" onClick={onQuit}><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>Rounds</button>
        <span className="wb-hud__name">{nameOf(run.id)}</span>
        <span className={`wb-hud__streak${streak >= 3 ? ' is-hot' : ''}`} key={streak}>{streak >= 3 ? `${streak} in a row 🔥` : `${right} right`}</span>
      </div>
      <ol className="wb-dots" aria-hidden>
        {run.cards.map((c, i) => {
          const p = i === run.at && done ? pick : run.log[i]
          return <li key={i} className={p ? (p === c.box ? 'is-right' : 'is-wrong') : i === run.at ? 'is-at' : ''} />
        })}
      </ol>

      <div className="wb-stage">
        {done
          ? <p className="wb-stage__was">{card.t}</p>
          : <div ref={cardEl} className="wb-card" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <small>{card.round.name}</small>
              <p>{card.t}</p>
            </div>}
      </div>

      <div className={`wb-boxes wb-boxes--${boxes.length}`} role="group" aria-label="Boxes">
        {boxes.map(([id, name, rule], i) => {
          const inside = run.cards.slice(0, run.at).filter((c, k) => c.round === card.round && c.box === id && run.log[k] === id).length + (done && ok && id === card.box ? 1 : 0)
          const state = !done ? (over === id ? ' is-over' : '') : id === card.box ? ' is-right' : id === pick ? ' is-wrong' : ' is-dim'
          return (
            <button key={id} id={`wb-${id}`} data-box={id} type="button" className={`wb-box${state}`} style={{ '--c': COLOURS[i] }} title={rule}
              onClick={() => choose(id)} disabled={Boolean(pick)}>
              <span className="wb-box__mouth" aria-hidden>{Array.from({ length: Math.min(inside, 6) }, (_, k) => <i key={k} style={{ '--k': k }} />)}</span>
              <span className="wb-box__front"><kbd>{i + 1}</kbd><strong>{name}</strong>
                {done && (id === card.box || id === pick) && <em>{id === card.box ? '✓' : '✗'}<span className="sr-only">{id === card.box ? 'Right box' : 'Your choice, wrong'}</span></em>}</span>
            </button>
          )
        })}
      </div>

      {!done ? <p className="wb-hint">Tap a box, or drag the card into it.</p> : (
        <div className={`wb-why${ok ? ' is-right' : ' is-wrong'}`} ref={whyEl}>
          <div className="wb-why__top">
            <strong role="status">{ok ? 'Right box' : `It goes in ${boxOf(card, card.box)[1]}`}</strong>
            <button ref={nextEl} type="button" className="btn btn--primary" onClick={next}>{last ? 'See result' : 'Next card'}</button>
          </div>
          <Why card={card} pick={pick} />
        </div>
      )}
    </section>
  )
}

function Why({ card, pick }) {
  const [, name, rule] = boxOf(card, card.box), wrong = pick !== card.box ? boxOf(card, pick) : null
  return (
    <dl className="wb-text">
      <div><dt>Why “{name}”</dt><dd>{card.why}</dd></div>
      {wrong && <div><dt>Why not “{wrong[1]}”</dt><dd>That box is for {wrong[2]}. The right box is for {rule}.</dd></div>}
      <div><dt>Do not mix it up</dt><dd>{card.trap}</dd></div>
    </dl>
  )
}

function End({ run, onStart, onLevels }) {
  const rows = run.cards.map((card, i) => ({ card, pick: run.log[i], ok: run.log[i] === card.box }))
  const right = rows.filter((r) => r.ok).length, wrong = rows.filter((r) => !r.ok), pct = Math.round((right / rows.length) * 100)
  const key = `box:${run.id}`, saved = useRef(false)
  useEffect(() => {
    if (saved.current) return
    saved.current = true
    if (!run.again) saveBest(key, pct)   // a round of only the mistakes is not a best score
    recordRound(key, right, rows.length, right * 10)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // the pairs confused most: "x went into y"
  const pairs = Object.values(wrong.reduce((all, { card, pick }) => {
    const k = `${card.round.id}:${card.box}:${pick}`
    all[k] ||= { from: boxOf(card, card.box)[1], to: boxOf(card, pick)[1], n: 0 }
    all[k].n++
    return all
  }, {})).sort((a, b) => b.n - a.n).slice(0, 3)
  const tests = [...new Set(wrong.map((r) => r.card.round))]
  return (
    <section className="wb-end" aria-label="Result">
      <div className="wb-end__card">
        <Stars n={starsOf(pct)} big />
        <p className="wb-end__n"><strong>{right}</strong> of {rows.length} in the right box</p>
        <p className="wb-end__sub">{nameOf(run.id)}{run.again && ' · your mistakes again'}</p>
        <div className="wb-end__acts">
          {wrong.length > 0 && <button type="button" className="btn btn--primary" onClick={() => onStart(run.id, wrong.map((r) => r.card))}>Retry {wrong.length} {wrong.length === 1 ? 'mistake' : 'mistakes'}</button>}
          <button type="button" className={`btn${wrong.length ? '' : ' btn--primary'}`} onClick={() => onStart(run.id)}>Play again</button>
          <button type="button" className="btn" onClick={onLevels}>All rounds</button>
        </div>
      </div>
      {pairs.length > 0 && (
        <div className="wb-mixed">
          <h2>What you mix up</h2>
          <ul>{pairs.map((p) => <li key={p.from + p.to}><b>{p.from}</b> put in <b>{p.to}</b>{p.n > 1 && <span> {p.n} times</span>}</li>)}</ul>
          {tests.length <= 2 && tests.map((r) => <p key={r.id}><b>How to decide{tests.length > 1 && ` (${r.name})`}:</b> {r.test}</p>)}
        </div>
      )}
      <h2 className="section-title">Every card, with the reason</h2>
      <div className="wb-review">
        {rows.map(({ card, pick, ok }) => (
          <details key={card.t}>
            <summary><i className={ok ? 'is-right' : 'is-wrong'} aria-label={ok ? 'Right' : 'Wrong'}>{ok ? '✓' : '✗'}</i><span>{card.t}</span><small>{boxOf(card, card.box)[1]}</small></summary>
            <Why card={card} pick={pick} />
          </details>
        ))}
      </div>
    </section>
  )
}
