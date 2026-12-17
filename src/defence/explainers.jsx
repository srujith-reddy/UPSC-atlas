import { useEffect, useRef, useState } from 'react'
import { Rich } from './shared.jsx'

// "Start here": picture explanations for a complete beginner. Plain HTML/SVG with light CSS
// animation; every animation stops for people who ask their system for reduced motion.

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// adds .is-in once the element scrolls into view, so animations start when they can be seen
function useInView() {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on]
}

function Box({ title, children, foot, tools, className = '' }) {
  const [ref, on] = useInView()
  return (
    <figure ref={ref} className={`dfn-widget dfx ${className}${on ? ' is-in' : ''}`}>
      <div className="dfn-widget__top"><figcaption>{title}</figcaption>{tools}</div>
      {children}
      {foot && <p className="dfn-widget__foot"><Rich text={foot} /></p>}
    </figure>
  )
}

function Switch({ value, set, items, label }) {
  return (
    <div className="dfn-tabs" role="tablist" aria-label={label}>
      {items.map(([k, v]) => <button key={k} type="button" role="tab" aria-selected={value === k} className={value === k ? 'is-on' : ''} onClick={() => set(k)}>{v}</button>)}
    </div>
  )
}

/* ------------------------------------------------------------ who runs defence */

export function WhoRuns() {
  return (
    <Box title="Who controls India's armed forces" className="dfx-who"
      foot="Read it top to bottom: elected leaders decide, the ministry runs things, the three chiefs command their own services. The **CDS** gets the three to work together but commands no troops. Border guards and armed police belong to the **Home Ministry**, not the armed forces.">
      <div className="dfx-who__grid">
        <div className="dfx-step" style={{ '--d': 0 }}><b>President</b><span>Supreme Commander on paper (Art. 53). Acts on the Cabinet's advice.</span></div>
        <i className="dfx-arrow" aria-hidden />
        <div className="dfx-step" style={{ '--d': 1 }}><b>Cabinet Committee on Security</b><span>PM + Defence, Home, Finance and External Affairs ministers. Decides wars, big purchases and nuclear matters.</span></div>
        <i className="dfx-arrow" aria-hidden />
        <div className="dfx-step" style={{ '--d': 2 }}><b>Defence Minister and Ministry of Defence</b><span>Runs defence day to day: money, buying, research (DRDO), factories, veterans.</span></div>
        <i className="dfx-arrow" aria-hidden />
        <div className="dfx-row" style={{ '--d': 3 }}>
          <div className="dfx-step is-cds"><b>Chief of Defence Staff</b><span>Chairs the three chiefs; pushes jointness. Does not command troops.</span></div>
          <div className="dfx-svc is-army"><b>Army Chief</b><span>commands the Army</span></div>
          <div className="dfx-svc is-navy"><b>Navy Chief</b><span>commands the Navy</span></div>
          <div className="dfx-svc is-air"><b>Air Chief</b><span>commands the Air Force</span></div>
        </div>
        <div className="dfx-side" style={{ '--d': 4 }}>
          <b>Separate: Ministry of Home Affairs</b>
          <span>BSF, ITBP, SSB, Assam Rifles guard the borders; CRPF, CISF, NSG handle internal security. Armed police, not the military.</span>
        </div>
      </div>
    </Box>
  )
}

/* ------------------------------------------------------------ army ladder */

const LADDER = [
  ['Section', '~10', 'a Havildar or Naik (senior soldiers)', 'one cricket team'],
  ['Platoon', '~30', 'a Lieutenant or JCO', 'one classroom', '3 sections'],
  ['Company', '~120', 'a Major', 'a school assembly', '3–4 platoons'],
  ['Battalion', '~800', 'a Colonel', 'a big school; the unit a soldier belongs to for life', '4 companies'],
  ['Brigade', '~3,000', 'a Brigadier', 'a small town', '3–4 battalions'],
  ['Division', '~15,000', 'a Major General', 'a full stadium', '3–4 brigades'],
  ['Corps', '40,000–60,000', 'a Lieutenant General', 'a city district', '2–3 divisions'],
  ['Command', 'lakhs', 'a Lieutenant General (Army Commander)', 'everything in one region, e.g. Northern Command', '2–4 corps'],
]

export function ArmyLadder() {
  const [pick, setPick] = useState(3)
  const [, , lead, like, made] = LADDER[pick]
  return (
    <Box title="How the Army is built: from 10 soldiers to lakhs" className="dfx-ladder"
      foot="Each level is made of 3–4 of the level below. Tap a level. Numbers are rough; they vary with the type of unit.">
      <div className="dfx-ladder__rows" role="list">
        {LADDER.map(([name, n], i) => (
          <button key={name} type="button" role="listitem" className={`dfx-ladder__row${pick === i ? ' is-on' : ''}`} style={{ '--d': i, '--w': `${18 + i * 11.5}%` }} onClick={() => setPick(i)}>
            <span className="dfx-ladder__name">{name}</span>
            <span className="dfx-ladder__bar"><i /></span>
            <span className="dfx-ladder__n">{n}</span>
          </button>
        ))}
      </div>
      <div className="dfx-ladder__card" key={pick}>
        <b>{LADDER[pick][0]}</b>
        <p>{LADDER[pick][1]} soldiers{made ? `, made of ${made}` : ''}. Led by {lead}. About the size of {like}.</p>
      </div>
      <div className="dfx-two">
        <div>
          <h4>"Corps" has two meanings</h4>
          <p><b>A fighting formation:</b> 2–3 divisions under a Lieutenant General, numbered and based in one area. <i>14 Corps (Leh) faces China in Ladakh; 15 Corps (Srinagar) guards the Kashmir LoC.</i></p>
          <p><b>A branch of the Army by job:</b> the Armoured Corps (tanks), Corps of Signals (communications), Army Medical Corps. These are professions, not places.</p>
        </div>
        <div>
          <h4>The Navy and Air Force</h4>
          <p><b>Air Force:</b> flight (a few aircraft) → <b>squadron</b> (16–18 aircraft) → wing (an air base) → command.</p>
          <p><b>Navy:</b> ship → squadron or flotilla → <b>fleet</b> (Western Fleet at Mumbai, Eastern Fleet at Visakhapatnam) → command.</p>
        </div>
      </div>
    </Box>
  )
}

/* ------------------------------------------------------------ theatre commands */

const FRONTS = [
  { id: 'china', name: 'China front', where: 'Ladakh to Arunachal', today: [['army', 'Army Northern'], ['army', 'Army Central'], ['army', 'Army Eastern'], ['air', 'IAF Western'], ['air', 'IAF Central'], ['air', 'IAF Eastern']], theatre: 'Northern theatre (reported HQ Lucknow)' },
  { id: 'pak', name: 'Pakistan front', where: 'J&K to Gujarat', today: [['army', 'Army Northern'], ['army', 'Army Western'], ['army', 'Army South Western'], ['army', 'Army Southern'], ['air', 'IAF Western'], ['air', 'IAF South Western']], theatre: 'Western theatre (reported HQ Jaipur)' },
  { id: 'sea', name: 'The seas', where: 'Arabian Sea, Bay of Bengal', today: [['navy', 'Navy Western'], ['navy', 'Navy Eastern'], ['air', 'IAF Southern']], theatre: 'Maritime theatre (reported HQ Thiruvananthapuram)' },
]

export function Theatres() {
  const [mode, setMode] = useState('today')
  return (
    <Box title="Theatre commands (theaterisation), in one picture" className="dfx-th"
      tools={<Switch value={mode} set={setMode} label="Show" items={[['today', 'How it works today'], ['plan', 'With theatre commands']]} />}
      foot="A **theatre** is an area where a war is fought. Today the Army (7), Air Force (7) and Navy (3) each have their own commands, 17 in all, and a war on one front needs several bosses from different services to coordinate. **Theaterisation** merges them so one commander runs each front with units from all three services. India's only theatre command so far is the **Andaman & Nicobar Command** (2001). The plan is reported, not yet approved (Dec 2026).">
      <div className={`dfx-th__grid is-${mode}`}>
        {FRONTS.map((f) => (
          <div key={f.id} className="dfx-th__front">
            <div className="dfx-th__head"><b>{f.name}</b><small>{f.where}</small></div>
            {mode === 'today' ? (
              <div className="dfx-th__chips">
                {f.today.map(([svc, n], i) => <span key={n} className={`dfx-chip is-${svc}`} style={{ '--d': i }}>{n}</span>)}
                <p className="dfx-th__say">{f.today.length} commanders, {new Set(f.today.map((x) => x[0])).size} services, each reporting to its own chief in Delhi</p>
              </div>
            ) : (
              <div className="dfx-th__one">
                <div className="dfx-th__boss">One commander</div>
                <b>{f.theatre}</b>
                <div className="dfx-th__mix">
                  {[...new Set(f.today.map((x) => x[0]))].map((svc) => <span key={svc} className={`dfx-chip is-${svc}`}>{svc === 'air' ? 'Air Force units' : svc === 'navy' ? 'Navy units' : 'Army units'}</span>)}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="dfx-legend"><span className="dfx-chip is-army">Army</span><span className="dfx-chip is-navy">Navy</span><span className="dfx-chip is-air">Air Force</span><span className="dfx-legend__note">Command names simplified; the "Today" lists are roughly who covers each front.</span></div>
    </Box>
  )
}

/* ------------------------------------------------------------ missile paths */

const PATHS = {
  ballistic: { d: 'M30 200 C 150 -80, 450 -80, 570 200', label: 'Ballistic', col: '#f59e0b', text: 'A rocket throws it very high (long-range ones go into space), then it falls on the target like a stone. The rocket burns only at the start. Examples: **Agni, Prithvi, K-4**.' },
  cruise: { d: 'M30 200 L 60 182 C 120 178, 160 186, 220 180 S 330 172, 380 182 S 500 186, 540 178 L 570 200', label: 'Cruise', col: '#38bdf8', text: 'Flies like a small pilotless plane with its engine on all the way, low over land or sea, hiding below the radar. Examples: **BrahMos, Nirbhay**.' },
  glide: { d: 'M30 200 C 90 60, 150 60, 200 92 C 260 128, 300 86, 360 112 C 420 138, 460 112, 510 150 L 570 200', label: 'Hypersonic glide', col: '#f472b6', text: 'A rocket lifts it to the upper air, then it glides at over 5 times the speed of sound, skipping and turning, too low and unpredictable for most defences. Example: **LR-AShM**.' },
}

export function MissilePaths() {
  const [k, setK] = useState('ballistic')
  const anim = !still()
  return (
    <Box title="Three ways a missile can fly"
      tools={<Switch value={k} set={setK} label="Missile type" items={Object.entries(PATHS).map(([id, p]) => [id, p.label])} />}
      foot={PATHS[k].text}>
      <svg className="dfx-svg" viewBox="0 0 600 230" role="img" aria-label={`${PATHS[k].label} missile path`}>
        <rect x="0" y="0" width="600" height="58" className="dfx-space" />
        <text x="590" y="16" textAnchor="end" className="dfx-svg__t">space (above ~100 km)</text>
        <line x1="0" y1="58" x2="600" y2="58" className="dfx-svg__dash" />
        <path d="M0 200 L 600 200" className="dfx-svg__ground" />
        <path d="M120 200 l 22 -26 l 18 16 l 26 -34 l 30 44 Z M400 200 l 30 -30 l 20 18 l 24 -22 l 34 34 Z" className="dfx-svg__hill" />
        <text x="30" y="222" className="dfx-svg__t">launch</text>
        <text x="570" y="222" textAnchor="end" className="dfx-svg__t">target</text>
        {Object.entries(PATHS).map(([id, p]) => (
          <path key={id} d={p.d} fill="none" stroke={p.col} strokeWidth={id === k ? 3 : 1.5} strokeDasharray={id === k ? undefined : '4 6'} opacity={id === k ? 1 : 0.35} />
        ))}
        {anim && (
          <g key={k}>
            <circle r="6" fill={PATHS[k].col}>
              <animateMotion dur={k === 'cruise' ? '4.5s' : '3.2s'} repeatCount="indefinite" path={PATHS[k].d} />
            </circle>
          </g>
        )}
      </svg>
    </Box>
  )
}

/* ------------------------------------------------------------ radar and stealth */

export function RadarStealth() {
  const [k, setK] = useState('normal')
  const anim = !still()
  const stealth = k === 'stealth'
  return (
    <Box title="How radar sees, and how stealth hides"
      tools={<Switch value={k} set={setK} label="Aircraft" items={[['normal', 'Normal jet'], ['stealth', 'Stealth jet']]} />}
      foot={stealth
        ? 'A **stealth** jet\'s flat, angled surfaces bounce the radio waves **away**, and special paint soaks some up. Only a faint echo returns, so the radar sees it late, at a fraction of the distance. Stealth delays detection; it does not make a jet invisible.'
        : 'The radar sends out a burst of radio waves. They hit the jet and an **echo** comes back. The time the echo takes gives the **distance**; a change in its pitch (**Doppler**) gives the **speed**.'}>
      <svg className="dfx-svg" viewBox="0 0 600 200" role="img" aria-label={stealth ? 'Radar waves bouncing off a stealth jet' : 'Radar waves returning from a jet'}>
        <path d="M0 180 L 600 180" className="dfx-svg__ground" />
        <g transform="translate(60 150)">
          <path d="M-18 30 L 0 0 L 18 30 Z" className="dfx-svg__solid" />
          <path d="M-26 -6 A 28 28 0 0 1 26 -6" fill="none" stroke="currentColor" strokeWidth="4" className="dfx-svg__ink" />
        </g>
        <text x="60" y="196" textAnchor="middle" className="dfx-svg__t">radar</text>
        <g transform="translate(470 60)">
          {stealth
            ? <path d="M-40 6 L 0 -10 L 40 6 L 0 2 Z" className="dfx-svg__plane is-stealth" />
            : <path d="M-38 2 L 30 -2 L 40 0 L 30 2 L -38 4 Z M-6 0 L -18 -22 L -8 -22 L 12 0 Z M-6 2 L -18 24 L -8 24 L 12 2 Z M-34 2 L -42 -10 L -36 -10 L -26 2 Z" className="dfx-svg__plane" />}
        </g>
        {anim && (
          <g key={k}>
            <circle r="5" className="dfx-pulse">
              <animateMotion dur="2.4s" repeatCount="indefinite" path="M80 130 L 440 66" keyPoints="0;1;1" keyTimes="0;0.5;1" calcMode="linear" />
              <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="2.4s" repeatCount="indefinite" />
            </circle>
            {stealth ? (
              <circle r="5" className="dfx-pulse is-lost">
                <animateMotion dur="2.4s" repeatCount="indefinite" path="M440 66 L 560 6" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear" />
                <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.5;0.55;1" dur="2.4s" repeatCount="indefinite" />
              </circle>
            ) : (
              <circle r="5" className="dfx-pulse is-echo">
                <animateMotion dur="2.4s" repeatCount="indefinite" path="M440 66 L 80 130" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear" />
                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.5;0.5;1" dur="2.4s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        )}
        {!anim && <path d={stealth ? 'M80 130 L 440 66 L 560 6' : 'M80 130 L 440 66'} fill="none" className="dfx-svg__dash" />}
        <text x="300" y="196" textAnchor="middle" className="dfx-svg__t">{stealth ? 'the echo is sent away: the radar hears almost nothing' : 'out and back: time → distance'}</text>
      </svg>
    </Box>
  )
}

/* ------------------------------------------------------------ submarine dive */

export function SubDive() {
  const [down, setDown] = useState(false)
  return (
    <Box title="How a submarine dives and comes up"
      tools={<button type="button" className="dfn-play is-on" onClick={() => setDown((d) => !d)}>{down ? '↑ Surface' : '↓ Dive'}</button>}
      foot={down
        ? 'To dive, valves open and **sea water floods the ballast tanks**. The boat becomes as heavy as the water around it and sinks; small fins (hydroplanes) steer it down. Under water, radio and light fade within metres, so the submarine uses **sound (sonar)** to see.'
        : 'On the surface the **ballast tanks** between the two hulls are full of air, so the boat floats. To come back up, compressed air blows the water out of the tanks.'}>
      <svg className={`dfx-svg dfx-sub${down ? ' is-down' : ''}`} viewBox="0 0 600 220" role="img" aria-label={down ? 'Submarine under water with flooded tanks' : 'Submarine floating with empty tanks'}>
        <rect x="0" y="60" width="600" height="160" className="dfx-sea" />
        <path d="M0 60 Q 50 54 100 60 T 200 60 T 300 60 T 400 60 T 500 60 T 600 60" className="dfx-svg__wave" />
        <g className="dfx-sub__boat">
          <rect x="250" y="20" width="44" height="30" rx="6" className="dfx-sub__sail" />
          <rect x="150" y="45" width="300" height="56" rx="28" className="dfx-sub__hull" />
          <rect x="190" y="57" width="220" height="32" rx="14" className="dfx-sub__inner" />
          <g className="dfx-sub__tank"><rect x="160" y="52" width="26" height="42" rx="10" /><rect x="414" y="52" width="26" height="42" rx="10" /></g>
          <g className="dfx-sub__water"><rect x="160" y="52" width="26" height="42" rx="10" /><rect x="414" y="52" width="26" height="42" rx="10" /></g>
          <text x="300" y="78" textAnchor="middle" className="dfx-svg__t is-in">crew and machinery</text>
        </g>
        <text x="16" y="52" className="dfx-svg__t">surface</text>
        <text x="16" y="210" className="dfx-svg__t">{down ? 'tanks full of water → sinks' : 'tanks full of air → floats'}</text>
      </svg>
    </Box>
  )
}

/* ------------------------------------------------------------ air defence layers */

const LAYERS = [
  ['Ballistic missile defence', 'space and the upper air', 'PAD, AAD, AD-1, AD-2', 210],
  ['Long range', '150–400 km', 'S-400, Project Kusha', 170],
  ['Medium range', '25–100 km', 'MRSAM, Akash', 130],
  ['Short range', '6–30 km', 'QRSAM, Spyder', 92],
  ['Very short range', 'up to ~6 km', 'VSHORADS, guns, counter-drone lasers', 56],
]

export function AdLayers() {
  const [i, setI] = useState(1)
  const [name, reach, who] = LAYERS[i]
  return (
    <Box title="Air defence works in layers"
      foot={`**${name}** (${reach}): ${who}. Each layer thins out what reaches the next, and cheap threats like drones are left to cheap weapons like guns. Tap a layer.`}>
      <svg className="dfx-svg dfx-layers" viewBox="0 0 520 240" role="img" aria-label="Air defence layers drawn as domes over a city">
        {LAYERS.map(([n, , , r], j) => (
          <path key={n} d={`M${260 - r} 225 A ${r} ${r} 0 0 1 ${260 + r} 225`} className={`dfx-dome${j === i ? ' is-on' : ''}`} style={{ '--d': LAYERS.length - j }}
            onClick={() => setI(j)} onMouseEnter={() => setI(j)} tabIndex={0} role="button" aria-label={n} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setI(j) }} />
        ))}
        <path d="M0 225 L 520 225" className="dfx-svg__ground" />
        <path d="M236 225 v -14 h 8 v -10 h 10 v 24 M258 225 v -20 h 10 v 20 M272 225 v -12 h 12 v 12" className="dfx-svg__solid" />
        <text x="260" y="238" textAnchor="middle" className="dfx-svg__t">what is protected</text>
      </svg>
    </Box>
  )
}

/* ------------------------------------------------------------ ship sizes */

const SHIPS = [
  ['Aircraft carrier', 'INS Vikrant', 262, '~45,000 t', 'a floating airbase'],
  ['Destroyer', 'INS Surat (P-15B)', 163, '~7,400 t', 'fleet air defence, strike'],
  ['Frigate', 'INS Nilgiri (P-17A)', 149, '~6,700 t', 'escort, anti-submarine'],
  ['Nuclear submarine', 'INS Arihant', 111, '~6,000 t', 'carries nuclear missiles'],
  ['Corvette', 'INS Kamorta (P-28)', 109, '~3,300 t', 'hunts submarines near the coast'],
  ['Offshore patrol vessel', 'INS Saryu', 105, '~2,300 t', 'patrols the EEZ'],
  ['Shallow-water craft', 'INS Arnala', 77, '~900 t', 'hunts submarines in shallow water'],
  ['Conventional submarine', 'INS Kalvari', 67, '~1,775 t', 'diesel-electric attack submarine'],
]

export function ShipSizes() {
  return (
    <Box title="Warship types by size" className="dfx-ships"
      foot="Bars show length; tonnes show **displacement**, the usual way to say how big a ship is. Bigger ships carry more weapons, fuel and crew and can stay at sea longer.">
      <div className="dfx-ships__rows">
        {SHIPS.map(([type, eg, m, t, job], i) => (
          <div key={type} className="dfx-ships__row" style={{ '--d': i, '--w': `${(m / 262) * 100}%` }}>
            <div className="dfx-ships__label"><b>{type}</b><small>{eg} · {job}</small></div>
            <div className="dfx-ships__track"><i /><span>{m} m · {t}</span></div>
          </div>
        ))}
      </div>
    </Box>
  )
}
