import Recall from '../Recall.jsx'
import { Bodies, Table } from '../volcano/More.jsx'
import { STEPS } from './content.js'
import { buildBodies } from './world.js'

const ROWS = [
  ['Batholith', 'Giant dome', 'Cuts them', 'Deepest', 'Ladakh batholith'], ['Dyke', 'Standing wall', 'Cuts them', 'Any', 'Western Maharashtra'], ['Sill', 'Flat sheet', 'Follows them', 'Shallow', 'Great Whin Sill, England'],
  ['Laccolith', 'Flat below, dome on top', 'Follows them', 'Shallow', 'Domes of the Karnataka plateau'], ['Lopolith', 'Saucer', 'Follows them', 'Can be deep', 'Bushveld, South Africa'], ['Phacolith', 'Wavy lens in a fold', 'Follows them', 'Within folds', 'Corndon Hill, England'],
]
const More = () => (
  <div className="geo-more">
    <section><h2>Name them</h2><p className="geo-lead">Choose a body to light it up.</p><Bodies /></section>
    <section><h2>One table to revise</h2><Table title="Magma below the ground" head={['Body', 'Shape', 'The layers', 'Depth', 'Example']} rows={ROWS} /></section>
    <Recall world="magma-bodies" />
  </div>
)
export default { name: 'Magma below the ground', wait: 'Laying down the rock', steps: STEPS, build: buildBodies, More }
