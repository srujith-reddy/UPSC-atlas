// Works out the CSAT "Know by heart" facts (src/pages/csatFacts.js) again by brute force and compares every table that can
// be counted or computed. Also evaluates the sums written inside the text, and checks the linked PYQs and phone widths.
//   node scripts/check_csat_facts.mjs
import fs from 'node:fs'
import { FACTS } from '../src/pages/csatFacts.js'
import { CSAT_LESSONS } from '../src/nav.js'

const bad = []
const done = new Set()
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const str = (n) => String(n)
const comma = (n) => Number(n).toLocaleString('en-IN')
const clean = (t) => t.replace(/,(?=\d)/g, '').replace(/₹/g, '')
const prime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d)
const factors = (n) => range(1, n).filter((d) => n % d === 0).length
const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const lcm = (...x) => x.reduce((a, b) => (a * b) / gcd(a, b))
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1))
const C = (n, r) => Math.round(fact(n) / fact(r) / fact(n - r))
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b))
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉'
const FR = { '½': 1 / 2, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 1 / 4, '¾': 3 / 4, '⅛': 1 / 8 }
// "14²⁄₇%", "33⅓%", "1/8", "+21%", "20⁄3" as a number
function num(t) {
  t = clean(t).replace(/−/g, '-').replace(/[%°×+\s]/g, '')
  let m
  if (t[0] === '-') return -num(t.slice(1))
  if ((m = t.match(/^(-?\d*)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)$/))) return Number(m[1] || 0) + Number([...m[2]].map((c) => SUP.indexOf(c)).join('')) / Number([...m[3]].map((c) => SUB.indexOf(c)).join(''))
  if ((m = t.match(/^(-?\d*)([½⅓⅔¼¾⅛])$/))) return Number(m[1] || 0) + FR[m[2]]
  if ((m = t.match(/^(-?\d+)[/⁄](\d+)$/))) return m[1] / m[2]
  return Number(t)
}
const G = (id, h) => { const g = FACTS[id].find((x) => x.h === h); if (!g) throw new Error(`no list ${id}: ${h}`); done.add(`${id}|${h}`); return g.rows }
const same = (where, got, want) => { if (typeof want === 'number' ? !near(num(str(got)), want) : str(got) !== str(want)) bad.push(`${where}: written ${got}, should be ${want}`) }
const pairs = (rows) => rows.flatMap((r) => (r.length === 4 ? [[r[0], r[1]], [r[2], r[3]]] : r.length === 6 ? [[r[0], r[1]], [r[2], r[3]], [r[4], r[5]]] : [r]))

// ---------------------------------------------------------------- divisibility
for (const [n, f] of G('divisibility', 'Special numbers and their prime factors')) {
  const N = num(n)
  if (f === 'prime') { same(n, prime(N), true); continue }
  if (f.includes('²') || f.includes('⁰') || f.includes('⁶')) { same(n, N, N === 1024 ? 2 ** 10 : 12 ** 3); continue }
  const p = f.split(' × ').map(num)
  same(n, p.reduce((a, b) => a * b), N); if (!p.every(prime)) bad.push(`${n}: ${f} has a factor that is not prime`)
}
G('divisibility', 'Numbers with repeated digits')
for (const [a, b, c] of range(100, 999).map((n) => str(n).split('').map(Number))) {
  const n = (...d) => Number(d.join(''))
  const test = [[n(a, a), 11], [n(a, a, a), 111], [n(a, a, a, a), 1111], [n(a, b, a, b), 101], [n(a, b, c, a, b, c), 1001], [n(a, b, a, b, a, b), 10101], [n(a, b, b, a), 11]]
  if (test.some(([x, d]) => x % d) || n(a, b, b, a) !== 11 * (91 * a + 10 * b)) bad.push(`pattern ${a}${b}${c}`)
}
G('divisibility', 'Quick tests for more numbers')
for (const n of range(1000, 99999)) {
  const head = Math.floor(n / 10), last = n % 10, d = str(n).split('').reverse().map(Number)
  const alt = d.reduce((s, x, i) => s + (i % 2 ? -x : x), 0), three = (n % 1000) - Math.floor(n / 1000)
  const both = (k, a, b) => (n % k === 0) === (n % a === 0 && n % b === 0)
  const ok = (n % 7 === 0) === ((head - 2 * last) % 7 === 0) && (n % 11 === 0) === (alt % 11 === 0) && (n % 13 === 0) === ((head + 4 * last) % 13 === 0)
    && [7, 11, 13].every((k) => (n % k === 0) === (three % k === 0)) && (n % 25 === 0) === [0, 25, 50, 75].includes(n % 100) && (n % 125 === 0) === ((n % 1000) % 125 === 0)
    && both(12, 3, 4) && both(15, 3, 5) && both(18, 2, 9) && both(24, 3, 8) && both(36, 4, 9) && both(45, 5, 9) && both(72, 8, 9)
    && (n % 99 === 0) === ((Math.floor(n / 10000) + (Math.floor(n / 100) % 100) + (n % 100)) % 99 === 0)
  if (!ok) { bad.push(`quick test fails for ${n}`); break }
}
for (const [w, a, b] of G('divisibility', 'How many multiples up to 100 and 1,000')) {
  const d = w.match(/\d+/g).map(Number), t = (n) => (w.startsWith('none') ? d.every((k) => n % k) : d.some((k) => n % k === 0))
  same(`multiples ${w}`, a, range(1, 100).filter(t).length); same(`multiples ${w}`, b, range(1, 1000).filter(t).length)
}
for (const [w, l] of G('divisibility', 'LCMs that come again and again')) if (/^\d/.test(w)) same(`LCM ${w}`, l, w.includes('to') ? lcm(...range(1, num(w.split(' to ')[1]))) : lcm(...w.split(', ').map(Number)))
for (const [n, f] of G('divisibility', 'How many factors a number has')) if (/^\d/.test(n)) same(`factors of ${n}`, f, factors(num(n)))
same('numbers with 3 factors', range(2, 60).filter((n) => factors(n) === 3).join(), '4,9,25,49')
G('divisibility', 'Powers that leave 1 or −1')
const pw = (a, e, m) => range(1, e).reduce((x) => (x * a) % m, 1)
for (const [a, e, m, r] of [[2, 3, 7, 1], [10, 3, 7, 6], [10, 1, 11, 10], [2, 5, 11, 10], [3, 3, 13, 1], [10, 3, 13, 12], [2, 4, 17, 16], [2, 5, 31, 1], [7, 4, 100, 1]]) same(`${a}^${e} mod ${m}`, pw(a, e, m), r)
if (range(1, 40).some((e) => pw(4, e, 6) !== 4 || pw(10, e, 6) !== 4 || pw(9, e, 6) !== 3)) bad.push('powers mod 6')
if (range(1, 99).some((n) => n % 2 && (n * n) % 8 !== 1)) bad.push('odd squares mod 8')
for (const p of range(2, 60).filter(prime)) for (const a of range(1, p - 1)) if (pw(a, p - 1, p) !== 1) bad.push(`Fermat ${a} ${p}`)

// ---------------------------------------------------------------- digits
const span = (w) => w.split(' to ').map(num)
const written = (a, b, d) => range(a, b).join('').split(str(d)).length - 1
const having = (a, b, d) => range(a, b).filter((n) => str(n).includes(d)).length
for (const [h, f] of [['How many times each digit is written', written], ['How many numbers have the digit at least once', having]])
  for (const [w, x, one, zero] of G('digits', h)) {
    const [a, b] = span(w)
    for (const d of range(2, 9)) same(`${h} ${w} digit ${d}`, x, f(a, b, d))
    same(`${h} ${w} 1`, one, f(a, b, 1)); same(`${h} ${w} 0`, zero, f(a, b, 0))
  }
for (const [w, n, d, t] of G('digits', 'Digits needed to number pages')) { const [a, b] = span(w); same(w, n, b - a + 1); same(w, d, range(a, b).join('').length); same(w, t, range(1, b).join('').length) }
const KIND = {
  All: () => 1, 'All digits different': (s) => new Set(s).size === s.length, 'All digits the same': (s) => new Set(s).size === 1, 'Some digit repeats': (s) => new Set(s).size < s.length,
  'Same from both ends': (s) => [...s].reverse().join('') === s, 'All digits odd': (s) => /^[13579]+$/.test(s), 'All digits even': (s) => /^[02468]+$/.test(s), 'No zero in it': (s) => !s.includes('0'), 'Even numbers': (s) => s % 2 === 0,
}
for (const [k, ...v] of G('digits', 'How many numbers are there?')) v.forEach((x, i) => same(`${k} ${i + 2}`, x, range(10 ** (i + 1), 10 ** (i + 2) - 1).filter((n) => KIND[k](str(n))).length))
const dsum = (n) => [...str(n)].reduce((s, x) => s + +x, 0)
for (const [s, n] of G('digits', 'Two-digit numbers by the sum of their digits')) same(`digit sum ${s}`, n, range(10, 99).filter((x) => dsum(x) === +s).length)
G('digits', 'Reversing a number')
for (const n of range(100, 999)) {
  const [a, b, c] = [...str(n)].map(Number)
  if (n - (100 * c + 10 * b + a) !== 99 * (a - c) || (n - dsum(n)) % 9 || n + (100 * b + 10 * c + a) + (100 * c + 10 * a + b) !== 111 * (a + b + c) || 11 * (a + b) !== 11 * a + 11 * b) bad.push(`reverse ${n}`)
}
for (const [w, x] of G('digits', 'Multiplications with a pattern')) if (/^[\d,]+ × [\d,]+$/.test(w)) same(w, x, w.split(' × ').map(num).reduce((a, b) => a * b))
for (const k of range(2, 6)) same(`142857×${k}`, [...str(142857 * k)].sort().join(''), '124578')

// ---------------------------------------------------------------- number system
let all = 0
for (const [w, list, n] of G('number-system', 'The 25 primes below 100')) { const [a, b] = span(w), p = range(a, b).filter(prime); same(w, list, p.join(', ')); same(w, n, p.length); all += p.length }
same('primes', all, 25)
for (const [w, n] of G('number-system', 'How many primes up to …')) {
  if (w.includes('to')) { const p = range(101, 200).filter(prime); same(w, n, `${p.length}: ${p.join(', ')}`) } else same(`primes to ${w}`, n, range(1, num(w)).filter(prime).length)
}
for (const [n, f] of G('number-system', 'They look prime, but they are not')) { const p = f.split(' × ').map(Number); same(n, p[0] * p[1], +n); if (!p.every(prime)) bad.push(f) }
G('number-system', 'Facts about primes')
for (const p of range(5, 5000).filter(prime)) if (![1, 5].includes(p % 6) || (p * p) % 24 !== 1) bad.push(`prime fact ${p}`)
same('twin primes', range(1, 97).filter((p) => prime(p) && prime(p + 2)).map((p) => `${p}–${p + 2}`).join(', '), '3–5, 5–7, 11–13, 17–19, 29–31, 41–43, 59–61, 71–73')
G('number-system', 'Sums you should never add by hand')
const sum = (n, f = (x) => x) => range(1, n).reduce((s, x) => s + f(x), 0)
for (const n of range(1, 40)) if (sum(n) !== (n * (n + 1)) / 2 || sum(n, (x) => 2 * x - 1) !== n * n || sum(n, (x) => 2 * x) !== n * (n + 1) || sum(n, (x) => x * x) !== (n * (n + 1) * (2 * n + 1)) / 6 || sum(n, (x) => x ** 3) !== sum(n) ** 2) bad.push(`sum ${n}`)
same('sums', [sum(100), sum(10, (x) => x * x), sum(10, (x) => x ** 3), sum(10), sum(20), sum(50)].join(), '5050,385,3025,55,210,1275')
for (const [a, b] of pairs(G('number-system', 'Squares from 11 to 30'))) same(`${a}²`, b, a * a)
G('number-system', 'Facts about squares and cubes')
for (const n of range(1, 400)) if (/[2378]$/.test(n * n) || ![1, 4, 7, 9].includes(((n * n - 1) % 9) + 1) || (n % 10 === 5 && str(n * n) !== `${n > 9 ? Math.floor(n / 10) * (Math.floor(n / 10) + 1) : ''}25`)) bad.push(`square ${n}`)
same('squares to 1000', range(1, 1000).filter((n) => Number.isInteger(Math.sqrt(n))).length, 31)
same('both', range(1, 1000).filter((n) => Number.isInteger(Math.sqrt(n)) && Math.round(Math.cbrt(n)) ** 3 === n).join(), '1,64,729')
G('number-system', 'Always divisible')
for (const n of range(1, 300)) if ((n * (n + 1)) % 2 || (n * (n + 1) * (n + 2)) % 6 || (n * (n + 1) * (n + 2) * (n + 3)) % 24 || (n * (n + 1) * (n + 2) * (n + 3) * (n + 4)) % 120 || (n ** 3 - n) % 6 || (2 * n * (2 * n + 2)) % 8) bad.push(`always ${n}`)
for (const [a, b] of G('number-system', 'Repeating decimals and roots')) if (a[0] === '√') same(a, b, Math.sqrt(+a.slice(1)).toFixed(3)); else if (/^1\//.test(a) && !(1 / a.slice(2)).toString().startsWith(b.replace(/[ …]/g, ''))) bad.push(`${a} ${b}`)

// ---------------------------------------------------------------- powers
for (const [a, b] of pairs(G('unit-digits', 'Powers of 2'))) same(a, b, 2 ** Number([...a.slice(1)].map((c) => SUP.indexOf(c)).join('')))
for (const [a, l] of G('unit-digits', 'Powers of 3, 5, 6, 7 and 11')) l.split(', ').forEach((x, i) => same(`${a}^${i + 1}`, x, a ** (i + 1)))
for (const [a, b] of G('unit-digits', 'Last digit of a cube')) same(`${a}³`, b, a ** 3 % 10)
G('unit-digits', 'Last two digits')
if (range(1, 20).some((e) => pw(25, e, 100) !== 25 || pw(76, e, 100) !== 76 || pw(24, e, 100) !== (e % 2 ? 24 : 76) || (e > 1 && pw(5, e, 100) !== 25))) bad.push('last two digits')
same('2^10, 2^20, 7^102', [pw(2, 10, 100), pw(2, 20, 100), pw(7, 102, 100)].join(), '24,76,49')
for (const [w, z] of G('unit-digits', 'Factorials and the zeros at their end')) { let n = num(w.split(' × ').at(-1)), t = 0; while (n) { n = Math.floor(n / 5); t += n } same(w, z, t) }

// ---------------------------------------------------------------- counting
for (const [a, b] of pairs(G('counting', 'Factorials'))) same(a, b, fact(parseInt(a)))
for (const [n, a, b] of G('counting', 'Choosing 2 or 3 from a group')) { same(`${n}C2`, a, C(+n, 2)); same(`${n}C3`, b, C(+n, 3)) }
G('counting', 'Ready formulas for counting')
const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]])
same('wrong envelopes', [2, 3, 4, 5].map((n) => perms(range(0, n - 1)).filter((p) => p.every((x, i) => x !== i)).length).join(), '1,2,9,44')
same('APPLE', new Set(perms([...'APPLE']).map((p) => p.join(''))).size, 60)
same('sweets', [1, 0].map((m) => range(m, 10).flatMap((a) => range(m, 10).filter((b) => 10 - a - b >= m)).length).join(), '36,66')
for (const [w, s, r] of G('counting', 'Squares and rectangles in a grid')) { const n = parseInt(w); same(`grid ${w}`, s, sum(n, (x) => x * x)); same(`grid ${w}`, r, C(n + 1, 2) ** 2) }
G('counting', 'Triangles and shortest paths')
// a triangle cut into small ones, side n: upright ones of side k, and upside-down ones (they fit only if n >= 2k)
const triangles = (n) => range(1, n).reduce((t, k) => t + sum(n - k + 1) + (n >= 2 * k ? sum(n - 2 * k + 1) : 0), 0)
same('triangles', [2, 3, 4, 5].map(triangles).join(), '5,13,27,48')
same('paths', [C(4, 2), C(5, 2), C(6, 3)].join(), '6,10,20')
const onCircle = (n, t) => range(0, n - 1).flatMap((a) => range(a + 1, n - 1).flatMap((b) => range(b + 1, n - 1).filter((c) => t(b - a, c - b, n - c + a)))).length
same('equilateral 24', onCircle(24, (x, y, z) => x === y && y === z), 8); same('right 8', onCircle(8, (x, y, z) => [x, y, z].includes(4)), 24)
for (const [t, w] of pairs(G('counting', 'Two dice: ways to get each total'))) same(`dice ${t}`, w, t === 'all' ? 36 : range(1, 6).flatMap((a) => range(1, 6).filter((b) => a + b === +t)).length)

// ---------------------------------------------------------------- percentages, averages
for (const [f, p] of pairs(G('percentages', 'Fractions and percentages'))) same(f, p, num(f) * 100)
for (const [w, r] of G('percentages', 'Two changes, one after the other')) { const [a, b] = w.split(', ').map(num); same(w, r, a + b + (a * b) / 100) }
for (const [u, d, w] of G('percentages', 'Up by this, back by that')) { const x = num(u); same(u, d, (100 * x) / (100 + x)); const [p, q] = w.split(' → ').map(num); same(w, p * 100, x); same(w, q * 100, (100 * x) / (100 + x)) }
for (const [r, a, b] of G('percentages', 'Simple and compound interest')) { const g = 1 + num(r) / 100; same(r, a, 100 * g ** 2); same(r, b, 100 * g ** 3) }

// ---------------------------------------------------------------- speed, work
for (const [k, m] of pairs(G('speed', 'km/h and m/s'))) same(`${k} km/h`, m, (k * 5) / 18)
for (const [m, h] of pairs(G('speed', 'Minutes as part of an hour'))) same(`${m} min`, num(h) * 60, +m)
for (const [a, b, v] of G('speed', 'Average speed for equal distances')) same(`${a}, ${b}`, v, (2 * a * b) / (+a + +b))
for (const [s, t, c] of G('speed', 'Speed changes, time changes')) { same(s, t, 1 / num(s)); same(s, c, (1 / num(s) - 1) * 100) }
G('speed', 'Running round a track')
const meets = (a, b, s) => new Set(range(1, 60).map((k) => (((k * a) / (a + s * b)) % 1).toFixed(6).replace('1.000000', '0.000000'))).size
for (const [a, b] of [[3, 2], [5, 3], [5, 2], [7, 4]]) { same(`meet ${a}:${b}`, meets(a, b, 1), a + b); same(`meet same ${a}:${b}`, meets(a, b, -1), a - b) }
for (const [a, b, t] of G('work', 'Two people together')) same(`${a}, ${b}`, t, (a * b) / (+a + +b))
for (const [a, b, t] of G('work', 'Pipes with a leak')) same(`leak ${a}, ${b}`, t, (a * b) / (b - a))
G('work', 'Three people, and pairs')
for (const [t, ...d] of [[5, 10, 15, 30], [3, 6, 12, 12], [5, 12, 15, 20]]) same(`three ${d}`, 1 / d.reduce((s, x) => s + 1 / x, 0), t)
same('three pairs', 2 / (1 / 12 + 1 / 15 + 1 / 20), 10)

// ---------------------------------------------------------------- geometry, data
for (const [a, more] of G('geometry', 'Right-angled triangles in whole numbers')) for (const t of [a, ...more.split(' · ')].filter((x) => /^\d+, \d+, \d+$/.test(x))) { const [x, y, z] = t.split(', ').map(Number); same(t, x * x + y * y, z * z) }
for (const [w, a, v] of G('geometry', 'If the sides change')) { const pct = w.includes('%'), k = pct ? 1 + num(w) / 100 : w === 'half' ? 0.5 : num(w); same(w, a, pct ? (k * k - 1) * 100 : k * k); same(w, v, pct ? (k ** 3 - 1) * 100 : k ** 3) }
for (const [n, a, d] of G('geometry', 'Regular shapes')) if (n !== 'n') { same(`angle ${n}`, a, 180 - 360 / n); same(`diagonals ${n}`, d, (n * (n - 3)) / 2) }
for (const [r, c, a] of G('geometry', 'Circles with π = 22/7')) { same(`circle ${r}`, c, (44 / 7) * r); same(`circle ${r}`, a, (22 / 7) * r * r) }
for (const [d, p, f] of G('data', 'Pie chart: degrees and percentages')) { same(d, p, num(d) / 3.6); same(d, num(f) * 360, num(d)) }

// ---------------------------------------------------------------- statements: every world with up to 7 kinds of members (A, B, C in or out)
const verdict = (p1, p2) => {
  const T = { All: (w, x, y) => w.every((m) => !m[x] || m[y]), No: (w, x, y) => w.every((m) => !(m[x] && m[y])), Some: (w, x, y) => w.some((m) => m[x] && m[y]), 'Some not': (w, x, y) => w.some((m) => m[x] && !m[y]) }
  const parse = (t) => { let m; if ((m = t.match(/^Some (\w) are not (\w)$/))) return ['Some not', m[1], m[2]]; m = t.match(/^(All|Some|No) (\w) (?:are|is) (\w)$/); return [m[1], m[2], m[3]] }
  const hold = (w, t) => { const [k, x, y] = parse(t); return T[k](w, x, y) }
  const kinds = range(1, 7).map((b) => ({ A: !!(b & 1), B: !!(b & 2), C: !!(b & 4) }))
  const worlds = range(1, 127).map((mask) => kinds.filter((_, i) => mask & (1 << i))).filter((w) => 'ABC'.split('').every((g) => w.some((m) => m[g])) && hold(w, p1) && hold(w, p2))
  return ['All A are C', 'All C are A', 'No A is C', 'Some A are C', 'Some A are not C', 'Some C are not A'].filter((t) => worlds.every((w) => hold(w, t)))
}
for (const [a, b, c] of G('statements', 'Two statements joined')) { const v = verdict(a, b); if (c.startsWith('nothing') ? v.length : !v.includes(c)) bad.push(`${a} + ${b}: written ${c}, follows: ${v.join('; ') || 'nothing'}`) }

// ---------------------------------------------------------------- coding, series
for (const r of G('coding', 'Letters and their numbers')) for (const [l, a, z] of [r.slice(0, 3), r.slice(3)]) { same(l, a, l.charCodeAt() - 64); same(l, z, 91 - l.charCodeAt()) }
for (const [w, p] of G('coding', 'Words to remember the places')) if (/^[A-Z]( [A-Z])+$/.test(w)) same(w, w.split(' ').map((c) => c.charCodeAt() - 64).join(', '), p)
for (const [a, b] of pairs(G('series', 'Cubes from 1 to 15'))) same(`${a}³`, b, a ** 3)
const S = G('series', 'Series you should know on sight').map(([s]) => s.split(', ').map(Number))
const T = [(n) => (n * (n + 1)) / 2, (n) => n * (n + 1), (n) => n * n - 1, (n) => n * n + 1, (n) => n ** 3 - 1, (n) => n ** 3 + 1, (n) => n ** 3 - n, (n) => n ** 3 + n, (n) => sum(n, (x) => x * x),
  (n) => range(1, n).reduce(([a, b]) => [b, a + b], [0, 1])[0], (n) => 2 ** n - 1, fact, (n) => (3 ** n - 1) / 2, (n) => range(1, 50).filter(prime)[n - 1], (n) => range(2, 50).filter((x) => !prime(x))[n - 1], (n) => 2 ** (n - 1) + 1]
S.forEach((s, i) => same(`series ${i + 1}`, s.join(), s.map((_, k) => T[i](k + 1)).join()))
G('series', 'nth term and sums')
same('3, 7, 11', [3 + 9 * 4, (39 - 3) / 4 + 1, (10 * 42) / 2, 2 ** 10 - 1].join(), '39,10,210,1023')
G('series', 'Letters that stand for words')
same('prime letters', [...'BCEGKMQS'].map((c) => c.charCodeAt() - 64).join(), range(1, 19).filter(prime).join())

// ---------------------------------------------------------------- directions
const N4 = ['North', 'East', 'South', 'West']
for (const [f, l, r, b] of G('relations-directions', 'Turning')) { const i = N4.indexOf(f); same(f, [l, r, b].join(), [N4[(i + 3) % 4], N4[(i + 1) % 4], N4[(i + 2) % 4]].join()) }
for (const [w, d] of G('relations-directions', 'Distances without sums')) { const [a, b] = w.split(' and ').map(Number), m = d.match(/about ([\d.]+)/); same(w, m ? m[1] : d, m ? Math.hypot(a, b).toFixed(1) : Math.hypot(a, b)) }

// ---------------------------------------------------------------- clocks and calendars
const angle = (h, m) => { const a = Math.abs(30 * (h % 12) - 5.5 * m); return Math.min(a, 360 - a) }
for (const [t, a] of pairs(G('clocks-calendars', 'Angles you should know'))) same(t, a, angle(...t.split(':').map(Number)))
G('clocks-calendars', 'The formulas for clocks'); same('4:25', angle(4, 25), 17.5)
const gain = (deg) => range(0, 40).filter((k) => 360 * k + deg < 5.5 * 720).length // minute hand is deg ahead, in 12 hours
for (const [i, w] of [[0, gain(0)], [1, gain(180)], [2, gain(0) + gain(180)], [3, gain(90) + gain(270)]]) { const r = G('clocks-calendars', 'How often in a day')[i]; same(r[0], r[1], `${w} times`); same(r[0], r[2], `${2 * w} times`) }
for (const [h, t] of pairs(G('clocks-calendars', 'When the hands meet'))) if (/⁄/.test(t)) same(`meet after ${h}`, t.split(':')[1].replace(/^0/, ''), (60 * h) / 11)
G('clocks-calendars', 'Bells and wrong clocks')
same('bells', [sum(12), 2 * sum(12), 720 / 5, 11 * 6].join(), '78,156,144,66')
const wd = (y, m, d) => { const x = new Date(Date.UTC(2000, m - 1, d)); x.setUTCFullYear(y, m - 1, d); return x.getUTCDay() }
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const len = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate()
G('clocks-calendars', 'Dates that fall on the same day, every year')
for (const y of range(1900, 2100)) {
  const d = [[4, 4], [6, 6], [8, 8], [10, 10], [12, 12], [5, 9], [9, 5], [7, 11], [11, 7], [3, 7], [2, len(y, 2)], [1, leap(y) ? 4 : 3]].map(([m, x]) => wd(y, m, x))
  if (new Set(d).size !== 1) bad.push(`same weekday dates ${y}`)
  const M = Object.fromEntries('January February March April May June July August September October November December'.split(' ').map((n, i) => [n, wd(y, i + 1, 1)]))
  for (const set of G('clocks-calendars', 'Months that start on the same day')[leap(y) ? 1 : 0][1].split(' · ')) if (new Set(set.split(' = ').map((n) => M[n])).size !== 1) bad.push(`${y}: ${set}`)
  const groups = Object.values(M).reduce((o, x) => ((o[x] = (o[x] || 0) + 1), o), {})
  same(`${y} months in a set`, Object.values(groups).filter((n) => n > 1).reduce((a, b) => a + b, 0), G('clocks-calendars', 'Months that start on the same day')[leap(y) ? 1 : 0][1].split(/ = | · /).length)
  if (y > 1900 && y < 2060) { let n = y + 1; while (leap(n) !== leap(y) || wd(n, 1, 1) !== wd(y, 1, 1)) n++; same(`calendar of ${y}`, n - y, [28, 6, 11, 11][y % 4]) }
  if (wd(y, 1, 1) !== wd(y, 12, 31) && !leap(y)) bad.push(`31 December ${y}`)
}
for (const [r, , e] of G('clocks-calendars', 'When does the calendar come again?')) { const [a, b] = e.split(' → ').map(Number); same(e, b - a, [28, 6, 11, 11][+r[0]]); same(e, a % 4, +r[0]) }
G('clocks-calendars', 'Odd days for many years')
const odd = (n) => range(1, n).reduce((s, y) => s + (leap(y) ? 2 : 1), 0) % 7
same('odd days', [100, 200, 300, 400].map(odd).join(), '5,3,1,0')
const DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), MON = 'January February March April May June July August September October November December'.split(' ')
for (const [d, w] of G('clocks-calendars', 'Weekdays to start from')) { const [x, m, y] = d.split(' '); same(d, w, DAYS[wd(+y, MON.indexOf(m) + 1, +x)]) }
G('clocks-calendars', 'Five times in a month')

// ---------------------------------------------------------------- cubes
for (const [n, ...v] of G('non-verbal', 'Painted cube: ready numbers')) {
  const c = [0, 0, 0, 0], e = (x) => (x === 1 || x === +n ? 1 : 0)
  for (const x of range(1, +n)) for (const y of range(1, +n)) for (const z of range(1, +n)) c[e(x) + e(y) + e(z)]++
  same(`painted ${n}`, v.map(num).join(), [n ** 3, c[3], c[2], c[1], c[0]].join())
}
for (const [k, p, h] of G('non-verbal', 'Cuts and pieces')) {
  const best = Math.max(...range(0, +k).flatMap((a) => range(0, k - a).map((b) => (a + 1) * (b + 1) * (k - a - b + 1))))
  same(`${k} cuts`, p, best); same(`${k} cuts`, h.split(' × ').reduce((a, b) => a * b, 1), best); same(`${k} cuts`, h.split(' × ').reduce((a, b) => a + (b - 1), 0), +k)
}
G('non-verbal', 'Painted box l × b × h'); G('non-verbal', 'Cube and dice')
same('blocks', [2, 3, 4].map((n) => sum(n, (x) => x ** 3)).join(), '9,36,100')

// ---------------------------------------------------------------- sums written in the text: a × b + c = d
let sums = 0, pyqs = 0
const bank = new Set(JSON.parse(fs.readFileSync('public/data/pyq/csat.json')).questions.map((x) => x.id))
const NUMBER = '(?:₹?[\\d,]*\\d(?:\\.\\d+)?)(?![\\d⁰¹²³⁴⁵⁶⁷⁸⁹½⅓⅔/])'
const SUM = new RegExp(`(?<![\\w⁰¹²³⁴⁵⁶⁷⁸⁹)÷/.,:] ?|[×÷+−−] )(\\(?${NUMBER}\\)?(?: [×÷+−] \\(?${NUMBER}\\)?)+)(?: = ${NUMBER}(?: [×÷+−] ${NUMBER})*)+`, 'g')
const value = (t) => Function(`return ${clean(t).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')}`)()
for (const [id, groups] of Object.entries(FACTS)) {
  if (!CSAT_LESSONS.some(([x]) => x === id)) bad.push(`no lesson ${id}`)
  if (new Set(groups.map((g) => g.h)).size !== groups.length) bad.push(`${id}: a heading twice`)
  for (const g of groups) {
    const at = `${id}: ${g.h}`
    if (!g.use || !g.rows.length || g.rows.some((r) => r.length !== g.head.length)) bad.push(`${at}: use, rows or columns`)
    if (/["']/.test(JSON.stringify([g.h, g.use, g.rows, g.eg]).replace(/","|\["|"\]|^\[|"\],\["/g, '').replace(/\\?"/g, '')) ) bad.push(`${at}: straight quote`)
    for (const p of g.pyq || []) { pyqs++; if (!bank.has(`csat-${p}`)) bad.push(`${at}: no question ${p}`) }
    for (const t of [g.use, ...g.rows.flat(), ...(g.eg || [])]) for (const m of t.matchAll(SUM)) {
      const parts = m[0].split(' = ')
      let v; try { v = parts.map(value) } catch { continue }
      sums++; if (v.some((x) => !near(x, v[0]))) bad.push(`${at}: ${m[0]} → ${v.join(' / ')}`)
    }
  }
}
if (process.argv.includes('--list')) for (const [id, gs] of Object.entries(FACTS)) for (const g of gs) if (!done.has(`${id}|${g.h}`)) console.log('read by eye:', id, '|', g.h)
const total = Object.values(FACTS).flat()
console.log(bad.length ? `${bad.length} problems\n${bad.slice(0, 40).join('\n')}` : `${total.length} lists, ${total.reduce((n, g) => n + g.rows.length, 0)} facts in ${Object.keys(FACTS).length} lessons: ${done.size} lists worked out again, ${sums} sums in the text checked, ${pyqs} PYQ links, all ok`)
process.exit(bad.length ? 1 : 0)
