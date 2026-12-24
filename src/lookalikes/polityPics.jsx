// Look-alike pictures: polity. One scene for each set, drawn again for each item, so that only the difference changes.
import { Fragment } from 'react'
import { Ar, Bars3, Box, Court, Dots, House, Man, Paper, T, Tick, X } from './kit.jsx'

const Yes = ({ on, x, y }) => (on ? <Tick x={x} y={y} /> : <X x={x} y={y} r={5} />)
const Bill = ({ both, special, rs, joint, back }) => (
  <>
    <House x={36} y={54} /><House x={124} y={54} k={rs === 1 ? 'ts' : 't'} /><Man x={220} y={54} z={1.4} k="g" />
    {both ? <><Ar p={[66, 34, 94, 34]} /><Ar p={[94, 44, 66, 44]} /></> : <Ar p={[66, 39, 94, 39]} />}<Ar p={[154, 39, 198, 39]} />
    <T x={36} y={69} s={11}>Lok Sabha</T><T x={124} y={69} s={11}>Rajya Sabha</T><T x={220} y={69} s={11}>President</T>
    <T x={4} y={95} a="start" s={11.5}>Rajya Sabha’s power</T><Bars3 x={134} y={86} n={rs} /><T x={200} y={95} a="start" s={11}>{rs === 1 ? '14 days' : special ? 'full' : 'can fight'}</T>
    <T x={4} y={119} a="start" s={11.5}>Joint sitting</T><Yes on={joint} x={142} y={115} />
    <T x={4} y={143} a="start" s={11.5}>President can return</T><Yes on={back} x={142} y={139} />
    <T x={200} y={121} s={11} k="b">{special ? 'Special' : 'Simple'}</T><T x={200} y={135} s={11}>majority</T>
  </>
)
// three layers of time: the House, its sessions, the sittings of a session
const Stop = ({ at }) => {
  const live = (i) => (at < i ? 't' : 'gs')
  return (
    <>
      <T x={4} y={16} a="start" s={11.5}>The House</T><rect x="4" y="22" width={at === 3 ? 140 : 252} height="20" rx="4" className={at === 3 ? 't' : 'ts'} />
      <T x={4} y={62} a="start" s={11.5}>Session</T><rect x="4" y="68" width="140" height="20" rx="4" className={at >= 2 ? 't' : 'ts'} />{at < 3 && <rect x="176" y="68" width="80" height="20" rx="4" className="ts" />}
      <T x={4} y={108} a="start" s={11.5}>Sittings</T>{[0, 1, 2, 3].map((i) => <rect key={i} x={4 + i * 36} y="114" width="32" height="20" rx="4" className={i === 1 && at === 0 ? 't' : i === 3 && at === 1 ? 't' : at >= 2 ? 't' : 'ts'} />)}{at < 3 && [176, 217].map((x) => <rect key={x} x={x} y="114" width="38" height="20" rx="4" className={live(9)} opacity=".35" />)}
      {at === 0 ? <path className="bad" d="M74 108v32" /> : <path className="bad" d={`M149 ${[0, 108, 62, 16][at]}V140`} />}
      <T x={130} y={155} k="b">{['Work goes on after a break', 'No date given for the next sitting', 'The whole session is over', 'The House is over: election'][at]}</T>
      {at === 3 && <T x={202} y={36} s={11.5}>New House</T>}
    </>
  )
}
const Benches = ({ hit }) => Array.from({ length: 12 }, (_, i) => <Man key={i} x={24 + (i % 6) * 22} y={58 + Math.floor(i / 6) * 28} z={0.85} k={hit(i) ? 't' : 'g'} />)
const Citizen = ({ x, y }) => <Man x={x} y={y} z={1.6} k="t" />
const Gate = ({ x, t, open }) => <g><rect x={x - 19} y="50" width="4" height="54" className="g" /><rect x={x + 15} y="50" width="4" height="54" className="g" /><rect x={x - 19} y="46" width="38" height="6" className="g" />{!open && <path className="bad" d={`M${x - 14} 62h28M${x - 14} 76h28M${x - 14} 90h28`} />}<T x={x} y={122} s={11}>{t}</T></g>
const Case = ({ after }) => (
  <>
    <T x={4} y={14} a="start" s={11.5}>A case in a lower court</T>
    <rect x="4" y="58" width="150" height="24" rx="5" className={after ? 'gs' : 'ts'} /><T x={48} y={74} s={11.5}>Hearing</T><Paper x={184} y={70} k={after ? 't' : 'gs'} /><T x={184} y={102} s={11.5}>Order</T><path className="lg" strokeDasharray="4 4" d="M200 70h54" />
    {after ? <><path className="bad" d="M166 50l36 40M202 50l-36 40" /><Court x={232} y={52} z={0.7} /><Ar p={[222, 56, 206, 64]} /><T x={130} y={140} k="b">After the order: cancelled</T></>
      : <><path className="bad" d="M108 48v44" /><Court x={108} y={46} z={0.6} /><T x={130} y={118} s={11.5}>No order can come now</T><T x={130} y={140} k="b">Before the order: stop</T></>}
  </>
)
// a sentence as a bar of years: before on top, after below
const Sentence = ({ before, bk = 'g', after, ak = 't', text, note, w = 220, aw }) => (
  <>
    <T x={16} y={22} a="start" s={11.5}>Before</T><rect x="16" y="28" width={w} height="26" rx="5" className={bk} /><T x={16 + w / 2} y={45} k="white">{before}</T>
    <Ar p={[40, 60, 40, 80]} k="lg" />
    <T x={56} y={76} a="start" s={11.5}>After</T>{aw ? <><rect x="16" y="86" width={aw} height="26" rx="5" className={ak} /><T x={16 + aw / 2} y={103} k={ak === 't' ? 'on' : 'white'}>{after}</T></> : <><rect x="16" y="86" width={w} height="26" rx="5" className="dash" /><T x={16 + w / 2} y={103}>{after}</T></>}
    {note && <T x={24 + aw} y={103} a="start" s={11.5}>{note}</T>}
    <T x={130} y={140} k="b">{text}</T>
  </>
)
const Money = ({ at }) => <>{['Plan', 'Spend', 'Audit'].map((t, i) => <Fragment key={t}><rect x={8 + i * 86} y="118" width="72" height="24" rx="5" className={at === i ? 't' : 'gs'} /><T x={44 + i * 86} y={134} k={at === i ? 'on' : ''} s={11.5}>{t}</T>{i < 2 && <Ar p={[81 + i * 86, 130, 92 + i * 86, 130]} k="lg" />}</Fragment>)}</>
const Council = ({ ls, rs }) => <><Dots n={ls + rs} on={(i) => (i < ls ? 't' : 'g')} cols={10} x={40} y={34} /><T x={130} y={17} k="b">{ls + rs} members</T><T x={130} y={100} s={11.5}>{rs ? `${ls} Lok Sabha + ${rs} Rajya Sabha` : 'All from Lok Sabha'}</T></>
const Officer = ({ art, house, inside }) => (
  <>
    <rect x="8" y="34" width="68" height="72" rx="5" className="gs" /><path className="lg" d="M18 34v72" /><T x={47} y={66} s={11}>{art ? 'Article' : 'Not in'}</T><T x={47} y={82} k="b" s={art ? 16 : 11}>{art || 'the book'}</T><T x={42} y={122} s={11}>Constitution</T>
    <House x={176} y={106} z={1.75} k="gs" /><Man x={inside ? 176 : 240} y={104} z={1.5} />{!inside && <X x={224} y={60} r={6} />}
    <T x={176} y={122} s={11}>{house}</T><T x={130} y={148} k="b">{inside ? 'Can speak there, can’t vote' : 'No right to speak there'}</T>
  </>
)
const Alarm = ({ icon, months, line, end, special }) => (
  <>
    <g>{icon}</g>
    <T x={82} y={24} a="start" s={11.5}>Approve in {months} month{months > 1 ? 's' : ''}</T><rect x="82" y="31" width={months * 38} height="14" rx="3" className="t" /><rect x={82 + months * 38} y="31" width={(3 - months) * 38} height="14" className="gs" />
    <T x={82} y={64} a="start" s={11.5}>{special ? 'by a special majority' : 'by a simple majority'}</T>
    <T x={4} y={94} a="start" s={11.5}>How long</T>
    {line ? <rect x="4" y="101" width="236" height="18" rx="4" className="ts" /> : Array.from({ length: 6 }, (_, i) => <rect key={i} x={4 + i * 31} y="101" width="28" height="18" rx="4" className="ts" />)}
    {end ? <path className="bad" d="M193 94v32" /> : <Ar p={[line ? 236 : 192, 110, 256, 110]} />}
    <T x={130} y={144} k="b">{line ? 'Goes on till withdrawn' : end ? '6 months each, stops at 3 years' : '6 months each, no upper limit'}</T>
  </>
)

export const POLITY = {
  bills: [() => <Bill rs={1} />, () => <Bill rs={3} joint back />, () => <Bill both rs={3} joint back />, () => <Bill both rs={3} joint back />, () => <Bill both rs={3} special />],
  ending: [() => <Stop at={0} />, () => <Stop at={1} />, () => <Stop at={2} />, () => <Stop at={3} />],
  motions: [
    () => <><T x={79} y={24} s={11.5}>All the ministers</T><Benches hit={() => true} /><Ar p={[154, 62, 196, 62]} /><path className="lg" d="M204 24h40v78h-40z" /><path className="ts" d="M204 24l24 10v78l-24-10z" /><T x={224} y={124} s={11.5}>Out</T><T x={104} y={146} k="b">They must resign</T></>,
    () => <><T x={79} y={24} s={11.5}>One, some or all</T><path className="l" d="M98 78l54-20" /><Benches hit={(i) => i === 9} /><rect x="148" y="14" width="110" height="58" rx="8" className="ts" /><T x={203} y={38} s={11.5}>“You did this</T><T x={203} y={54} s={11.5}>wrong, because…”</T><T x={130} y={122} s={11.5}>They stay in office</T><T x={130} y={146} k="b">A scolding, with reasons</T></>,
    () => <><T x={6} y={20} a="start" s={11.5}>Work of the day</T>{['Bill', 'Questions', 'Report'].map((t, i) => <Box key={t} x={6} y={28 + i * 27} w={92} h={22} t={t} k="gs" s={11.5} />)}<path className="bad" d="M10 30l84 72" /><Ar p={[106, 66, 134, 66]} /><rect x="142" y="28" width="112" height="76" rx="8" className="t" /><T x={198} y={56} k="on">One urgent</T><T x={198} y={72} k="on">matter</T><T x={198} y={92} s={11} k="on">2½ hours or more</T><T x={130} y={134} k="b">Normal work is set aside</T></>,
  ],
  frdpsp: [
    () => <><House x={36} y={100} z={1.15} k="g" /><T x={36} y={118} s={11.5}>State</T><Ar p={[70, 72, 106, 72]} k="lg" /><path className="t" d="M116 34q22 0 30-10 8 10 30 10v32q0 32-30 46-30-14-30-46z" /><T x={146} y={66} s={11} k="on">Right</T><T x={146} y={80} s={11} k="on">stops it</T><Citizen x={214} y={100} /><T x={214} y={118} s={11.5}>Citizen</T><T x={130} y={148} k="b">State, you must not</T></>,
    () => <><House x={34} y={128} z={1.05} k="g" />{[0, 1, 2, 3].map((i) => <rect key={i} x={70 + i * 42} y={110 - i * 22} width="42" height={18 + i * 22} className={i === 3 ? 't' : 'ts'} />)}{['Health', 'Work', 'Pay'].map((t, i) => <T key={t} x={91 + i * 42} y={104 - i * 22} s={11}>{t}</T>)}<T x={214} y={36} k="b" s={11.5}>Welfare</T><Ar p={[60, 78, 120, 34]} /><T x={130} y={148} k="b">State, please climb up</T></>,
    () => <><Citizen x={40} y={96} /><T x={40} y={114} s={11.5}>Citizen</T><Ar p={[66, 72, 110, 72]} /><g><path className="t" d="M124 28h54v24h-54z" /><rect x="121" y="28" width="3" height="74" className="g" /><T x={151} y={44} s={11} k="on">Respect</T></g><path className="ts" d="M212 72a18 18 0 1 1 1 0z" /><path className="t" d="M212 42a15 15 0 1 0 1 0z" /><rect x="209" y="70" width="6" height="32" className="g" /><path className="lg" d="M112 102h140" /><T x={204} y={118} s={11}>Protect nature</T><T x={130} y={148} k="b">Citizen, please do</T></>,
  ],
  dueprocess: [
    () => <><T x={130} y={18} s={11.5}>An unfair law comes to court</T><Paper x={20} y={78} k="t" /><Ar p={[37, 78, 56, 78]} /><Gate x={82} t="Valid?" open /><Ar p={[70, 78, 96, 78]} /><Gate x={144} t="Followed?" open /><Ar p={[110, 78, 188, 78]} /><Paper x={212} y={78} k="t" /><Tick x={236} y={78} /><T x={130} y={148} k="b">Two gates: it can still stand</T></>,
    () => <><T x={130} y={18} s={11.5}>An unfair law comes to court</T><Paper x={20} y={78} k="t" /><Ar p={[37, 78, 52, 78]} /><Gate x={78} t="Valid?" open /><Ar p={[66, 78, 90, 78]} /><Gate x={138} t="Followed?" open /><Ar p={[104, 78, 176, 78]} /><Gate x={202} t="Fair?" /><X x={242} y={78} r={9} /><T x={130} y={148} k="b">A third gate: struck down</T></>,
  ],
  writs: [
    () => <><rect x="8" y="30" width="78" height="76" rx="4" className="gs" /><Man x={47} y={100} z={1.7} />{[20, 34, 48, 62, 76].map((x) => <path key={x} className="lg" strokeWidth="3" d={`M${x} 30v76`} />)}<Ar p={[94, 72, 168, 72]} /><T x={131} y={62} s={11.5}>Bring here</T><Court x={214} y={104} z={1.4} /><T x={47} y={122} s={11.5}>In custody</T><T x={214} y={122} s={11.5}>Court</T><T x={130} y={148} k="b">“Show me the person”</T></>,
    () => <><Court x={46} y={104} z={1.4} /><T x={46} y={122} s={11.5}>Court</T><Ar p={[90, 72, 140, 72]} /><T x={115} y={62} s={11.5}>Do it</T><Man x={170} y={92} z={1.5} /><rect x="152" y="92" width="96" height="8" className="g" />{[0, 1, 2, 3].map((i) => <rect key={i} x={200 + (i % 2) * 3} y={82 - i * 11} width="36" height="9" rx="1" className="ts" />)}<T x={200} y={122} s={11.5}>Work not done</T><T x={130} y={148} k="b">“Do your duty”</T></>,
    () => <Case />, () => <Case after />,
    () => <><Court x={46} y={104} z={1.4} /><T x={46} y={122} s={11.5}>Court</T><Ar p={[90, 72, 146, 72]} /><T x={118} y={62} s={11.5}>Papers?</T><path className="lg" strokeWidth="4" d="M178 30v76M178 80h46M224 80v26" /><path className="ts" d="M180 32h12v46h-12z" /><Man x={206} y={80} z={1.4} /><T x={204} y={122} s={11.5}>In a public post</T><T x={130} y={148} k="b">“Who gave you this chair?”</T></>,
  ],
  pardons: [
    () => <Sentence before="Guilty, 10 years" after="Nothing left" text="Sentence and guilt both go" />,
    () => <Sentence before="Death" bk="dead" after="Life imprisonment" aw={220} text="A lighter kind" />,
    () => <Sentence before="10 years of prison" after="5 years" aw={110} note="same kind, shorter" text="Only the length is cut" />,
    () => <Sentence before="10 years of prison" after="4 years" aw={88} note="she is pregnant" text="Less, for a special reason" />,
    () => <><T x={16} y={22} a="start" s={11.5}>Death sentence, day by day</T><rect x="16" y="52" width="84" height="26" rx="5" className="dead" /><rect x="106" y="52" width="82" height="26" rx="5" className="dash" /><path className="t" d="M138 56h6v18h-6zM150 56h6v18h-6z" /><rect x="194" y="52" width="50" height="26" rx="5" className="dead" /><T x={147} y={96} s={11.5}>Petition is decided</T><T x={219} y={42} s={11.5}>Then?</T><T x={130} y={140} k="b">Only a pause</T></>,
  ],
  schedules: [
    () => <><Dots n={20} on={(i) => (i < 15 ? 't' : 'g')} cols={5} x={16} y={36} gap={17} r={6} /><T x={2} y={112} a="start" s={11}>Advisory Council</T><T x={2} y={126} a="start" s={11}>15 of 20: tribal MLAs</T><Ar p={[100, 62, 138, 62]} d="4 4" /><T x={119} y={50} s={11}>Advice</T><Man x={160} y={76} z={1.5} k="g" /><T x={162} y={94} s={11}>Governor</T><Ar p={[182, 62, 212, 62]} k="lg" /><Paper x={234} y={62} /><T x={234} y={94} s={11}>Rule</T><T x={130} y={150} k="b">The council only advises</T></>,
    () => <><Dots n={30} on={(i) => (i < 26 ? 't' : 'g')} cols={6} x={16} y={30} gap={17} r={6} /><T x={58} y={118} s={11}>District Council</T><T x={58} y={132} s={11}>26 elected + 4 named</T><Ar p={[116, 62, 146, 62]} />{[['Law on land', 24], ['Village court', 54], ['Land tax', 84]].map(([t, y]) => <Box key={t} x={152} y={y} w={102} h={25} t={t} k={y === 24 ? 't' : 'ts'} s={11.5} />)}<T x={170} y={150} k="b">The council itself rules</T></>,
  ],
  committees: [() => <><Council ls={15} rs={7} /><Money at={2} /><T x={130} y={157} s={11}>Money already spent</T></>, () => <><Council ls={30} rs={0} /><Money at={0} /><T x={130} y={157} s={11}>Where can we save?</T></>, () => <><Council ls={15} rs={7} />{['Oil', 'Steel', 'Power'].map((t, i) => <g key={t}><path className="t" d={`M${10 + i * 82} 142v-24l14 8v-8l14 8v-16h10v32z`} /><T x={52 + i * 82} y={138} a="start" s={11}>{t}</T></g>)}<T x={130} y={157} s={11}>Companies of the government</T></>],
  lawofficers: [() => <Officer art="76" house="Parliament" inside />, () => <Officer house="Parliament" />, () => <Officer art="165" house="State legislature" inside />],
  emergency: [
    () => <Alarm months={1} special icon={<><path className="t" d="M12 20q16 0 26-10 10 10 26 10v20q0 22-26 32-26-10-26-32z" /><path className="lon" strokeWidth="3" d="M42 24l-10 16h12l-8 16" /></>} />,
    () => <Alarm months={2} end icon={<><House x={38} y={64} z={1.25} k="ts" /><path className="bad" d="M36 4l6 16-8 12 8 14-6 18" /></>} />,
    () => <Alarm months={2} line icon={<><circle cx="38" cy="36" r="25" className="ts" /><T x={38} y={46} s={28} k="b">₹</T><Ar p={[58, 18, 72, 62]} k="heat" /></>} />,
  ],
  ngt: [
    () => <><path className="g" d="M4 100V62l16 10V62l16 10V40h12v60z" /><Paper x={72} y={78} z={0.8} /><Ar p={[52, 78, 60, 78]} k="lg" /><Ar p={[84, 78, 98, 78]} /><path className="l" strokeWidth="3" d="M134 36v62M112 98h44M108 46h52" /><path className="ts" d="M92 72a16 12 0 0 0 32 0zM144 72a16 12 0 0 0 32 0z" /><path className="l" d="M108 46l-16 26M108 46l16 26M160 46l-16 26M160 46l16 26" /><Ar p={[182, 78, 204, 78]} /><T x={193} y={68} k="b">₹</T><Man x={222} y={98} /><Man x={242} y={98} z={0.8} /><T x={30} y={116} s={11}>Polluter</T><T x={134} y={116} s={11}>Bench</T><T x={228} y={116} s={11}>Victims</T><T x={130} y={148} k="b">Hears the case, orders payment</T></>,
    () => <><path className="g" d="M4 100V62l16 10V62l16 10V40h12v60z" /><path className="sea" d="M4 100h74q14 0 20 8t24 0v10H4z" /><path className="lg" d="M104 106V84" strokeWidth="3" /><path className="ts" d="M98 60h12v24h-12z" /><Ar p={[116, 72, 134, 72]} /><path className="ts" d="M142 98a42 42 0 0 1 84 0z" /><path className="l" strokeWidth="3" d="M142 98a42 42 0 0 1 84 0M184 98l26-26" /><path className="bad" d="M200 60l9-13" /><T x={232} y={46} s={11}>Limit</T><T x={96} y={134} s={11}>Sample</T><T x={184} y={116} s={11}>Reading</T><T x={130} y={153} k="b">Sets the limit, and tests</T></>,
  ],
}
