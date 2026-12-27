// Daily 10: which ten questions a day has. Nothing is stored: the date in India picks them, so everyone gets the same set.
// Each part steps through its own fixed shuffled list, one item a day, so nothing comes back until its list is used up.
import { POLITY_MODULES } from '../data/polity-bank.js'
import { dayNumber } from './day.js'

function random(seed) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export function seeded(list, seed) {
  const a = [...list], r = random(seed)
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const mod = (n, m) => ((n % m) + m) % m
const nth = (list, seed, n) => seeded(list, seed)[mod(n, list.length)]

// one Prelims question from each of these, every day
const SUBJECTS = [['Polity', 'Governance'], ['Modern History'], ['Geography'], ['Economics', 'Agriculture'], ['Environment'],
  ['Science & Tech'], ['Ancient History', 'Medieval History', 'Art & Culture']]

function constitution(modules, seed, n) {
  const all = modules.flatMap((m) => m.chapters.flatMap((ch) => ch.items.map((item, i) => ({ m, ch, item, i }))))
  const { m, ch, item, i } = nth(all, seed, n), r = random(`${seed}:${n}`), reverse = !m.oneWay && r() < .5
  const name = (a) => (m.label ? `${m.label} ${a}` : a), used = new Set([item[0]]), said = new Set([item[1]])
  // wrong options: the provisions next to this one, which are the ones people mix up
  const near = ch.items.map((it, j) => [it, Math.abs(i - j) + r() * 1.5]).sort((a, b) => a[1] - b[1]).map(([it]) => it)
    .filter((it) => !used.has(it[0]) && !said.has(it[1]) && used.add(it[0]) && said.add(it[1])).slice(0, 3)
  const options = seeded([item, ...near], `${seed}:${n}:o`)
  return { type: 'constitution', id: `${m.id}:${ch.id}:${item[0]}:${i}`, tag: 'Constitution', prompt: reverse ? m.reverse(item[0]) : m.ask,
    statement: reverse ? '' : item[1], options: options.map(([a, p]) => (reverse ? p : name(a))), right: options.indexOf(item),
    why: `${name(item[0])}: ${item[1]}` }
}

const FAR = 28   // map units (about 150 km), so that two options never share one spot on a small map
function place(map, n) {
  const kinds = [...new Set(map.places.map((p) => p.kind))], kind = nth(kinds, 'daily-kind', n)
  const pool = map.places.filter((p) => p.kind === kind), it = nth(pool, `daily-${kind}`, Math.floor(n / kinds.length))
  const near = pool.map((p) => [p, Math.hypot(p.x - it.x, p.y - it.y)]).filter(([p, d]) => p !== it && d > FAR).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([p]) => p)
  const options = seeded([it, ...near], `daily-place:${n}`)
  return { type: 'map', id: `map:${kind}:${it.name}`, tag: 'Map', prompt: `Which ${kind} is marked on the map?`, x: it.x, y: it.y,
    options: options.map((p) => p.name), right: options.indexOf(it), why: [`${it.name}, ${it.state}.`, it.about].filter(Boolean).join(' ') }
}

export function dailySet(date, bank, map) {
  const n = dayNumber(date) - 1
  const usable = bank.questions.filter((q) => q.year >= 2011 && q.answer_src === 'official' && /^[a-d]$/.test(q.answer) && q.options.length === 4).sort((a, b) => (a.id < b.id ? -1 : 1))
  const pyq = SUBJECTS.map((s) => nth(usable.filter((q) => s.includes(q.subject)), `daily-${s[0]}`, n)).map((q) => ({ type: 'pyq', id: q.id, q, options: q.options, right: 'abcd'.indexOf(q.answer) }))
  const articles = POLITY_MODULES.filter((m) => m.id === 'articles'), rest = POLITY_MODULES.filter((m) => m.id !== 'articles')
  const law = [constitution(articles, 'daily-articles', n), constitution(rest, 'daily-rest', n)]
  // a fixed rhythm: the short questions break up the long ones
  return [pyq[0], pyq[1], law[0], pyq[2], pyq[3], place(map, n), pyq[4], law[1], pyq[5], pyq[6]]
}
