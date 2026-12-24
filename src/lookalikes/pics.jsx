// Pictures for the look-alikes that stayed as they were first drawn. PICS, at the end, puts all of them in the order of sets.js.
import { Fragment } from 'react'
import { T, Box, Ar, Man, X, Tick, Dots, Bars, Axes, Tree, Deer, Sun, Cloud, Flow, pt, House, Court, Paper, Bars3 } from './kit.jsx'
import { POLITY } from './polityPics.jsx'
import { MORE as M } from './morePics.jsx'

// shared scenes: the same place drawn for each side, so that only the difference changes
const Stake = ({ from, to, name }) => (
  <>
    <T x={130} y={22}>Shares of a listed company</T>
    <rect x="15" y="38" width="230" height="40" rx="6" className="gs" /><rect x={15 + from * 2.3} y="38" width={(to - from) * 2.3} height="40" className="t" />
    <path className="lg" d="M38 32v58" /><T x={38} y={104} s={11.5}>10%</T><T x={245} y={104} a="end" s={11.5}>100%</T><T x={130} y={134} k="b">{name}</T>
  </>
)
const Demand = ({ shift }) => {
  const d = shift === 'd'
  return (
    <>
      <Axes /><T x={34} y={24} a="end" s={11}>Price</T><T x={240} y={148} a="end" s={11}>Output</T>
      <path className="lg" d="M66 36l110 84" /><path className="lg" d="M66 120l110-84" />
      {d ? <path className="l" d="M112 30l106 81" /> : <path className="l" d="M46 91l84-64" />}
      <T x={d ? 256 : 134} y={d ? 126 : 24} a={d ? 'end' : 'start'} s={11} k="b">{d ? 'More buyers' : 'Less supply'}</T>
      <circle cx="121" cy="78" r="4.5" className="g" /><circle cx={d ? 147 : 94} cy="57" r="5.5" className="t" />
      <path className="lg" strokeDasharray="3 3" d={d ? 'M147 57H40M147 57v75' : 'M94 57H40M94 57v75'} /><path className="lg" strokeDasharray="3 3" d="M121 78H40M121 78v54" />
      <Ar p={[49, 76, 49, 60]} /><Ar p={d ? [124, 126, 143, 126] : [118, 126, 98, 126]} />
    </>
  )
}
const Globe = ({ trade }) => {
  const Y = (lat) => 80 - 72 * Math.sin(lat * Math.PI / 180), W = (lat) => 72 * Math.cos(lat * Math.PI / 180)
  const band = (a, b) => { const p = []; for (let l = a; l <= b; l += 5) p.push([130 + W(l), Y(l)]); for (let l = b; l >= a; l -= 5) p.push([130 - W(l), Y(l)]); return p.map((q) => q.map((n) => n.toFixed(1)).join()).join(' ') }
  const bands = trade ? [[0, 30], [-30, 0]] : [[30, 60], [-60, -30]]
  return (
    <>
      <circle cx="130" cy="80" r="72" className="gs" />{bands.map(([a, b]) => <polygon key={a} points={band(a, b)} className="ts" />)}
      {[60, 30, 0, -30, -60].map((l) => <Fragment key={l}><line x1={130 - W(l)} x2={130 + W(l)} y1={Y(l)} y2={Y(l)} className="lg" strokeDasharray={l ? '3 3' : ''} /><T x={210} y={Y(l) + 4} a="start" s={11}>{Math.abs(l)}°{l > 0 ? ' N' : l < 0 ? ' S' : ''}</T></Fragment>)}
      {trade ? [-36, 4, 44].map((x) => <Fragment key={x}><Ar p={[138 + x, 52, 114 + x, 73]} /><Ar p={[138 + x, 108, 114 + x, 87]} /></Fragment>) : [-28, 14].map((x) => <Fragment key={x}><Ar p={[118 + x, 39, 144 + x, 24]} /><Ar p={[118 + x, 121, 144 + x, 136]} /></Fragment>)}
      <T x={50} y={84} a="end" s={11.5}>Equator</T>
    </>
  )
}
const Land = ({ x, t }) => <Box x={x} y={104} w={66} h={34} t={t} k="gs" s={11.5} />
const Raj = ({ who, subjects, answer }) => <><Box x={70} y={4} w={120} h={34} t={who} k="t" s={11.5} />{subjects.map((s, i) => <Fragment key={s}><Ar p={[130 + (i - 1) * 30, 41, 44 + i * 86, 62]} /><Box x={4 + i * 86} y={65} w={80} h={36} t={s} s={11.5} /></Fragment>)}<T x={130} y={128}>Answer to the legislature?</T><T x={130} y={147} k="b">{answer}</T></>
const Life = ({ from }) => (
  <>
    <T x={6} y={24} a="start" s={11.5}>Father lives</T><rect x="6" y="31" width="160" height="16" rx="4" className="g" />
    <T x={from + 6} y={76} a="start" s={11.5}>Son has a right</T><rect x={from} y="83" width={254 - from} height="16" rx="4" className="t" />
    <path className="lg" strokeDasharray="3 3" d="M60 60v50M166 26v84" /><T x={60} y={126} s={11.5}>Son is born</T><T x={166} y={126} s={11.5}>Father dies</T>
  </>
)

const OLD = {

  fdi: [() => <Stake from={10} to={100} name="10% or more" />, () => <Stake from={0} to={10} name="Less than 10%" />],
  cpiwpi: [
    () => <Bars max={70} rows={[['Food and beverages', 36.8, 't'], ['Housing, water, power, fuel', 17.7], ['Clothing and footwear', 6.4], ['The rest: health, travel, school…', 39.1]]} />,
    () => <Bars max={70} rows={[['Primary articles', 22.8, 't'], ['Fuel and power', 14.1], ['Manufactured goods', 63.1]]} />,
  ],
  banks: [
    () => <><Box x={96} y={52} w={68} h={48} t="Bank" k="t" /><Ar p={[14, 76, 90, 76]} /><T x={50} y={66} s={11.5}>Deposits</T><T x={50} y={95} s={11.5}>up to ₹2 lakh</T><Ar p={[170, 76, 246, 76]} k="lg" d="4 4" /><X x={208} y={76} r={10} /><T x={208} y={56} s={11.5}>Loans</T><T x={130} y={132} k="b">Saves and pays, never lends</T></>,
    () => <><Box x={96} y={52} w={68} h={48} t="Bank" k="t" /><Ar p={[14, 76, 90, 76]} /><T x={50} y={66} s={11.5}>Deposits</T>{[40, 76, 112].map((y) => <Ar key={y} p={[170, 76, 202, y]} />)}{[['Farmer', 40], ['Shop', 76], ['Unit', 112]].map(([t, y]) => <T key={t} x={208} y={y + 4} a="start" s={11.5}>{t}</T>)}<T x={110} y={132} k="b">Takes money and lends it</T></>,
  ],
  cpcd: [
    () => <><Box x={4} y={50} w={82} h={44} t="Company" k="t" /><Box x={174} y={50} w={82} h={44} t="Investor" k="gs" /><Ar p={[92, 62, 168, 62]} /><T x={130} y={52} s={11.5}>“I will pay”</T><Ar p={[168, 84, 92, 84]} k="lg" /><T x={130} y={102} s={11.5}>Money</T><T x={130} y={134} k="b">No security behind it</T></>,
    () => <><Box x={4} y={50} w={82} h={44} t="Bank" k="t" /><Box x={174} y={50} w={82} h={44} t="Investor" k="gs" /><Ar p={[92, 62, 168, 62]} /><T x={130} y={52} s={11.5}>Certificate</T><Ar p={[168, 84, 92, 84]} k="lg" /><T x={130} y={102} s={11.5}>Deposit</T><T x={130} y={134} k="b">A deposit that can be sold on</T></>,
  ],
  inflation: [() => <Demand shift="d" />, () => <Demand shift="s" />],
  parks: [
    () => <><Tree x={96} y={112} /><Tree x={190} y={112} z={1.2} /><Deer x={142} y={112} /><path className="l" d="M64 78v38M64 116h178V78M64 94h178M94 94v22M124 94v22M154 94v22M184 94v22M214 94v22" /><Man x={24} y={116} k="g" /><X x={46} y={98} r={6} /><T x={130} y={144} k="b">People’s use is kept out</T></>,
    () => <><Tree x={36} y={112} /><Tree x={222} y={112} z={1.2} /><Deer x={82} y={112} /><Man x={136} y={116} k="g" /><g className="t"><rect x="158" y="94" width="26" height="13" rx="4" /><path d="M182 90h10v9h-10zM161 106h3v10h-3zM178 106h3v10h-3z" /></g><path className="lg" strokeDasharray="4 5" d="M10 116h240" /><T x={130} y={144} k="b">Some use can go on, with rules</T></>,
  ],
  ramsar: [
    () => <><circle cx="130" cy="72" r="66" className="ts" />{[[104, 40], [150, 30], [170, 66], [88, 78], [120, 108], [158, 104], [130, 66], [108, 62], [146, 84], [92, 100], [128, 26], [178, 90]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" className="t" />)}<T x={130} y={154} k="b">All important wetlands</T></>,
    () => <><circle cx="130" cy="72" r="66" className="gs" /><circle cx="130" cy="88" r="38" className="ts" /><circle cx="112" cy="78" r="5" className="t" /><circle cx="112" cy="100" r="5" className="t" /><T x={121} y={82} a="start" s={9.5}>Loktak</T><T x={121} y={104} a="start" s={9.5}>Keoladeo</T><T x={130} y={30} s={11}>Ramsar List</T><T x={130} y={154} k="b">Only the ones in trouble</T></>,
  ],
  iucn: [
    () => <>{['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered', 'Extinct in the Wild', 'Extinct'].map((t, i) => <Fragment key={t}><rect x="8" y={6 + i * 19} width={42 + i * 13} height="15" rx="3" className="t" opacity={0.25 + i * 0.12} /><T x={56 + i * 13} y={18 + i * 19} a="start" s={11}>{i < 6 ? t : ''}</T></Fragment>)}<T x={68} y={132} s={11} k="on">Extinct</T><T x={130} y={155} k="b">How close to being lost</T></>,
    () => <>{[['I', 'Trade almost banned'], ['II', 'Trade controlled'], ['III', 'One country asks for help']].map(([n, t], i) => <Fragment key={n}><rect x="8" y={10 + i * 42} width="244" height="34" rx="7" className="ts" /><rect x="8" y={10 + i * 42} width="38" height="34" rx="7" className="t" opacity={1 - i * 0.25} /><T x={27} y={32 + i * 42} k="on" s={14}>{n}</T><T x={58} y={31 + i * 42} a="start">{t}</T></Fragment>)}<T x={130} y={155} k="b">How far it can be traded</T></>,
  ],
  decomposer: [
    () => <><rect x="24" y="92" width="212" height="28" rx="14" className="g" />{[[90, 1], [150, 1.35]].map(([x, z]) => <g key={x} transform={`translate(${x} 92) scale(${z})`}><path className="ts" d="M-5 0v-24h10V0z" /><path className="t" d="M-24-22a24 20 0 0 1 48 0z" /></g>)}{[56, 116, 200].map((x) => <Ar key={x} p={[x, 96, x, 116]} k="lw" />)}<T x={130} y={146} k="b">Enzymes go out, food soaks in</T></>,
    () => <><rect x="0" y="104" width="260" height="22" className="g" />{[[176, 98], [200, 100], [222, 97]].map(([x, y]) => <path key={x} className="gs" d={`M${x} ${y}q10-14 20 0q-10 8-20 0`} />)}<path className="worm" d="M24 94q20-22 42-4t42-2 40-6 24 6" /><path className="band" d="M129 84l9-2" /><T x={130} y={148} k="b">Eats it, digests inside</T></>,
  ],
  waves: [
    () => <>{Array.from({ length: 44 }, (_, i) => { const x = 10 + i * 5.5; const s = x + 9 * Math.sin((x / 260) * Math.PI * 6); return [44, 60, 76].map((y) => <circle key={`${i}${y}`} cx={s} cy={y} r="2.1" className="t" />) })}<Ar p={[100, 104, 160, 104]} /><Ar p={[160, 104, 100, 104]} /><T x={130} y={124}>Particles: to and fro</T><Ar p={[88, 24, 172, 24]} k="lg" /><T x={180} y={28} a="start" s={11.5}>wave</T><T x={130} y={148} k="b">Comes first</T></>,
    () => <><path className="l" strokeWidth="3" d={`M10 60${Array.from({ length: 48 }, (_, i) => `L${15 + i * 5} ${(60 - 24 * Math.sin((i + 1) / 48 * Math.PI * 6)).toFixed(1)}`).join('')}`} /><Ar p={[232, 60, 232, 34]} /><Ar p={[232, 60, 232, 88]} /><T x={130} y={122}>Particles: up and down</T><Ar p={[88, 18, 172, 18]} k="lg" /><T x={180} y={22} a="start" s={11.5}>wave</T><T x={130} y={148} k="b">Comes second, solids only</T></>,
  ],
  gases: [
    () => <><rect x="0" y="34" width="260" height="126" className="gs" /><rect x="0" y="74" width="260" height="30" className="coal" /><path className="l" strokeWidth="5" d="M130 14v84" />{[[96, 84], [110, 94], [150, 82], [166, 93], [80, 94], [184, 86]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" className="t" />)}<Ar p={[124, 26, 88, 26]} k="lw2" /><T x={82} y={24} a="end" s={11.5}>Water out first</T><T x={12} y={93} a="start" k="white">Coal</T><T x={130} y={134} k="b">Gas held on the coal</T></>,
    () => <><rect x="0" y="34" width="260" height="126" className="gs" /><rect x="0" y="100" width="260" height="34" className="shale" /><path className="l" strokeWidth="5" d="M70 14v88q0 15 15 15h150" />{[112, 142, 172, 202, 228].map((x) => <path key={x} className="crack" d={`M${x} 115l-5-10 4-6M${x} 119l5 8-4 6`} />)}<T x={12} y={121} a="start" k="white">Shale</T><T x={164} y={62} k="b">Drill sideways, crack the rock</T><T x={130} y={152} s={11.5}>Gas held in tiny pores</T></>,
  ],
  winds: [() => <Globe trade />, () => <Globe />],
  cyclones: [
    () => <><rect x="0" y="0" width="260" height="160" className="sea" opacity=".25" />{[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a} 122 74) matrix(-1 0 0 1 244 0)`} className="arm" d="M122 58q-34-4-46 26q-6 18 2 32" />)}<circle cx="122" cy="74" r="26" className="t" /><circle cx="122" cy="74" r="9" className="hole" /><path className="lg" d="M130 70l66-36" /><T x={256} y={30} a="end" s={11.5}>Warm, calm eye</T><Ar p={[232, 104, 186, 104]} /><T x={256} y={122} a="end" s={11.5}>Moves west</T><T x={130} y={152} k="b">Runs on warm sea water</T></>,
    () => <><path className="warmair" d="M92 58L196 78 150 134 70 136z" /><T x={118} y={112} s={11.5}>Warm air</T><T x={30} y={70} s={11.5}>Cold</T><path className="cold" d="M92 56Q92 104 58 140" />{[[91, 78], [84, 99], [73, 119]].map(([x, y]) => <path key={y} className="coldf" d={`M${x} ${y - 7}l12 9-14 4z`} />)}<path className="hot" d="M92 56q54-2 108 24" />{[[120, 57], [146, 61], [171, 68]].map(([x, y]) => <path key={x} className="hotf" d={`M${x - 7} ${y - 2}a7 7 0 0 1 14 4z`} />)}<T x={90} y={48} k="b" s={18}>L</T><Ar p={[196, 106, 242, 106]} /><T x={220} y={124} s={11.5}>Moves east</T><T x={130} y={155} k="b">Runs on warm air meeting cold</T><T x={186} y={54} s={11} a="start">Warm front</T></>,
  ],
  temples: [
    () => <><rect x="50" y="122" width="160" height="12" className="g" /><path className="ts" d="M58 122V92h52v30z" /><path className="ts" d="M58 92l26-20 26 20z" /><path className="t" d="M110 122V94q2-46 28-74h12q26 28 28 74v28z" /><ellipse cx="144" cy="18" rx="12" ry="4.5" className="g" /><path className="g" d="M141 14l3-11 3 11z" /><path className="hole" d="M136 122v-20a8 8 0 0 1 16 0v20z" /><path className="lon" opacity=".5" d="M144 26v66M130 40q-6 26-6 52M158 40q6 26 6 52" /><T x={186} y={48} a="start" s={11.5}>Curved tower</T><T x={130} y={152} k="b">Curves up to a point</T></>,
    () => <><rect x="6" y="122" width="248" height="10" className="g" />{[[86, 18], [92, 16], [98, 14], [104, 12]].map(([x, h], i) => <rect key={x} x={x - 10} y={100 - i * 17} width={2 * (120 - x)} height={h} className="t" />)}<rect x="74" y="114" width="72" height="8" className="t" /><path className="t" d="M97 49a13 14 0 0 1 26 0z" /><path className="g" d="M108 36l2-9 2 9z" /><path className="hole" d="M103 122v-13h14v13z" />{[0, 1, 2].map((i) => <rect key={i} x={186 + i * 5} y={102 - i * 15} width={44 - i * 10} height="13" className="ts" />)}<path className="ts" d="M198 72a10 8 0 0 1 20 0z" /><rect x="182" y="115" width="52" height="7" className="ts" /><rect x="22" y="112" width="40" height="8" className="sea" /><T x={42} y={104} s={11}>Tank</T><T x={208} y={56} s={11.5}>Gopuram</T><T x={110} y={20} s={11.5}>Stepped tower</T><T x={130} y={150} k="b">Climbs in steps</T></>,
  ],
  caves: [
    () => <><path className="gs" d="M20 34h160a43 43 0 0 1 0 86H20z" /><path className="lg" d="M20 34h160a43 43 0 0 1 0 86H20" />{[42, 62, 82, 102, 122, 142].map((x) => <Fragment key={x}><circle cx={x} cy="50" r="4" className="g" /><circle cx={x} cy="104" r="4" className="g" /></Fragment>)}<circle cx="184" cy="77" r="17" className="t" /><circle cx="184" cy="77" r="6" className="hole" /><T x={184} y={24} s={11.5}>Stupa</T><T x={92} y={81}>Prayer hall</T><T x={130} y={146} k="b">Seen from above: round end</T></>,
    () => <><rect x="72" y="36" width="116" height="84" className="gs" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={74 + i * 23} y="14" width="20" height="20" className="t" />)}{[0, 1, 2].map((i) => <Fragment key={i}><rect x="50" y={42 + i * 26} width="20" height="22" className="t" /><rect x="190" y={42 + i * 26} width="20" height="22" className="t" /></Fragment>)}<T x={130} y={82}>Hall</T><T x={240} y={82} s={11.5}>Rooms</T><T x={130} y={146} k="b">Seen from above: rooms around</T></>,
  ],
  buddhism: [
    () => <><circle cx="72" cy="66" r="38" className="l" strokeWidth="6" fill="none" /><circle cx="72" cy="66" r="8" className="t" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [x, y] = pt(36, a, 72, 66); return <line key={a} x1="72" y1="66" x2={x} y2={y} className="l" strokeWidth="3" /> })}{[176, 210].map((x) => <g key={x} className="t"><path d={`M${x - 11} 60q-2-20 11-20t11 20l-3 36a8 8 0 0 1-16 0z`} />{[-9, -4, 1, 6, 10].map((d, i) => <circle key={d} cx={x + d} cy={32 + Math.abs(i - 1.5) * 1.5} r="2.8" />)}</g>)}<T x={72} y={122} s={11.5}>Wheel</T><T x={193} y={122} s={11.5}>Footprints</T><T x={130} y={148} k="b">Only signs, no statue</T></>,
    () => <><circle cx="130" cy="40" r="28" className="ts" /><circle cx="130" cy="42" r="13" className="t" /><circle cx="130" cy="28" r="5" className="t" /><path className="t" d="M108 104q-4-46 22-46t22 46zM76 116q0-18 34-16h40q34-2 34 16z" /><ellipse cx="130" cy="98" rx="14" ry="5" className="ts" /><rect x="72" y="117" width="116" height="9" rx="4" className="g" /><T x={130} y={148} k="b">Statues are worshipped</T></>,
  ],
  jagir: [
    () => <><Man x={36} y={64} z={1.4} />{[0, 1, 2].map((i) => <Land key={i} x={6 + i * 91} t={['Area 1', 'Area 2', 'Area 3'][i]} />)}<path className="l" strokeDasharray="4 4" d="M39 98q45-46 86-4M134 94q42-44 86-4" /><T x={160} y={44} s={11.5}>Moved every few years</T><T x={130} y={155} k="b">Tax of the area is the salary</T></>,
    () => <>{[['Father', 40, 1.35], ['Son', 124, 1.2], ['Grandson', 208, 1.05]].map(([t, x, z], i) => <Fragment key={t}><Man x={x} y={56} z={z} /><T x={x} y={74} s={11.5}>{t}</T>{i < 2 && <Ar p={[x + 22, 44, x + 60, 44]} />}</Fragment>)}<rect x="6" y="92" width="248" height="40" rx="6" className="gs" /><T x={130} y={116}>The same land</T><T x={130} y={152} k="b">The right stays in the family</T></>,
  ],
  settlement: [
    () => <><Flow steps={[['Peasant', 'gs'], ['Zamindar', 't'], ['Company', 'ts']]} y={44} /><T x={130} y={110}>The zamindar is the owner</T><T x={130} y={132} k="b">Tax fixed for ever</T></>,
    () => <><Flow steps={[['Peasant', 't'], ['Company', 'ts']]} y={44} /><T x={130} y={36} s={11.5}>Straight</T><T x={130} y={110}>The peasant holds a patta</T><T x={130} y={132} k="b">Tax revised from time to time</T></>,
  ],
  hindulaw: [() => <Life from={60} />, () => <Life from={166} />],
  dyarchy: [() => <Raj who="Governor +|Council" subjects={['Police', 'Justice', 'Land tax']} answer="No" />, () => <Raj who="Governor +|ministers" subjects={['Education', 'Health', 'Local|bodies']} answer="Yes" />],
  nuclear: [
    () => <><circle cx="22" cy="72" r="5" className="g" /><Ar p={[32, 72, 60, 72]} k="lg" /><circle cx="94" cy="72" r="28" className="t" /><T x={94} y={76} k="on">U-235</T><Ar p={[128, 60, 154, 44]} /><Ar p={[128, 84, 154, 100]} /><circle cx="176" cy="36" r="18" className="ts" /><circle cx="176" cy="108" r="18" className="ts" />{[58, 72, 86].map((y) => <Fragment key={y}><circle cx="226" cy={y} r="4.5" className="g" /></Fragment>)}<Ar p={[134, 72, 214, 72]} k="lg" d="3 3" /><T x={226} y={46} s={11}>Neutrons</T><T x={22} y={94} s={11}>Neutron</T><T x={130} y={150} k="b">One big nucleus splits</T></>,
    () => <><circle cx="34" cy="38" r="15" className="ts" /><T x={34} y={42} s={13}>D</T><circle cx="34" cy="106" r="18" className="ts" /><T x={34} y={110} s={13}>T</T><Ar p={[54, 46, 88, 62]} /><Ar p={[56, 98, 88, 82]} /><circle cx="122" cy="72" r="27" className="t" /><T x={122} y={76} k="on">Helium</T><Ar p={[154, 72, 196, 72]} k="lg" /><circle cx="208" cy="72" r="5" className="g" /><T x={212} y={94} s={11}>Neutron</T><T x={196} y={38} s={11.5}>+ energy</T><T x={130} y={150} k="b">Two small nuclei join</T></>,
  ],
  missiles: [
    () => <><rect x="0" y="54" width="260" height="78" className="sea" opacity=".3" /><T x={254} y={68} a="end" s={11}>Atmosphere</T><rect x="0" y="132" width="260" height="10" className="g" /><path className="lg" strokeDasharray="4 4" d="M30 132Q130-92 230 132" /><path className="l" strokeWidth="4" d="M30 132Q46 96 62 70" /><path className="t" d="M126 14l18 6-18 6z" /><T x={70} y={96} a="start" s={11.5}>Rocket on</T><T x={130} y={52} s={11.5}>Falls freely</T><T x={130} y={155} k="b">High arc</T></>,
    () => <><rect x="0" y="54" width="260" height="78" className="sea" opacity=".3" /><T x={254} y={68} a="end" s={11}>Atmosphere</T><path className="g" d="M0 142v-10h40l26-16 26 16h38l30-22 32 22h68v10z" /><path className="l" strokeWidth="4" d="M14 128q8-22 26-22 18-12 34-12 22 12 48 8 24-14 44-14 24 10 40 20l22 12" /><path className="t" d="M150 78l22 8-22 8 5-8z" /><T x={120} y={78} a="end" s={11.5}>Engine on all the way</T><T x={130} y={155} k="b">Low, follows the ground</T></>,
  ],
  arvr: [
    () => <><rect x="10" y="22" width="240" height="98" rx="6" className="gs" /><path className="lg" d="M10 96h240M34 40h40v30H34zM54 40v30" /><rect x="112" y="34" width="112" height="72" rx="9" className="lphone" /><path className="t" d="M136 94V76a6 6 0 0 1 12 0v6h40v-6a6 6 0 0 1 12 0v18z" /><path className="t" d="M146 80V66h44v14z" /><T x={168} y={52} s={11}>Phone</T><T x={62} y={114} s={11.5}>Real room</T><T x={130} y={148} k="b">Something is added</T></>,
    () => <><path className="g" d="M40 118q-8-20 0-34-10-52 34-52 38 0 38 36l8 16-8 4v14q0 8-12 8h-8v8z" /><rect x="72" y="50" width="52" height="28" rx="7" className="t" /><path className="l" strokeWidth="5" d="M72 62H36" /><path className="ts" d="M130 54l22-26h100v92H152l-22-46z" /><path className="t" d="M152 104l28-34 20 20 16-16 36 30z" /><Sun x={226} y={48} r={7} /><T x={196} y={116} s={11}>Computer world</T><T x={130} y={148} k="b">Everything is replaced</T></>,
  ],
  cells: [
    () => <><rect x="50" y="10" width="160" height="118" rx="8" className="t" /><rect x="58" y="18" width="144" height="102" rx="6" className="hole" /><rect x="58" y="18" width="144" height="102" rx="6" className="ts" /><rect x="84" y="36" width="86" height="66" rx="14" className="sea" /><circle cx="186" cy="102" r="10" className="g" />{[[72, 34], [72, 98], [186, 32], [70, 66]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="8" ry="5" className="leaf" />)}<T x={127} y={66} s={11.5} k="white">One big</T><T x={127} y={80} s={11.5} k="white">vacuole</T><T x={214} y={26} a="start" s={11.5}>Wall</T><T x={46} y={102} a="end" s={11}>Chloro-</T><T x={46} y={114} a="end" s={11}>plast</T><T x={130} y={150} k="b">Wall, green parts, fixed shape</T></>,
    () => <><path className="ts" d="M66 60q8-44 64-46t70 38-12 66-68 14-54-72z" /><path className="l" d="M66 60q8-44 64-46t70 38-12 66-68 14-54-72z" /><circle cx="128" cy="72" r="17" className="g" /><T x={128} y={76} s={9.5} k="white">Nucleus</T>{[[92, 46], [170, 44], [168, 98], [98, 100], [150, 118]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="7" className="sea" />)}<T x={214} y={46} a="start" s={11}>Small</T><T x={214} y={58} a="start" s={11}>vacuoles</T><path className="lg" d="M212 46l-34-2" /><T x={130} y={152} k="b">No wall, shape can change</T></>,
  ],
  spacerocks: [
    () => <><Sun x={130} y={72} r={8} /><circle cx="130" cy="72" r="30" className="lg" fill="none" /><ellipse cx="130" cy="72" rx="116" ry="66" className="lg" fill="none" />{Array.from({ length: 60 }, (_, i) => { const r = 46 + ((i * 7) % 11); const [x, y] = pt(r, i * 6, 130, 72); return <circle key={i} cx={130 + (x - 130) * 1.45} cy={y} r={1.6 + (i % 3) * 0.6} className="t" /> })}<T x={130} y={112} s={10.5}>Mars</T><T x={22} y={16} s={11}>Jupiter</T><T x={130} y={155} k="b">A belt of rocks</T></>,
    () => <><Sun x={44} y={72} r={8} /><ellipse cx="138" cy="72" rx="116" ry="36" className="lg" fill="none" strokeDasharray="4 4" /><path className="tail" d="M74 40L134 4 83 51z" /><circle cx="78" cy="46" r="7" className="t" /><T x={142} y={16} a="start" s={11.5}>Tail</T><circle cx="253" cy="72" r="4" className="t" /><T x={238} y={76} a="end" s={11.5}>Far away: no tail</T><T x={130} y={148} k="b">Tail points away from the Sun</T></>,
  ],
}

export const PICS = {
  ...OLD, ...POLITY, ...M,
  foreign: [...OLD.fdi, M.ecb], cpiwpi: [...OLD.cpiwpi, M.deflator], cpcd: [...OLD.cpcd, M.call, M.zero], banks: [...OLD.banks, M.universal],
  parks: [...OLD.parks, ...M.reserves], iucn: [...OLD.iucn, M.cms, M.cbd], decomposer: [...OLD.decomposer, M.scavenger],
  waves: [...OLD.waves, M.love, M.rayleigh], gases: [M.freeGas, ...OLD.gases, M.hydrate], winds: [...OLD.winds, M.polar], cyclones: [...OLD.cyclones, M.tornado],
  temples: [...OLD.temples, M.vesara], caves: [M.stupa, ...OLD.caves], buddhism: [...OLD.buddhism, M.vajrayana], jagir: [M.iqta, ...OLD.jagir], settlement: [...OLD.settlement, M.mahal],
  missiles: [...OLD.missiles, M.glide], arvr: [...OLD.arvr, M.mixed], cells: [...OLD.cells, M.bacterium, M.virus], spacerocks: [...OLD.spacerocks, ...M.meteors],
}
