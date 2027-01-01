import { createContext, Fragment, useContext } from 'react'
import { DIR, ladder, longDivision, walk, markUp, statementsIn } from './paperMath.js'
import './paper.css'

// A student's rough sheet: the working for a question the way it would be written with a pen in the exam.
// `work` is a list of blocks, top to bottom:
//   'text' or ['text', 'margin note']   a written line
//   { ans: 'text' }                     the final answer, ringed
//   { row: [work, work] }               pieces of working side by side
//   { factor: 360 } { lcm: [6, 8] } { hcf: [48, 60] }   division ladder (computed)
//   { div: [999, 13] }                  long division (computed)
//   { path: [['N', 12, '12 km'], …], join: '5 km', start, via: [], end }   direction sketch, start to end (computed)
//   { tree: { nodes: { P: [col, row, 'm' | 'f' | '?'] }, couples: [['P', 'S']], kids: [['P', ['Q', 'R']]] } }
//   { grid: [[…]], cap: '…' }           a small hand-ruled table
//   { col: ['  ABC', '+ DEF', '1111'], carry: '11 ' }   column sum (a line above the last row)
//   { slots: ['3', '2'], under: ['1st', '2nd'] }        boxes in a row: seats, places, number of ways
//   { clock: [4, 25] }                  clock face (hands computed)
//   { venn: { names: ['Tea', 'Coffee'], n: [60, 15, 45], out: '10' } }   two overlapping groups: only first, both, only second
//   { mark: [['phrase', 'note'], …], text }   the printed passage with phrases underlined (text: own passage; else the question's)
//   { judge: { a: '✗ why', b: '✓ why' }, items }   options or statements struck out or ticked, with the reason
//   { draw: { w, h, lines: [[x1, y1, x2, y2]], dash: [[…]], circles: [[x, y, r]], text: [[x, y, 'label']] } }   any other sketch
// Inside text: ~~cancelled~~  ((ringed))  __underlined__  {a/b} fraction; ✓ and ✗ are coloured; ² ³ ⁿ become raised.

if (typeof document !== 'undefined' && !document.getElementById('paper-font')) {
  const l = document.createElement('link')
  l.id = 'paper-font'
  l.rel = 'stylesheet'
  l.href = 'https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap'
  document.head.appendChild(l)
}

// The reasons are handwritten too: under each line on an English sheet, beside it on a Hindi one (<Paper hi>), where the fixed words in the figures are Hindi.
const Hindi = createContext(false)

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐ⁺⁻'
const PLAIN = '0123456789nm+−'
const TOKEN = /(~~.+?~~|\(\(.+?\)\)|__.+?__|\{[^{}/]+\/[^{}/]+\}|[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐ⁺⁻]+|[✓✗])/
export function Ink({ t }) {
  // a danda straight after a number or a Latin letter looks like a 1 or an I in this hand, so keep them apart
  return String(t).replace(/([\dA-Za-z][)%]?)।/g, '$1\u00a0।').split(TOKEN).map((s, i) => {
    if (!s) return null
    if (i % 2 === 0) return <Fragment key={i}>{s}</Fragment>
    if (s.startsWith('~~')) return <s key={i}>{s.slice(2, -2)}</s>
    if (s.startsWith('((')) return <span key={i} className="pp__ring"><Ink t={s.slice(2, -2)} /></span>
    if (s.startsWith('__')) return <u key={i}><Ink t={s.slice(2, -2)} /></u>
    if (s.startsWith('{')) {
      const [a, b] = s.slice(1, -1).split('/')
      return <span key={i} className="pp__frac"><span><Ink t={a} /></span><span className="pp__sr"> over </span><span><Ink t={b} /></span></span>
    }
    if (s === '✓' || s === '✗') return <b key={i} className={s === '✓' ? 'pp__yes' : 'pp__no'}>{s}</b>
    return <sup key={i}>{[...s].map((c) => PLAIN[SUP.indexOf(c)]).join('')}</sup>
  })
}

function Ladder({ kind, nums }) {
  const hi = useContext(Hindi)
  const l = ladder(kind, nums)
  const cap = kind === 'factor' ? null : `${hi ? { lcm: 'ल.स.प.', hcf: 'म.स.प.' }[kind] : kind.toUpperCase()} = ${l.primes.join(' × ')}${l.primes.length > 1 ? ` = ${l.value}` : ''}`
  return (
    <div className="pp__fig">
      <table className="pp__ladder">
        <tbody>
          {l.rows.map(([p, row], i) => <tr key={i}><th scope="row">{p}</th>{row.map((n, j) => <td key={j}>{n}</td>)}</tr>)}
          <tr className="pp__last"><th />{l.last.map((n, j) => <td key={j}>{n}</td>)}</tr>
        </tbody>
      </table>
      {cap && <p>{cap}</p>}
    </div>
  )
}

function LongDivision({ n, d }) {
  const hi = useContext(Hindi)
  const { q, r, rows } = longDivision(n, d)
  const D = String(d), N = String(n)
  const at = (end, len) => ({ gridColumn: `${D.length + 2 + end - len + 1} / span ${len}` })
  const digits = (s) => [...s].map((c, i) => <i key={i}>{c}</i>)
  return (
    <div className="pp__fig pp__div" role="img" aria-label={hi ? `${n} ÷ ${d}: भागफल ${q}, शेषफल ${r}` : `${n} divided by ${d} is ${q}, remainder ${r}`}
      style={{ gridTemplateColumns: `repeat(${D.length + 1 + N.length}, 13px) auto` }}>
      <span style={{ gridColumn: `1 / span ${D.length}` }}>{digits(D)}</span>
      <span className="pp__bar">)</span>
      <span style={at(N.length - 1, N.length)}>{digits(N)}</span>
      <span className="pp__q">( {q}</span>
      {rows.map((x, i) => (
        <Fragment key={i}>
          <span className={`pp__step${x.line ? ' pp__step--line' : ''}`} style={{ ...at(x.end, x.text.length), gridRow: i + 2 }}>
            {x.line && <em>−</em>}{digits(x.text)}
          </span>
          {i === rows.length - 1 && <span className="pp__rem" style={{ gridRow: i + 2 }}>← {hi ? 'शेषफल' : 'remainder'}</span>}
        </Fragment>
      ))}
    </div>
  )
}

// a line drawn by hand: a very slight bend
const stroke = ([x1, y1], [x2, y2], k = 1) => {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) / 2 - (dy / len) * 1.8 * k).toFixed(1)} ${((y1 + y2) / 2 + (dx / len) * 1.8 * k).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

function PathSketch({ path, join, start, end, via = [], joinOff = [0, 0] }) {
  const hi = useContext(Hindi)
  start ??= hi ? 'आरंभ' : 'Start'
  end ??= hi ? 'अंत' : 'End'
  const { pts } = walk(path)
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
  const k = Math.min(210 / (w || 1), 150 / (h || 1))
  const PX = 58, PY = 30
  // a move straight back along the last one is drawn a little to the side, so both can be seen
  let side = [0, 0]
  const at = (p) => [PX + (p[0] - Math.min(...xs)) * k + side[0], PY + (Math.max(...ys) - p[1]) * k + side[1]]
  const turnsBack = (i) => path[i - 1] && path[i] && [0, 1].every((c) => Math.abs(DIR[path[i][0]][c] + DIR[path[i - 1][0]][c]) < 0.01)
  const segs = path.map(([d, , label], i) => {
    const back = turnsBack(i), ahead = turnsBack(i + 1)
    if (back) side = [side[0] + Math.abs(DIR[d][1]) * 12, side[1] + Math.abs(DIR[d][0]) * 12]
    const a = at(pts[i]), b = at(pts[i + 1])
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
    const tip = [-0.45, 0.45].map((t) => `M${b[0]} ${b[1]} L${b[0] - 9 * Math.cos(ang + t)} ${b[1] - 9 * Math.sin(ang + t)}`).join(' ')
    const flat = Math.abs(b[1] - a[1]) < Math.abs(b[0] - a[0]) * 0.4
    // keep each length on the outer side of the drawing, or away from a line close by
    const near = path.some((_, j) => j !== i && !flat && pts[j][0] === pts[j + 1][0] && pts[j][0] > pts[i][0] && (pts[j][0] - pts[i][0]) * k < 40)
    const left = !flat && !back && (ahead || near || (w > 0 && a[0] - side[0] <= PX + 1 && pts[i][0] === pts[i + 1][0]))
    const under = flat && (back || (h > 0 && pts[i][1] === pts[i + 1][1] && pts[i][1] === Math.min(...ys)))
    return { a, b, tip, label, flat, lx: (a[0] + b[0]) / 2 + (flat ? 0 : left ? -7 : 7), ly: (a[1] + b[1]) / 2 + (flat ? (under ? 19 : -7) : 5), anchor: flat ? 'middle' : left ? 'end' : 'start', k: i % 2 ? -1 : 1 }
  })
  const s = segs[0].a, e = segs.at(-1).b
  const W = w * k + PX * 2 + side[0] + (segs.at(-1).flat && end ? 26 : 0), H = h * k + PY * 2 + side[1]
  return (
    <svg className="pp__fig pp__svg" viewBox={`0 0 ${W} ${H}`} style={{ width: W }} role="img"
      aria-label={`Sketch: ${path.map(([d, , l]) => `${d} ${l}`).join(', ')}${join ? `; start to end ${join}` : ''}`}>
      <g className="pp__compass" transform={`translate(${W - 16} 22)`}><path d="M0 12 V-4 M-4 1 L0 -5 L4 1" /><text y="-8" textAnchor="middle">N</text></g>
      {join && <path className="pp__dash" d={stroke(s, e)} />}
      {segs.map((g, i) => (
        <g key={i}><path d={stroke(g.a, g.b, g.k)} /><path d={g.tip} /><text x={g.lx} y={g.ly} textAnchor={g.anchor}>{g.label}</text></g>
      ))}
      {join && <text className="pp__join" x={(s[0] + e[0]) / 2 + joinOff[0]} y={(s[1] + e[1]) / 2 + joinOff[1] + (Math.abs(s[1] - e[1]) < 14 ? 20 : 5)} textAnchor="middle">{join}</text>}
      {via.map((n, i) => <text key={n} x={segs[i].b[0] + 9} y={segs[i].b[1] - 8} className="pp__name">{n}</text>)}
      <circle cx={s[0]} cy={s[1]} r="4" className="pp__dot" />
      <text x={s[0]} y={s[1] + (segs[0].b[1] > s[1] + 5 ? -9 : 19)} textAnchor="middle" className="pp__name">{start}</text>
      {segs.at(-1).flat
        ? <text x={e[0] + (e[0] > segs.at(-1).a[0] ? 8 : -8)} y={e[1] + 5} textAnchor={e[0] > segs.at(-1).a[0] ? 'start' : 'end'} className="pp__name">{end}</text>
        : <text x={e[0]} y={e[1] + (segs.at(-1).a[1] < e[1] - 5 ? 18 : -9)} textAnchor="middle" className="pp__name">{end}</text>}
    </svg>
  )
}

function Tree({ nodes, couples = [], kids = [] }) {
  const CX = 74, CY = 74
  const pos = (n) => [34 + nodes[n][0] * CX, 26 + nodes[n][1] * CY]
  const W = Math.max(...Object.keys(nodes).map((n) => pos(n)[0])) + 34
  const H = Math.max(...Object.keys(nodes).map((n) => pos(n)[1])) + 26
  // the line down to the children starts from the middle of the couple, or from the lone parent
  const from = (p) => {
    const c = couples.find((x) => x.includes(p))
    if (!c) return [pos(p)[0], pos(p)[1] + 16]
    const [a, b] = c.map(pos)
    return [(a[0] + b[0]) / 2, a[1] + 2]
  }
  return (
    <svg className="pp__fig pp__svg" viewBox={`0 0 ${W} ${H}`} style={{ width: W }} role="img"
      aria-label={`Family tree. ${couples.map((c) => c.join(' and ') + ' are married').join('. ')}. ${kids.map(([p, k]) => `Children of ${p}: ${k.join(', ')}`).join('. ')}`}>
      {couples.map(([a, b]) => {
        const [p, q] = [pos(a), pos(b)].sort((m, n) => m[0] - n[0])
        return <path key={a + b} d={`${stroke([p[0] + 16, p[1] - 2], [q[0] - 16, q[1] - 2])} ${stroke([p[0] + 16, p[1] + 3], [q[0] - 16, q[1] + 3], -1)}`} />
      })}
      {kids.map(([p, list]) => {
        const f = from(p), ks = list.map(pos), mid = ks[0][1] - 30
        const L = Math.min(f[0], ...ks.map((c) => c[0])), R = Math.max(f[0], ...ks.map((c) => c[0]))
        return <path key={p} d={`${stroke(f, [f[0], mid])} ${L < R ? stroke([L, mid], [R, mid]) : ''} ${ks.map((c) => stroke([c[0], mid], [c[0], c[1] - 16])).join(' ')}`} />
      })}
      {Object.entries(nodes).map(([n, [, , g]]) => {
        const [x, y] = pos(n)
        return (
          <g key={n}>
            {g === 'm' ? <rect x={x - 15} y={y - 15} width="30" height="30" rx="2" /> : <circle cx={x} cy={y} r="16" className={g === '?' ? 'pp__unk' : ''} />}
            <text x={x} y={y + 6} textAnchor="middle" className="pp__name">{n}</text>
          </g>
        )
      })}
    </svg>
  )
}

const Svg = ({ w, h, label, children }) => (
  <svg className="pp__fig pp__svg" viewBox={`0 0 ${w} ${h}`} style={{ width: w }} role="img" aria-label={label}>{children}</svg>
)
const T = ({ x, y, children, ...p }) => <text x={x} y={y} textAnchor="middle" {...p}>{children}</text>

function Clock({ h, m }) {
  const C = 72, R = 58
  const at = (deg, r) => [C + r * Math.sin((deg * Math.PI) / 180), C - r * Math.cos((deg * Math.PI) / 180)]
  return (
    <Svg w={C * 2} h={C * 2} label={`Clock at ${h}:${String(m).padStart(2, '0')}`}>
      <circle cx={C} cy={C} r={R + 8} />
      {[...Array(12)].map((_, i) => { const [x, y] = at((i + 1) * 30, R - 4); return <T key={i} x={x} y={y + 5} style={{ fontSize: 13 }}>{i + 1}</T> })}
      <path d={stroke([C, C], at((h % 12) * 30 + m / 2, 28))} style={{ strokeWidth: 4 }} />
      <path d={stroke([C, C], at(m * 6, 44))} style={{ stroke: 'var(--red)' }} />
      <circle cx={C} cy={C} r="3" className="pp__dot" />
    </Svg>
  )
}

function Venn({ names, n, out }) {
  return (
    <Svg w={250} h={150} label={`${names[0]} only ${n[0]}, both ${n[1]}, ${names[1]} only ${n[2]}${out ? `, neither ${out}` : ''}`}>
      {out && <path d="M4 6 L246 4 L247 146 L5 147 Z" />}
      <circle cx="94" cy="84" r="50" /><circle cx="156" cy="84" r="50" />
      <T x={72} y={24} className="pp__name">{names[0]}</T><T x={178} y={24} className="pp__name">{names[1]}</T>
      <T x={72} y={90}>{n[0]}</T><T x={125} y={90} className="pp__join">{n[1]}</T><T x={178} y={90}>{n[2]}</T>
      {out && <T x={230} y={138}>{out}</T>}
    </Svg>
  )
}

function Draw({ w, h, lines = [], dash = [], circles = [], text = [], label = 'Rough sketch' }) {
  const seg = ([a, b, c, d]) => stroke([a, b], [c, d])
  return (
    <Svg w={w} h={h} label={label}>
      {circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
      {lines.map((l, i) => <path key={i} d={seg(l)} />)}
      {dash.map((l, i) => <path key={i} d={seg(l)} className="pp__dash" />)}
      {text.map(([x, y, t], i) => <T key={i} x={x} y={y}>{t}</T>)}
    </Svg>
  )
}

function Column({ rows, carry }) {
  const w = Math.max(...rows.map((x) => x.length))
  const cells = (t) => [...t.padStart(w)].map((c, i) => <td key={i}>{c}</td>)
  return (
    <table className="pp__fig pp__col"><tbody>
      {carry && <tr className="pp__carry">{cells(carry)}</tr>}
      {rows.map((x, i) => <tr key={i} className={i === rows.length - 1 ? 'pp__total' : ''}>{cells(x)}</tr>)}
    </tbody></table>
  )
}

// the printed passage with key phrases underlined by hand, and what each one tells you
function Marked({ text, marks }) {
  const parts = markUp(text, marks)
  if (!parts) return null
  return (
    <div className="pp__fig">
      <p className="pp__print">{parts.map((x, i) => (x.k ? <Fragment key={i}><mark>{x.t}</mark><i>{x.k}</i></Fragment> : <Fragment key={i}>{x.t}</Fragment>))}</p>
      <ol className="pp__marks">{parts.filter((x) => x.k).map((x) => <li key={x.k}><i>{x.k}</i><span><Ink t={x.note} /></span></li>)}</ol>
    </div>
  )
}

// options or statements judged one by one: wrong ones struck out, each with its reason
function Judge({ verdicts, items }) {
  return (
    <ul className="pp__fig pp__judge">
      {Object.entries(verdicts).map(([k, why]) => {
        const no = why.startsWith('✗')
        return (
          <li key={k}>
            <p className="pp__print"><b>{/^[a-d]$/.test(k) ? `(${k})` : `${k}.`}</b> {no ? <s>{items[k]}</s> : items[k]}</p>
            <p><Ink t={why} /></p>
          </li>
        )
      })}
    </ul>
  )
}

function Block({ b, q }) {
  if (typeof b === 'string') return <p className="pp__l"><Ink t={b} /></p>
  if (Array.isArray(b)) return <p className="pp__l"><span><Ink t={b[0]} /></span><span className="pp__n"><Ink t={b[1]} /></span></p>
  if (b.ans) return <p className="pp__l pp__a">∴ <span className="pp__ring"><Ink t={b.ans} /></span></p>
  if (b.row) return <div className="pp__row">{b.row.map((w, i) => <div key={i}>{w.map((x, j) => <Block key={j} b={x} q={q} />)}</div>)}</div>
  if (b.factor) return <Ladder kind="factor" nums={[b.factor]} />
  if (b.lcm) return <Ladder kind="lcm" nums={b.lcm} />
  if (b.hcf) return <Ladder kind="hcf" nums={b.hcf} />
  if (b.div) return <LongDivision n={b.div[0]} d={b.div[1]} />
  if (b.path) return <PathSketch {...b} />
  if (b.tree) return <Tree {...b.tree} />
  if (b.mark) return <Marked text={b.text || q.passage} marks={b.mark} />
  if (b.judge) return <Judge verdicts={b.judge} items={b.items || (b.judge.a ? Object.fromEntries(q.options.map((o, i) => ['abcd'[i], o])) : statementsIn(q.stem))} />
  if (b.clock) return <Clock h={b.clock[0]} m={b.clock[1]} />
  if (b.venn) return <Venn {...b.venn} />
  if (b.draw) return <Draw {...b.draw} />
  if (b.col) return <Column rows={b.col} carry={b.carry} />
  if (b.slots) {
    return (
      <div className="pp__fig pp__slots">
        {b.slots.map((c, i) => <span key={i}><b><Ink t={c} /></b>{b.under && <small><Ink t={b.under[i]} /></small>}</span>)}
      </div>
    )
  }
  if (b.grid) {
    return (
      <div className="pp__fig">
        <table className={`pp__grid${b.grid[0].length > 5 ? ' pp__grid--wide' : ''}`}><tbody>{b.grid.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Ink t={c} /></td>)}</tr>)}</tbody></table>
        {b.cap && <p>{b.cap}</p>}
      </div>
    )
  }
  return null
}

// q: the question a reading sheet marks up: { stem, options, passage (its text) }
// why a line is written: a sentence, or a list of sentences and [part of the working, sentence]
function Why({ of }) {
  if (!of) return null
  return [].concat(typeof of === 'string' ? [of] : of).map((w, i) => (
    <p key={i}>{typeof w === 'string' ? <Ink t={w} /> : <><b><Ink t={w[0]} /></b> <Ink t={w[1]} /></>}</p>
  ))
}

// work: the lines. hi: a Hindi sheet. why: one reason per line (else the line’s own note, or `why` on a figure)
// see, check, tip: the first thought above the lines, then a check and the rule worth remembering below them
export default function Paper({ hi, ...sheet }) {
  return <Hindi.Provider value={Boolean(hi)}><Sheet hi={hi} {...sheet} /></Hindi.Provider>
}

function Said({ label, children }) {
  return <li className="pp__wide pp__first"><div><p><u>{label}</u>: <Ink t={children} /></p></div></li>
}

function Sheet({ hi, work, small, q, why, see, check, tip }) {
  const kind = `${small ? ' pp--sm' : ''}${hi ? ' pp--hi' : ''}`
  if (!why) return <div className={`pp${kind}`} lang={hi ? 'hi' : undefined}>{work.map((b, i) => <Block key={i} b={b} q={q} />)}</div>
  return (
    <ol className={`pp pp--why${kind}`} lang={hi ? 'hi' : undefined}>
      {see && <Said label={hi ? 'पहले सोचें' : 'Think first'}>{see}</Said>}
      {work.map((b, i) => {
        const note = why[i] || b.why || (Array.isArray(b) && b[1])
        return (
          <li key={i} className={b.row || b.mark || b.judge || b.grid?.[0].length > 5 ? 'pp__wide' : undefined}>
            <div><Block b={Array.isArray(b) ? b[0] : b} q={q} /></div>
            {note && <div className="pp__why"><Why of={note} /></div>}
          </li>
        )
      })}
      {check && <Said label={hi ? 'जाँच' : 'Check'}>{check}</Said>}
      {tip && <Said label={hi ? 'याद रखें' : 'Remember'}>{tip}</Said>}
    </ol>
  )
}
