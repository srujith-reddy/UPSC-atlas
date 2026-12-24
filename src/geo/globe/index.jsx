import { Pyqs } from '../../essentials-parts.jsx'
import Recall from '../Recall.jsx'
import { Quiz, Table } from '../volcano/More.jsx'
import { CHECK, COMPARE, PYQ, STEPS, SUMS, TRAPS } from './content.js'
import { buildGlobe } from './world.js'

const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const More = () => (
  <div className="geo-more">
    <section><h2>Parallels and meridians, side by side</h2><Table title="Latitude and longitude" head={['', 'Parallels of latitude', 'Meridians of longitude']} rows={COMPARE} /></section>
    <section><h2>Time sums made easy</h2><p className="geo-lead">Find the gap in degrees. Multiply by 4 to get minutes. Add if you go east, take away if you go west. Try each one, then open the answer.</p><div className="geo-sums">{SUMS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{rich(a)}</p></details>)}</div></section>
    <section><h2>Do not fall for these</h2><ul className="geo-traps">{TRAPS.map(([k, v]) => <li key={k}><s>{k}</s><p>{rich(v)}</p></li>)}</ul></section>
    <section><h2>True or false?</h2><Quiz items={CHECK} /></section>
    <Recall world="latitude-longitude" />
    <section><h2>Asked by UPSC</h2><p className="geo-lead">Eight questions that this story helps you answer.</p><Pyqs ids={PYQ} /></section>
    <p className="geo-credit">Pictures of the Earth: NASA Earth Observatory. Land height: imagery by Jesse Allen, NASA’s Earth Observatory, using data from GEBCO.</p>
  </div>
)
export default { name: 'Latitude, longitude and time', wait: 'Bringing the Earth closer', steps: STEPS, build: buildGlobe, More }
