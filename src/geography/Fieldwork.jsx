import {useState} from 'react'
import {Link} from 'react-router-dom'
import {questionPath} from '../pyqLinks.js'
import {topics,quiz} from './topics.json'

const prompts={
  'earth-and-universe':'Why does sunrise reach Arunachal Pradesh before Gujarat even though both use the same clock?',
  geomorphology:'Where do plates collide, and when does a collision produce a volcanic arc?',
  climatology:'Trace a parcel of moist air from the Arabian Sea to the dry side of the Western Ghats.',
  oceanography:'How can cold water rising to the surface support a thriving fishery?',
  'physical-india':'How did two very different processes build the Andaman Islands and Lakshadweep?',
  drainage:'Follow a river from its source to its mouth. Which tributaries join from each bank?',
  'population-settlement':'How can two regions with similar birth rates grow at different speeds?',
  'economic-geography':'Why might a steel plant move closer to a port than to an iron ore mine?',
  'india-mapping':'Trace the Tropic of Cancer across India. Which states does it cross from west to east?',
  'world-mapping':'Sail from Mumbai to Rotterdam via Suez. Which narrow passages control the route?'
}
const feedback=[
  'All four. Pyroclastic means broken by fire. An explosive eruption throws out fragments of rock and magma. The finest fragments include ash, particles smaller than 2 mm. The plume also carries gases. Sulphur dioxide is common, and smaller amounts of nitrogen compounds such as ammonia can occur. A trace product still counts.',
  'Only statement 1 holds. Barren Island is an active Indian volcano in the Andaman Sea. The 140 km distance is measured roughly northeast from Port Blair. Great Nicobar is much farther south. The 1991 eruption ended a long quiet period, and further eruptions followed in 1994–95 and 2005.'
]
function Practice(){
  const [index,setIndex]=useState(0)
  const [choice,choose]=useState(null)
  const q=quiz[index]
  return <section id="geo-practice">
    <div className="geo-label">Prelims · GS I · {q.id.slice(0,4)} · {index+1} / {quiz.length}</div>
    <h2>Test your understanding</h2>
    <div className="field-grid">
      <p style={{whiteSpace:'pre-line'}}>{q.stem}</p>
      <div>{q.options.map((option,i)=>{
        const letter='abcd'[i]
        return <button className="field-option" key={letter} disabled={!!choice} data-mark={choice?(letter===q.answer?'yes':letter===choice?'no':''):''} onClick={()=>choose(letter)}>{letter.toUpperCase()}　{option}</button>
      })}</div>
    </div>
    {choice&&<div className="field-note" role="status">
      <h3>{choice===q.answer?'Correct':'Review your answer'} · {q.answer.toUpperCase()}</h3>
      <p>{feedback[index]}</p>
      <button onClick={()=>{choose(null);setIndex((index+1)%quiz.length);document.getElementById('geo-practice').scrollIntoView()}}>{index?'Try again':'Next question'} →</button>
    </div>}
    <details><summary>Mains · GS I · 2014　 /　Build an answer</summary>
    <p>Why are the world’s fold mountain systems located along the margins of continents? Bring out the association between the global distribution of fold mountains and the earthquakes and volcanoes.</p>
    <ol>
      <li>Start with compression. At a converging boundary, rock layers shorten, fold and thicken. Uplift can build a mountain belt.</li>
      <li>Sketch the Andes. The Nazca Plate sinks under South America. Sudden slips cause earthquakes. Water released from the slab helps generate magma above it, feeding a volcanic belt inland.</li>
      <li>Contrast the Himalayas. Two buoyant continents collided after the intervening ocean closed. Strong earthquakes continue, but there is no continuous Andean-style chain of active volcanoes along the range.</li>
      <li>Qualify the premise. Ancient collision belts can lie inside today’s continents because plate margins move over time.</li>
    </ol></details>
  </section>
}

function Topics({restart}){
  const [query,setQuery]=useState('')
  const term=query.trim().toLowerCase()
  const matched=topics.map(t=>({...t,units:t.units.filter(u=>(t.label+' '+u.name).toLowerCase().includes(term))})).filter(t=>t.units.length)
  const count=t=>t.units.reduce((n,u)=>n+u.ids.length,0)
  const total=matched.reduce((n,t)=>n+count(t),0)
  return <section id="geo-topics">
    <div className="geo-label">UPSC CSE · Prelims GS · 1993–2026</div>
    <h2>Explore geography</h2>
    <p>Study physical, social and economic geography through India and the world. Open a topic to find previous questions by concept and year.</p>
    <input type="search" placeholder="Search topics and concepts" aria-label="Search topics and concepts" value={query} onChange={e=>setQuery(e.target.value)}/>
    <p aria-live="polite">{matched.length} {matched.length===1?'topic':'topics'} · {total} {total===1?'question':'questions'}</p>
    {matched.map(t=><details key={t.slug} open={term?true:undefined}>
      <summary>{t.label} <span>{count(t)}</span></summary>
      <p>{prompts[t.slug]}</p>
      {t.slug==='geomorphology'&&<button onClick={restart}>Inside a volcano · 3D lesson ↑</button>}
      {t.units.map(u=><div className="field-unit" key={u.name}><h3>{u.name}</h3>
        {u.ids.map((id,i)=><Link key={id} to={questionPath(id)}>{id.startsWith("cse-") ? id.slice(4,8)+" · Item "+(i+1) : id.slice(0,4)+" · Q"+Number(id.slice(-3))}</Link>)}
      </div>)}
    </details>)}
    <button onClick={restart}>Back to the volcano ↑</button>
    <footer>Terrain and sky textures · Poly Haven, CC0 · Rock Face 03, Aerial Grass Rock, Aerial Rocks 02 and Kloofendal 48d Partly Cloudy</footer>
  </section>
}

export default function Fieldwork({restart}){
  return <div className="fieldwork">
    <section>
      <div className="geo-label">In the field · Andaman Sea</div>
      <h2>Why here?</h2>
      <div className="field-grid">
        <svg viewBox="0 0 500 320" role="img" aria-label="Section looking north. An ocean plate descends east under the Andaman arc. Water rises from it and helps mantle rock melt under the volcano.">
          <defs>
            <linearGradient id="mantle" x2="0" y2="1"><stop stopColor="#4a2933"/><stop offset="1" stopColor="#be4926"/></linearGradient>
            <radialGradient id="melt"><stop stopColor="#ffed8e"/><stop offset="1" stopColor="#ff5511" stopOpacity="0"/></radialGradient>
          </defs>
          <rect width="500" height="320" fill="#0a263e"/>
          <path fill="url(#mantle)" d="M0 90H500V320H0Z"/>
          <path fill="#167fa7" d="M0 65H500V104H250L165 146 0 99Z"/>
          <path fill="#445067" stroke="#8495aa" d="M165 145L232 96 298 90 351 38 398 92 500 99V145H286L211 177Z"/>
          <path d="M0 115Q140 112 190 160T407 357" stroke="#162337" strokeWidth="45" fill="none"/>
          <path d="M0 94Q140 91 202 144T420 340" stroke="#85bdd4" strokeWidth="6" fill="none"/>
          <ellipse cx="348" cy="174" rx="87" ry="74" fill="url(#melt)"/>
          <path d="M342 183L359 125 345 104 351 38" stroke="#ffae51" strokeWidth="6" fill="none"/>
          <g fill="#fff" fontSize="15" fontWeight="600" textAnchor="middle">
            <text x="74" y="50">Indian Ocean</text><text x="170" y="80">Trench</text>
            <text x="170" y="104">↓</text><text x="350" y="24">Barren Island</text>
            <text x="78" y="124">Ocean plate →</text><text x="91" y="249">Hot mantle</text>
            <text transform="translate(210 194) rotate(42)">Sinking slab →</text>
            <text x="416" y="169">Melt ↑</text>
            <text x="329" y="207" fill="#aefaff" fontSize="27">↑ ↑ ↑</text>
            <text x="362" y="232">Water released</text>
            <text x="433" y="302">East →</text>
          </g>
        </svg>
        <div><p>Imagine sailing east from the Bay of Bengal. Beneath your boat, the seabed bends into a long, deep trench. Here, the rigid outer layer of the Indian Plate dives beneath the Burma microplate. This process is called <strong>subduction</strong>.</p>
        <p>Follow the dipping slab. Heat and pressure free water locked in its minerals. The water moves up into hot, mostly solid rock called the mantle. It lets some rock melt at a lower temperature.</p>
        <p>That explains the gap on the diagram. The volcano sits above the melting zone, some distance from the trench. Trace the line of volcanoes along a curved boundary and you get an <strong>island arc</strong>.</p></div>
      </div>
    </section>
    <Practice/>
    <Topics restart={restart}/>
  </div>
}
