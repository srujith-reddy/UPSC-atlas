// Draws the picture of a topic, up to a given step. The parts are explained in data.js
const ICON = {
  sat: 'M9 9h6v6H9zM2 10h7v4H2zM15 10h7v4h-7zM12 15v3M9 21a3 3 0 0 1 6 0',
  phone: 'M7 2h10v20H7zM11 19h2',
  tower: 'M12 9v13M7 22l5-13 5 13M8.600 18h6.800M9.500 6.500a3.500 3.500 0 0 1 5 0M7 4a7 7 0 0 1 10 0',
  person: 'M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 22c0-6 3-9 8-9s8 3 8 9z',
  rocket: 'M12 2c4 3 5 8 5 13H7C7 10 8 5 12 2zM7 12l-3 5h3M17 12l3 5h-3M10 18l2 4 2-4',
  mosquito: 'M12 8v10M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 4V1M12 10C8 5 4 6 3 9c3 3 6 3 9 1zM12 10c4-5 8-4 9-1-3 3-6 3-9 1M12 14l-6 7M12 14l6 7M12 12l-7 4M12 12l7 4',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 11c-.7.600-.5 2-.5 2H9s.200-1.400-.5-2A6 6 0 0 1 12 3z',
  computer: 'M3 4h18v12H3zM8 20h8M12 16v4',
  car: 'M2 15v-3l3-1 2-4h8l3 4 4 1v3zM7 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  plane: 'M2 14l8-3V5a2 2 0 0 1 4 0v6l8 3v2l-8-2v4l3 2v2l-5-1-5 1v-2l3-2v-4l-8 2z',
  plant: 'M12 22V8M12 12c-5 0-7-3-7-7 5 0 7 3 7 7zM12 16c5 0 7-3 7-7-5 0-7 3-7 7z',
  key: 'M8 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 13l9-9M17 7l3 3',
  lander: 'M7 7h10v8H7zM7 15l-4 7M17 15l4 7M10 15l-1 3h6l-1-3',
  virus: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 7V2M12 17v5M7 12H2M17 12h5M8.500 8.500L5 5M15.500 15.500L19 19M15.500 8.500L19 5M8.500 15.500L5 19',
  antibody: 'M12 22v-9M12 13L5 4M12 13l7-9M9 12.500L3 6M15 12.500l6-6.500',
  house: 'M3 11l9-8 9 8v10H3zM9 21v-7h6v7',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 4V1M12 23v-3M4 12H1M23 12h-3M6.300 6.300L4.200 4.200M19.800 19.800l-2.100-2.100M17.700 6.300l2.100-2.100M4.200 19.800l2.100-2.100',
}
const TONES = ['', 'a', 'b', 'g', 'y', 'r']
const LINE = 15
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const shows = (s, step) => (Array.isArray(s) ? step >= s[0] && step <= s[1] : step >= s)

// centred lines; in a box or circle the block is also centred up and down
function Words({ x, y, label, middle }) {
  if (!label) return null
  const lines = label.split('|')
  const top = 4.5 + (middle ? y - ((lines.length - 1) * LINE) / 2 : y)
  return <text x={x} y={top}>{lines.map((l, i) => <tspan key={i} x={x} y={top + i * LINE}>{l}</tspan>)}</text>
}

function wave(x, y, len, flip) {
  let d = `M${x} ${y}`
  for (let i = 0; i < len / 23; i++) d += `q11.500 ${(i % 2 ? 1 : -1) * flip * 26} 23 0`
  return d
}

function Part({ kind, v }) {
  if (kind === 'b') { const [x, y, w, h, label] = v; return <><rect x={x} y={y} width={w} height={h} rx="9" /><Words x={x + w / 2} y={y + h / 2} label={label} middle /></> }
  if (kind === 'c') { const [x, y, r, label] = v; return <><circle cx={x} cy={y} r={r} /><Words x={x} y={y} label={label} middle /></> }
  if (kind === 't') return <Words x={v[0]} y={v[1]} label={v[2]} />
  if (kind === 'a') return <path className="sc-line" d={v[0]} markerEnd={`url(#sc-tip-${v[1] || 'n'})`} />
  if (kind === 'l') return <path className="sc-line" d={v[0]} />
  if (kind === 'p') return <path d={v[0]} />
  if (kind === 'i') { const [name, x, y, size] = v; return <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" className="sc-icon"><path d={ICON[name]} /></svg> }
  if (kind === 'd') {
    const [x, y, len] = v
    return <>{Array.from({ length: Math.round(len / 23) }, (_, i) => <path key={i} className="sc-rung" d={`M${x + 11.5 + i * 23} ${y - 11}v22`} />)}<path className="sc-line sc-strand" d={wave(x, y, len, 1)} /><path className="sc-line sc-strand is-two" d={wave(x, y, len, -1)} /></>
  }
  // dots that move along a path
  const [d, , n = 1] = v
  return still() ? null : Array.from({ length: n }, (_, i) => <circle key={i} className="sc-dot" r="3.500"><animateMotion dur="2.800s" begin={`${(-2.8 * i) / n}s`} repeatCount="indefinite" path={d} /></circle>)
}

const toneOf = (kind, v) => ({ b: v[5], c: v[4], t: v[3], i: v[4] }[kind] ?? ('alfp'.includes(kind) ? v[1] : '')) || ''

export default function Art({ topic, step }) {
  return (
    <svg className="sc-svg" viewBox="0 0 400 240" role="img" aria-label={`Picture: ${topic.name}. Step ${step}: ${topic.steps[step - 1][0]}`}>
      <defs>{TONES.map((t) => <marker key={t} id={`sc-tip-${t || 'n'}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path className={`sc-tip t-${t || 'n'}`} d="M0 0l8 4-8 4z" /></marker>)}</defs>
      {topic.art.map(([s, kind, ...v], i) => shows(s, step) && (
        <g key={i} className={`sc-part k-${kind} t-${toneOf(kind, v) || 'n'}${(Array.isArray(s) ? s[0] : s) === step ? ' is-new' : ''}`}><Part kind={kind} v={v} /></g>
      ))}
    </svg>
  )
}
