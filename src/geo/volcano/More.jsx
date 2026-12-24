import { useState } from 'react'
import { Pyqs } from '../../essentials-parts.jsx'
import Recall from '../Recall.jsx'
import { CHECK, FAMOUS, INDIA, NOTES, PLACES, PYQ, SHAPES, TRAPS } from './content.js'

// What comes after the 3D story: the four shapes, where volcanoes are, India, traps, a check and the PYQs.
const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))

const OUTLINE = {
  shield: 'M0 170C70 160 120 128 176 112Q200 118 224 112C280 128 330 160 400 170V200H0Z',
  strato: 'M40 170C110 158 158 90 184 28Q200 40 216 28C242 90 290 158 360 170V200H40Z',
  cinder: 'M120 170C140 160 170 118 186 92Q200 106 214 92C230 118 260 160 280 170V200H120Z',
  caldera: 'M20 170C70 158 104 118 126 84C134 112 146 132 162 136H238C254 132 266 112 274 84C296 118 330 158 380 170V200H20Z',
}
function Shape({ id }) {
  const pipe = { shield: 116, strato: 36, cinder: 100, caldera: 150 }[id]
  return (
    <svg viewBox="0 0 400 200" role="img" aria-label={`Cut view of a ${id} volcano`}>
      <defs>
        <pattern id={`g-r-${id}`} width="150" height="150" patternUnits="userSpaceOnUse"><image href="/geo/common/rock-dark.webp" width="150" height="150" /></pattern>
        <pattern id={`g-s-${id}`} width="150" height="150" patternUnits="userSpaceOnUse"><image href="/geo/common/rock-red.webp" width="150" height="150" /></pattern>
        <linearGradient id={`g-l-${id}`} x1="0" x2="1" y2=".25"><stop stopColor="#ffd9a0" stopOpacity=".42" /><stop offset=".48" stopColor="#ffd9a0" stopOpacity="0" /><stop offset=".53" stopOpacity=".12" /><stop offset="1" stopOpacity=".72" /></linearGradient>
        <linearGradient id={`g-h-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffd34d" /><stop offset=".5" stopColor="#ff7a1c" /><stop offset="1" stopColor="#d92b08" /></linearGradient>
        <filter id={`g-b-${id}`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      {id === 'strato' && <g opacity=".85" filter={`url(#g-b-${id})`}><circle cx="206" cy="6" r="22" fill="#b9b3b4" /><circle cx="180" cy="-4" r="24" fill="#8d8789" /><circle cx="228" cy="-6" r="22" fill="#d6d0ce" /></g>}
      <circle cx="200" cy={pipe} r="30" fill="#ff6a1c" opacity={id === 'caldera' ? 0 : .75} filter={`url(#g-b-${id})`} />
      <path d={OUTLINE[id]} fill={`url(#g-r-${id})`} />
      {id !== 'caldera' && [0.82, 0.64, 0.46].map((k) => <path key={k} d={OUTLINE[id]} transform={`translate(${200 * (1 - k)} ${176 * (1 - k)}) scale(${k})`} fill="none" stroke={id === 'strato' ? '#e0b98a' : '#0d0a0a'} strokeOpacity={id === 'strato' ? .5 : .45} strokeWidth="5" />)}
      <path d={OUTLINE[id]} fill={`url(#g-l-${id})`} />
      {id === 'caldera' && <><path d="M141 119H259Q251 134 238 137H162Q149 134 141 119Z" fill="#1487b8" /><path d="M141 119H259L256 124H144Z" fill="#7fdcf0" /></>}
      <rect y="168" width="400" height="32" fill={`url(#g-s-${id})`} /><rect y="168" width="400" height="3" fill="#3d6b27" />
      <path d={`M${id === 'shield' ? 193 : 195} ${pipe}h${id === 'shield' ? 14 : 10}V200h${id === 'shield' ? -14 : -10}z`} fill={`url(#g-h-${id})`} />
      {id === 'shield' && <path d="M200 114Q270 124 330 154M200 114Q130 124 76 153" stroke="#ff7a1c" strokeWidth="5" strokeLinecap="round" fill="none" />}
    </svg>
  )
}

function Plates({ id }) {
  return (
    <svg viewBox="0 0 400 210" role="img" aria-label={{ push: 'One plate sinks below another and a volcano forms above', pull: 'Two plates move apart and magma fills the gap', spot: 'A plate moves over a hot spot, leaving a line of volcanoes' }[id]}>
      <defs>
        <pattern id={`p-r-${id}`} width="170" height="170" patternUnits="userSpaceOnUse"><image href="/geo/common/rock-dark.webp" width="170" height="170" /></pattern>
        <pattern id={`p-s-${id}`} width="170" height="170" patternUnits="userSpaceOnUse"><image href="/geo/common/rock-sand.webp" width="170" height="170" /></pattern>
        <pattern id={`p-h-${id}`} width="170" height="170" patternUnits="userSpaceOnUse"><image href="/geo/common/rock-red.webp" width="170" height="170" /></pattern>
        <linearGradient id={`p-m-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5a1408" /><stop offset="1" stopColor="#c23a10" /></linearGradient>
        <linearGradient id={`p-w-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2cc1dc" /><stop offset="1" stopColor="#0a4e8c" /></linearGradient>
        <filter id={`p-b-${id}`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
        <marker id={`p-a-${id}`} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4.500" markerHeight="4.500" orient="auto"><path d="M0 0l8 4-8 4z" fill="#fff" /></marker>
      </defs>
      <rect y="90" width="400" height="120" fill={`url(#p-h-${id})`} /><rect y="90" width="400" height="120" fill={`url(#p-m-${id})`} opacity=".45" />
      {id === 'push' && <>
        <rect y="58" width="210" height="50" fill={`url(#p-w-${id})`} />
        <path d="M0 84H150C190 86 226 130 262 210H214C190 160 170 122 140 118H0Z" fill={`url(#p-r-${id})`} />
        <path d="M196 92C206 70 230 60 262 56L286 18Q292 24 298 18L324 56C350 54 380 52 400 52V122H232Q214 104 196 92Z" fill={`url(#p-s-${id})`} />
        <circle cx="268" cy="146" r="17" fill="#ffd04a" filter={`url(#p-b-${id})`} /><path d="M264 146Q284 104 290 22L295 22Q296 108 274 150Z" fill="#ff8a1f" />
        {['M40 101H112', 'M382 88H334'].map((d) => <path key={d} d={d} stroke="#fff" strokeWidth="4" markerEnd={`url(#p-a-${id})`} />)}
      </>}
      {id === 'pull' && <>
        <rect y="42" width="400" height="60" fill={`url(#p-w-${id})`} />
        <path d="M0 92H110Q160 84 186 60L194 74V130Q150 134 100 134H0Z" fill={`url(#p-r-${id})`} /><path d="M400 92H290Q240 84 214 60L206 74V130Q250 134 300 134H400Z" fill={`url(#p-r-${id})`} />
        <ellipse cx="200" cy="140" rx="36" ry="20" fill="#ffd04a" filter={`url(#p-b-${id})`} /><path d="M186 146Q198 110 194 70L200 60 206 70Q202 110 214 146Z" fill="#ff8a1f" />
        {['M140 112H72', 'M260 112H328'].map((d) => <path key={d} d={d} stroke="#fff" strokeWidth="4" markerEnd={`url(#p-a-${id})`} />)}
      </>}
      {id === 'spot' && <>
        <rect y="58" width="400" height="44" fill={`url(#p-w-${id})`} />
        <path d="M0 92H36Q62 86 76 78Q90 86 112 92H140Q168 78 186 62Q204 78 232 92H254Q284 60 300 26Q306 32 312 26Q330 60 360 92H400V128H0Z" fill={`url(#p-r-${id})`} />
        <ellipse cx="306" cy="150" rx="26" ry="28" fill="#ffd04a" filter={`url(#p-b-${id})`} /><path d="M282 210Q300 160 303 30H309Q312 160 330 210Z" fill="#ff8a1f" />
        <path d="M250 114H130" stroke="#fff" strokeWidth="4" markerEnd={`url(#p-a-${id})`} />
      </>}
    </svg>
  )
}

const BODIES = [['Batholith', 'The biggest. Deep, huge, mostly granite', 215, 292], ['Laccolith', 'Flat below, a dome on top', 500, 172], ['Lopolith', 'Like a saucer', 790, 246], ['Phacolith', 'A lens in folded rock', 690, 92], ['Sill', 'Flat, with the layers', 330, 140], ['Dyke', 'Stands up, cuts the layers', 95, 128]]
export function Bodies() {
  const [on, setOn] = useState(0)
  const hot = (i) => ({ fill: on === i ? 'url(#b-hot)' : 'url(#b-cool)', stroke: on === i ? '#ffd9a0' : '#0d0808', strokeWidth: on === i ? 3 : 1.5, onClick: () => setOn(i), style: { cursor: 'pointer' } })
  const L = [['M0 60Q90 46 180 58T360 56T560 50T640 84T740 50T900 60V420H0Z', 'sand', '#c9963c', .45], ['M0 100Q120 92 240 100T420 96T560 92T650 122T750 90T900 102V420H0Z', 'sand', '#d9c6a0', .35], ['M0 150H420Q500 112 590 150H900V420H0Z', 'red', '#a8431c', .5], ['M0 210H900V420H0Z', 'dark', '#5a4038', .35], ['M0 300H900V420H0Z', 'red', '#5a1408', .55]]
  return (
    <div className="geo-bodies">
      <svg viewBox="0 0 900 420" role="img" aria-label="Cut through the ground, showing six bodies of cooled magma">
        <defs>
          {['dark', 'red', 'sand'].map((k) => <pattern key={k} id={`b-${k}`} width="210" height="210" patternUnits="userSpaceOnUse"><image href={`/geo/common/rock-${k}.webp`} width="210" height="210" /></pattern>)}
          <linearGradient id="b-hot" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffb347" /><stop offset="1" stopColor="#e2430d" /></linearGradient>
          <linearGradient id="b-cool" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b9a7a4" /><stop offset="1" stopColor="#7d6a6c" /></linearGradient>
        </defs>
        {L.map(([d, k, c, o], i) => <g key={i}><path d={d} fill={`url(#b-${k})`} /><path d={d} fill={c} fillOpacity={o} stroke="#160b08" strokeOpacity=".6" strokeWidth="2.5" /></g>)}
        <path {...hot(0)} d="M40 420Q50 330 110 300T220 262T330 300Q400 330 410 420Z" />
        <path {...hot(1)} d="M425 204Q500 118 588 204Q540 209 512 208L509 420H497L494 208Q460 209 425 204Z" />
        <path {...hot(2)} d="M680 232Q790 312 890 230Q860 292 797 296L794 420H782L779 296Q712 290 680 232Z" />
        <path {...hot(3)} d="M590 76Q650 134 716 74Q680 110 650 108Q622 108 590 76Z" />
        <path {...hot(4)} d="M178 150Q300 142 408 152Q410 162 400 164Q290 156 180 164Z" />
        <path {...hot(5)} d="M112 300L84 84L96 82L128 294Z" />
        {BODIES.map(([n, , x, y], i) => <text key={n} x={x} y={y + (i === 4 ? 32 : i === 3 ? 40 : i === 5 ? 0 : 18)} dx={i === 5 ? 18 : 0} textAnchor={i === 5 ? 'start' : 'middle'} className={on === i ? 'is-on' : ''} onClick={() => setOn(i)}>{n}</text>)}
      </svg>
      <div className="geo-pick" role="group" aria-label="Bodies of cooled magma">{BODIES.map(([n, t], i) => <button key={n} type="button" aria-pressed={on === i} onClick={() => setOn(i)}><b>{n}</b>{t}</button>)}</div>
    </div>
  )
}

const spot = (lon, lat) => [(lon + 180) * 1000 / 360, (84 - lat) * 1000 / 360]
const RING = [[[168, -45], [178, -38], [180, -28]], [[-180, -28], [-174, -18]], [[168, -20], [160, -9], [148, -5], [135, -3], [127, 2], [127, 12], [124, 22], [132, 32], [142, 36], [146, 44], [157, 51], [165, 55], [180, 51]], [[-180, 51], [-165, 53], [-152, 58], [-138, 58], [-128, 49], [-124, 41], [-110, 23], [-98, 15], [-86, 11], [-81, 1], [-79, -10], [-72, -20], [-74, -35], [-76, -47]]]
function Famous() {
  const [on, setOn] = useState(0), [n, , , where, kind, note] = FAMOUS[on]
  return (
    <div className="geo-map">
      <svg viewBox="0 0 1000 440" role="group" aria-label="World map of famous volcanoes">
        <image href="/geo/common/land.svg" width="1000" height="440" />
        {RING.map((l) => <polyline key={l[0]} points={l.map((p) => spot(...p).map(Math.round).join()).join(' ')} fill="none" stroke="#ff7a2e" strokeOpacity=".5" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />)}
        <text x="52" y="222">Pacific Ring of Fire</text>
        {FAMOUS.map(([name, lon, lat], i) => { const [x, y] = spot(lon, lat); return <g key={name} transform={`translate(${x} ${y})`} onClick={() => setOn(i)} style={{ cursor: 'pointer' }}><circle r="13" fill="transparent" /><path d="M0 -8L8 6H-8Z" fill={on === i ? '#fff' : '#ff4b1f'} stroke="#1c0d0a" strokeWidth="1.5" transform={on === i ? 'scale(1.7)' : undefined} /></g> })}
      </svg>
      <p className="geo-found" aria-live="polite"><b>{n}</b><span>{where}{kind === 'Highest' || kind === 'Caldera' ? '' : ` · ${kind}`}</span>{note}</p>
      <div className="geo-names" role="group" aria-label="Volcanoes">{FAMOUS.map(([name], i) => <button key={name} type="button" aria-pressed={on === i} onClick={() => setOn(i)}>{name}</button>)}</div>
    </div>
  )
}

export const Table = ({ title, head, rows }) => (
  <div className="geo-table"><h3>{title}</h3><div><table><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} data-h={i ? head[i] : undefined}>{c}</td>)}</tr>)}</tbody></table></div></div>
)

export function Quiz({ items = CHECK }) {
  const [picks, setPicks] = useState({})
  const n = Object.keys(picks).length
  return (
    <ol className="geo-quiz">
      {items.map(([line, answer, why], i) => (
        <li key={line} aria-live="polite">
          <p>{line}</p>
          {picks[i] == null
            ? <div role="group" aria-label="True or false?">{[true, false].map((v) => <button key={String(v)} type="button" onClick={() => setPicks((p) => ({ ...p, [i]: v }))}>{v ? 'True' : 'False'}</button>)}</div>
            : <p className="geo-why"><b className={picks[i] === answer ? 'is-ok' : 'is-no'}>{picks[i] === answer ? 'Right.' : 'Not right.'} It is {String(answer)}.</b> {why}</p>}
        </li>
      ))}
      {n === items.length && <li className="geo-score"><b>{items.filter((c, i) => c[1] === picks[i]).length} of {n}</b><button type="button" onClick={() => setPicks({})}>Try again</button></li>}
    </ol>
  )
}

export default function More() {
  return (
    <div className="geo-more">
      <section>
        <h2>Four shapes to know</h2>
        <p className="geo-lead">The lava decides the shape. Runny lava spreads wide. Sticky lava piles up high.</p>
        <div className="geo-shapes">{SHAPES.map((s) => (
          <article key={s.id}><Shape id={s.id} /><h3>{s.name}</h3><p>{s.like}</p><dl><div><dt>Lava</dt><dd>{s.lava}</dd></div><div><dt>Eruption</dt><dd>{s.erupts}</dd></div><div><dt>Example</dt><dd>{s.eg}</dd></div></dl></article>
        ))}</div>
      </section>
      <section>
        <h2>Where volcanoes are born</h2>
        <p className="geo-lead">The Earth’s skin is broken into large moving pieces, called plates. Most volcanoes sit along their edges.</p>
        <div className="geo-places">{PLACES.map((p) => <article key={p.art}><Plates id={p.art} /><h3>{p.name}</h3><p>{p.text}</p><p className="geo-eg">{p.eg}</p></article>)}</div>
      </section>
      <section>
        <h2>Magma that cooled below the ground</h2>
        <p className="geo-lead">Six shapes, and UPSC can swap their names. Choose one to light it up.</p>
        <Bodies />
      </section>
      <section>
        <h2>Volcanoes to know on the map</h2>
        <p className="geo-lead">Choose a volcano. Notice how many sit on the Ring of Fire.</p>
        <Famous />
      </section>
      <section>
        <h2>Tables for revision</h2>
        <div className="geo-tables">{NOTES.map((n) => <Table key={n.title} {...n} />)}</div>
      </section>
      <section className="geo-two">
        <div><h2>In India</h2><dl className="geo-india">{INDIA.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{rich(v)}</dd></div>)}</dl></div>
        <div><h2>Do not fall for these</h2><ul className="geo-traps">{TRAPS.map(([k, v]) => <li key={k}><s>{k}</s><p>{v}</p></li>)}</ul></div>
      </section>
      <Recall world="volcano" />
      <section className="geo-two">
        <div><h2>Check yourself</h2><Quiz /></div>
        <div><h2>Asked by UPSC</h2><p className="geo-lead">Five questions that this story helps you answer.</p><Pyqs ids={PYQ} /></div>
      </section>
    </div>
  )
}
