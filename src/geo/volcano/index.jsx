import { KINDS } from '../types/kinds.js'
import { STEPS } from './content.js'
import More from './More.jsx'
import { buildVolcano } from './world.js'

export default { name: 'Volcano', wait: 'Building the volcano', kinds: KINDS, steps: STEPS, build: buildVolcano, More }
