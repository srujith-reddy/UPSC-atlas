import { useEffect, useRef, useState } from 'react'
import { hardOf, judged, pickRight, setPick, splitStem } from './hard.js'

const CODE_LINE = /^select the (correct )?answer|codes? given below|using the codes?|^codes? ?:?$|कूट/i
const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
// the words of a question in hard mode: its lines, then one row for each statement
function partsOf(q, inHi, n) {
  for (const [from, lang] of [[inHi, 'hi'], [q, undefined]]) {
    if (!from) continue
    const s = splitStem(from.stem)
    if (s.items.length === n) return { ...s, lang, roman: !s.again && /(^|\n)\s*(I\.|(Statement|कथन)[\s-]*I\b)/.test(from.stem), letters: /(^|\n)\s*Assertion/i.test(from.stem) }
    if (from.table?.rows.length === n) return { before: s.before, items: from.table.rows.map((row) => row.join(' – ')), after: s.after, lang, head: from.table.columns.join(' – ') }
  }
  return null
}

const HINTS = {
  statement: ['Mark each statement right or wrong.', 'हर कथन को सही या गलत बताइए।'],
  pair: ['Is each pair correctly matched? Mark it right or wrong.', 'क्या हर युग्म सही है? सही या गलत बताइए।'],
  item: ['Does each one fit the question? Mark yes or no.', 'क्या हर एक प्रश्न पर खरा उतरता है? हाँ या नहीं बताइए।'],
  reason: ['Mark both right or wrong. If both are right, say whether the second explains the first.', 'दोनों को सही या गलत बताइए। दोनों सही हों, तो बताइए कि दूसरा पहले की व्याख्या करता है या नहीं।'],
}

export default function HardJudge({ q, inHi, hi, picks = '', onPick, show, locked }) {
  const h = hardOf(q)
  const s = partsOf(q, inHi, h.kind === 'reason' ? 2 : h.truth.length)
  if (!s) return null
  const say = (english, hindi) => (hi ? hindi : english)
  const rows = s.items.map((text, i) => ({ text, mark: s.letters ? 'AR'[i] : s.roman ? ROMANS[i] : i + 1, yesNo: h.kind === 'item' }))
  // the third row opens once both are marked right; the answer shows it too when both are right
  if (h.kind === 'reason' && (picks.slice(0, 2) === '11' || (show && h.truth.length === 3))) {
    rows.push({ text: s.letters ? say('The Reason explains the Assertion', 'कारण, कथन की व्याख्या करता है') : say('The second statement explains the first', 'दूसरा कथन पहले की व्याख्या करता है'), mark: '', yesNo: true })
  }
  const line = (text, i) => <p key={i}>{text}</p>
  return (
    <div className="hard" lang={s.lang}>
      <div className="qcard__stem">
        {s.before.map(line)}
        {s.head && <p className="hard__head">{s.head}</p>}
      </div>
      <ol className="hard__rows">
        {rows.map(({ text, mark, yesNo }, i) => {
          const pick = picks[i] === '1' || picks[i] === '0' ? picks[i] : ''
          const none = i >= h.truth.length // "explains" was asked, but the two are not both right
          const disputed = !none && h.truth[i] === null
          const words = yesNo ? [say('Yes', 'हाँ'), say('No', 'नहीं')] : [say('Right', 'सही'), say('Wrong', 'गलत')]
          return (
            <li key={i} className={`hard__row${show && pick && !none && !disputed ? (pickRight(h, picks, i) ? ' is-good' : ' is-bad') : ''}`}>
              {mark !== '' && <span className="hard__n">{mark}</span>}
              <p className="hard__text">{text}{show && disputed && <span className="hard__tag">{say('Disputed', 'विवादित')}</span>}</p>
              <div className="hard__pick" role="group" aria-label={`${mark ? `${say('Statement', 'कथन')} ${mark}` : text}`}>
                {['1', '0'].map((value, k) => {
                  const truth = show && !none && !disputed && h.truth[i] === (value === '1')
                  return (
                    <button key={value} type="button" aria-pressed={pick === value} disabled={locked}
                      className={`${pick === value ? 'is-on' : ''}${truth ? ' hard-true' : ''}${show && pick === value && !truth && !disputed && !none ? ' hard-false' : ''}`}
                      onClick={() => onPick(q, setPick(h, picks, i, value))}>{words[k]}</button>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ol>
      {s.after.filter((text) => !CODE_LINE.test(text)).length > 0 && <div className="qcard__stem hard__after">{s.after.filter((text) => !CODE_LINE.test(text)).map(line)}</div>}
      {show && h.truth.includes(null)
        ? <p className="hard__hint">{say('Disputed: the official key does not settle it, so either answer is accepted and it is not scored.', 'विवादित: आधिकारिक कुंजी से यह तय नहीं होता, इसलिए दोनों उत्तर मान्य हैं और इसके अंक नहीं गिने जाते।')}</p>
        : !show && !judged(h, picks) && <p className="hard__hint">{HINTS[h.kind][hi ? 1 : 0]}</p>}
    </div>
  )
}

// stands before the first question that keeps its options
export function HardEnd({ list, hi }) {
  const rest = list.filter((q) => !hardOf(q)).length, none = rest === list.length
  return (
    <div className="hard-end" role="note">
      <b>{none ? (hi ? 'यहाँ कथन वाले प्रश्न नहीं हैं' : 'No statement questions here') : (hi ? 'कठिन मोड पूरा हुआ' : 'Hard mode is over')}</b>
      <span>{hi ? (rest === 1 ? '1 प्रश्न विकल्पों के साथ है।' : `${none ? '' : 'बाकी '}${rest} प्रश्न विकल्पों के साथ हैं।`)
        : rest === 1 ? `${none ? 'This' : 'The last'} question has its options.` : `${none ? 'These' : 'The other'} ${rest.toLocaleString('en-IN')} questions have their options.`}</span>
    </div>
  )
}

const KNOWN = 'upscatlas.hardKnown' // "Don't show this again" was ticked
const known = () => { try { return localStorage.getItem(KNOWN) === '1' } catch { return false } }

// On the filter page and above the questions. Switching it on first says what hard mode is.
export function HardSwitch({ on, onChange, hi, compact }) {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <button type="button" role="switch" aria-checked={on} className={`hard-switch${compact ? ' hard-switch--compact' : ''}`}
        onClick={() => (on || known() ? onChange(!on) : setAsking(true))}>
        <span><b>{hi ? 'कठिन मोड' : 'Hard mode'}</b>{!compact && <small>{hi ? 'पहले कथन वाले प्रश्न, बिना विकल्प। फिर बाकी प्रश्न।' : 'Statement questions first, without options. Then the rest.'}</small>}</span>
        <i aria-hidden="true" />
      </button>
      {asking && <HardIntro hi={hi} onClose={() => setAsking(false)} onStart={() => { setAsking(false); onChange(true) }} />}
    </>
  )
}

const INTRO = {
  en: {
    title: 'Hard mode', lead: 'Elimination will not work here.',
    points: [['No options', 'You will not see (a), (b), (c), (d).'], ['One by one', 'Mark every statement right or wrong yourself.'], ['All or nothing', 'One wrong statement makes the whole question wrong.']],
    note: 'Questions with statements come first. All the other questions follow, with their options.', again: 'Don’t show this again', start: 'Start hard mode', no: 'Not now',
  },
  hi: {
    title: 'कठिन मोड', lead: 'यहाँ विकल्प हटाने की तरकीब काम नहीं आएगी।',
    points: [['विकल्प नहीं', '(a), (b), (c), (d) नहीं दिखेंगे।'], ['एक-एक करके', 'हर कथन को खुद सही या गलत बताइए।'], ['सब सही, तभी अंक', 'एक भी कथन गलत हुआ, तो पूरा प्रश्न गलत।']],
    note: 'पहले कथन वाले प्रश्न आएँगे। बाकी सभी प्रश्न उसके बाद, विकल्पों के साथ।', again: 'इसे फिर न दिखाएँ', start: 'कठिन मोड शुरू करें', no: 'अभी नहीं',
  },
}
function HardIntro({ hi, onClose, onStart }) {
  const t = INTRO[hi ? 'hi' : 'en']
  const dialog = useRef(null)
  const [hide, setHide] = useState(false)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  const start = () => {
    if (hide) try { localStorage.setItem(KNOWN, '1') } catch { /* private mode: it is shown again */ }
    onStart()
  }
  return (
    <dialog ref={dialog} className="pyq-test__leave hard-intro" lang={hi ? 'hi' : undefined} aria-labelledby="hard-intro-title"
      onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === dialog.current) onClose() }}>
      <div className="hard-intro__in">
        <h2 id="hard-intro-title">{t.title}</h2>
        <p className="hard-intro__lead">{t.lead}</p>
        <ul>{t.points.map(([name, text]) => <li key={name}><b>{name}</b><span>{text}</span></li>)}</ul>
        <p className="hard-intro__note">{t.note}</p>
        <div className="pyq-test__leave-actions">
          <button type="button" className="btn btn--primary" autoFocus onClick={start}>{t.start}</button>
          <button type="button" className="btn" onClick={onClose}>{t.no}</button>
        </div>
        <label className="hard-intro__again"><input type="checkbox" checked={hide} onChange={(event) => setHide(event.target.checked)} /> {t.again}</label>
      </div>
    </dialog>
  )
}
