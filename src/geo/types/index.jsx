import Recall from '../Recall.jsx'
import { Table } from '../volcano/More.jsx'
import { COMPARE, LAVA, STEPS } from './content.js'
import { KINDS } from './kinds.js'
import { buildTypes } from './world.js'

const More = () => (
  <div className="geo-more">
    <section><h2>Why lava is runny or sticky</h2><p className="geo-lead">One thing decides most of it: silica. More silica makes lava thicker.</p><Table title="Three kinds of lava" head={['', 'Basalt', 'Andesite', 'Rhyolite']} rows={LAVA} /></section>
    <section><h2>Six kinds, side by side</h2><Table title="Kinds of volcano" head={['Kind', 'Shape', 'Inside', 'Example']} rows={COMPARE} /></section>
    <Recall world="volcano-types" />
  </div>
)
export default { name: 'Kinds of volcano', wait: 'Building six volcanoes', steps: STEPS, build: buildTypes, More, kinds: KINDS }
