import { Pyqs } from '../../../essentials-parts.jsx'
import Recall from '../../Recall.jsx'
import { Quiz, Table } from '../../volcano/More.jsx'
import { buildChapter } from './chapter.js'
import { CHECK, COLLECT, FAMILY, PYQ, STEPS, TRAPS } from './content.js'

const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const More = () => (
  <div className="geo-more">
    <section><h2>Every property has a cause</h2><Table title="Properties of minerals" head={['Property', 'Its cause', 'Remember']} rows={FAMILY} /></section>
    <section><h2>Five ways in which nature collects minerals</h2><Table title="How deposits form" head={['What happens', 'Cause', 'What we get', 'In India']} rows={COLLECT} /></section>
    <section><h2>Do not fall for these</h2><ul className="geo-traps">{TRAPS.map(([k, v]) => <li key={k}><s>{k}</s><p>{rich(v)}</p></li>)}</ul></section>
    <section><h2>True or false?</h2><Quiz items={CHECK} /></section>
    <Recall world="minerals" />
    <section><h2>Asked by UPSC</h2><p className="geo-lead">Questions that this story helps you answer.</p><Pyqs ids={PYQ} /></section>
    <p className="geo-credit">Sizes, distances and times are not to scale. Photos of granite, mica, graphite and bauxite: <a href="https://commons.wikimedia.org/wiki/File:Muscovite_mica_2.jpg" target="_blank" rel="noreferrer">James St. John</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>, cropped. Photo of hematite: Kittil Hagen, public domain. Boulders, quartz stones and the hills of Namaqualand: <a href="https://polyhaven.com" target="_blank" rel="noreferrer">Poly Haven</a>, CC0.</p>
  </div>
)
export default { name: 'Minerals: why are they all different?', wait: 'Opening the rock', steps: STEPS, build: (kit) => buildChapter({ ...kit, steps: STEPS }), More, film: true, cinema: { captions: true, labels: true, bar: true } }
