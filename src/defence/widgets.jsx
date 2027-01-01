import { useMedia } from '../useMedia.js'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { EXERCISES, NUMBERS, RANKS, REGIMES, THEMES, TIMELINE } from './content.js'
import { PyqCard, Rich, sectionTitle, usePyqs } from './shared.jsx'

import { AdLayers, ArmyLadder, MissilePaths, RadarStealth, ShipSizes, SubDive, Theatres, WhoRuns } from './explainers.jsx'

const RangeMap = lazy(() => import('./RangeMap.jsx'))

export function Widget({ name }) {
  switch (name) {
    case 'who-runs': return <WhoRuns />
    case 'army-ladder': return <ArmyLadder />
    case 'theatres': return <Theatres />
    case 'missile-paths': return <MissilePaths />
    case 'radar-stealth': return <RadarStealth />
    case 'sub-dive': return <SubDive />
    case 'ad-layers': return <AdLayers />
    case 'ship-sizes': return <ShipSizes />
    case 'ranks': return <Ranks />
    case 'exercises': return <Exercises />
    case 'regimes': return <Regimes />
    case 'timeline': return <Timeline />
    case 'numbers': return <Numbers />
    case 'pyqchart': return <PyqChart />
    case 'pyqlist': return <PyqList />
    case 'rangemap': return <WhenVisible h={460}><Suspense fallback={<div className="dfn-loading">Loading the map…</div>}><RangeMap /></Suspense></WhenVisible>
    default: return null
  }
}

/* ---------------------------------------------------------------- helpers */

// mounts heavy children only once they come near the screen
function WhenVisible({ h, children }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} style={{ minHeight: on ? undefined : h }}>{on ? children : <div className="dfn-loading" style={{ height: h }} />}</div>
}

function Tabs({ value, set, items, label }) {
  return (
    <div className="dfn-tabs" role="tablist" aria-label={label}>
      {items.map(([k, v]) => (
        <button key={k} type="button" role="tab" aria-selected={value === k} className={value === k ? 'is-on' : ''} onClick={() => set(k)}>{v}</button>
      ))}
    </div>
  )
}

function Frame({ title, children, foot, tools }) {
  return (
    <figure className="dfn-widget">
      <div className="dfn-widget__top"><figcaption>{title}</figcaption>{tools}</div>
      {children}
      {foot && <p className="dfn-widget__foot"><Rich text={foot} /></p>}
    </figure>
  )
}


/* ---------------------------------------------------------------- 8. ranks */

function Ranks() {
  const [quiz, setQuiz] = useState(false)
  const [shown, setShown] = useState(() => new Set())
  const flip = (k) => setShown((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })
  return (
    <Frame title="Equivalent ranks in the three services"
      tools={<button type="button" className={`dfn-play${quiz ? ' is-on' : ''}`} onClick={() => { setQuiz((q) => !q); setShown(new Set()) }}>{quiz ? 'Show all' : 'Test me'}</button>}
      foot="Same row = same rank. **Five-star ranks** are honorary and for life: Field Marshal (Sam Manekshaw 1973, K M Cariappa 1986), Marshal of the IAF (Arjan Singh, 2002); no Admiral of the Fleet has been appointed.">
      <div className="dfn-table__scroll">
        <table className="dfn-ranks">
          <thead><tr><th>Army</th><th>Navy</th><th>Air Force</th></tr></thead>
          <tbody>
            {RANKS.map((r, i) => (
              <tr key={i} className={i === 0 ? 'is-five' : ''}>
                {r.map((c, j) => {
                  const k = `${i}-${j}`
                  const hide = quiz && j > 0 && !shown.has(k)
                  return <td key={j}>{hide ? <button type="button" className="dfn-ranks__hide" onClick={() => flip(k)}>?</button> : c}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 9. exercises */

function Exercises() {
  const [svc, setSvc] = useState('All')
  const [q, setQ] = useState('')
  const services = ['All', 'Army', 'Navy', 'Air Force', 'Tri-service', 'Special forces']
  const rows = EXERCISES.filter(([n, p, s]) => (svc === 'All' || s.includes(svc)) && (!q || `${n} ${p}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <Frame title={`${EXERCISES.length} exercises to know`} tools={<input className="dfn-search" type="search" placeholder="Country or exercise…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search exercises" />}>
      <Tabs value={svc} set={setSvc} label="Service" items={services.map((s) => [s, s])} />
      <div className="dfn-table__scroll dfn-ex">
        <table>
          <thead><tr><th>Exercise</th><th>With</th><th>Service</th><th>Note</th></tr></thead>
          <tbody>{rows.map(([n, p, s, note]) => <tr key={n + p}><td><b>{n}</b></td><td>{p}</td><td><span className={`dfn-svc dfn-svc--${s.split(' ')[0].split('/')[0].toLowerCase().replace('-', '')}`}>{s}</span></td><td><Rich text={note || ''} /></td></tr>)}</tbody>
        </table>
        {rows.length === 0 && <p className="dfn-note">No exercise matches.</p>}
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 10. regimes */

function Regimes() {
  const [f, setF] = useState('all')
  const rows = REGIMES.filter((r) => f === 'all' || (f === 'yes' ? r[3].startsWith('Yes') : r[3] === 'No'))
  return (
    <Frame title="Treaties and regimes: is India in?" tools={<Tabs value={f} set={setF} label="Membership" items={[['all', 'All'], ['yes', 'India is in'], ['no', 'India is out']]} />}
      foot="India joined **three of the four** export-control regimes in quick succession: **MTCR (2016), Wassenaar (2017), Australia Group (2018)**. The fourth, the **NSG**, is blocked by China.">
      <div className="dfn-table__scroll">
        <table className="dfn-regimes">
          <thead><tr><th>Treaty / group</th><th>Since</th><th>Covers</th><th>India</th><th>Remember</th></tr></thead>
          <tbody>{rows.map(([n, y, c, india, note]) => (
            <tr key={n}><td><b>{n}</b></td><td>{y}</td><td><Rich text={c} /></td><td><span className={`dfn-pill ${india.startsWith('Yes') ? 'is-yes' : india === 'No' ? 'is-no' : ''}`}>{india}</span></td><td><Rich text={note || ''} /></td></tr>
          ))}</tbody>
        </table>
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 11. timeline */

function Timeline() {
  const areas = ['All', ...Array.from(new Set(TIMELINE.map((x) => x[1])))]
  const [a, setA] = useState('All')
  const [star, setStar] = useState(false)
  const rows = TIMELINE.filter(([, ar, , s]) => (a === 'All' || ar === a) && (!star || s))
  const years = Array.from(new Set(rows.map(([d]) => d.slice(-4)))).sort((x, y) => y - x)
  return (
    <Frame title="Defence current affairs, 2024–2026" tools={<button type="button" className={`dfn-play${star ? ' is-on' : ''}`} onClick={() => setStar((s) => !s)}>★ Most likely only</button>}>
      <Tabs value={a} set={setA} label="Area" items={areas.map((x) => [x, x])} />
      <div className="dfn-tl">
        {years.map((y) => (
          <div key={y} className="dfn-tl__year">
            <h4>{y}</h4>
            <ol>
              {rows.filter(([d]) => d.endsWith(y)).reverse().map(([d, ar, text, s]) => (
                <li key={d + text}><time>{d.replace(` ${y}`, '')}</time><span className="dfn-tl__area">{ar}</span><p>{s && <b className="dfn-star" title="Likely in Prelims">★</b>}<Rich text={text} /></p></li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 12. numbers */

function Numbers() {
  return (
    <div className="dfn-numbers">
      {NUMBERS.map((n) => <div key={n.k} className="dfn-number"><b>{n.v}</b><span>{n.k}</span>{n.s && <small>{n.s}</small>}</div>)}
    </div>
  )
}

/* ---------------------------------------------------------------- 13. PYQ chart */

function PyqChart() {
  const { list } = usePyqs()
  const [hover, setHover] = useState(null)
  if (!list.length) return <div className="dfn-loading" style={{ height: 240 }} />
  const years = []
  for (let y = 2011; y <= 2026; y++) years.push(y)
  const by = (y) => list.filter((q) => q.year === y)
  const before = list.filter((q) => q.year < 2011)
  const cols = [['≤2010', before], ...years.map((y) => [String(y), by(y)])]
  const max = Math.max(...cols.map(([, qs]) => qs.length))
  const counts = Object.keys(THEMES).map((k) => [k, list.filter((q) => q.theme === k).length]).sort((a, b) => b[1] - a[1])
  const W = 680, H = 210, bw = W / cols.length
  return (
    <Frame title={`${list.length} defence and security questions in CSE Prelims, by year`} foot="**2024 (seven) and 2026 (six)** are the peak years, with 2018's burst of arms-control questions behind them. Arms control used to dominate; since 2023 the questions are mostly about **hardware, concepts and the military's structure**.">
      <div className="dfn-svgwrap">
        <svg viewBox={`0 0 ${W} ${H + 24}`} className="dfn-chart" onMouseLeave={() => setHover(null)}>
          {[0, 2, 4, 6].map((v) => <g key={v}><line x1="0" x2={W} y1={H - (v / max) * (H - 14)} y2={H - (v / max) * (H - 14)} className="dfn-chart__grid" /><text x="2" y={H - (v / max) * (H - 14) - 3} className="dfn-svg-label dfn-svg-label--soft">{v}</text></g>)}
          {cols.map(([label, qs], i) => {
            let y = H
            const order = Object.keys(THEMES)
            return (
              <g key={label} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${label}: ${qs.length} questions`}>
                <rect x={i * bw} y="0" width={bw} height={H} className="dfn-chart__hit" />
                {order.map((k) => {
                  const n = qs.filter((q) => q.theme === k).length
                  if (!n) return null
                  const h = (n / max) * (H - 14)
                  y -= h
                  return <rect key={k} x={i * bw + bw * 0.18} y={y} width={bw * 0.64} height={Math.max(h - 1.5, 1)} rx="2" fill={THEMES[k].color} opacity={hover === null || hover === i ? 1 : 0.35} />
                })}
                <text x={i * bw + bw / 2} y={H + 16} textAnchor="middle" className="dfn-svg-label">{label === '≤2010' ? '≤10' : `’${label.slice(2)}`}</text>
              </g>
            )
          })}
        </svg>
      </div>
      {hover !== null && <p className="dfn-note"><b>{cols[hover][0]}</b>: {cols[hover][1].length ? cols[hover][1].map((q) => THEMES[q.theme].label).join(', ') : 'none'}</p>}
      <div className="dfn-legend">
        {counts.map(([k, n]) => <span key={k}><i style={{ background: THEMES[k].color }} />{THEMES[k].label} <b>{n}</b></span>)}
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 14. PYQ list */

const STEP = 6
function PyqList() {
  const { list } = usePyqs()
  const [theme, setTheme] = useState('all')
  const phone = useMedia('(max-width: 760px)')
  const [shown, setShown] = useState(STEP) // phones: a few at a time
  const all = list.filter((q) => theme === 'all' || q.theme === theme)
  const rows = phone ? all.slice(0, shown) : all
  if (!list.length) return <div className="dfn-loading" style={{ height: 200 }} />
  return (
    <div className="dfn-pyqlist">
      <Tabs value={theme} set={(k) => { setTheme(k); setShown(STEP) }} label="Theme" items={[['all', `All ${list.length}`], ...Object.entries(THEMES).map(([k, v]) => [k, `${v.label} ${list.filter((q) => q.theme === k).length}`])]} />
      {rows.map((q) => <div key={q.id} className="dfn-pyqlist__item"><span className="dfn-pyqlist__tag" style={{ '--c': THEMES[q.theme].color }}>{sectionTitle(q.section)}</span><PyqCard q={q} compact /></div>)}
      {rows.length < all.length && <button type="button" className="btn" onClick={() => setShown(shown + STEP)}>Show more questions ({all.length - rows.length} left)</button>}
    </div>
  )
}
