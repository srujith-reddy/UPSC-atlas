import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'
import logo from '../logo.svg'
import { COFFEE_URL, coffeeClicked, payStarted, paid, useQuiet } from '../support.js'
import { QR, SIZE, UPI } from './qr.js'
import { IdeaBox, JoinList, MeritList, Monthly, ShareBox, useSupporters } from './Extras.jsx'
import { AskTheChai, DailyKettle } from './Fun.jsx'
import './support-page.css'

const POSTS = [
  { amount: 29, centre: 'Nearest tapri', post: 'Indian Chai Service (IChS)', gets: 'One cutting chai. Gets over faster than the two hours of Prelims.', duty: 'First posting: my desk. Keep the officer awake.' },
  { amount: 49, centre: 'Samosa counter, front row', post: 'Indian Samosa Service (ISS)', gets: 'Chai and samosa. Prelims and Mains in one plate.', duty: 'First posting: samosa counter. Maintain law and order.' },
  { amount: 99, centre: 'Your study table, 2 am', post: 'Indian Coffee Service (ICS)', gets: 'For the night before the test series.', duty: 'First posting: night shift. No transfer requests, please.' },
  { amount: 199, centre: 'Canteen, corner table', post: 'Cabinet Secretary, Canteen', gets: 'The top post. Every biscuit file comes to you.', duty: 'First posting: the canteen. Clear all pending biscuits.' },
  { amount: 0, centre: 'Wherever you are sitting', post: 'Lateral Entry', gets: 'No Prelims, no Mains. Choose your own amount.', duty: 'First posting: your choice. That is how lateral entry works here.' },
]

// the jokes are about the exam, the chai and the builder: never about people who do not pay
const PAPER = [
  {
    intro: 'Consider the following statements about UPSCAtlas:',
    lines: ['One person makes it.', 'That person drinks a lot of chai.', 'The chai just got over.'],
    ask: 'How many of the above statements are correct?',
    options: [
      { text: 'Only one', say: 'Close! You marked it too safe. More of them are true.' },
      { text: 'Only two', say: 'Stuck between two options, and picked the other one. We have all been there.' },
      { text: 'All three', right: true, say: 'Correct! +2 marks. You are above the cut-off.' },
      { text: 'None', say: 'Bold attempt! No negative marking here, so try again.' },
    ],
  },
  {
    intro: 'Read the two statements:',
    lines: ['Statement I: Every page here is free, whether you pay or not.', 'Statement II: A chai now and then keeps me awake.'],
    plain: true,
    ask: 'Which one of the following is correct?',
    options: [
      { text: 'Both are correct, and II is the reason for I', say: 'Nice thought! But it is free because I want it to be. The chai only makes me type faster.' },
      { text: 'Both are correct, but II is not the reason for I', right: true, say: 'Correct! It is free because I want it to be. The chai only makes me type faster.' },
      { text: 'I is correct, II is not', say: 'You have not seen me at 2 am without chai. Revise and try again.' },
      { text: 'I is not correct, II is', say: 'Statement I is true, I promise. You don’t have to pay to open any page.' },
    ],
  },
]

const BOARD = [
  ['Is it compulsory?', 'No. It is optional, like Anthropology. Everything is free, and it stays open for you either way.'],
  ['What do I get?', 'A big thank you from me. Everyone gets the same site, whether they pay or not.'],
  ['What if I have no money right now?', 'Then please keep it. Your preparation comes first. Good wishes also count, and they have no cut-off.'],
  ['Can I challenge the answer key?', 'Yes, but the samosa is already eaten.'],
  ['Okay, seriously, is it safe?', 'Yes. You pay in your own UPI app, and it shows my name before you pay. This page never sees your bank details.'],
]

const SYLLABUS = [
  ['GS Paper 1: Making chai', 'Static portion: milk, water, tea leaves. Dynamic portion: ginger.'],
  ['CSAT (Chai Sipping Aptitude Test)', 'Only qualifying. 33% of the cup is enough, but don’t ignore it.'],
  ['Essay', '“Ginger or elaichi?” Write a balanced answer. End with a way forward.'],
  ['GS Paper 4: Ethics', 'One samosa is left. Nobody is looking. Who are the stakeholders?'],
  ['Optional: Biscuits', 'Scoring subject. Dip for three seconds. At four, attempt next year.'],
  ['Interview', 'They ask, “How much sugar?” Don’t bluff. Say what is in your DAF.'],
]

const BUDGET = [
  ['Revenue expenditure', 'Chai. Every single day.'],
  ['Capital expenditure', 'One good kettle.'],
  ['Subsidies', 'Samosas for friends who test the site.'],
  ['Contingency Fund', 'Biscuits. It is always an emergency.'],
  ['Fiscal deficit', 'Sleep.'],
]

const rupees = (n) => (n ? `₹${n}` : 'Any amount')
const upiLink = (n) => `upi://pay?${UPI}${n ? `&am=${n}.00` : ''}`
const upiId = new URLSearchParams(UPI).get('pa')

export default function SupportPage() {
  const [amount, setAmount] = useState(49)
  const [done, setDone] = useState(false)
  const card = useRef(null), pay = useRef(null)
  const chosen = POSTS.find((p) => p.amount === amount)
  const [list, reload] = useSupporters()
  useQuiet(true) // the small card has nothing to add here

  const choose = (n) => { setAmount(n); setDone(false) }
  const toCard = (n) => { choose(n); (pay.current?.offsetParent ? pay : card).current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }) }

  return (
    <div className="page sp">
      <section className="sp-top">
        <div className="sp-intro">
          <p className="eyebrow">Support UPSCAtlas</p>
          <h1 className="display">The only exam where <span className="muted">everyone clears.</span></h1>
          <p className="lede">I make UPSCAtlas alone and keep it free for everyone. It runs on your support and too much chai.</p>
          <p className="sp-notice"><b>Vacancies:</b> unlimited. <b>Attempts:</b> unlimited. <b>Age limit:</b> none. <b>Negative marking:</b> only from relatives.</p>

          <fieldset className="sp-posts">
            <legend>Fill your service preference</legend>
            {POSTS.map((p) => (
              <label key={p.amount} className={`sp-post${p.amount === amount ? ' is-on' : ''}`}>
                <input type="radio" name="sp-amount" checked={p.amount === amount} onChange={() => choose(p.amount)} />
                <span><strong>{p.post}</strong><small>{p.gets}</small></span>
                <b>{p.amount ? `₹${p.amount}` : 'Any ₹'}</b>
              </label>
            ))}
          </fieldset>
          <a ref={pay} className="btn btn--primary sp-open sp-payapp" href={upiLink(amount)} onClick={payStarted}>Pay {amount ? `₹${amount}` : ''} with a UPI app</a>
          <p className="sp-open sp-help">App didn’t open or said no? Save the QR below and scan it from your gallery.</p>
        </div>

        <div ref={card} className="sp-cardwrap">
          {done ? <Result chosen={chosen} canJoin={!!list} back={() => setDone(false)} /> : <AdmitCard chosen={chosen} sent={() => { paid(); setDone(true) }} />}
          <p className="sp-abroad">Outside India, or paying by card? <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer" onClick={coffeeClicked}>Use Buy Me a Coffee</a></p>
        </div>
      </section>

      <Questions toCard={toCard} />
      <AskTheChai />

      <section className="sp-wide" aria-labelledby="sp-syllabus-title">
        <h2 id="sp-syllabus-title">Syllabus for the Chai Services</h2>
        <dl className="sp-syllabus">{SYLLABUS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>

      <MeritList list={list} reload={reload} />
      <DailyKettle />

      <section className="sp-board" aria-labelledby="sp-budget-title">
        <h2 id="sp-budget-title">Union Budget of my table</h2>
        <dl>{BUDGET.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        <p className="sp-small">Jokes apart, your support pays for the website name, the tools I use and the hours I put in.</p>
      </section>

      <section className="sp-board" aria-labelledby="sp-board-title">
        <h2 id="sp-board-title">The interview board</h2>
        <dl>{BOARD.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
        <Free />
      </section>
    </div>
  )
}

function AdmitCard({ chosen, sent }) {
  const [note, setNote] = useState('')
  const { amount } = chosen
  async function copy() {
    payStarted()
    try { await navigator.clipboard.writeText(upiId); setNote('UPI ID copied. Copying is allowed in this exam. Paste it in your payment app.') } catch { setNote('Copying is blocked here. Please save the QR instead.') }
  }
  async function save() {
    payStarted()
    try { await saveQr(amount); setNote('QR saved in your photos, next to 400 screenshots of notes. Open your payment app, tap Scan and choose it.') } catch { setNote('Saving is blocked here. A screenshot works just as well.') }
  }
  return (
    <article className="sp-card" aria-label={`Payment card, ${rupees(amount)}`}>
      <header><img src={logo} width="34" height="34" alt="" /><div><strong>Admit Card</strong><span>Chai Services Examination {new Date().getFullYear()}</span></div></header>
      <dl className="sp-facts">
        <div><dt>Post</dt><dd>{chosen.post}</dd></div>
        <div><dt>Exam centre</dt><dd>{chosen.centre}</dd></div>
        <div><dt>Reporting time</dt><dd>Before the chai gets cold</dd></div>
        <div><dt>Mobile phones</dt><dd>Allowed, for once</dd></div>
      </dl>
      <div className="sp-qrbox">
        <Code amount={amount} />
        <p><b>{rupees(amount)}</b><span>{amount ? 'Scan with any UPI app' : 'Scan, then type the amount'}</span></p>
      </div>
      <div className="sp-pay">
        <button type="button" className="btn" onClick={save}>Save QR</button>
        <button type="button" className="btn" onClick={copy}>Copy UPI ID</button>
      </div>
      <p className="sp-note" role="status">{note}</p>
      <button type="button" className="sp-sent" onClick={sent}>I’ve sent it <Icon name="arrow" size={16} /></button>
      <Monthly amount={amount} />
    </article>
  )
}

function Result({ chosen, canJoin, back }) {
  const box = useRef(null)
  useEffect(() => box.current?.focus({ preventScroll: true }), [])
  return (
    <article className="sp-card sp-result" ref={box} tabIndex={-1} aria-label="Result">
      <header><img src={logo} width="34" height="34" alt="" /><div><strong>Final Result</strong><span>Chai Services Examination {new Date().getFullYear()}</span></div></header>
      <span className="sp-stamp">Recommended</span>
      <h2>Thank you. Truly.</h2>
      <p>Your name is in the final list: <b>{chosen.post}</b>. No reserve list, no next attempt.</p>
      <p>{chosen.duty}</p>
      <p className="sp-sign">Srujith</p>
      <p className="sp-small">I trust you on the payment. Full marks in GS 4.</p>
      {canJoin && <JoinList amount={chosen.amount} />}
      <Monthly amount={chosen.amount} />
      <button type="button" className="sp-link" onClick={back}>Back to the QR</button>
    </article>
  )
}

function Questions({ toCard }) {
  const [at, setAt] = useState(0)
  const [pick, setPick] = useState(null)
  const q = PAPER[at], reply = q.options[pick], last = at === PAPER.length - 1
  const List = q.plain ? 'ul' : 'ol'
  return (
    <section className="sp-q" aria-labelledby="sp-q-title">
      <h2 id="sp-q-title">Just looking? Try two PYQs from the future.</h2>
      <div className="sp-paper">
        <p className="sp-count">Question {at + 1} of {PAPER.length}</p>
        <p>{q.intro}</p>
        <List>{q.lines.map((l) => <li key={l}>{l}</li>)}</List>
        <p>{q.ask}</p>
        <div className="sp-opts">
          {q.options.map((r, i) => (
            <button key={r.text} type="button" aria-pressed={pick === i} className={pick === i ? (r.right ? 'is-right' : 'is-wrong') : ''} onClick={() => setPick(i)}><b>({'abcd'[i]})</b> {r.text}</button>
          ))}
        </div>
        <div className="sp-reply" aria-live="polite">
          {reply && <p>{reply.say}</p>}
          {reply?.right && (last
            ? <div className="sp-row"><button type="button" className="btn btn--primary" onClick={() => toCard(29)}>Buy me a chai, ₹29</button><Link className="btn" to="/prelims">Back to studying</Link></div>
            : <button type="button" className="btn btn--primary" onClick={() => { setAt(at + 1); setPick(null) }}>Next question</button>)}
        </div>
      </div>
    </section>
  )
}

function Free() {
  const [open, setOpen] = useState('')
  const tab = (k, label) => <button type="button" className="btn" aria-expanded={open === k} onClick={() => setOpen(open === k ? '' : k)}>{label}</button>
  return (
    <div className="sp-free">
      <h3>Support that costs ₹0</h3>
      <p>Tell a friend about the site, or tell me what you need. Both make me happier than a samosa. Please don’t tell the samosa.</p>
      <div className="sp-row">{tab('share', 'Send to a friend')}{tab('idea', 'Tell me what to build next')}</div>
      {open === 'share' && <ShareBox />}
      {open === 'idea' && <IdeaBox />}
    </div>
  )
}

// ---- the QR: squares that join softly, round corners and the site's mark in the middle (the code can lose a quarter and still be read)
const INK = '#053b2c'
const MID = SIZE / 2, HOLE = 3.6, MARK = 6
const isEye = (r, c) => (r < 7 && (c < 7 || c >= SIZE - 7)) || (r >= SIZE - 7 && c < 7)
function dots(amount) {
  const rows = QR[amount].split('.').map(bits)
  const on = (r, c) => rows[r]?.[c] === '1' && !isEye(r, c) && !(Math.abs(r + 0.5 - MID) < HOLE && Math.abs(c + 0.5 - MID) < HOLE)
  const R = 0.3
  let d = ''
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    if (!on(r, c)) continue
    // a corner is round only where no neighbour touches it
    const [u, e, b, w] = [on(r - 1, c), on(r, c + 1), on(r + 1, c), on(r, c - 1)]
    const [tl, tr, br, bl] = [u || w, u || e, b || e, b || w].map((joined) => (joined ? 0 : R))
    d += `M${c + tl} ${r}H${c + 1 - tr}a${tr} ${tr} 0 0 1 ${tr} ${tr}V${r + 1 - br}a${br} ${br} 0 0 1 ${-br} ${br}H${c + bl}a${bl} ${bl} 0 0 1 ${-bl} ${-bl}V${r + tl}a${tl} ${tl} 0 0 1 ${tl} ${-tl}Z`
  }
  return d
}
const bits = (row) => parseInt(row, 36).toString(2).padStart(SIZE, '0')
const EYES = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]]

function Code({ amount }) {
  return (
    <svg className="sp-code" viewBox={`-4 -4 ${SIZE + 8} ${SIZE + 8}`} role="img" aria-label={`UPI QR code, ${rupees(amount)}`}>
      <rect x="-4" y="-4" width={SIZE + 8} height={SIZE + 8} rx="3" fill="#fff" />
      <path d={dots(amount)} fill={INK} />
      {EYES.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect x=".5" y=".5" width="6" height="6" rx=".35" fill="none" stroke={INK} />
          <rect x="2" y="2" width="3" height="3" rx=".4" fill={INK} />
        </g>
      ))}
      <image href={logo} x={MID - MARK / 2} y={MID - MARK / 2} width={MARK} height={MARK} />
    </svg>
  )
}

/** The QR as a picture for the gallery, with the amount under it. */
async function saveQr(amount) {
  const S = 20, W = (SIZE + 8) * S, cv = document.createElement('canvas')
  cv.width = W; cv.height = W + 130
  const g = cv.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, W + 130)
  g.save(); g.scale(S, S); g.translate(4, 4)
  g.fillStyle = INK; g.fill(new Path2D(dots(amount)))
  for (const [x, y] of EYES) {
    g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, 6, 6, 0.35); g.stroke()
    g.beginPath(); g.roundRect(x + 2, y + 2, 3, 3, 0.4); g.fill()
  }
  const img = new Image()
  img.src = logo
  await img.decode()
  g.drawImage(img, MID - MARK / 2, MID - MARK / 2, MARK, MARK)
  g.restore()
  g.fillStyle = INK; g.textAlign = 'center'
  g.font = '700 44px "Plus Jakarta Sans", sans-serif'; g.fillText(`${rupees(amount)} for UPSCAtlas`, W / 2, W + 20)
  g.font = '500 28px Inter, sans-serif'; g.fillText('Scan with any UPI app', W / 2, W + 70)
  const blob = await new Promise((done) => cv.toBlob(done, 'image/png'))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = `upscatlas-chai${amount ? `-${amount}` : ''}.png`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}
