import {useEffect, useRef, useState} from 'react'
import {Link} from 'react-router-dom'
import {mountModel} from './model.js'
import Fieldwork from './Fieldwork.jsx'
import './geography.css'

const steps = [
  ['Inside a volcano', 'What makes solid ground erupt? Look beneath this island and follow molten rock from deep underground to the open air.'],
  ['Where rock melts', 'One ocean plate sinks beneath another. Water escapes from the sinking rock and lowers the melting point of the hot mantle above it. Some rock melts. This underground melt is called magma.'],
  ['Magma rises', 'Magma is usually less dense than the surrounding rock. It rises through cracks and can collect in pockets among crystals. Follow the bright channel, or conduit, towards the summit.'],
  ['Pressure drops', 'Deep down, pressure keeps gases dissolved in magma. As magma rises, pressure drops and bubbles grow, like opening a bottle of soda. Trapped bubbles can break the magma into tiny fragments of ash.'],
  ['Lava flows', 'Magma that reaches the surface is called lava. Gravity pulls it downhill. Thin lava can travel far, while sticky lava piles up near the opening and can trap more gas.'],
  ['An island grows', 'Each eruption can leave a new layer of cooled lava or ash. After many eruptions, a submarine volcano can rise above sea level. The striped slopes record that history, one layer at a time.'],
]
const points=['Magma reservoir','Conduit','Crater','Lava flow']
const paths={
  plus:'M5 12h14M12 5v14',minus:'M5 12h14', reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  tags:'M3 4h9l9 9-8 8-10-10ZM8 8h.01',
  pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',
  back:'M20 12H4m7-7-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7',
  list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  rotate:'M5 8C-2 11 2 17 12 17S26 11 19 8M8 13l4 4-4 4M12 3v7',
}
function Icon({name}){
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export default function Geography(){
  const [step,set]=useState(0)
  const [labels,show]=useState(true)
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [fallback,still]=useState(false)
  const model=useRef(null), canvas=useRef(null), markers=useRef([]), hero=useRef(null)
  useEffect(()=>{
    try{model.current=mountModel(canvas.current,markers.current,matchMedia('(prefers-reduced-motion: reduce)').matches)}
    catch(e){still(true);console.warn('3D view unavailable',e)}
    return ()=>model.current?.dispose()
  },[])
  function visit(n){
    set(n)
    model.current?.focus(n)
  }
  function jump(id){
    document.getElementById(id)?.scrollIntoView({behavior:paused?'instant':'smooth'})
  }
  const controls=[
    ['plus','Zoom in',()=>model.current?.zoom(.83)],
    ['minus','Zoom out',()=>model.current?.zoom(1.2)],
    ['reset','Reset view',()=>visit(step)],
    ['tags',labels?'Hide labels':'Show labels',()=>show(!labels)],
    [paused?'play':'pause',paused?'Play animation':'Pause animation',()=>{model.current?.pause(!paused);pause(!paused)}],
  ]
  return <div className="geo">
    <section className="expedition" ref={hero} id="geo-stage">
      <div className="geo-top">
        <Link to="/essentials"><Icon name="back"/> Essentials</Link>
        <span>Geography <b>3D</b></span>
        <button onClick={()=>jump('geo-topics')}><Icon name="list"/> All topics</button>
      </div>
      <div className="geo-view" data-step={step}>
        {fallback?<img src="/art/geography/volcano.webp" alt="Cutaway showing the reservoir, channel and crater of a volcanic island"/>:
        <canvas ref={canvas} aria-label="Volcanic island in cross-section. Drag to rotate or use the numbered steps to change the view."/>}
        {!fallback&&points.map((name,i)=><button key={name} ref={el=>markers.current[i]=el} className={'geo-point p'+i}
          hidden={!labels||(step>0&&step<5&&step!==i+1)} onClick={()=>visit(i+1)}><span>{name}</span></button>)}
        {!fallback&&<div className="geo-tools">{controls.map(([icon,title,fn])=><button key={icon} onClick={fn} title={title} aria-label={title}><Icon name={icon}/></button>)}</div>}
        <small>{fallback?'Illustrated view':<><Icon name="rotate"/> Drag to rotate</>} <i/> Model not to scale</small>
      </div>
      <div className="geo-copy">
        <div className="geo-label">Physical geography <i/> Volcanism</div>
        <div key={step} aria-live="polite">
          <h1>{steps[step][0]}</h1>
          <p>{steps[step][1]}</p>
        </div>
        <div className="geo-progress"><strong>0{step+1} <span>/ 06</span></strong>
          {steps.map(([title],i)=><button key={title} aria-label={title} title={title} aria-current={i===step?'step':undefined} data-done={i<=step} onClick={()=>visit(i)}/>)}
        </div>
        <div className="geo-nav">
          {step>0&&<button aria-label="Previous step" onClick={()=>visit(step-1)}><Icon name="back"/></button>}
          <button onClick={()=>step===5?jump('geo-practice'):visit(step+1)}>{step===5?'Try a PYQ':'Next step'} <Icon name="next"/></button>
        </div>
      </div>
    </section>
    <Fieldwork jump={jump} restart={()=>{visit(0);jump('geo-stage')}}/>
  </div>
}
