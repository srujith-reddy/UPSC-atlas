import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { EXERCISES, NUMBERS, RANKS, REGIMES, THEMES, TIMELINE } from './content.js'
import { PyqCard, Rich, sectionTitle, usePyqs } from './shared.jsx'

const Model3D = lazy(() => import('./Model3D.jsx'))
const RangeMap = lazy(() => import('./RangeMap.jsx'))

export function Widget({ name }) {
  switch (name) {
    case 'trajectory': return <Trajectory />
    case 'mirv': return <Mirv />
    case 'fobs': return <Fobs />
    case 'stealth': return <Stealth />
    case 'airdefence': return <AirDefence />
    case 'swarm': return <Swarm />
    case 'triad': return <Triad />
    case 'ranks': return <Ranks />
    case 'exercises': return <Exercises />
    case 'regimes': return <Regimes />
    case 'timeline': return <Timeline />
    case 'numbers': return <Numbers />
    case 'pyqchart': return <PyqChart />
    case 'pyqlist': return <PyqList />
    case 'model3d': return <WhenVisible h={420}><Suspense fallback={<div className="dfn-loading">Loading 3D…</div>}><Model3D start="jet" /></Suspense></WhenVisible>
    case 'model3d-sub': return <WhenVisible h={420}><Suspense fallback={<div className="dfn-loading">Loading 3D…</div>}><Model3D start="sub" /></Suspense></WhenVisible>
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

// a looping clock 0..1 that runs only while the element is on screen and motion is allowed
function useLoop(ms, playing = true) {
  const ref = useRef(null)
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!playing) return
    let raf, start = performance.now() - t * ms, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    if (ref.current) io.observe(ref.current)
    const tick = (now) => {
      if (visible) setT(((now - start) % ms) / ms)
      else start = now - t * ms
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ms, playing])
  return [t, ref, setT]
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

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

const lerp = (a, b, k) => a + (b - a) * k
const clamp01 = (x) => Math.max(0, Math.min(1, x))

/* ---------------------------------------------------------------- 1. trajectories */

const GROUND = 250, X0 = 60, X1 = 640
const TRAJ = {
  ballistic: {
    label: 'Ballistic', ms: 7000,
    at: (t) => [lerp(X0, X1, t), GROUND - 4 * 215 * t * (1 - t)],
    powered: (t) => t < 0.14,
    phases: [[0, 'Boost: rocket burns'], [0.14, 'Midcourse: coasts in space'], [0.82, 'Terminal: re-enters, very fast']],
    text: 'Rocket fires only at the start, then the missile **coasts on a high arc**, mostly above the atmosphere, and falls on the target. The arc is easy to predict once the launch is seen, so **early-warning radars spot it from far away**.',
  },
  cruise: {
    label: 'Cruise', ms: 9000,
    at: (t) => {
      const x = lerp(X0, X1, t)
      const climb = Math.min(1, t / 0.06)
      return [x, GROUND - 6 - climb * (16 + 7 * Math.sin(x / 38) + 4 * Math.sin(x / 13))]
    },
    powered: () => true,
    phases: [[0, 'Launch and booster'], [0.06, 'Jet engine on all the way, hugging the ground'], [0.9, 'Pops up or dives on the target']],
    text: 'A **jet engine runs for the whole flight**. It flies low, following the ground or the sea, so the curvature of the Earth hides it from radar until it is close. Slower, but **accurate and able to change course**.',
  },
  hgv: {
    label: 'Hypersonic glide', ms: 7500,
    at: (t) => {
      if (t < 0.22) { const k = t / 0.22; return [lerp(X0, 190, k), GROUND - 175 * Math.sin(k * Math.PI / 2)] }
      const k = (t - 0.22) / 0.78
      const base = lerp(GROUND - 175, GROUND, Math.pow(k, 1.6))
      return [lerp(190, X1, k), base - 26 * Math.abs(Math.sin(k * Math.PI * 3.2)) * (1 - k)]
    },
    powered: (t) => t < 0.2,
    phases: [[0, 'Rocket boost'], [0.22, 'Glider separates and skips through the upper atmosphere'], [0.85, 'Turns and dives at Mach 5+']],
    text: 'A rocket lifts a **glide vehicle**, which then **skips and turns** inside the upper atmosphere at more than Mach 5. It stays **below the view of most missile-defence radars** and its path cannot be predicted, so warning time shrinks to minutes. India\'s **LR-AShM** flies like this.',
  },
  quasi: {
    label: 'Quasi-ballistic', ms: 6500,
    at: (t) => {
      const k = t < 0.8 ? t / 0.8 : 1
      const y = GROUND - 4 * 105 * (k * 0.8) * (1 - k * 0.8)
      if (t < 0.8) return [lerp(X0, X1, t), y]
      const m = (t - 0.8) / 0.2
      const yEnd = GROUND - 4 * 105 * 0.8 * 0.2
      return [lerp(X0, X1, t) + Math.sin(m * Math.PI * 2) * 8, lerp(yEnd, GROUND, m)]
    },
    powered: (t) => t < 0.12,
    phases: [[0, 'Boost'], [0.12, 'Low, flat arc inside the atmosphere'], [0.8, 'Manoeuvres before impact']],
    text: 'A ballistic missile on a **low, flat path** that **manoeuvres near the end**, so interceptors expecting a clean arc miss. **Pralay** and **Shaurya** fly this way.',
  },
}
const RADAR_X = 670
const horizonY = (x) => GROUND - 8 - (RADAR_X - x) * 0.2 // anything above this line is in the radar's line of sight

function Trajectory() {
  const [mode, setMode] = useState('ballistic')
  const [playing, setPlaying] = useState(!reduced())
  const m = TRAJ[mode]
  const [t, ref, setT] = useLoop(m.ms, playing)
  useEffect(() => { setT(0) }, [mode, setT])
  const pts = useMemo(() => Array.from({ length: 121 }, (_, i) => m.at(i / 120)), [m])
  const done = pts.filter((_, i) => i / 120 <= t)
  const [x, y] = m.at(t)
  const firstSeen = pts.findIndex(([px, py]) => py < horizonY(px) - 2)
  const warn = firstSeen < 0 ? 0 : Math.round(((120 - firstSeen) / 120) * 100)
  const seen = firstSeen >= 0 && t >= firstSeen / 120
  const phase = [...m.phases].reverse().find(([k]) => t >= k)?.[1]
  const ahead = pts.slice(1).map((p, i) => [pts[i], p])
  const angle = (() => { const [a, b] = [m.at(Math.max(0, t - 0.01)), m.at(Math.min(1, t + 0.01))]; return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI })()
  return (
    <Frame title="How missiles fly" tools={<button type="button" className="dfn-play" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>}
      foot={m.text}>
      <Tabs value={mode} set={setMode} label="Flight path" items={Object.entries(TRAJ).map(([k, v]) => [k, v.label])} />
      <div ref={ref} className="dfn-svgwrap">
        <svg viewBox="0 0 720 290" className="dfn-traj">
          <rect x="0" y="0" width="720" height="110" className="dfn-traj__space" />
          <line x1="0" x2="720" y1="110" y2="110" className="dfn-traj__karman" />
          <text x="10" y="104" className="dfn-svg-label">edge of space (~100 km, not to scale)</text>
          <path d={`M0 ${GROUND} ${Array.from({ length: 37 }, (_, i) => `L${i * 20} ${GROUND - 3 - 6 * Math.abs(Math.sin(i * 1.7))}`).join(' ')} L720 ${GROUND} L720 290 L0 290 Z`} className="dfn-traj__ground" />
          <path d={`M${RADAR_X} ${GROUND - 8} L120 ${horizonY(120)}`} className="dfn-traj__horizon" />
          <text x="300" y={horizonY(300) - 6} className="dfn-svg-label dfn-svg-label--soft" transform={`rotate(11.3 300 ${horizonY(300) - 6})`}>radar line of sight</text>
          <g transform={`translate(${RADAR_X} ${GROUND - 8})`} className={`dfn-traj__radar${seen ? ' is-alarm' : ''}`}>
            <path d="M-10 6 L0 -10 L10 6 Z" /><circle r="3" cy="-12" />
          </g>
          <text x={712} y={GROUND + 24} textAnchor="end" className="dfn-svg-label">defender’s radar</text>
          <text x={X0 - 22} y={GROUND + 24} className="dfn-svg-label">launch</text>
          <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} className="dfn-traj__ghost" />
          {done.length > 1 && <path d={`M${done.map((p) => p.join(' ')).join(' L')}`} className="dfn-traj__path" />}
          {ahead.length > 0 && firstSeen > 0 && <circle cx={pts[firstSeen][0]} cy={pts[firstSeen][1]} r="5" className="dfn-traj__seen" />}
          <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            {m.powered(t) && <path d="M-9 -2.5 L-22 0 L-9 2.5 Z" className="dfn-flame" />}
            <rect x="-9" y="-2.5" width="16" height="5" rx="2" className="dfn-traj__body" />
            <path d="M7 -2.5 L12 0 L7 2.5 Z" className="dfn-traj__body" />
          </g>
        </svg>
      </div>
      <div className="dfn-traj__readout">
        <span><b>Now:</b> {phase}</span>
        <span><b>Radar sees it for</b> the last <b>{warn}%</b> of its flight</span>
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 2. MIRV */

function Mirv() {
  const [mode, setMode] = useState('mirv')
  const [t, ref] = useLoop(6500, !reduced())
  const targets = mode === 'mirv' ? [430, 520, 610] : [520]
  const apex = [300, 40]
  const up = clamp01(t / 0.35)
  const down = clamp01((t - 0.4) / 0.55)
  const climb = [lerp(60, apex[0], up), 240 - Math.sin(up * Math.PI / 2) * 200]
  return (
    <Frame title="One missile, several targets" tools={<Tabs value={mode} set={setMode} label="Warheads" items={[['single', 'Single warhead'], ['mirv', 'MIRV'], ['marv', 'MaRV']]} />}
      foot={mode === 'mirv' ? 'After the boost, a **"bus"** carrying several warheads makes small burns and **drops each warhead on its own path** to a different target. One interceptor cannot stop them all. India tested this on **Agni-V in Mission Divyastra (2024)**.' : mode === 'marv' ? 'A **manoeuvring re-entry vehicle** has small fins or thrusters and **swerves during re-entry**, so an interceptor aimed at where a normal warhead would fall misses.' : 'A single warhead falls on a predictable arc after the boost, which lets missile defence calculate where to intercept it.'}>
      <div ref={ref} className="dfn-svgwrap">
        <svg viewBox="0 0 680 270" className="dfn-mirv">
          <path d="M0 250 Q340 236 680 250 L680 270 L0 270 Z" className="dfn-traj__ground" />
          {targets.map((x) => <g key={x} transform={`translate(${x} 248)`} className="dfn-mirv__target"><circle r="9" /><circle r="3" /></g>)}
          {t < 0.4 && (
            <g transform={`translate(${climb[0]} ${climb[1]}) rotate(${lerp(-90, -10, up)})`}>
              {t < 0.3 && <path d="M-9 -3 L-24 0 L-9 3 Z" className="dfn-flame" />}
              <rect x="-9" y="-3.5" width="20" height="7" rx="2" className="dfn-traj__body" />
            </g>
          )}
          {t >= 0.35 && targets.map((tx, i) => {
            const k = clamp01((down - i * 0.06) / (1 - i * 0.06))
            const bx = lerp(apex[0], tx, k)
            let by = lerp(apex[1], 246, k * k)
            let wx = bx
            if (mode === 'marv' && k > 0.55) wx += Math.sin((k - 0.55) * 26) * 16 * (1 - k)
            if (k <= 0) return <circle key={tx} cx={apex[0]} cy={apex[1]} r="3" className="dfn-mirv__rv" />
            return (
              <g key={tx}>
                <path d={`M${apex[0]} ${apex[1]} Q${lerp(apex[0], tx, 0.5)} ${apex[1] + 10} ${wx} ${by}`} className="dfn-mirv__trail" />
                <path d={`M${wx} ${by} l-4 -8 l8 0 z`} className="dfn-mirv__rv" />
                {k >= 0.98 && <circle cx={tx} cy="246" r={10 + (down - 0.98) * 400} className="dfn-mirv__boom" />}
              </g>
            )
          })}
          {mode === 'marv' && down > 0.4 && down < 0.9 && (
            <g><path d={`M${560} 250 L${lerp(560, 515, (down - 0.4) / 0.5)} ${lerp(250, 150, (down - 0.4) / 0.5)}`} className="dfn-mirv__interceptor" /><text x="566" y="236" className="dfn-svg-label">interceptor</text></g>
          )}
          {t >= 0.35 && t < 0.5 && mode === 'mirv' && <text x={apex[0] + 12} y={apex[1] - 6} className="dfn-svg-label">bus releases warheads</text>}
        </svg>
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 3. FOBS */

function Fobs() {
  const [mode, setMode] = useState('fobs')
  const [t, ref] = useLoop(8000, !reduced())
  const C = [200, 160], R = 92, O = 128
  const launchA = -150 // degrees: launch site, upper left (north is up)
  const targetA = -30 // target, upper right
  const pos = (() => {
    if (mode === 'icbm') {
      const k = clamp01(t / 0.85)
      const a = lerp(launchA, targetA, k) * Math.PI / 180
      const r = R + Math.sin(k * Math.PI) * 70
      return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]
    }
    // FOBS: climbs to orbit, goes the long way round over the south, comes down before a full orbit
    const total = 360 - (targetA - launchA)
    const k = clamp01(t / 0.9)
    const a = (launchA - k * total) * Math.PI / 180
    const r = k < 0.1 ? lerp(R, O, k / 0.1) : k > 0.9 ? lerp(O, R, (k - 0.9) / 0.1) : O
    return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]
  })()
  const pt = (a, r) => [C[0] + r * Math.cos(a * Math.PI / 180), C[1] + r * Math.sin(a * Math.PI / 180)]
  const [lx, ly] = pt(launchA, R), [tx, ty] = pt(targetA, R)
  // the defender's early-warning radar sits by the target and watches the short polar route
  const fan = [[tx, ty], ...[-165, -95].map((a) => [tx + 190 * Math.cos(a * Math.PI / 180), ty + 190 * Math.sin(a * Math.PI / 180)])]
  return (
    <Frame title="FOBS: the attack from the other side" tools={<Tabs value={mode} set={setMode} label="Path" items={[['icbm', 'Normal ICBM'], ['fobs', 'FOBS']]} />}
      foot={mode === 'fobs' ? 'The warhead goes into a **low orbit**, travels **the long way round** (here over the South Pole) and **de-orbits before completing one orbit**. It arrives from a direction the defender\'s radars are not watching, and its range is unlimited.' : 'A normal ICBM takes the shortest route, over the North Pole in a US–Russia war, which is where early-warning radars point.'}>
      <div ref={ref} className="dfn-svgwrap dfn-svgwrap--square">
        <svg viewBox="0 0 400 320" className="dfn-fobs">
          <polygon points={fan.map((p) => p.join(',')).join(' ')} className="dfn-fobs__fan" />
          <text x={tx + 10} y={ty + 22} className="dfn-svg-label">radar watches</text>
          <text x={tx + 10} y={ty + 36} className="dfn-svg-label">the polar route</text>
          <circle cx={C[0]} cy={C[1]} r={O} className="dfn-fobs__orbit" />
          <circle cx={C[0]} cy={C[1]} r={R} className="dfn-fobs__earth" />
          <text x={C[0]} y={C[1] - R + 16} textAnchor="middle" className="dfn-svg-label dfn-svg-label--soft">North Pole</text>
          <text x={C[0]} y={C[1] + R - 8} textAnchor="middle" className="dfn-svg-label dfn-svg-label--soft">South Pole</text>
          <circle cx={lx} cy={ly} r="5" className="dfn-fobs__launch" /><text x={lx - 58} y={ly - 6} className="dfn-svg-label">launch</text>
          <circle cx={tx} cy={ty} r="6" className="dfn-mirv__target" /><text x={tx + 8} y={ty - 6} className="dfn-svg-label">target</text>
          <circle cx={pos[0]} cy={pos[1]} r="5" className="dfn-fobs__warhead" />
        </svg>
      </div>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 4. stealth */

function Stealth() {
  const [plane, setPlane] = useState('stealth')
  const [band, setBand] = useState('x')
  const [t, ref] = useLoop(2600, !reduced())
  const stealthy = plane === 'stealth'
  // share of energy coming back to the radar (illustrative)
  const echo = !stealthy ? 1 : band === 'x' ? 0.08 : 0.5
  const rcs = !stealthy ? 'about 5–15 m² (a big car)' : band === 'x' ? 'about 0.001–0.01 m² (a marble or a bird) to fire-control radar' : 'much larger to long-wave radar: detectable, but hard to target'
  const wave = band === 'x' ? 10 : 26
  const out = clamp01(t / 0.5), back = clamp01((t - 0.5) / 0.5)
  return (
    <Frame title="Why stealth aircraft are hard to see"
      tools={<div className="dfn-tools"><Tabs value={plane} set={setPlane} label="Aircraft" items={[['normal', 'Ordinary fighter'], ['stealth', 'Stealth fighter']]} /><Tabs value={band} set={setBand} label="Radar band" items={[['x', 'X band (short waves)'], ['vhf', 'VHF (long waves)']]} /></div>}
      foot={stealthy ? (band === 'x' ? 'Flat, angled panels **bounce the waves away** and radar-absorbing paint soaks up much of the rest. Very little comes back to the radar.' : 'Long waves are about as long as the wings and tail, so the aircraft **resonates and scatters back far more**. VHF radars can detect stealth aircraft, but not precisely enough to guide a missile.') : 'Rounded shapes, open engine intakes and weapons hanging under the wings **reflect radar strongly in every direction**, including straight back.'}>
      <div ref={ref} className="dfn-svgwrap">
        <svg viewBox="0 0 680 240" className="dfn-stealth">
          <g transform="translate(60 150)" className="dfn-stealth__dish">
            <path d="M-18 -26 Q12 0 -18 26" /><line x1="-6" y1="0" x2="10" y2="0" /><rect x="-26" y="26" width="16" height="30" />
          </g>
          {[0, 1, 2].map((i) => {
            const k = clamp01(out - i * 0.18)
            if (k <= 0 || out >= 1) return null
            const r = 40 + k * 420
            return <path key={i} d={`M${60 + r * Math.cos(-0.35)} ${150 + r * Math.sin(-0.35)} A${r} ${r} 0 0 1 ${60 + r * Math.cos(0.35)} ${150 + r * Math.sin(0.35)}`} className="dfn-stealth__wave" strokeDasharray={`${wave} ${wave / 2}`} />
          })}
          {back > 0 && back < 1 && [0, 1].map((i) => {
            const k = clamp01(back - i * 0.2)
            if (k <= 0) return null
            const r = 10 + k * 420
            return <path key={i} d={`M${520 - r * Math.cos(-0.3)} ${130 + r * Math.sin(-0.3)} A${r} ${r} 0 0 0 ${520 - r * Math.cos(0.3)} ${130 + r * Math.sin(0.3)}`} className="dfn-stealth__echo" style={{ opacity: echo * (1 - k * 0.6) }} strokeDasharray={`${wave} ${wave / 2}`} />
          })}
          {stealthy && band === 'x' && back > 0 && back < 1 && (
            <g className="dfn-stealth__deflect" style={{ opacity: 1 - back }}>
              <path d={`M520 120 L${520 + back * 120} ${120 - back * 110}`} /><path d={`M520 140 L${520 + back * 120} ${140 + back * 90}`} />
            </g>
          )}
          <g transform="translate(520 130)">
            {stealthy
              ? <path d="M-44 0 L30 -58 L42 -44 L28 -30 L42 -14 L32 0 L42 14 L28 30 L42 44 L30 58 Z" className="dfn-stealth__plane dfn-stealth__plane--b2" />
              : <g className="dfn-stealth__plane"><ellipse cx="0" cy="0" rx="60" ry="8" /><path d="M-10 -6 L20 -46 L30 -46 L18 -6 Z M-10 6 L20 46 L30 46 L18 6 Z" /><circle cx="22" cy="-20" r="5" /><circle cx="22" cy="20" r="5" /><path d="M-52 -4 L-62 -24 L-56 -24 L-44 -6 Z" /></g>}
          </g>
          <text x="60" y="222" textAnchor="middle" className="dfn-svg-label">radar</text>
        </svg>
      </div>
      <div className="dfn-meter">
        <span>Echo returned</span>
        <div className="dfn-meter__bar"><i style={{ width: `${Math.max(3, echo * 100)}%` }} /></div>
        <span className="dfn-meter__v">RCS: {rcs}</span>
      </div>
      <p className="dfn-note">Radar cross-section figures are rough open-source estimates; real values depend on angle and frequency.</p>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 5. layered air defence */

const LAYERS = [
  { id: 'bmd', name: 'BMD: PAD / AD-1', r: 1, km: 'exo-atmospheric', color: '#a78bfa', text: 'Ballistic missile defence: interceptors meet incoming warheads high up, even above the atmosphere (Phase I PAD; Phase II AD-1, AD-2).' },
  { id: 's400', name: 'S-400', r: 0.84, km: 'up to 400 km', color: '#ef4444', text: 'Long range. Aircraft, AWACS, cruise and ballistic missiles. Russian; five squadrons ordered in 2018; used in Operation Sindoor.' },
  { id: 'mrsam', name: 'MRSAM / Barak-8', r: 0.64, km: '70–100 km', color: '#f97316', text: 'Medium range; developed with Israel. Army, Navy and Air Force all use it.' },
  { id: 'akash', name: 'Akash / QRSAM', r: 0.47, km: '25–30 km', color: '#facc15', text: 'Short range. Akash guards bases; QRSAM moves with Army columns and can fire on the move.' },
  { id: 'vshorads', name: 'VSHORADS, guns', r: 0.31, km: 'up to 6 km', color: '#34d399', text: 'Very short range: shoulder-fired missiles and air-defence guns (L-70, Zu-23) for helicopters and drones.' },
  { id: 'cuas', name: 'Counter-drone, laser', r: 0.18, km: '1–5 km', color: '#38bdf8', text: 'Jammers, GPS spoofers, D4, Bhargavastra and lasers for small drones and swarms.' },
]
const THREATS = [
  { name: 'Ballistic missile', layer: 'bmd', from: [-0.2, -1.25] },
  { name: 'Fighter jet', layer: 's400', from: [-1.25, -0.55] },
  { name: 'Cruise missile', layer: 'mrsam', from: [1.25, -0.25] },
  { name: 'Helicopter', layer: 'akash', from: [-1.25, -0.2] },
  { name: 'Drone', layer: 'vshorads', from: [1.25, -0.6] },
  { name: 'Drone swarm', layer: 'cuas', from: [0.6, -1.25] },
]

function AirDefence() {
  const [sel, setSel] = useState('akash')
  const [t, ref] = useLoop(12000, !reduced())
  const W = 680, H = 330, cx = 340, cy = 300, R = 280
  const cur = LAYERS.find((l) => l.id === sel)
  return (
    <Frame title="Layered air defence" foot={`**${cur.name}** (${cur.km}): ${cur.text}`}>
      <div ref={ref} className="dfn-svgwrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="dfn-ad">
          {LAYERS.map((l) => (
            <g key={l.id} className={`dfn-ad__layer${sel === l.id ? ' is-on' : ''}`} onClick={() => setSel(l.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setSel(l.id) }} aria-label={`${l.name}, ${l.km}`}>
              <path d={`M${cx - R * l.r} ${cy} A${R * l.r} ${R * l.r} 0 0 1 ${cx + R * l.r} ${cy}`} style={{ '--c': l.color }} />
              <text x={cx} y={cy - R * l.r + 15} textAnchor="middle" style={{ fill: l.color }}>{l.name}</text>
            </g>
          ))}
          <g transform={`translate(${cx} ${cy})`} className="dfn-ad__city">
            <rect x="-26" y="-14" width="10" height="14" /><rect x="-14" y="-22" width="10" height="22" /><rect x="-2" y="-16" width="10" height="16" /><rect x="10" y="-26" width="9" height="26" /><rect x="21" y="-12" width="8" height="12" />
          </g>
          <line x1="0" x2={W} y1={cy} y2={cy} className="dfn-ad__ground" />
          {THREATS.map((th, i) => {
            const l = LAYERS.find((x) => x.id === th.layer)
            const local = (t * THREATS.length - i + THREATS.length) % THREATS.length
            if (local > 1) return null
            const sx = cx + th.from[0] * R, sy = cy + th.from[1] * R
            const len = Math.hypot(sx - cx, sy - cy)
            const stop = 1 - (R * l.r) / len
            const k = Math.min(local / 0.7, 1) * stop
            const x = lerp(sx, cx, k), y = lerp(sy, cy, k)
            const hit = local >= 0.7
            return (
              <g key={th.name}>
                {!hit && <><circle cx={x} cy={y} r="4.5" className="dfn-ad__threat" /><text x={x + 8} y={y - 6} className="dfn-svg-label">{th.name}</text></>}
                {!hit && local > 0.35 && <line x1={cx} y1={cy - 10} x2={lerp(cx, x, (local - 0.35) / 0.35)} y2={lerp(cy - 10, y, (local - 0.35) / 0.35)} className="dfn-ad__intercept" style={{ stroke: l.color }} />}
                {hit && <circle cx={x} cy={y} r={6 + (local - 0.7) * 60} className="dfn-ad__boom" style={{ stroke: l.color, opacity: 1 - (local - 0.7) / 0.3 }} />}
              </g>
            )
          })}
        </svg>
      </div>
      <p className="dfn-note">Tap a layer to read about it. Rings are not to scale.</p>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 6. drone swarm (canvas) */

function Swarm() {
  const cv = useRef(null)
  const state = useRef({ mode: 'attack', drones: [], t: 0 })
  const [mode, setMode] = useState('attack')
  const [left, setLeft] = useState(36)
  const reset = () => {
    const ds = []
    for (let i = 0; i < 36; i++) ds.push({ x: 40 + Math.random() * 90, y: 60 + Math.random() * 200, vx: 1, vy: 0, alive: true })
    state.current = { mode: 'attack', drones: ds, t: 0, laserIdx: -1, laserT: 0 }
    setMode('attack'); setLeft(36)
  }
  useEffect(() => {
    reset()
    const c = cv.current, ctx = c.getContext('2d')
    let raf, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(c)
    const W = 680, H = 320
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      c.width = W * dpr; c.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    const css = getComputedStyle(c)
    const col = (n, d) => css.getPropertyValue(n).trim() || d
    const target = { x: 610, y: 160 }, fake = { x: 420, y: 300 }
    const step = () => {
      raf = requestAnimationFrame(step)
      if (!visible) return
      const s = state.current
      s.t++
      const alive = s.drones.filter((d) => d.alive)
      const goal = s.mode === 'spoof' ? fake : target
      for (const d of alive) {
        let ax = 0, ay = 0, n = 0, sx = 0, sy = 0, cxm = 0, cym = 0
        if (s.mode !== 'jam') {
          for (const o of alive) {
            if (o === d) continue
            const dx = o.x - d.x, dy = o.y - d.y, dist = Math.hypot(dx, dy)
            if (dist < 60) { n++; ax += o.vx; ay += o.vy; cxm += o.x; cym += o.y; if (dist < 16) { sx -= dx / dist; sy -= dy / dist } }
          }
        }
        let vx = d.vx, vy = d.vy
        if (n) { vx += (ax / n - vx) * 0.05 + (cxm / n - d.x) * 0.002; vy += (ay / n - vy) * 0.05 + (cym / n - d.y) * 0.002 }
        vx += sx * 0.12; vy += sy * 0.12
        if (s.mode === 'jam') { vx += (Math.random() - 0.5) * 0.5; vy += (Math.random() - 0.5) * 0.5 }
        else { const gx = goal.x - d.x, gy = goal.y - d.y, g = Math.hypot(gx, gy) || 1; vx += gx / g * 0.06; vy += gy / g * 0.06 }
        const sp = Math.hypot(vx, vy) || 1, max = s.mode === 'jam' ? 1 : 1.6
        d.vx = vx / sp * Math.min(sp, max); d.vy = vy / sp * Math.min(sp, max)
        d.x += d.vx; d.y += d.vy
        if (d.y < 10) d.vy += 0.3
        if (d.y > H - 10) d.vy -= 0.3
        if (d.x < 10) d.vx += 0.3
        if (d.x > W - 10) d.vx -= 0.3
        if (s.mode === 'attack' && Math.hypot(d.x - target.x, d.y - target.y) < 14) { d.x = 40 + Math.random() * 60; d.y = 60 + Math.random() * 200 }
        if (s.mode === 'spoof' && Math.hypot(d.x - fake.x, d.y - fake.y) < 18) d.alive = false
      }
      // laser picks one drone at a time
      if (s.mode === 'laser') {
        if (s.laserIdx < 0 || !s.drones[s.laserIdx]?.alive) {
          let best = -1, bd = 1e9
          s.drones.forEach((d, i) => { if (d.alive) { const dd = Math.hypot(d.x - target.x, d.y - target.y); if (dd < bd) { bd = dd; best = i } } })
          s.laserIdx = best; s.laserT = 0
        } else if (++s.laserT > 22) { s.drones[s.laserIdx].alive = false; s.laserIdx = -1 }
      }
      // draw
      ctx.clearRect(0, 0, W, H)
      const line = col('--line-2', '#2a3442'), text = col('--text-3', '#6b7584'), acc = col('--accent-2', '#34d399')
      ctx.fillStyle = col('--surface', '#11161e'); ctx.fillRect(0, 0, W, H)
      // target base
      ctx.strokeStyle = acc; ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(target.x, target.y, 18, 0, Math.PI * 2); ctx.stroke()
      ctx.fillStyle = text; ctx.font = '12px Inter, sans-serif'; ctx.fillText('defended base', target.x - 40, target.y + 34)
      if (s.mode === 'spoof') { ctx.setLineDash([4, 4]); ctx.strokeStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(fake.x, fake.y, 16, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#f59e0b'; ctx.fillText('fake GPS position', fake.x - 50, fake.y - 24) }
      const live = s.drones.filter((d) => d.alive)
      if (s.mode !== 'jam') {
        ctx.strokeStyle = line; ctx.lineWidth = 1
        for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
          const a = live[i], b = live[j]
          if (Math.hypot(a.x - b.x, a.y - b.y) < 46) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() }
        }
      }
      for (const d of live) {
        ctx.fillStyle = '#f97316'
        ctx.beginPath(); ctx.arc(d.x, d.y, 3.2, 0, Math.PI * 2); ctx.fill()
      }
      if (s.mode === 'laser' && s.laserIdx >= 0) {
        const d = s.drones[s.laserIdx]
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2 + Math.random()
        ctx.beginPath(); ctx.moveTo(target.x, target.y); ctx.lineTo(d.x, d.y); ctx.stroke()
      }
      if (s.t % 15 === 0) setLeft(live.length)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const act = (m) => { state.current.mode = m; setMode(m) }
  const notes = {
    attack: 'Each orange drone shares its position with nearby drones over a **mesh network** (the grey lines). The swarm keeps its shape and heads for the base; shoot one and the rest close the gap.',
    jam: '**Jamming** cuts the radio links between drones and to the operator. Without links the swarm falls apart into drones that wander about.',
    spoof: '**GPS spoofing** broadcasts fake satellite signals, so the swarm believes it is somewhere else and flies to the wrong place.',
    laser: 'A **laser** costs almost nothing per shot, but it has to hold its beam on one drone at a time, so a big swarm takes time to clear.',
  }
  return (
    <Frame title="Drone swarm vs counter-drone"
      tools={<div className="dfn-tools"><Tabs value={mode} set={act} label="Counter" items={[['attack', 'Swarm attacks'], ['jam', 'Jam links'], ['spoof', 'Spoof GPS'], ['laser', 'Laser']]} /><button type="button" className="dfn-play" onClick={reset}>Reset</button></div>}
      foot={notes[mode]}>
      <canvas ref={cv} className="dfn-canvas" style={{ aspectRatio: '680 / 320' }} aria-label="Animated drone swarm" />
      <p className="dfn-note">Drones left: {left}</p>
    </Frame>
  )
}

/* ---------------------------------------------------------------- 7. triad */

function Triad() {
  const legs = [
    { k: 'Land', icon: 'M6 30 L18 8 L22 8 L22 30 Z M24 30 L24 14 L34 14 L34 30 Z', items: ['Agni-I to Agni-V, Agni-Prime', 'Prithvi-II', 'Road- and rail-mobile, canistered', 'Strategic Forces Command'] },
    { k: 'Air', icon: 'M4 20 L36 14 L38 18 L24 20 L30 32 L26 32 L18 21 L8 22 L6 26 L3 26 Z', items: ['Mirage 2000', 'Rafale', 'Jaguar (being retired)', 'Su-30MKI can carry BrahMos'] },
    { k: 'Sea', icon: 'M4 22 Q20 14 36 22 Q20 30 4 22 Z M16 18 L18 10 L22 10 L23 18 Z', items: ['INS Arihant, Arighaat, Aridhaman (SSBNs)', 'K-15 (750 km), K-4 (3,500 km)', 'The most survivable leg: hard to find under water', 'Triad complete in 2018'] },
  ]
  return (
    <Frame title="The nuclear triad" foot="A **triad** means nuclear weapons can be delivered from land, air and sea. An enemy cannot destroy all three in a first strike, so India can always retaliate. That assured **second strike** is what makes **No First Use** credible.">
      <div className="dfn-triad">
        {legs.map((l) => (
          <div key={l.k} className="dfn-triad__leg">
            <svg viewBox="0 0 40 40" aria-hidden><path d={l.icon} /></svg>
            <h4>{l.k}</h4>
            <ul>{l.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
    </Frame>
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
          <tbody>{rows.map(([n, p, s, note]) => <tr key={n + p}><td><b>{n}</b></td><td>{p}</td><td><span className={`dfn-svc dfn-svc--${s.split(' ')[0].split('/')[0].toLowerCase().replace('-', '')}`}>{s}</span></td><td>{note}</td></tr>)}</tbody>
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
            <tr key={n}><td><b>{n}</b></td><td>{y}</td><td>{c}</td><td><span className={`dfn-pill ${india.startsWith('Yes') ? 'is-yes' : india === 'No' ? 'is-no' : ''}`}>{india}</span></td><td>{note}</td></tr>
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
                <li key={d + text}><time>{d.replace(` ${y}`, '')}</time><span className="dfn-tl__area">{ar}</span><p>{s && <b className="dfn-star" title="Likely in Prelims">★</b>}{text}</p></li>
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

function PyqList() {
  const { list } = usePyqs()
  const [theme, setTheme] = useState('all')
  const rows = list.filter((q) => theme === 'all' || q.theme === theme)
  if (!list.length) return <div className="dfn-loading" style={{ height: 200 }} />
  return (
    <div className="dfn-pyqlist">
      <Tabs value={theme} set={setTheme} label="Theme" items={[['all', `All ${list.length}`], ...Object.entries(THEMES).map(([k, v]) => [k, `${v.label} ${list.filter((q) => q.theme === k).length}`])]} />
      {rows.map((q) => <div key={q.id} className="dfn-pyqlist__item"><span className="dfn-pyqlist__tag" style={{ '--c': THEMES[q.theme].color }}>{sectionTitle(q.section)}</span><PyqCard q={q} compact /></div>)}
    </div>
  )
}
