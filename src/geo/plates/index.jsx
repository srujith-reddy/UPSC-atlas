import { Pyqs } from '../../essentials-parts.jsx'
import Recall from '../Recall.jsx'
import { Quiz, Table } from '../volcano/More.jsx'
import { CHECK, KINDS, MAGMAS, MEET, PYQ, STEPS, TRAPS } from './content.js'
import { buildChapter } from './chapter.js'

const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const More = () => (
  <div className="geo-more">
    <section><h2>What happens at each border</h2><Table title="Borders of plates" head={['What happens', 'Which one sinks', 'What forms', 'Volcano?', 'Examples']} rows={MEET} /></section>
    <section><h2>Five kinds of mountains</h2><Table title="Kinds of mountains" head={['Kind', 'Cause', 'What happens', 'Examples']} rows={KINDS} /></section>
    <section><h2>Three kinds of magma</h2><Table title="Kinds of magma" head={['', 'Basaltic', 'Andesitic', 'Rhyolitic']} rows={MAGMAS} /></section>
    <section><h2>Do not fall for these</h2><ul className="geo-traps">{TRAPS.map(([k, v]) => <li key={k}><s>{k}</s><p>{rich(v)}</p></li>)}</ul></section>
    <section><h2>True or false?</h2><Quiz items={CHECK} /></section>
    <Recall world="plates" />
    <section><h2>Asked by UPSC</h2><p className="geo-lead">Questions that this story helps you answer.</p><Pyqs ids={PYQ} /></section>
    <p className="geo-credit">The mountains in the pictures are carved by a computer that lets rain fall on them. Heights and depths are not to scale. Old positions of the continents: <a href="https://www.earthbyte.org/" target="_blank" rel="noreferrer">Seton and others 2012, EarthByte</a>. Plate borders: <a href="https://github.com/fraxen/tectonicplates" target="_blank" rel="noreferrer">Peter Bird 2003, map data by Hugo Ahlenius</a>. The Great Rift Valley: heights from Copernicus DEM (© DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under Copernicus by the European Union and ESA; all rights reserved), colours from <a href="https://cloudless.eox.at" target="_blank" rel="noreferrer">Sentinel-2 cloudless</a> by EOX (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, modified Copernicus Sentinel data 2016; we made the colours richer; the heights are drawn about 3.5 times too tall). Sky: Poly Haven. Sea depths: <a href="https://www.ncei.noaa.gov/products/etopo-global-relief-model" target="_blank" rel="noreferrer">NOAA ETOPO</a>.</p>
  </div>
)
export default { name: 'Moving continents and plates', wait: 'Moving the plates', steps: STEPS, build: (kit) => buildChapter({ ...kit, steps: STEPS }), More, film: true }
