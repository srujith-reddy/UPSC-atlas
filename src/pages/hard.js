import { COUNTS } from './hardCounts.js'

// Hard mode: a question with numbered statements, without its options. Each statement is judged on its own.
// hardOf(q) -> null, or { kind, truth } where truth has one true/false for each statement:
//   'statement', 'pair'  is this statement right? is this pair correctly matched?
//   'item'               does this one fit the question? (Yes / No)
//   'reason'             two statements, then "does one explain the other?", asked only when both are marked right
// The truth comes from the answer key: "1 and 3 only" says that 2 is wrong. "Only two" does not say which two,
// so those are written by hand in hardCounts.js.

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const LABEL = /^(?:(\d+)\.|\(([ivx]+)\)|([IVX]+)\.)\s+(.+)$/
const STATEMENT = /^(?:Statement|कथन)[\s\-–]*(I{1,3}|[1-3])\s*[:.]\s*(.*)$/i
const ASSERTION = /^(?:Assertion|Reason)\s*\(([AR])\)\s*[:.]?\s*(.*)$/i
// key unsure or disputed: never asked here
const SKIP = new Set(['1996-archive-053', '2004-archive-026', '2002-archive-016', '2000-archive-027', '1998-archive-021', '2004-archive-030', '1995-archive-021', '2006-archive-131', '2001-archive-028', '1999-archive-015'])

const numberOf = (word) => (/^\d+$/.test(word) ? Number(word) : ROMAN.indexOf(word.toUpperCase()) + 1)

// the numbered lines of a question, and the lines around them
export function splitStem(text) {
  let before = [], items = [], after = [], raw = [], again = false
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const m = LABEL.exec(line), s = STATEMENT.exec(line), a = ASSERTION.exec(line)
    const n = m ? numberOf(m[1] ?? m[2] ?? m[3]) : s ? numberOf(s[1]) : a ? (a[1].toUpperCase() === 'A' ? 1 : 2) : 0
    // I, II, a question, then 1, 2, 3: the second list is the one to judge, the first belongs to the question
    if (m?.[1] && n === 1 && after.length && /^I\./.test(raw[0])) {
      before = [...before, ...raw, ...after]; items = [m[4]]; after = []; raw = [line]; again = true
    } else if (n === items.length + 1 && !after.length) { items.push(m ? m[4] : s ? s[2] : a[2]); raw.push(line) }
    else if (items.length && !items.at(-1)) items[items.length - 1] = line // "Statement-I :" with its words on the next line
    else if (items.length) after.push(line)
    else before.push(line)
  }
  return { before, items, after, again }
}

// "1 and 3 only" -> [1, 3]; "Neither 1 nor 2" -> []; anything else -> null
function setOf(option) {
  const text = option.replace(/[().]/g, ' ').trim()
  if (/^none\b|none of them$|cannot be observed in any/i.test(text)) return []
  const words = text.replace(/,|&/g, ' ').split(/\s+/).filter((w) => w && !/^(only|and|both|or|neither|nor)$/i.test(w))
  if (!words.length || words.length > 8) return null
  const found = words.map((w) => (/^(\d|[IVX]{1,4})$/.test(w) ? numberOf(w) : 0))
  if (found.some((n) => !n)) return null
  return /^neither/i.test(text) ? [] : found
}

const COUNT = /^(?:only (?:one|two|three|four)|all(?: the)?(?: (?:three|four|five))?|none)(?: (?:pairs?|statements?|states?))?(?: of the (?:above|statements)| of them)?$/i

function reasonTruth(option) {
  const t = option.replace(/[().,]/g, ' ').replace(/[-–]/g, ' ').replace(/\s+/g, ' ').toLowerCase().trim()
  const one = '(?:statement i|statement 1|a)', two = '(?:statement ii|statement 2|r)'
  if (new RegExp(`^both ${one} and ${two} are (?:individually )?(?:correct|true)`).test(t)) {
    if (!/expla/.test(t)) return null
    return /not (?:a |the )?(?:correct )?expla|does not/.test(t) ? [true, true, false] : [true, true, true]
  }
  if (new RegExp(`^${one} is (?:correct|true) (?:but|and) ${two} is (?:incorrect|not correct|false)`).test(t)) return [true, false]
  if (new RegExp(`^${one} is (?:incorrect|not correct|false) (?:but|and) ${two} is (?:correct|true)`).test(t)) return [false, true]
  return null
}

function work(q) {
  const at = q.answer ? 'abcde'.indexOf(q.answer) : -1
  if (at < 0 || at >= q.options.length || q.unscored || SKIP.has(q.id)) return null
  const { before, items, after } = splitStem(q.stem)
  const n = items.length || q.table?.rows.length || 0
  if (n < 2 || n > 8) return null
  const ask = [...before, ...after].join(' ').replace(/select the (correct )?answer.*$/i, '')
  if (n === 2) {
    const reasons = q.options.map(reasonTruth)
    if (reasons.every(Boolean)) return { kind: 'reason', truth: reasons[at], sets: reasons }
  }
  if (/\b(sequence|chronological\w*|arrange|order|match list|ascending|descending)\b/i.test(ask)) return null
  const kind = /information support|associated with which/i.test(ask) ? 'item' : /\bpairs?\b|correctly matched/i.test(ask) ? 'pair' : /\b(is|are|is\/are) (not )?(correct|true)\b|statements?[^?]*\b(correct|true|false|incorrect)/i.test(ask) || (/statements?|assertions?|assumptions?|conclusions?/i.test(ask) && !items.every((i) => i.split(' ').length < 4)) ? 'statement' : 'item'
  // "which are not correct?": the key then names the wrong ones
  const not = kind !== 'item' && /\bnot (correct|true|match)|\b(incorrect|incorrectly|false|untrue|wrong|wrongly|mismatched)\b/i.test(ask)
  const range = Array.from({ length: n }, (_, i) => i + 1)
  let set, sets = null
  const hand = COUNTS[q.id]
  if (hand) {
    if (hand.length !== n) return null
    set = range.filter((i) => hand[i - 1] === '1')
  } else if (q.options.every((o) => COUNT.test(o.trim()))) {
    const right = q.options[at]
    if (/^all/i.test(right)) set = range
    else if (/^none/i.test(right)) set = []
    else return null
  } else if (/how many/i.test(ask)) return null // options such as 1, 2, 3 are then counts, not statement numbers
  else {
    sets = q.options.map(setOf)
    if (sets.some((s) => !s || s.some((i) => i > n) || new Set(s).size !== s.length)) return null
    if (new Set(sets.map((s) => [...s].sort().join())).size !== sets.length) return null
    set = sets[at]
  }
  const say = (s) => range.map((i) => s.includes(i) !== not)
  // a disputed statement has no truth (null): either answer is accepted and it is not scored
  return { kind, not, truth: say(set).map((t, i) => (hand?.[i] === '?' ? null : t)), sets: sets?.map(say) }
}

const seen = new WeakMap()
export function hardOf(q) {
  if (!seen.has(q)) seen.set(q, work(q))
  return seen.get(q)
}

// hard mode keeps every question: those with statements first, then the rest with their options
export const hardFirst = (list) => [...list.filter(hardOf), ...list.filter((q) => !hardOf(q))]

// picks: '1' right, '0' wrong, '-' not judged yet, one for each statement
export const judged = (h, picks = '') => (h.kind === 'reason' && picks.slice(0, 2) !== '11' ? /^[01]{2}/.test(picks) : picks.length >= (h.kind === 'reason' ? 3 : h.truth.length) && !picks.includes('-'))
export const setPick = (h, picks, i, value) => {
  const now = (picks || '').padEnd(h.kind === 'reason' ? 3 : h.truth.length, '-').split('')
  now[i] = value
  if (h.kind === 'reason' && now.slice(0, 2).join('') !== '11') now[2] = '-'
  return now.join('')
}
const fits = (truth, pick) => truth === null || pick === (truth ? '1' : '0')
export const pickRight = (h, picks, i) => fits(h.truth[i], picks?.[i])
// how many statements were judged right, out of how many
export const tally = (h, picks) => {
  const asked = (h.kind === 'reason' ? h.truth.slice(0, 2) : h.truth).map((t, i) => [t, i]).filter(([t]) => t !== null)
  return [asked.filter(([, i]) => pickRight(h, picks, i)).length, asked.length]
}

// The option letter these picks stand for, so that scores, history and mistakes work as in a normal test.
// Every statement right: the answer. Otherwise the wrong option nearest to what was picked.
export function letterOf(q, picks) {
  const h = hardOf(q)
  if (!judged(h, picks)) return undefined
  const same = (truth) => truth.filter((t, i) => fits(t, picks[i])).length
  if (same(h.truth) === h.truth.length) return q.answer
  let best = '', score = -1
  q.options.forEach((_, i) => {
    const letter = 'abcde'[i]
    const s = h.sets ? same(h.sets[i]) : 0
    if (letter !== q.answer && s > score) { best = letter; score = s }
  })
  return best
}
