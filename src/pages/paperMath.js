// The sums drawn on the rough sheet (Paper.jsx), worked out here so the working can never contain a slip.
// Also used by scripts/check_csat_lessons.mjs.

const smallest = (n) => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return p; return n }

// division ladder. factor: one number down to 1. lcm: divide while any number can be divided. hcf: only primes all share.
export function ladder(kind, nums) {
  const rows = []
  let row = [...nums]
  const next = () => {
    if (kind === 'hcf') {
      for (let p = 2; p <= Math.min(...row); p++) if (row.every((n) => n % p === 0)) return p
      return null
    }
    const left = row.filter((n) => n > 1)
    return left.length ? Math.min(...left.map(smallest)) : null
  }
  for (let p = next(); p; p = next()) {
    rows.push([p, row])
    row = row.map((n) => (n % p === 0 ? n / p : n))
  }
  return { rows, last: row, primes: rows.map((r) => r[0]), value: rows.reduce((a, r) => a * r[0], 1) }
}

// long division: { q, r, rows: [{ text, end (digit column it ends in), line (rule under it) }] }
export function longDivision(n, d) {
  const digits = String(n)
  const rows = []
  let cur = 0, q = '', open = false
  for (let i = 0; i < digits.length; i++) {
    cur = cur * 10 + Number(digits[i])
    if (open) { rows.pop(); rows.push({ text: String(cur), end: i }) }
    if (!q && cur < d && i < digits.length - 1) continue
    const k = Math.floor(cur / d)
    q += k
    if (k > 0) {
      rows.push({ text: String(k * d), end: i, line: true })
      cur -= k * d
      rows.push({ text: String(cur), end: i })
    }
    open = rows.length > 0
  }
  return { q: Number(q), r: cur, rows }
}

export const DIR = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0], NE: [Math.SQRT1_2, Math.SQRT1_2], NW: [-Math.SQRT1_2, Math.SQRT1_2], SE: [Math.SQRT1_2, -Math.SQRT1_2], SW: [-Math.SQRT1_2, -Math.SQRT1_2] }
export function walk(moves) {
  let x = 0, y = 0
  const pts = [[0, 0]]
  for (const [d, len] of moves) { x += DIR[d][0] * len; y += DIR[d][1] * len; pts.push([x, y]) }
  return { pts, x, y, dist: Math.hypot(x, y) }
}

// Reading questions. The numbered statements in a stem: { 1: '…', 2: '…' } (or I, II)
export const statementsIn = (stem) => Object.fromEntries([...stem.matchAll(/^\s*(\d|I{1,3}|IV)\s*\.\s+(.+)$/gm)].map((m) => [m[1], m[2].trim()]))
// a passage cut at the marked phrases, in passage order: [{ t }, { t, k, note }, …]; null if a phrase is not in it word for word
const straight = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
export function markUp(text, marks) {
  const flat = straight(text)
  const found = marks.map(([phrase, note]) => ({ at: flat.indexOf(straight(phrase)), len: phrase.length, note })).sort((a, b) => a.at - b.at)
  const out = []
  let end = 0
  for (const [i, f] of found.entries()) {
    if (f.at < end) return null
    out.push({ t: text.slice(end, f.at) }, { t: text.slice(f.at, f.at + f.len), k: i + 1, note: f.note })
    end = f.at + f.len
  }
  return [...out, { t: text.slice(end) }]
}
