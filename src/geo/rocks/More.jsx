import { Pyqs } from '../../essentials-parts.jsx'
import Recall from '../Recall.jsx'
import { Quiz, Table } from '../volcano/More.jsx'

// The page below a rock story. The animation keeps to NCERT, Active Recall and PYQs; here there is room for real places and extra facts.
const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
export default function More({ world, places, tables, traps, check, pyq, credit }) {
  return (
    <div className="geo-more">
      <section><h2>{places.title}</h2><p className="geo-lead">{places.lead}</p><Table title={places.name} head={places.head} rows={places.rows} /></section>
      {tables.map((t) => <section key={t.title}><h2>{t.title}</h2>{t.lead && <p className="geo-lead">{rich(t.lead)}</p>}<Table title={t.name} head={t.head} rows={t.rows} /></section>)}
      <section><h2>Do not fall for these</h2><ul className="geo-traps">{traps.map(([k, v]) => <li key={k}><s>{k}</s><p>{rich(v)}</p></li>)}</ul></section>
      <section><h2>True or false?</h2><Quiz items={check} /></section>
      <Recall world={world} />
      <section><h2>Asked by UPSC</h2><p className="geo-lead">Questions that this story helps you answer.</p><Pyqs ids={pyq} /></section>
      <p className="geo-credit">Sizes, distances and times are not to scale. Heights of the far mountains: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Terrain Tiles</a>, made with data from <a href="https://data.linz.govt.nz/" target="_blank" rel="noreferrer">LINZ</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>), changed by us. Scans of ground, stones and plants: <a href="https://polyhaven.com/" target="_blank" rel="noreferrer">Poly Haven</a> (CC0). {credit}</p>
    </div>
  )
}
