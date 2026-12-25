import {useEffect,useRef,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {fly} from './render'
import {stops,notes,quiz} from './story'
import './air.css'

function Visual({i}){
  if(i===1)return <div className="air-sample">{Array.from({length:100},(_,j)=><i key={j}/>)}<span>78 N₂　21 O₂　1 other</span></div>
  if(i===3)return <div className="air-drop"><b>Salt</b>{Array.from({length:12},(_,j)=><i key={j} style={{'--a':j*30+'deg'}}/>)}</div>
  if(i===5)return <div className="air-diagram">
    <svg viewBox="0 0 360 200"><path d="M20 138Q180 30 340 138" strokeDasharray="5 5"/><path d="M20 186Q180 154 340 186" />
    <text x="180" y="45">Equator · 18 km</text><text x="180" y="67">−80°C</text><text x="55" y="90">Pole · 8 km</text><text x="55" y="111">−45°C</text>
    <path d="M180 159V99l-6 9m6-9 6 9"/></svg></div>
  if(![2,4,6,7,10].includes(i))return null
  return <div className="air-diagram"><svg viewBox="0 0 360 220">
    {i===2&&<><path className="flow" d="M270 12L215 173" stroke="#ffe29c"/><path className="flow" stroke="#ff9759" d="M190 173L130 64 M130 64L56 168 M130 64L96 12"/><text x="78" y="49">CO₂</text><text x="268" y="193">Sunlight</text><text x="103" y="193">Infrared</text></>}
    {i===4&&<><path d="M94 32V186M86 32H102M86 186H102"/><text x="182" y="112">+165 m</text><text x="182" y="138">≈ 1°C cooler</text></>}
    {i===6&&<><path stroke="#cdabff" className="flow" d="M130 16L88 120M209 16L167 120M288 16L246 120"/><path stroke="#c9bcff" strokeWidth="8" d="M30 139Q180 104 330 139"/><text x="180" y="91">UV</text><text x="180" y="165">O₃ absorbs ultraviolet</text></>}
    {i===7&&<><text x="180" y="60">32 km</text><path d="M20 81H340" strokeDasharray="4 4"/><text x="180" y="112">99% of air mass below</text><path d="M180 128V183l-7-10m7 10 7-10"/></>}
    {i===10&&<><path stroke="#66ffc9" d="M10 88Q180 18 350 88"/><path className="flow" d="M36 189Q180 -80 324 189"/><text x="180" y="35">Ionosphere</text><text x="57" y="212">Send</text><text x="295" y="212">Receive</text></>}
  </svg></div>
}
function Review({visit}){
  return <div className="air-review" id="air-review">
    <small>01　 /　 Vertical profile</small><h2>Read the sky from the ground up</h2>
    <p>Follow the gold line upwards. A turn to the left means cooling. A turn to the right means warming. Heights and temperatures are schematic.</p>
    <svg viewBox="0 0 540 410" role="img" aria-label="Temperature falls, rises, falls and rises again. Ionosphere overlaps the upper layers.">
      <defs><linearGradient id="column" x2="0" y2="1"><stop stopColor="#060c22"/><stop offset=".55" stopColor="#17368b"/><stop offset="1" stopColor="#237fbc"/></linearGradient></defs>
      <rect width="540" height="410" rx="18" fill="url(#column)"/>
      {['Exosphere','Thermosphere','Mesosphere','Stratosphere','Troposphere'].map((name,j)=><g key={name} onClick={()=>visit([11,9,8,6,4][j])} style={{cursor:'pointer'}}>
        <rect y={j*76} width="540" height="76" fill="transparent"/>
        <text x="16" y={j*76+43}>{name}</text>
        <path stroke="#ffffff55" strokeDasharray="5 5" d={'M0 '+(j*76+76)+'h540'}/>
        <text x="16" y={j*76+69} fontSize="14">{['Variable base','80 km · Mesopause','50 km · Stratopause','13 km · Tropopause','0 km · Surface'][j]}</text>
      </g>)}
      <path fill="none" stroke="#ffcb71" strokeWidth="4" d="M390 378L266 304L350 228L228 152L430 62"/>
      <path stroke="#7bf6d4" strokeWidth="4" d="M488 88h8v72h-8"/>
      <text x="517" y="194" transform="rotate(-90 517 194)" fontSize="15">Ionosphere</text>
      <text x="212" y="400" fontSize="15">← Colder　　　　 Warmer →</text>
    </svg>
    <div className="air-profile-links">{[4,6,8,9,11].map(n=><button key={n} onClick={()=>visit(n)}>{stops[n][1]} ↗</button>)}</div>
    <small>02　 /　 Field notes</small><h2>What the air carries</h2>
    {notes.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    <small>03　 /　 Active recall</small><h2>Can you explain it?</h2>
    {quiz.map(([q,a],j)=><details key={q}><summary>{j+1}. {q}</summary><p>{a}</p></details>)}
    <p>Cloud texture from the <a href="https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/earth_clouds_1024.png">Three.js examples</a>. Earth imagery from the UPSCAtlas globe.</p>
    <p>Based on <a href="https://philoid.com/ncert/chapter/kegy207">NCERT Class XI · Fundamentals of Physical Geography · Composition and Structure of Atmosphere</a>. Boundaries vary. The flight compresses distance and time. The meteor, aurora and radio paths are illustrations.</p>
    <button onClick={()=>visit(0)}>↑ Return to launch</button>　<Link to="/geography">More 3D lessons →</Link>
  </div>
}
export default function Atmosphere(){
  const [params,setParams]=useSearchParams()
  const i=Math.min(11,Math.max(0,Math.floor(+params.get('step')||1)-1))
  const [km,layer,title,body,label,extra]=stops[i]
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [still,fallback]=useState(false),[cinema,mode]=useState(false),[open,more]=useState(false)
  const canvas=useRef(),pin=useRef(),scene=useRef(),box=useRef()
  useEffect(()=>{
    try{scene.current=fly(canvas.current,pin.current,i,paused)}catch{fallback(true)}
    const lost=e=>{e.preventDefault();fallback(true);scene.current?.dispose();scene.current=null}
    const el=canvas.current
    el.addEventListener('webglcontextlost',lost)
    return ()=>{el.removeEventListener('webglcontextlost',lost);scene.current?.dispose()}
  },[])
  useEffect(()=>{scene.current?.visit(i);more(false)},[i])
  useEffect(()=>{scene.current?.pause(paused)},[paused])
  useEffect(()=>{
    if(!cinema||paused||open)return
    const id=setTimeout(()=>i<11?visit(i+1):pause(true),15000)
    return ()=>clearTimeout(id)
  },[i,paused,cinema,open])
  function visit(n){
    more(false)
    if(n>11){mode(false);requestAnimationFrame(()=>document.querySelector('#air-review').scrollIntoView());return}
    setParams({step:String(n+1)},{replace:true,preventScrollReset:true})
    if(box.current.getBoundingClientRect().top<0)window.scrollTo(0,0)
  }
  return <article className={'air'+(paused?' frozen':'')+(cinema?' cinema':'')}>
    <section className="air-stage" aria-label="Layers of the atmosphere" ref={box} onKeyDown={e=>{if(e.key==='Escape'){mode(false);more(false)}}}>
      <div className="air-view">
        {still?<img src={'/geo/air/'+i+'.webp'} alt={label}/>:<canvas ref={canvas} aria-label="Earth and atmosphere. Drag horizontally to look around."/>}
        <div ref={pin} className="air-pin" hidden={still||i!==0}><span>Radiosonde</span></div>
        <Visual key={i} i={i}/>
      </div>
      <div className="air-top">
        <Link to="/geography">←　Geography</Link>
        <div><button onClick={()=>{if(!cinema)pause(false);mode(!cinema)}}>{cinema?'Exit cinema':'▷　Cinema'}</button>
        <button aria-label={paused?'Play':'Pause'} onClick={()=>pause(!paused)}>{paused?'▷':'Ⅱ'}</button></div>
      </div>
      <nav className="air-track" aria-label="Altitude stops">{stops.map(([h,l],j)=><button aria-label={l+' '+h+' km'} title={l+' · '+h+' km'} key={h} aria-current={i===j?'step':undefined} onClick={()=>visit(j)}><span>{h}</span><i/></button>)}<b>KM</b></nav>
      <div className="air-copy">
        <div key={i} aria-live="polite" className="air-enter">
          <small>{String(i+1).padStart(2,'0')} / 12　━　{layer}</small>
          <h1>{title}</h1>
          <p>{body}</p>
          {open&&<p className="air-extra">{extra}</p>}
        </div>
        <div className="air-actions">
          <button disabled={!i} aria-label="Previous step" onClick={()=>visit(i-1)}>←</button>
          <button onClick={()=>visit(i+1)}>{i===11?'Review':'Next step'}　↑</button>
          <button aria-expanded={open} onClick={()=>more(!open)}>{open?'Less −':'Details +'}</button>
        </div>
      </div>
      <div className="air-caption"><span>{km} km</span>　{label}</div>
      <div className="air-tools">{still?'Illustrated view':<><button aria-label="Zoom out" onClick={()=>scene.current.zoom(.89)}>−</button><button aria-label="Reset view" onClick={()=>scene.current.zoom(0)}>↺</button><button aria-label="Zoom in" onClick={()=>scene.current.zoom(1.12)}>+</button></>}</div>
    </section>
    <Review visit={visit}/>
  </article>
}
