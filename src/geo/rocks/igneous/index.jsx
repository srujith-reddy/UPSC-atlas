import More from '../More.jsx'
import { buildChapter } from './chapter.js'
import { PAGE, STEPS } from './content.js'

export default { name: 'Igneous rocks: born of fire', wait: 'Heating the magma', steps: STEPS, build: (kit) => buildChapter({ ...kit, steps: STEPS }), More: () => <More {...PAGE} />, film: true, cinema: { captions: true, labels: true, bar: true } }
