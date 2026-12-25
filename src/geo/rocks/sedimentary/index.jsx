import More from '../More.jsx'
import { buildChapter } from './chapter.js'
import { PAGE, STEPS } from './content.js'

export default { name: 'Sedimentary rocks: made in layers', wait: 'Letting the sand settle', steps: STEPS, build: (kit) => buildChapter({ ...kit, steps: STEPS }), More: () => <More {...PAGE} />, film: true, cinema: { captions: true, labels: true, bar: true } }
