import { Pyqs } from '../../essentials-parts.jsx'
import Recall from '../Recall.jsx'
import { Quiz, Table } from '../volcano/More.jsx'
import { CHECK, COMPARE, PLANETS, PYQ, STEPS, TRAPS } from './content.js'
import { buildOrbit } from './world.js'

const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const More = () => (
  <div className="geo-more">
    <section><h2>Rotation and revolution, side by side</h2><Table title="Rotation and revolution" head={['', 'Rotation', 'Revolution']} rows={COMPARE} /></section>
    <section><h2>The eight planets</h2><p className="geo-lead">In order from the Sun, with what makes each one special.</p><Table title="Planets" head={['Planet', 'One year takes', 'Remember']} rows={PLANETS} /></section>
    <section><h2>Do not fall for these</h2><ul className="geo-traps">{TRAPS.map(([k, v]) => <li key={k}><s>{k}</s><p>{rich(v)}</p></li>)}</ul></section>
    <section><h2>True or false?</h2><Quiz items={CHECK} /></section>
    <Recall world="earth-and-sun" />
    <section><h2>Asked by UPSC</h2><p className="geo-lead">Questions that this story helps you answer.</p><Pyqs ids={PYQ} /></section>
    <p className="geo-credit">Pictures of the Earth: NASA Earth Observatory. The other planets are drawn by us. Sizes and distances are not to scale.</p>
  </div>
)
export default { name: 'The Earth and the Sun', wait: 'Travelling to the Sun', steps: STEPS, build: buildOrbit, More }
