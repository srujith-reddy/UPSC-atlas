// Look-alike pictures: the items that were added when pairs grew into sets.
import { Fragment } from 'react'
import { Ar, Axes, Bars, Box, Cloud, Dots, Man, Sun, T, Tree, X } from './kit.jsx'

const Line = ({ d, d2, t, name }) => <><Axes /><T x={34} y={24} a="end" s={11}>Price</T><T x={240} y={148} a="end" s={11}>Years →</T><path className="l" strokeWidth="4" d={d} />{d2 && <path className="lg" strokeWidth="3" strokeDasharray="6 5" d={d2} />}<T x={140} y={16} k="b">{t}</T>{name && <T x={236} y={106} a="end" s={11}>{name}</T>}</>
// what flows, and what it does to the two sides of the government's account
const Flow2 = ({ come, what, owes, owns, on }) => (
  <>
    <Box x={84} y={10} w={92} h={32} t="Government" k="t" />{come ? <Ar p={[10, 26, 78, 26]} /> : <Ar p={[182, 26, 250, 26]} />}<T x={come ? 42 : 216} y={17} s={11}>{come ? 'In' : 'Out'}</T><T x={130} y={62} s={11.5}>{what}</T>
    {[['It owes', owes, 20], ['It owns', owns, 142]].map(([t, v, x]) => <Fragment key={t}><rect x={x} y="74" width="98" height="52" rx="7" className={v === 'No change' ? 'gs' : 'ts'} /><T x={x + 49} y={94}>{t}</T><T x={x + 49} y={114} k="b" s={11.5}>{v}</T></Fragment>)}
    <T x={130} y={148} k="b">{on ? 'One side changes: capital' : 'Nothing changes: revenue'}</T>
  </>
)
const Budget = ({ sides, months, t }) => (
  <>
    <rect x="50" y="8" width="160" height="70" rx="6" className={sides === 2 ? 'ts' : 'gs'} /><rect x="50" y="8" width="80" height="70" rx="6" className="t" /><T x={90} y={48} k="on">Spending</T><T x={170} y={48} k={sides === 2 ? '' : 'mute'}>Receipts</T>{sides === 1 && <X x={170} y={64} r={6} />}
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={12 + i * 20} y="96" width="17" height="16" rx="3" className={i < months ? 't' : 'gs'} />)}<T x={12} y={127} a="start" s={11}>April</T><T x={249} y={127} a="end" s={11}>March</T><T x={130} y={148} k="b">{t}</T>
  </>
)
const Bond = ({ who, bill, days }) => (
  <>
    <Axes /><rect x="70" y={bill ? 38 : 32} width="38" height={bill ? 94 : 100} className="ts" /><rect x="190" y="32" width="38" height="100" className="ts" />
    {bill ? <><rect x="190" y="32" width="38" height="6" className="t" /><path className="lg" strokeDasharray="3 3" d="M108 38h82" /><T x={149} y={62} s={11.5}>Your gain</T></> : <>{[116, 134, 152, 170].map((x) => <rect key={x} x={x} y="127" width="13" height="5" className="t" />)}<rect x="190" y="27" width="38" height="5" className="t" /><T x={149} y={104} s={11}>Interest</T><T x={149} y={118} s={11}>each half-year</T></>}
    <T x={89} y={24} k="b">{bill ? 'You pay less' : 'You pay 100'}</T><T x={209} y={20} k="b">You get 100</T><T x={89} y={148} s={11.5}>Today</T><T x={209} y={148} s={11.5}>{days}</T><T x={149} y={82} s={11}>{who}</T>
  </>
)
const Atom = ({ x, y }) => <g>{[0, 60, 120].map((a) => <ellipse key={a} cx={x} cy={y} rx="17" ry="6" className="l" transform={`rotate(${a} ${x} ${y})`} />)}<circle cx={x} cy={y} r="3.5" className="t" /></g>
const Flame = ({ x, y }) => <path className="flame" d={`M${x} ${y - 18}q14 12 9 24-3 8-9 8t-9-8q-3-8 3-12 1 5 4 5 4-6 2-17z`} />
const Drop = ({ x, y }) => <path className="drop" d={`M${x} ${y - 18}q15 18 15 25a15 14 0 0 1-30 0q0-7 15-25z`} />
const Hydrogen = ({ from, power, how, out }) => (
  <>
    {from === 'Water' ? <Drop x={32} y={76} /> : from === 'Coal' ? <path className="lump" d="M14 88l6-18 16-6 16 10 2 14z" /> : <Flame x={32} y={80} />}<T x={32} y={112} s={11}>{from}</T>
    {power === 'sun' ? <Sun x={106} y={22} r={8} /> : power === 'atom' ? <Atom x={106} y={22} /> : <Flame x={106} y={24} />}<Ar p={[106, 42, 106, 54]} k="lg" />
    <Ar p={[52, 78, 64, 78]} k="lg" /><Box x={68} y={58} w={76} h={42} t={how} k="t" s={11.5} />
    <Ar p={[148, 68, 180, 46]} /><circle cx="204" cy="34" r="17" className="t" /><T x={204} y={39} s={13} k="on">H₂</T>
    <Ar p={[148, 90, 178, 108]} k="lg" />
    {out === 'air' ? <><Cloud x={214} y={114} z={0.95} /><T x={214} y={114} k="b" s={11.5}>CO₂</T><T x={214} y={138} s={11}>into the air</T></>
      : out === 'store' ? <><path className="lg" d="M182 104h70" strokeWidth="3" /><rect x="190" y="110" width="54" height="20" rx="4" className="gs" /><T x={217} y={124} s={11.5} k="b">CO₂</T><T x={214} y={144} s={11}>stored below</T></>
      : out === 'solid' ? <><path className="lump" d="M192 126l6-20 18-4 18 8 4 16z" /><T x={214} y={142} s={11}>solid carbon</T></>
      : <><circle cx="206" cy="114" r="9" className="gs" /><circle cx="219" cy="114" r="9" className="gs" /><T x={212} y={138} s={11}>only oxygen</T></>}
  </>
)
const sea = { nino: ['M30 86h200v18Q170 116 110 112T30 106z', 150, 138], normal: ['M30 86h140Q130 98 94 112T30 120z', 60, 78], nina: ['M30 86h110Q96 96 74 122T30 134z', 48, 70] }
const Pacific = ({ k }) => (
  <>
    <rect x="30" y="86" width="200" height="60" className="sea" /><path className="warm" d={sea[k][0]} /><path d="M0 78h30v68H0zM230 74h30v72h-30z" className="g" /><T x={2} y={158} a="start" s={11}>Australia</T><T x={258} y={158} a="end" s={11}>Peru</T>
    {k === 'nino' ? <><Ar p={[208, 74, 184, 74]} d="3 3" /><Ar p={[90, 74, 72, 74]} d="3 3" /></> : k === 'normal' ? <Ar p={[206, 74, 104, 74]} /> : [222, 176, 130].map((x) => <Ar key={x} p={[x, 74, x - 42, 74]} />)}
    <Cloud x={sea[k][1]} y={34} z={k === 'nina' ? 1.15 : 0.9} /><path className="rain" d={`M${sea[k][1] - 14} 50l-4 10m14-10-4 10m14-10-4 10${k === 'nina' ? 'm14-10-4 10' : ''}`} />
    <T x={sea[k][1] + 34} y={24} a="start" s={11.5}>{{ nino: 'Weak winds', normal: 'Steady trade winds', nina: 'Strong trade winds' }[k]}</T><T x={sea[k][2]} y={102} s={11} k="dark">Warm</T>
    {k !== 'nino' && <><Ar p={[214, 140, 214, k === 'nina' ? 94 : 112]} k="lw" /><T x={206} y={134} a="end" s={11} k="white">{k === 'nina' ? 'More cold water' : 'Cold water'}</T></>}
  </>
)
const Indian = ({ plus }) => (
  <>
    <rect x="34" y="70" width="192" height="66" className="sea" /><path className="warm" d={plus ? 'M34 70h116q-30 12-50 24T34 104z' : 'M226 70H110q30 12 50 24t66 10z'} /><path d="M0 60h34v76H0zM226 60h34v76h-34z" className="g" /><path className="g" d="M112 0h40l-14 30-8 12-8-12z" /><T x={131} y={14} s={10.5} k="white">India</T>
    <Cloud x={plus ? 56 : 204} y={30} z={0.9} /><path className="rain" d={plus ? 'M42 44l-4 10m14-10-4 10m14-10-4 10' : 'M192 44l-4 10m14-10-4 10m14-10-4 10'} />{plus && <path className="rain" d="M120 46l-4 10m14-10-4 10m14-10-4 10" />}
    <T x={plus ? 72 : 188} y={86} s={11} k="dark">Warm</T><T x={plus ? 188 : 72} y={104} s={11} k="white">Cool</T><T x={2} y={150} a="start" s={11}>Africa</T><T x={258} y={150} a="end" s={11}>Indonesia</T><T x={130} y={155} k="b" s={11.5}>{plus ? 'Helps the monsoon' : 'Hurts the monsoon'}</T>
  </>
)
const heights = [[14, 'High'], [58, 'Middle'], [98, 'Low']]
const Sky = ({ at }) => (
  <>
    <rect x="0" y="136" width="260" height="24" className="g" /><Sun x={228} y={20} r={8} />
    {heights.map(([y, t], i) => <Fragment key={t}><rect x="4" y={y} width="4" height="34" className={at === i || at === 3 ? 't' : 'gs'} /><T x={14} y={y + 14} a="start" s={11}>{t}</T><T x={14} y={y + 27} a="start" s={11}>{['above 6 km', '2 to 6 km', 'below 2 km'][i]}</T></Fragment>)}
    {at === 0 && <>{[0, 1, 2].map((i) => <path key={i} className="wisp" d={`M${96 + i * 8} ${20 + i * 9}q26-12 48-2t40-6`} />)}<Ar p={[214, 40, 190, 130]} k="lsun" /><Ar p={[116, 130, 116, 54]} k="heat" /><Ar p={[132, 54, 132, 130]} k="heat" /><T x={140} y={96} a="start" s={11}>Heat held</T></>}
    {at === 1 && <>{[104, 142, 180].map((x) => <Cloud key={x} x={x} y={76} z={0.6} k="cl" />)}<Ar p={[216, 36, 200, 62]} k="lsun" /><Ar p={[150, 90, 140, 130]} k="lsun" d="4 4" /><T x={158} y={112} a="start" s={11}>Some light passes</T></>}
    {at === 2 && <><Cloud x={150} y={114} z={1.3} k="cl" /><Cloud x={110} y={116} z={1} k="cl" /><Ar p={[214, 36, 172, 86]} k="lsun" /><Ar p={[152, 82, 122, 34]} k="lsun" /><T x={116} y={24} s={11}>Light sent back</T></>}
    {at === 3 && <><path className="cl" d="M96 20h110l-26 12q14 14 2 28 14 16 0 34 8 26-14 26h-46q-20-2-12-24-14-16 2-34-12-16 6-30z" /><path className="bolt" d="M142 104l-9 16h9l-6 16 18-22h-9l5-10z" /><path className="rain" d="M118 122l-4 10m44-10-4 10m18-10-4 10" /><T x={222} y={92} s={11}>Thunder,</T><T x={222} y={106} s={11}>hail</T></>}
    <T x={130} y={152} k="white" s={11.5}>{['Surface gets warmer', 'Mixed effect', 'Surface gets cooler', 'Heavy rain'][at]}</T>
  </>
)
// Earth's radius is 11 here, so 1 unit is 580 km: every orbit is at its true distance
const Orbit = ({ r, t, sub, tilt, at }) => (
  <>
    {[12.3, 45.9, 72.7].map((q) => <circle key={q} cx="130" cy="76" r={q} className="lg" opacity=".45" strokeWidth="1" />)}<circle cx="130" cy="76" r="11" className="earth" />
    {tilt ? <ellipse cx="130" cy="76" rx={r * 0.35} ry={r + 0.4} className="l" transform="rotate(8 130 76)" /> : <circle cx="130" cy="76" r={r} className="l" strokeWidth={r < 20 ? 3 : 2} />}
    <circle cx={130 + at[0]} cy={76 + at[1]} r="4" className="t" /><T x={2} y={14} a="start" s={11}>To scale</T><T x={2} y={138} a="start" s={11.5} k="b">{t}</T><T x={2} y={153} a="start" s={11}>{sub}</T>
  </>
)
const Province = ({ x, y, t, k = 'gs', w = 60, h = 34 }) => <Box x={x} y={y} w={w} h={h} t={t} k={k} s={11} />
const Fall = ({ at }) => (
  <>
    <rect x="0" y="50" width="260" height="84" className="sea" opacity=".22" /><rect x="0" y="134" width="260" height="8" className="g" /><path className="lg" strokeDasharray="4 5" d="M24 14L226 130" />
    <T x={4} y={44} a="start" s={11}>Space</T><T x={4} y={128} a="start" s={11}>Air</T>
    {at === 0 && <><path className="t" d="M62 26l12-6 12 6 2 14-14 6-14-8z" /><T x={96} y={26} a="start" s={12} k="b">Still in space</T></>}
    {at === 1 && <><path className="tail" d="M92 48l76 54 8-10z" /><circle cx="174" cy="99" r="6" className="t" /><T x={166} y={66} a="start" s={12} k="b">Burning light</T></>}
    {at === 2 && <><path className="t" d="M206 136l4-14 14-4 12 8 2 10z" /><path className="bad" d="M194 134l-8-7M246 134l8-7" /><T x={190} y={108} s={12} k="b">On the ground</T></>}
    <T x={130} y={156} s={11}>{['A small rock', 'The shooting star you see', 'The piece that reached us'][at]}</T>
  </>
)
const Jab = ({ children, t }) => <><g transform="translate(6 34) rotate(28 40 14)"><rect x="4" y="6" width="50" height="18" rx="3" className="ts" /><rect x="4" y="6" width="30" height="18" rx="3" className="t" /><path className="lg" d="M54 15h22M-6 15h10M-6 8v14" strokeWidth="3" /></g>{children}<T x={130} y={150} k="b">{t}</T></>
const Germ = ({ x, y, r = 18, k = 't', spikes = true }) => <g>{spikes && Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; return <Fragment key={i}><line className="l" x1={x + r * Math.cos(a)} y1={y + r * Math.sin(a)} x2={x + (r + 6) * Math.cos(a)} y2={y + (r + 6) * Math.sin(a)} /><circle className="t" cx={x + (r + 8) * Math.cos(a)} cy={y + (r + 8) * Math.sin(a)} r="2.8" /></Fragment> })}<circle cx={x} cy={y} r={r} className={k} /></g>
const Cell = ({ children }) => <><path className="gs" d="M150 76q4-40 52-40t50 42-50 40-52-42z" />{children}</>
const Fence = ({ d }) => <path className="lg" strokeDasharray="4 5" d={d} />

const Tank = ({ x, y, w, h, liquid = 0, dots = 0 }) => <g><rect x={x} y={y} width={w} height={h} rx="10" className="gs" />{liquid > 0 && <path className="t" d={`M${x} ${y + h * (1 - liquid)}h${w}v${h * liquid - 10}a10 10 0 0 1-10 10h${20 - w}a10 10 0 0 1-10-10z`} />}{Array.from({ length: dots }, (_, i) => <circle key={i} cx={x + 8 + ((i * 0.618) % 1) * (w - 16)} cy={y + 8 + ((i + 0.5) / dots) * (h - 16)} r="2.6" className="t" />)}</g>
const Car = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path className="t" d="M-36 0v-14l12-3 10-13h26l12 13 12 3v14z" /><path className="hole" d="M-17-17l6-9h9v9zM2-26h8l8 9H2z" /><circle cx="-20" cy="1" r="7" className="g" /><circle cx="20" cy="1" r="7" className="g" /></g>

// six classes of an AQI on one bar, 0 to 500
const Aqi = ({ cuts, first, last, t }) => {
  const x = (v) => 10 + v * 0.48
  return (
    <>
      {cuts.slice(1).map((c, i) => <rect key={c} x={x(cuts[i])} y="66" width={x(c) - x(cuts[i]) - 1.5} height="26" rx="2" fill={['#3fa34d', '#a3c644', '#f2cf3b', '#ef8e2c', '#d8433b', '#7f2130'][i]} />)}
      {[0, first, 500].map((v) => <T key={v} x={x(v)} y={108} a={v === 0 ? 'start' : v === 500 ? 'end' : 'middle'} s={11.5}>{v}</T>)}
      <T x={x(0)} y={58} a="start" s={11.5}>Good</T><T x={x((first + 500) / 2)} y={58} s={11.5} k="b">{last}</T><path className="l" strokeWidth="3" d={`M${x(first)} 40v54`} /><T x={x(first)} y={34} s={11.5}>worst class starts</T><T x={130} y={143} k="b">{t}</T>
    </>
  )
}
// yearly PM2.5 limits, to one scale: 2 units for 1 µg/m³
const Limit = ({ v, other, t, who }) => <><Axes /><rect x="70" y={132 - v * 2} width="52" height={v * 2} className="t" /><rect x="164" y={132 - other * 2} width="52" height={other * 2} className="gs" /><T x={96} y={124 - v * 2} k="b" s={15}>{v}</T><T x={190} y={124 - other * 2} s={12}>{other}</T><T x={96} y={148} k="b" s={11.5}>{who[0]}</T><T x={190} y={148} s={11.5}>{who[1]}</T><T x={143} y={18} s={11.5}>{t}</T></>

// ten kinds of goods: full = duty gone, half = duty cut, grey = the duty stays
const Goods = ({ cut, y = 34, h = 50, zero }) => Array.from({ length: 10 }, (_, i) => <g key={i}><rect x={8 + i * 25} y={y} width="20" height={h} rx="3" className="gs" />{i < cut && (zero ? <rect x={8 + i * 25} y={y} width="20" height={h} rx="3" className="t" /> : <rect x={8 + i * 25} y={y + h * 0.45} width="20" height={h * 0.55} rx="3" className="t" />)}</g>)
const Parts = ({ rows, t, who }) => <>{rows.map(([n, k], i) => <Box key={n} x={6 + (i % 3) * 84} y={12 + Math.floor(i / 3) * 40} w={80} h={34} t={n} k={k} s={11.5} />)}<T x={130} y={114} s={11.5}>{who}</T><T x={130} y={142} k="b">{t}</T></>
const Bloc = ({ step }) => (
  <>
    {step === 3 && <rect x="52" y="24" width="156" height="76" rx="14" className="ts" />}{step > 0 && <rect x="52" y="24" width="156" height="76" rx="14" className="l" fill="none" strokeWidth="4" />}
    {[92, 168].map((x, i) => <g key={x}><circle cx={x} cy="62" r="25" className={step ? 'gs' : 'ts'} />{step === 0 && <circle cx={x} cy="62" r="25" className="l" strokeWidth={i ? 6 : 2.5} />}<T x={x} y={step > 1 ? 54 : 66} k="b">{'AB'[i]}</T></g>)}
    <Ar p={[119, 58, 141, 58]} /><Ar p={[141, 66, 119, 66]} /><T x={130} y={42} s={11}>0%</T>
    {step > 1 && <><Man x={86} y={78} z={0.75} /><Man x={162} y={78} z={0.75} /><T x={101} y={78} s={12} k="b">₹</T><T x={177} y={78} s={12} k="b">₹</T></>}
    <Ar p={[8, 62, step ? 46 : 60, 62]} k="lg" /><Ar p={[252, 62, step ? 214 : 200, 62]} k="lg" /><T x={24} y={54} s={11.5}>{step ? '10%' : '5%'}</T><T x={234} y={54} s={11.5}>{step ? '10%' : '20%'}</T>
    <T x={2} y={16} a="start" s={11}>Outsiders</T><T x={258} y={16} a="end" s={11}>Outsiders</T>
    {step === 3 && <T x={130} y={94} s={11} k="b">One policy</T>}
    <T x={130} y={120} s={11.5}>{['Each has its own duty outside', 'One duty wall outside', 'People and money cross too', 'All this, and one policy'][step]}</T>
    <T x={130} y={144} k="b">{['Only goods are free inside', '+ the same outer duty', '+ workers and capital', '+ money, budget, rules'][step]}</T>
  </>
)

export const MORE = {
  tradedeals: [
    () => <><rect x="8" y="42" width="66" height="44" rx="7" className="t" /><T x={41} y={69} k="on">India</T>{['Country A', 'Country B', 'Country C'].map((c, i) => <g key={c}><Ar p={[178, 28 + i * 36, 82, 52 + i * 12]} /><Box x={184} y={14 + i * 36} w={72} h={28} t={c} k="gs" s={11} /><rect x="122" y={29 + i * 27} width="30" height="16" rx="8" className="hole" /><T x={137} y={41 + i * 27} s={11} k="b">10%</T></g>)}<T x={130} y={142} k="b">Same duty for all, no favourite</T></>,
    () => <><rect x="4" y="38" width="74" height="54" rx="8" className="gs" /><T x={41} y={62} s={11.5}>Rich</T><T x={41} y={77} s={11.5}>country</T><rect x="182" y="38" width="74" height="54" rx="8" className="t" /><T x={219} y={62} s={11.5} k="on">Developing</T><T x={219} y={77} s={11.5} k="on">country</T><Ar p={[176, 52, 84, 52]} /><T x={130} y={43} s={11.5} k="b">pays 0%</T><Ar p={[84, 80, 176, 80]} k="lg" /><T x={130} y={97} s={11.5}>pays full duty</T><T x={130} y={140} k="b">A gift, only one way</T></>,
    () => <><T x={8} y={22} a="start" s={11.5}>Ten kinds of goods</T><Goods cut={3} /><T x={45} y={102} s={11.5}>Duty cut</T><T x={170} y={102} s={11.5}>Full duty stays</T><T x={130} y={140} k="b">Some goods, a lower duty</T></>,
    () => <><T x={8} y={22} a="start" s={11.5}>Ten kinds of goods</T><Goods cut={9} zero /><T x={110} y={102} s={11.5}>Duty is zero</T><T x={256} y={102} a="end" s={11.5}>Left out</T><T x={130} y={140} k="b">Most goods, no duty</T></>,
    () => <Parts rows={[['Goods', 't'], ['Services', 't'], ['Investment', 't'], ['Cooperation', 'ts']]} who="Singapore, Malaysia" t="FTA + services + investment" />,
    () => <Parts rows={[['Goods', 't'], ['Services', 't'], ['Investment', 't'], ['Patents', 'ts'], ['Digital', 'ts'], ['Govt buying', 'ts']]} who="Japan, South Korea, UAE, Oman" t="All that, and often more rules" />,
  ],
  tradeblocs: [() => <Bloc step={0} />, () => <Bloc step={1} />, () => <Bloc step={2} />, () => <Bloc step={3} />],
  airindex: [
    () => <Aqi cuts={[0, 50, 100, 200, 300, 400, 500]} first={400} last="Severe" t="8 pollutants, the worst one decides" />,
    () => <Aqi cuts={[0, 50, 100, 150, 200, 300, 500]} first={300} last="Hazardous" t="Another scale, so another number" />,
    () => <>{['Today', 'Day 1', 'Day 2', 'Day 3'].map((d, i) => <g key={d}><rect x={8 + i * 62} y="30" width="58" height="76" rx="7" className={i ? 'ts' : 't'} /><T x={37 + i * 62} y={50} s={11.5} k={i ? '' : 'on'}>{d}</T><T x={37 + i * 62} y={80} s={16} k={i ? 'b' : 'on'}>{[210, 260, 310, 240][i]}</T><T x={37 + i * 62} y={98} s={11} k={i ? '' : 'on'}>{i ? 'expected' : 'now'}</T></g>)}<T x={130} y={18} s={11.5}>AQI of a city (example)</T><T x={130} y={140} k="b">Tells the next days too</T></>,
    () => <><T x={10} y={28} a="start" s={11.5}>Life in clean air</T><rect x="10" y="34" width="236" height="22" rx="5" className="gs" /><T x={10} y={78} a="start" s={11.5}>Life in this air</T><rect x="10" y="84" width="196" height="22" rx="5" className="t" /><rect x="208" y="84" width="38" height="22" rx="5" className="dash" /><Ar p={[227, 124, 227, 110]} k="heat" /><T x={246} y={138} a="end" s={11.5}>Years lost</T><T x={10} y={150} a="start" k="b">PM2.5 turned into years</T></>,
    () => <Limit v={40} other={5} who={['India', 'WHO']} t="PM2.5 limit for a year, µg/m³" />,
    () => <Limit v={5} other={40} who={['WHO', 'India']} t="PM2.5 limit for a year, µg/m³" />,
  ],
  fuels: [
    () => <><path className="t" d="M44 38a26 22 0 0 1 52 0v52a26 14 0 0 1-52 0z" /><path className="g" d="M58 8h24v10H58z" /><T x={70} y={62} s={12} k="on">Liquid</T><Ar p={[102, 48, 140, 90]} />{[136, 154, 172, 190, 208, 226, 244, 145, 181, 217].map((x, i) => <circle key={x} cx={x} cy={i < 7 ? 104 : 95} r="4" className="t" />)}<path className="lg" d="M20 112h236" /><T x={192} y={62} s={11.5}>A leak sinks to</T><T x={192} y={78} s={11.5}>the floor</T><T x={130} y={144} k="b">Propane and butane, pressed</T></>,
    () => <><rect x="4" y="96" width="172" height="18" className="sea" /><path className="g" d="M10 78h158l-14 24H26z" />{[44, 84, 124].map((x) => <path key={x} className="t" d={`M${x - 18} 78a18 20 0 0 1 36 0z`} />)}<rect x="206" y="14" width="10" height="70" rx="5" className="gs" /><rect x="206" y="70" width="10" height="14" rx="5" className="t" /><circle cx="211" cy="90" r="10" className="t" /><T x={211} y={118} s={12} k="b">−162 °C</T><T x={90} y={30} s={11.5}>600 rooms of gas</T><T x={90} y={46} s={11.5}>fit in 1 room</T><T x={130} y={146} k="b">Methane, cooled to a liquid</T></>,
    () => <><Car x={62} y={100} /><T x={62} y={52} s={11.5}>Car, auto, bus</T><Tank x={124} y={44} w={64} h={46} dots={26} /><T x={156} y={106} s={11.5}>Strong tank</T><path className="ts" d="M200 90a26 26 0 0 1 52 0z" /><path className="l" strokeWidth="3" d="M200 90a26 26 0 0 1 52 0M226 90l18-14" /><T x={226} y={106} s={11.5} k="b">200 bar</T><T x={130} y={144} k="b">Methane, squeezed, still a gas</T></>,
    () => <><path className="g" d="M0 100h196v12H0z" />{[14, 44, 74, 104, 134, 164].map((x) => <circle key={x} cx={x} cy="106" r="3" className="t" />)}<path className="g" d="M186 74h10v38h-10z" /><rect x="164" y="64" width="86" height="12" rx="3" className="gs" /><path className="gs" d="M184 44h46v14h-46z" />{[196, 207, 218].map((x) => <path key={x} className="t" d={`M${x} 50q6 6 0 13q-6-7 0-13z`} />)}<T x={207} y={36} s={11.5}>Kitchen</T><Ar p={[30, 88, 110, 88]} /><T x={70} y={78} s={11.5}>Low pressure</T><T x={130} y={144} k="b">Methane, sent by pipe</T></>,
    () => <><Tank x={12} y={30} w={64} h={50} dots={22} /><T x={44} y={98} s={11.5}>CNG</T><T x={92} y={62} s={18} k="b">+</T><circle cx="128" cy="54" r="22" className="ts" /><T x={128} y={59} s={14} k="b">H₂</T><T x={128} y={98} s={11.5}>up to 1/5</T><Ar p={[156, 54, 178, 54]} /><path className="t" d="M184 32h70v40h-70z" /><path className="hole" d="M190 38h14v14h-14zM208 38h14v14h-14zM226 38h14v14h-14z" /><circle cx="200" cy="74" r="7" className="g" /><circle cx="238" cy="74" r="7" className="g" /><T x={219} y={98} s={11.5}>Bus</T><T x={130} y={142} k="b">CNG with some hydrogen</T></>,
    () => <><path className="lump" d="M8 92l10-18 14-8 16 8 12 18z" /><T x={34} y={108} s={11.5}>Waste</T><Ar p={[64, 80, 84, 80]} /><path className="ts" d="M90 92V70a28 26 0 0 1 56 0v22z" /><path className="t" d="M90 92V80h56v12z" /><circle cx="110" cy="66" r="3" className="t" /><circle cx="124" cy="60" r="3" className="t" /><circle cx="130" cy="70" r="3" className="t" /><T x={118} y={108} s={11.5}>No air inside</T><Ar p={[152, 80, 172, 80]} /><Car x={214} y={92} /><T x={214} y={52} s={11.5}>Works like CNG</T><T x={130} y={144} k="b">Methane from waste, renewable</T></>,
  ],
  flations: [
    () => <Line d="M46 116L226 44" t="Prices rise" />,
    () => <Line d="M46 122Q110 56 226 44" t="Rise slows down" />,
    () => <Line d="M46 48L226 104" t="Prices fall" />,
    () => <Line d="M46 116L226 34" d2="M46 88H226" t="Prices up, output flat" name="Output" />,
  ],
  ecb: () => <><Box x={6} y={34} w={76} h={42} t="Lender|abroad" k="gs" /><Box x={178} y={34} w={76} h={42} t="Indian|company" k="t" /><Ar p={[88, 46, 172, 46]} /><T x={130} y={36} s={11.5}>$ loan</T><Ar p={[172, 66, 88, 66]} /><T x={130} y={86} s={11.5}>$ and interest</T><T x={130} y={116} s={11.5}>If ₹ falls, each $ costs more</T><T x={130} y={140} k="b">A loan, so it is debt</T></>,
  deflator: () => <><T x={130} y={18} s={11.5}>Everything made in India</T>{[['Goods', 6], ['Services', 70], ['Exports', 134]].map(([t, x]) => <g key={t}><rect x={x} y="28" width="58" height="34" rx="6" className="t" /><T x={x + 29} y={49} s={11.5} k="on">{t}</T></g>)}<rect x="198" y="28" width="58" height="34" rx="6" className="dash" /><T x={227} y={49} s={11.5}>Imports</T><path className="bad" d="M204 34l46 22" /><T x={130} y={92}>GDP at today’s prices</T><path className="lg" d="M52 100h156" /><T x={130} y={117}>GDP at base-year prices</T><T x={130} y={146} k="b">× 100</T></>,
  call: () => <><Box x={6} y={46} w={74} h={42} t="Bank A" k="gs" /><Box x={180} y={46} w={74} h={42} t="Bank B" k="t" /><Ar p={[86, 58, 174, 58]} /><T x={130} y={48} s={11.5}>₹ tonight</T><Ar p={[174, 78, 86, 78]} k="lg" /><T x={130} y={96} s={11.5}>₹ back tomorrow</T><path className="moon" d="M134 10a12 12 0 1 0 8 20 14 14 0 0 1-8-20z" /><T x={130} y={134} k="b">One-day loan between banks</T></>,
  zero: () => <><Axes /><rect x="56" y="78" width="36" height="54" className="ts" /><rect x="196" y="78" width="36" height="54" className="ts" /><rect x="196" y="32" width="36" height="46" className="t" /><path className="lg" strokeDasharray="3 3" d="M92 78h104" /><T x={74} y={70} k="b">Pay 54</T><T x={214} y={24} k="b">Get 100</T><T x={144} y={60} s={11.5}>No interest</T><T x={144} y={74} s={11.5}>in between</T><T x={74} y={148} s={11.5}>Today</T><T x={214} y={148} s={11.5}>After 10 years</T></>,
  tbill: [() => <Bond bill who="by the Centre" days="In a year" />, () => <Bond bill who="by the Centre" days="Under 91 days" />, () => <Bond who="by the Centre" days="Years later" />, () => <Bond who="by a State" days="Years later" />],
  receipts: [
    () => <Flow2 come what="Taxes, dividends" owes="No change" owns="No change" />, () => <Flow2 come on what="A loan, or shares sold" owes="↑ if it borrows" owns="↓ if it sells" />,
    () => <Flow2 what="Salaries, pensions, interest" owes="No change" owns="No change" />, () => <Flow2 on what="Roads, or a loan repaid" owes="↓ if it repays" owns="↑ if it builds" />,
  ],
  votebudget: [() => <Budget sides={2} months={12} t="Whole year, new plans" />, () => <Budget sides={2} months={4} t="Till the new government’s budget" />, () => <Budget sides={1} months={2} t="Money for about two months" />],
  universal: () => <><Box x={96} y={44} w={68} h={48} t="Bank" k="t" /><Ar p={[14, 68, 90, 68]} /><T x={50} y={58} s={11.5}>Deposits</T>{[['Home', 14], ['Farmer', 38], ['Factory', 62], ['Exporter', 86], ['Cards', 110]].map(([t, y]) => <Fragment key={t}><Ar p={[168, 68, 198, y + 4]} /><T x={204} y={y + 8} a="start" s={11.5}>{t}</T></Fragment>)}<T x={130} y={144} k="b">Lends to everyone</T></>,
  reserves: [
    () => <>{[[8, 'Park'], [184, 'Park']].map(([x, t]) => <g key={x}><rect x={x} y="26" width="68" height="78" rx="8" className="gs" /><Tree x={x + 22} y={92} z={0.9} /><Tree x={x + 48} y={92} z={0.7} /><T x={x + 34} y={42} s={11.5}>{t}</T></g>)}<path className="ts" d="M76 56h108v36H76z" /><Ar p={[84, 74, 176, 74]} /><T x={130} y={50} s={11.5}>Corridor</T><T x={130} y={124} s={11.5}>Government land</T><T x={130} y={146} k="b">Joins or guards two parks</T></>,
    () => <><path className="ts" d="M20 40h150v66H20z" /><Fence d="M20 40h150v66H20z" /><Tree x={54} y={98} /><Tree x={90} y={98} z={0.8} /><path className="g" d="M116 98V78l16-12 16 12v20z" />{[196, 216, 236].map((x) => <Man key={x} x={x} y={98} z={1.1} />)}<Ar p={[188, 62, 160, 62]} /><T x={216} y={62} s={11.5}>“Our land”</T><T x={95} y={30} s={11.5}>Private or village land</T><T x={130} y={134} k="b">People offer it themselves</T></>,
    () => <><ellipse cx="96" cy="76" rx="90" ry="64" className="gs" /><ellipse cx="96" cy="76" rx="60" ry="42" className="ts" /><ellipse cx="96" cy="76" rx="30" ry="21" className="t" /><T x={96} y={80} s={11} k="on">Core</T><T x={96} y={110} s={11}>Buffer</T><T x={96} y={133} s={11}>Transition</T>{[['No use', 66, 126], ['Research', 92, 150], ['People live', 118, 170]].map(([t, y, x]) => <Fragment key={t}><path className="lg" d={`M${x} ${y - 4}H190`} /><T x={194} y={y} a="start" s={11}>{t}</T></Fragment>)}<T x={222} y={36} s={11} k="b">Three rings</T></>,
  ],
  cms: () => <><ellipse cx="54" cy="92" rx="46" ry="24" className="gs" /><ellipse cx="208" cy="58" rx="46" ry="24" className="gs" /><T x={54} y={104} s={11.5}>Winter home</T><T x={208} y={62} s={11.5}>Summer home</T><path className="l" strokeDasharray="5 5" d="M56 78Q116 14 184 40" /><Ar p={[176, 36, 188, 42]} />{[[86, 48], [112, 34], [140, 26]].map(([x, y]) => <path key={x} className="l" strokeWidth="3" d={`M${x - 9} ${y - 4}q6-4 9 3 3-7 9-3`} />)}<T x={130} y={146} k="b">Animals that cross countries</T></>,
  cbd: () => <>{[['Save', 'all kinds|of life', 8], ['Use', 'without|finishing it', 92], ['Share', 'the gains|fairly', 176]].map(([t, s, x]) => <Fragment key={t}><rect x={x} y="18" width="76" height="100" rx="8" className="ts" /><rect x={x} y="18" width="76" height="30" rx="8" className="t" /><T x={x + 38} y={38} k="on">{t}</T>{s.split('|').map((l, i) => <T key={l} x={x + 38} y={76 + i * 16} s={11.5}>{l}</T>)}</Fragment>)}<T x={130} y={146} k="b">Three aims for all life</T></>,
  scavenger: () => <><rect x="0" y="110" width="260" height="12" className="g" /><path className="gs" d="M120 110q6-26 46-24t60 14l12-4-4 14z" /><path className="lg" d="M150 90v18M164 88v20M178 88v20M192 91v17" /><path className="t" d="M34 104q-2-44 34-48l10-16q8-12 18-4l16 8-14 4q-4 10-10 18 4 30-18 38l-4 6h-8l2-6z" /><path className="on" d="M94 40h3v3h-3z" /><path className="ts" d="M40 98q0-26 28-34-4 26-28 34z" /><T x={186} y={76} s={11.5}>Dead animal</T><T x={130} y={146} k="b">Comes first, tears the flesh</T></>,
  hydrogen: [
    () => <Hydrogen from="Water" power="sun" how="Electro-|lysis" out="oxygen" />, () => <Hydrogen from="Gas" power="fire" how="Steam|reforming" out="air" />, () => <Hydrogen from="Gas" power="fire" how="Steam|reforming" out="store" />,
    () => <Hydrogen from="Water" power="atom" how="Electro-|lysis" out="oxygen" />, () => <Hydrogen from="Gas" power="fire" how="Heat, no|air" out="solid" />, () => <Hydrogen from="Coal" power="fire" how="Gasifi-|cation" out="air" />,
  ],
  nino: [() => <Pacific k="nino" />, () => <Pacific k="normal" />, () => <Pacific k="nina" />],
  iod: [() => <Indian plus />, () => <Indian />],
  clouds: [() => <Sky at={0} />, () => <Sky at={1} />, () => <Sky at={2} />, () => <Sky at={3} />],
  love: () => <><path className="l" strokeWidth="9" d={`M16 62${Array.from({ length: 46 }, (_, i) => `L${21 + i * 5} ${(62 - 18 * Math.sin((i + 1) / 46 * Math.PI * 5)).toFixed(1)}`).join('')}`} /><Ar p={[88, 22, 172, 22]} k="lg" /><T x={180} y={26} a="start" s={11.5}>wave</T><T x={130} y={106} s={11.5}>Seen from above</T><T x={130} y={124}>Ground: side to side, flat</T><T x={130} y={148} k="b">Surface wave, cracks walls</T></>,
  rayleigh: () => <><path className="ts" d={`M10 110V60${Array.from({ length: 48 }, (_, i) => `L${15 + i * 5} ${(58 - 13 * Math.sin((i + 1) / 48 * Math.PI * 5)).toFixed(1)}`).join('')}V110z`} />{[62, 130, 198].map((x) => <g key={x}><circle cx={x} cy="82" r="13" className="l" /><Ar p={[x - 4, 69, x - 7, 70]} /></g>)}<Ar p={[88, 20, 172, 20]} k="lg" /><T x={180} y={24} a="start" s={11.5}>wave</T><T x={130} y={127}>Ground: rolls in circles</T><T x={130} y={148} k="b">Comes last, much damage</T></>,
  freeGas: () => <><rect x="0" y="34" width="260" height="126" className="gs" /><path className="g" d="M0 104Q130 20 260 104v-14Q130 6 260 90L260 90Q130 6 0 90z" /><path className="ts" d="M34 96Q130 40 226 96z" />{[[96, 82], [112, 74], [150, 74], [166, 82], [130, 88], [186, 90], [74, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" className="t" />)}<path className="l" strokeWidth="5" d="M130 14v56" /><Ar p={[142, 34, 142, 14]} /><T x={152} y={24} a="start" s={11.5}>Flows up itself</T><T x={130} y={118} s={11.5}>Porous rock under a cap</T><T x={130} y={146} k="b">Gas is free in the pores</T></>,
  hydrate: () => <><rect x="0" y="22" width="260" height="70" className="sea" /><path className="gs" d="M0 92q60-8 130 0t130 0v68H0z" /><T x={14} y={42} a="start" k="white" s={11.5}>Deep, cold sea</T>{[[70, 112], [130, 112], [190, 112]].map(([x, y]) => <g key={x}><path className="l" d={`M${x} ${y - 15}l13 7.500v15l-13 7.500-13-7.500v-15z`} /><circle cx={x} cy={y} r="5.5" className="t" /></g>)}<T x={228} y={116} s={11}>Ice cage</T><T x={130} y={148} k="b">Gas locked inside ice</T></>,
  polar: () => <PolarGlobe />,
  tornado: () => <><Cloud x={120} y={36} z={1.7} /><path className="t" d="M88 48h72q-10 26-22 40t-10 40h-8q0-22-10-40T88 48z" /><path className="lon" opacity=".6" d="M96 62h54M104 78h38M112 94h20M116 110h12" /><rect x="0" y="128" width="260" height="8" className="g" /><path className="gs" d="M196 128v-18l14-10 14 10v18z" /><T x={210} y={92} s={11.5}>A house</T><T x={30} y={104} s={11.5}>On land</T><T x={130} y={153} k="b">Small, short, very violent</T></>,
  vesara: () => <><rect x="40" y="122" width="180" height="10" className="g" /><path className="ts" d="M60 122l6-8 8 4 8-8 10 4h76l10-4 8 8 8-4 6 8z" /><path className="t" d="M82 110V88h96v22z" /><path className="t" d="M88 86q2-14 10-16h64q8 2 10 16zM97 68q2-13 9-15h48q7 2 9 15zM106 51q2-11 8-13h32q6 2 8 13z" /><path className="t" d="M114 36a16 12 0 0 1 32 0z" /><path className="g" d="M127 24l3-12 3 12z" /><path className="hole" d="M122 110V96a8 8 0 0 1 16 0v14z" /><path className="lon" opacity=".5" d="M130 40v48" /><T x={186} y={62} a="start" s={11}>Steps, but</T><T x={186} y={76} a="start" s={11}>curved</T><T x={4} y={112} a="start" s={11}>Star base</T><T x={130} y={152} k="b">A bit of both</T></>,
  stupa: () => <><rect x="30" y="112" width="200" height="8" className="g" /><path className="t" d="M66 112a64 58 0 0 1 128 0z" /><rect x="118" y="42" width="24" height="13" className="ts" /><path className="lg" strokeWidth="3" d="M130 42V16" />{[[20, 10], [28, 16], [35, 22]].map(([y, w]) => <path key={y} className="g" d={`M${130 - w / 2 + 3} ${y}h${w - 6}l3 4h-${w}z`} />)}{[40, 52, 208, 220].map((x) => <path key={x} className="lg" strokeWidth="3" d={`M${x} 112V94`} />)}<path className="lg" d="M36 98h24M200 98h24M36 105h24M200 105h24" /><rect x="123" y="86" width="14" height="10" className="hole" /><T x={130} y={80} s={11} k="on">Relics</T><T x={156} y={28} a="start" s={11}>Umbrella</T><T x={130} y={146} k="b">Solid: you walk around it</T></>,
  vajrayana: () => <><circle cx="82" cy="70" r="56" className="ts" /><rect x="46" y="34" width="72" height="72" className="gs" transform="rotate(0 82 70)" /><rect x="56" y="44" width="52" height="52" className="ts" transform="rotate(45 82 70)" /><circle cx="82" cy="70" r="20" className="t" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={82 + 13 * Math.cos(a * Math.PI / 180)} cy={70 + 13 * Math.sin(a * Math.PI / 180)} r="4" className="hole" />)}<T x={200} y={44} s={12} k="b">Mandala</T><T x={200} y={64} s={11.5}>+ mantra</T><T x={200} y={82} s={11.5}>+ ritual</T><T x={200} y={100} s={11.5}>+ a guru</T><T x={130} y={150} k="b">A quicker, secret way</T></>,
  iqta: () => <><Man x={36} y={64} z={1.4} /><rect x="60" y="24" width="124" height="58" rx="8" className="gs" /><T x={122} y={46} s={11.5}>His area</T><T x={122} y={64} s={11.5}>He rules and collects</T><Ar p={[186, 40, 206, 30]} /><T x={212} y={32} a="start" s={11}>His pay</T><Ar p={[186, 54, 206, 54]} /><T x={212} y={58} a="start" s={11}>Soldiers</T><Ar p={[186, 68, 206, 80]} /><T x={212} y={85} a="start" s={11}>Sultan</T><T x={130} y={112} s={11.5}>Can be moved</T><T x={130} y={138} k="b">Tax area for pay and soldiers</T></>,
  mahal: () => <><rect x="6" y="26" width="120" height="66" rx="10" className="ts" />{[26, 50, 74, 98].map((x) => <path key={x} className="t" d={`M${x - 9} 78V64l12-9 12 9v14z`} />)}<T x={66} y={44} s={11.5}>The whole village</T><Ar p={[132, 60, 176, 60]} /><T x={154} y={50} s={11}>As one</T><Box x={182} y={40} w={72} h={40} t="Company" k="gs" s={11.5} /><T x={130} y={116}>All are answerable together</T><T x={130} y={138} k="b">Tax revised from time to time</T></>,
  acts: [
    () => <><T x={130} y={16} s={11.5}>The Centre’s council</T><Dots n={24} on={(i) => (i < 9 ? 't' : 'g')} cols={8} x={60} y={36} /><T x={130} y={104} s={11.5}>27 of 69 elected</T><Box x={62} y={112} w={136} h={24} t="Separate Muslim seats" k="ts" s={11} /><T x={130} y={154} k="b">Seats, but little power</T></>,
    () => <><Box x={64} y={6} w={132} h={26} t="Centre: 2 Houses" k="gs" s={11.5} /><Ar p={[130, 34, 130, 48]} k="lg" /><rect x="26" y="52" width="208" height="70" rx="8" className="gs" /><T x={130} y={67} s={11.5}>Province</T><Box x={34} y={74} w={94} h={40} t="Reserved|Governor" k="ts" s={11} /><Box x={132} y={74} w={94} h={40} t="Transferred|Ministers" k="t" s={11} /><T x={130} y={146} k="b">Dyarchy in the provinces</T></>,
    () => <><rect x="26" y="4" width="208" height="50" rx="8" className="dash" /><T x={130} y={18} s={11}>Centre: planned, not begun</T><Province x={34} y={23} w={94} h={26} t="Reserved" /><Province x={132} y={23} w={94} h={26} t="Transferred" /><Ar p={[130, 57, 130, 70]} k="lg" /><rect x="26" y="74" width="208" height="48" rx="8" className="t" /><T x={130} y={94} k="on">Province</T><T x={130} y={111} k="on" s={11.5}>Run by its own ministers</T><T x={130} y={146} k="b">Dyarchy moves up</T></>,
  ],
  glide: () => <><rect x="0" y="54" width="260" height="78" className="sea" opacity=".3" /><T x={254} y={68} a="end" s={11}>Atmosphere</T><rect x="0" y="132" width="260" height="10" className="g" /><path className="l" strokeWidth="4" d="M20 132Q36 60 84 30" /><path className="lg" strokeDasharray="4 4" d="M84 30q22-8 40 28 16 16 32 2 16 14 32 24 22 4 44 48" /><path className="t" d="M150 54l20 6-18 9z" /><T x={92} y={20} a="start" s={11.5}>Rocket drops off</T><T x={112} y={104} s={11.5}>Glides and turns, Mach 5+</T><T x={130} y={155} k="b">Up like a ball, then skims</T></>,
  mixed: () => <><rect x="10" y="22" width="240" height="98" rx="6" className="gs" /><path className="lg" d="M10 100h240M34 40h34v28H34z" /><path className="t" d="M134 100V64a22 18 0 0 1 44 0v36z" /><path className="lon" d="M142 62h28M142 76h28" /><rect x="92" y="82" width="64" height="7" className="g" /><path className="g" d="M98 88h5v18h-5zM145 88h5v18h-5z" /><T x={124} y={76} s={11} a="end">Real table</T><T x={214} y={62} s={11}>Computer</T><T x={214} y={76} s={11}>robot</T><T x={214} y={90} s={11}>behind it</T><T x={130} y={148} k="b">Real and computer things meet</T></>,
  bacterium: () => <><rect x="50" y="34" width="150" height="72" rx="36" className="t" /><rect x="56" y="40" width="138" height="60" rx="30" className="hole" /><rect x="56" y="40" width="138" height="60" rx="30" className="ts" /><path className="l" strokeWidth="3" d="M92 70q10-18 22 0t22 0 22 0q-10 18-22 4t-22 4-22-8z" />{[[78, 58], [84, 86], [168, 60], [160, 86], [120, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" className="g" />)}<path className="l" d="M200 70q12-14 22 0t24-2" /><T x={126} y={24} s={11.5}>DNA lies free</T><T x={228} y={92} s={11}>Tail</T><T x={34} y={56} s={11} a="end">Wall</T><T x={130} y={128} s={11.5}>No nucleus</T><T x={130} y={150} k="b">A simple cell, lives alone</T></>,
  virus: () => <><Germ x={86} y={70} r={28} /><circle cx="86" cy="70" r="21" className="hole" /><circle cx="86" cy="70" r="21" className="ts" /><path className="l" strokeWidth="3" d="M74 70q6-14 12 0t12 0" /><Ar p={[130, 70, 158, 70]} /><path className="gs" d="M168 70q2-34 42-34t42 36-42 32-42-34z" /><circle cx="212" cy="70" r="11" className="g" /><T x={210} y={24} s={11.5}>Living cell</T><T x={86} y={126} s={11.5}>Protein coat</T><T x={130} y={150} k="b">Not a cell: must enter one</T></>,
  vaccines: [
    () => <Jab t="The whole germ, killed"><Ar p={[100, 76, 130, 76]} /><Germ x={196} y={74} r={24} k="gs" /><X x={196} y={74} r={11} /></Jab>,
    () => <Jab t="A harmless virus brings one gene"><Ar p={[90, 76, 104, 76]} /><path className="ts" d="M126 56l17 10v20l-17 10-17-10V66z" /><path className="l" strokeWidth="3" d="M117 76q4-9 9 0t9 0" /><Cell><Ar p={[148, 76, 172, 76]} /><path className="l" strokeWidth="3" d="M178 76q4-9 9 0t9 0" /><Ar p={[202, 76, 216, 76]} /><circle cx="230" cy="70" r="5" className="t" /><circle cx="234" cy="84" r="5" className="t" /></Cell><T x={126} y={114} s={11}>Carrier</T><T x={258} y={132} a="end" s={11}>Your cell makes the protein</T></Jab>,
    () => <Jab t="A message, with no virus"><Ar p={[90, 76, 104, 76]} /><circle cx="126" cy="76" r="17" className="dash" /><path className="l" strokeWidth="3" d="M115 76q4-9 8 0t8 0 7 0" /><Cell><Ar p={[148, 76, 172, 76]} /><path className="l" strokeWidth="3" d="M177 76q4-9 8 0t8 0 7 0" /><Ar p={[204, 76, 218, 76]} /><circle cx="232" cy="70" r="5" className="t" /><circle cx="235" cy="84" r="5" className="t" /></Cell><T x={126} y={114} s={11}>Fat bubble</T><T x={258} y={132} a="end" s={11}>Your cell makes the protein</T></Jab>,
    () => <Jab t="Just one piece of the germ"><Ar p={[90, 76, 124, 76]} />{[[150, 60], [174, 74], [152, 92], [198, 58], [204, 90], [226, 72]].map(([x, y]) => <g key={x}><path className="l" strokeWidth="3" d={`M${x} ${y + 12}V${y + 3}`} /><circle cx={x} cy={y} r="5.5" className="t" /></g>)}<T x={188} y={122} s={11}>Made in a factory</T></Jab>,
  ],
  orbits: [() => <Orbit r={12.3} t="Very near" sub="a round in 90 minutes" at={[12.3, 0]} />, () => <Orbit r={12.3} tilt t="Over the poles" sub="same local time" at={[1.5, -12.6]} />, () => <Orbit r={45.9} t="Middle" sub="2 rounds a day" at={[32.5, -32.5]} />, () => <Orbit r={72.7} t="Very far" sub="1 round a day" at={[72.7, 0]} />],
  meteors: [() => <Fall at={0} />, () => <Fall at={1} />, () => <Fall at={2} />],
}

function PolarGlobe() {
  const Y = (lat) => 80 - 72 * Math.sin(lat * Math.PI / 180), W = (lat) => 72 * Math.cos(lat * Math.PI / 180)
  return (
    <>
      <circle cx="130" cy="80" r="72" className="gs" />{[1, -1].map((s) => <path key={s} className="ts" d={`M${130 - W(60)} ${Y(60 * s)}A72 72 0 0 ${s > 0 ? 1 : 0} ${130 + W(60)} ${Y(60 * s)}z`} />)}
      {[60, 30, 0, -30, -60].map((l) => <Fragment key={l}><line x1={130 - W(l)} x2={130 + W(l)} y1={Y(l)} y2={Y(l)} className="lg" strokeDasharray={l ? '3 3' : ''} /><T x={210} y={Y(l) + 4} a="start" s={11}>{Math.abs(l)}°{l > 0 ? ' N' : l < 0 ? ' S' : ''}</T></Fragment>)}
      <Ar p={[142, 10, 126, 17]} /><Ar p={[142, 150, 126, 143]} /><T x={50} y={84} a="end" s={11.5}>Equator</T><T x={96} y={12} a="end" s={11.5}>Cold, dry</T>
    </>
  )
}
