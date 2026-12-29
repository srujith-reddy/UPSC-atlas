import { circa, fmtYear } from './scale.js'
import { isHindi, tr } from './lang.js'
import { BY_ID, ENTRIES, ERAS, EVENTS, EVENT_TYPES } from './data/index.js'
import { KINGS } from './data/tracks.js'
import { firstSentence, pickOne, shuffle } from '../quiz/Quiz.jsx'

// Questions for the ancient & medieval timeline (screens: src/quiz/Quiz.jsx):
//   "Which came first?"           two events far enough apart to be sure (further when a date is approximate)
//   "Which dynasty or age…?"      an event and the page of notes it belongs to
//   "Who came after…?"            the next ruler of a dynasty
//   "When…?"                      the year of an event dated exactly
// scope: '' (everything) or an era id ('ancient', 'early', 'medieval').

export const QUIZ_N = 10
export const SCOPES = [{ v: '', label: 'All of ancient & medieval' }, ...Object.entries(ERAS).map(([v, label]) => ({ v, label }))]
const ECOLOR = Object.fromEntries(EVENT_TYPES.map((t) => [t.id, t.color]))
const nameOf = (e) => e.short || e.name
const when = (ev) => `${circa(ev.approx)}${fmtYear(ev.y)}`
// Hindi sentences end in "।"; a full stop there is part of "ई.पू."
const first = (text) => (isHindi() ? tr(text).match(/^[^।]*।?/)[0] : firstSentence(text))
const evWhy = (ev) => ({ when: when(ev), title: tr(ev.title), text: first(ev.text), color: ECOLOR[ev.t], go: { e: ev.e, p: ev.p }, open: tr('Open the notes') })
// a ruler's name as a quiz answer: not "(interregnum)", "Later Mauryas" or "A · B" groupings
const plainKing = ([n]) => !/[()·]/.test(n) && !/^(Later|Late|Early)\b/.test(n) && !/\bline\b/.test(n)

export function makeRound(scope) {
  const inScope = (entryId) => !scope || BY_ID[entryId]?.era === scope
  const events = EVENTS.filter((ev) => BY_ID[ev.e] && inScope(ev.e))
  const kingdoms = ENTRIES.filter((e) => e.lane !== 'theme' && inScope(e.id))
  const dynasties = Object.entries(KINGS).filter(([id, ks]) => BY_ID[id] && inScope(id) && ks.filter(plainKing).length >= 3)
  if (events.length < 6) return []
  const titles = new Map(); for (const ev of EVENTS) titles.set(ev.title, (titles.get(ev.title) || 0) + 1)
  const used = new Set()
  const out = []
  for (let tries = 0; out.length < QUIZ_N && tries < 600; tries++) {
    const r = Math.random()
    if (r < 0.3) {
      // which came first: at least 30 years apart, 150 if either date is approximate; at most 600
      const a = pickOne(events)
      const near = events.filter((b) => {
        const gap = Math.abs(a.y - b.y)
        return b !== a && !used.has(b.title) && gap >= (a.approx || b.approx ? 150 : 30) && gap <= 600
      })
      if (!near.length || used.has(a.title)) continue
      const b = pickOne(near)
      used.add(a.title); used.add(b.title)
      const [first, second] = a.y < b.y ? [a, b] : [b, a]
      out.push({ prompt: isHindi() ? [['इनमें से '], ['पहले', true], [' क्या हुआ?']] : [['Which came '], ['first', true], ['?']], opts: shuffle([a, b]).map((x) => ({ v: x.title, label: tr(x.title) })), ans: first.title, why: [evWhy(first), evWhy(second)] })
    } else if (r < 0.6) {
      // which dynasty or age: the answer and three others of the same kind (kingdom or theme), nearest in time
      const ev = pickOne(events)
      const home = BY_ID[ev.e]
      if (used.has(ev.title) || titles.get(ev.title) > 1) continue
      const theme = home.lane === 'theme'
      const others = ENTRIES.filter((x) => x.id !== home.id && (x.lane === 'theme') === theme && nameOf(x) !== nameOf(home))
        .sort((x, y) => Math.abs(x.start - home.start) - Math.abs(y.start - home.start)).slice(0, 7)
      if (others.length < 3) continue
      used.add(ev.title)
      const opts = shuffle([home, ...shuffle(others).slice(0, 3)]).map((x) => ({ v: x.id, label: tr(x.name) }))
      out.push({
        prompt: [[tr(theme ? 'Which part of history is this from: ' : 'Which dynasty or age is this from: ')], [tr(ev.title), true], [isHindi() ? '' : '?']],
        opts, ans: home.id, why: [evWhy(ev)],
      })
    } else if (r < 0.85 && dynasties.length) {
      // who came next: a ruler and the one after him in the same dynasty
      const [id, all] = pickOne(dynasties)
      const ks = all.filter(plainKing)
      const k = Math.floor(Math.random() * (ks.length - 1))
      const [cur, next] = [ks[k], ks[k + 1]]
      const idxAll = all.indexOf(cur)
      // only direct successions: nothing skipped between them in the list, and no gap in the dates
      if (all[idxAll + 1] !== next || Math.abs(next[1] - cur[2]) > 5 || used.has(cur[0])) continue
      const pool = ks.filter((x) => x !== cur && x !== next)
      if (pool.length < 3) continue
      used.add(cur[0])
      const d = BY_ID[id]
      out.push({
        prompt: isHindi() ? [[tr(nameOf(d)), true], [': '], [tr(cur[0]), true], [' के ठीक बाद कौन शासक बना?']]
          : [['Who ruled '], [nameOf(d), true], [' right after '], [cur[0], true], ['?']],
        opts: shuffle([next, ...shuffle(pool).slice(0, 3)]).map((x) => ({ v: x[0], label: tr(x[0]) })), ans: next[0],
        why: [cur, next].map(([n, a, b]) => ({ when: `${fmtYear(a)} – ${fmtYear(b)}`, title: tr(n), text: tr(nameOf(d)), color: d.color, go: { e: id }, open: tr('Open {name}', { name: tr(nameOf(d)) }) })),
      })
    } else {
      // when: an exactly dated event, with years nearby written the same way
      const ev = pickOne(events.filter((x) => !x.approx && titles.get(x.title) === 1 && !/\d{3}/.test(x.title))) // a title with its year in it gives the answer away
      if (!ev || used.has(ev.title)) continue
      const step = ev.y % 100 === 0 ? 100 : ev.y % 10 === 0 ? 10 : 1
      const years = new Set([ev.y])
      for (let n = 0; years.size < 4 && n < 80; n++) {
        const y = ev.y + (Math.random() < 0.5 ? -1 : 1) * step * (1 + Math.floor(Math.random() * (step === 1 ? 60 : 6)))
        if (y !== 0) years.add(y)
      }
      if (years.size < 4) continue
      used.add(ev.title)
      out.push({ prompt: isHindi() ? [[tr(ev.title), true], [': यह कब हुआ?']] : [['When: '], [ev.title, true], ['?']], short: true, opts: [...years].sort((a, b) => a - b).map((y) => ({ v: y, label: fmtYear(y) })), ans: ev.y, why: [evWhy(ev)] })
    }
  }
  return kingdoms.length ? out : []
}
