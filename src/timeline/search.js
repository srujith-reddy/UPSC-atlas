// Full-text search over every ancient and medieval entry: names, rulers, summaries, every point, key terms
// and interactions between kingdoms.
import { DIMS, ENTRIES, ERAS, LINKS, TRACK_BY_ID } from './data/index.js'
import { fmtRange } from './scale.js'
import { isHindi, tr } from './lang.js'

const DIM_LABEL = Object.fromEntries(DIMS.map((d) => [d.id, d.label]))

// lower case, accents dropped, curly quotes straightened: "Kālidāsa’s" -> "kalidasa's"
// Hindi keeps its vowel signs and loses only the dots people often leave out: "ज़ब्त" -> "जब्त", "चाँद" -> "चांद"
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f\u093c\u200c\u200d]/g, '').replace(/\u0901/g, '\u0902').replace(/[‘’]/g, "'").toLowerCase()

// the same for matching a typed name: "हिन्दी" and "हिंदी" are one word
export const fold = (s) => norm(s).replace(/[ङञणनम]\u094d(?=[क-म])/g, '\u0902')

function build() {
  const out = []
  // in Hindi the English words still find the point
  const push = (r) => {
    const en = isHindi() ? ` ${r.title ?? ''} ${r.text ?? ''}` : ''
    const [title, text, head] = [r.title, r.text, r.head].map((s) => s && tr(s))
    out.push({ ...r, title, text, head, n: fold(`${title ?? ''} ${text ?? ''}${en}`), nt: fold(title) })
  }
  for (const e of ENTRIES) {
    const where = e.lane === 'theme' ? tr('Theme') : `${tr(ERAS[e.era])} · ${fmtRange(e.start, e.end)}`
    push({ kind: 'name', e: e.id, title: e.name, text: [e.short, e.founder, e.capital].filter(Boolean).map((s) => tr(s)).join(' · '), where })
    push({ kind: 'note', e: e.id, dim: 'summary', title: '', text: e.summary })
    const dims = (owner, p) => {
      for (const [dim, block] of Object.entries(owner.dims || {})) {
        if (dim === 'terms') {
          for (const [k, v] of Object.entries(block)) push({ kind: 'term', e: e.id, p, dim, title: k, text: v })
        } else {
          for (const [head, pts] of Object.entries(block)) {
            push({ kind: 'note', e: e.id, p, dim, head, title: '', text: head })
            for (const pt of pts) push({ kind: 'note', e: e.id, p, dim, head, title: '', text: pt })
          }
        }
      }
    }
    dims(e)
    for (const p of e.parts || []) {
      push({ kind: 'name', e: e.id, p: p.id, title: p.title || p.name, text: p.name, where: `${tr(e.short || e.name)} · ${fmtRange(p.start, p.end)}` })
      if (p.summary) push({ kind: 'note', e: e.id, p: p.id, dim: 'summary', title: '', text: p.summary })
      dims(p, p.id)
    }
  }
  for (const l of LINKS) {
    const a = TRACK_BY_ID[l.from], b = TRACK_BY_ID[l.to]
    const owner = a && !a.ext ? a : b
    if (owner && !owner.ext) push({ kind: 'note', e: owner.entry, dim: 'links', title: '', text: l.label, year: l.y })
  }
  return out
}

let INDEX = null
let INDEX_HI = null
const BY_E = () => Object.fromEntries(ENTRIES.map((e) => [e.id, e]))
let ENTRY = null

export const dimLabel = (d) => tr(d === 'summary' ? 'Overview' : d === 'links' ? 'Interactions' : DIM_LABEL[d] || d)

// { names: [...], notes: [...], total } with each hit: { r, entry, part }
export function search(q, limit = 80) {
  const t = fold(q).trim()
  if (t.length < 2) return { names: [], notes: [], total: 0 }
  const index = isHindi() ? (INDEX_HI ||= build()) : (INDEX ||= build())
  ENTRY ||= BY_E()
  const toks = t.split(/\s+/)
  const hits = index.filter((r) => toks.every((k) => r.n.includes(k)))
  const score = (r) => (r.nt === t ? 0 : r.nt.startsWith(t) ? 1 : r.nt.includes(t) ? 2 : r.n.includes(t) ? 3 : 4)
  const wrap = (r) => ({ r, entry: ENTRY[r.e], part: r.p ? ENTRY[r.e].parts.find((p) => p.id === r.p) : null })
  const names = hits.filter((r) => r.kind === 'name').sort((a, b) => score(a) - score(b)).map(wrap)
  const notes = hits.filter((r) => r.kind !== 'name').sort((a, b) => score(a) - score(b))
  // a heading that matches stands in for nothing extra; keep notes as they are
  return { names: names.slice(0, 12), notes: notes.slice(0, limit).map(wrap), total: names.length + notes.length }
}

// split text into [plain, match, plain, ...] for highlighting the typed words
export function splitHits(text, q) {
  const toks = norm(q).trim().split(/\s+/).filter((k) => k.length >= 2)
  if (!toks.length || !text) return [text]
  const nt = norm(text)
  // norm() can change length only by dropping accents; map back by walking the original string
  const map = []
  for (let i = 0; i < text.length; i++) {
    const n = norm(text[i])
    for (let j = 0; j < n.length; j++) map.push(i)
  }
  const marks = new Array(nt.length).fill(false)
  for (const k of toks) {
    let at = nt.indexOf(k)
    while (at >= 0) { for (let i = at; i < at + k.length; i++) marks[i] = true; at = nt.indexOf(k, at + k.length) }
  }
  // mark the original letters; a dot or accent that norm() dropped stays with the letter before it
  const hit = new Array(text.length).fill(null)
  map.forEach((oi, i) => { hit[oi] = hit[oi] || marks[i] })
  const parts = []
  let cur = '', on = false
  for (let i = 0; i < text.length; i++) {
    const h = hit[i] ?? on
    if (h !== on) { parts.push(cur); cur = ''; on = h }
    cur += text[i]
  }
  parts.push(cur)
  return parts // even index = plain, odd = match
}

// a short window of text around the first match
export function snippet(text, q, radius = 90) {
  const toks = norm(q).trim().split(/\s+/)
  const nt = norm(text)
  const at = Math.max(0, Math.min(...toks.map((k) => { const i = nt.indexOf(k); return i < 0 ? Infinity : i })))
  if (!Number.isFinite(at) || text.length <= radius * 2) return text
  const a = Math.max(0, at - radius), b = Math.min(text.length, at + radius)
  return `${a > 0 ? '…' : ''}${text.slice(a, b).trim()}${b < text.length ? '…' : ''}`
}
