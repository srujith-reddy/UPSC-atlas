import { Pyqs } from '../../essentials-parts.jsx'
import Recall from '../Recall.jsx'
import { Quiz, Table } from '../volcano/More.jsx'
import { CHECK, INDIA, LAYERS, LINES, PYQ, STEPS, TRAPS, WAVES } from './content.js'
import { buildInside } from './world.js'

const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const More = () => (
  <div className="geo-more">
    <section><h2>The layers on one page</h2><Table title="Layers" head={['Layer', 'Depth', 'State', 'Made of']} rows={LAYERS} /><Table title="Lines between the layers" head={['Discontinuity', 'It separates', 'Depth']} rows={LINES} /></section>
    <section><h2>Earthquake waves, side by side</h2><Table title="Waves" head={['', 'P waves', 'S waves', 'Surface waves']} rows={WAVES} /></section>
    <section><h2>Earthquake zones of India</h2><p className="geo-lead">India has four zones: II, III, IV and V. There is no Zone I. A new map with a Zone VI came in November 2025, but it was withdrawn in 2026.</p><Table title="Zones" head={['Zone', 'Danger', 'Places to remember']} rows={INDIA} /></section>
    <section><h2>Do not fall for these</h2><ul className="geo-traps">{TRAPS.map(([k, v]) => <li key={k}><s>{k}</s><p>{rich(v)}</p></li>)}</ul></section>
    <section><h2>True or false?</h2><Quiz items={CHECK} /></section>
    <Recall world="inside-the-earth" />
    <section><h2>Asked by UPSC</h2><p className="geo-lead">Questions that this story helps you answer.</p><Pyqs ids={PYQ} /></section>
    <p className="geo-credit">Pictures of the Earth: NASA Earth Observatory. The wave paths through the Earth are worked out from the standard Earth model PREM. Thicknesses are not to scale.</p>
  </div>
)
export default { name: 'Inside the Earth', wait: 'Cutting the Earth open', steps: STEPS, build: buildInside, More }
