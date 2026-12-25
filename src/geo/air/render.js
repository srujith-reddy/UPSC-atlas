import * as T from 'three'
import {sky,terrainVertex,terrainFragment} from './sky'
import {exhibits} from './exhibits'
import {pose,station} from './flight'
function balloon(){
  const group=new T.Group()
  function mesh(geo,color,x,y,z,roughness=.55){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness}))
    m.position.set(x,y,z)
    group.add(m)
    return m
  }
  const shell=new T.SphereGeometry(.74,128,80)
  const pos=shell.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
    const k=(1+.017*Math.cos(16*Math.atan2(x,z)))*(.9+.21*y)
    pos.setXYZ(i,x*k,y*1.18,z*k)
  }
  shell.computeVertexNormals()
  mesh(shell,0xffefd4,0,.42,0,.47)
  mesh(new T.CylinderGeometry(.062,.025,.12),0xee7625,0,-.47,0)
  mesh(new T.CylinderGeometry(.005,.005,.47),0xffffff,0,-.74,0)
  mesh(new T.BoxGeometry(.126,.18,.10),0xff8318,0,-1,0)
  mesh(new T.BoxGeometry(.13,.096,.105),0xfbf6eb,0,-.99,0)
  mesh(new T.CylinderGeometry(.004,.003,.25),0xcccccc,.04,-1.2,0)
  return group
}

function volumeNoise(){
  const data=new Uint8Array(256*256*2)
  let seed=2945
  for(let i=0;i<data.length;i+=2){
    seed=Math.imul(1664525,seed)+1013904223|0
    data[i]=seed>>>24
  }
  for(let i=0;i<65536;i++)data[2*i+1]=data[2*(((i+37)&255)+((i+4352)&65280))]
  const tex=new T.DataTexture(data,256,256,T.RGFormat)
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}
export function fly(canvas,pin,start,reduced){
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.003,6000)
  const sun=new T.DirectionalLight(0xffe5ad,4.1)
  sun.position.set(4,2,1)
  scene.add(sun,new T.HemisphereLight(0xc9ebff,0x695b52,1.9))
  let dirty=true
  function map(path,repeat=false){
    const tex=new T.TextureLoader().load('/geo/'+path,()=>{dirty=true})
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping
    return {value:tex}
  }
  const u={eye:{value:camera.matrixWorld},lens:{value:camera.projectionMatrixInverse},
    grain:{value:volumeNoise()},earth:map('globe/day.webp',true),clouds:map('air/clouds.png',true),
    panorama:map('plates/rift-sky.webp',true),elevation:map('plates/rift-now.webp'),
    cone:map('plates/rift-old.webp'),photo:map('plates/rift-far.webp'),detail:map('plates/rift-near.webp'),
    stage:{value:start},t:{value:0}}
  const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,fragmentShader:sky,
    vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,1.,1.);}'
  }))
  back.frustumCulled=false;back.renderOrder=-100
  const land=new T.Mesh(new T.PlaneGeometry(1,1,300,240),new T.ShaderMaterial({
    uniforms:u,vertexShader:terrainVertex,fragmentShader:terrainFragment,transparent:true,depthWrite:false
  }))
  land.frustumCulled=false;land.renderOrder=-1
  const probe=balloon()
  const launch=station(0,2.65,.244,0)
  probe.position.copy(launch)
  probe.scale.setScalar(.68)
  const instrument=probe.children[3]
  scene.add(back,land,probe)
  const demo=exhibits(scene,u)
  demo.anchors[0]=instrument
  let frame,last=0,visible=true,paused=reduced,from=start,to=start,elapsed=1,drag=null
  let yaw=0,tilt=0,zoom=1,targetZoom=1,duration=3
  const resize=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!h||!w)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.4,1550/w))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    dirty=true
  })
  resize.observe(canvas)
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true})
  io.observe(canvas)
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointermove=e=>{
    if(!drag)return
    const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
    yaw=T.MathUtils.clamp(yaw-dx*.07,-38,38)
    tilt=T.MathUtils.clamp(tilt-dy*.07,-19,19)
    drag=[e.clientX,e.clientY];dirty=true
  }
  const p=new T.Vector3(),lift=new T.Vector3(.15,1,.03)
  function label(s){
    const anchor=demo.anchors[to]
    if(!anchor||Math.abs(s-to)>.045||(to===8&&anchor.children[0].material.opacity<.5)){pin.hidden=true;return}
    anchor.getWorldPosition(p)
    p.project(camera)
    const w=canvas.clientWidth,h=canvas.clientHeight
    const x=(p.x+1)*w/2,y=(1-p.y)*h/2
    pin.hidden=p.z>1||p.z< -1||x<w*(w>900?.45:.04)||x>w*.94||y<(to===6||to===1?158:105)||y>h-64
    if(pin.hidden)return
    pin.classList.toggle('flip',(to===8&&x>160)||x>w-(w>900?256:172))
    pin.style.setProperty('--rise',to===6||to===1||to===2||to===3||to===4?'88px':'48px')
    pin.style.transform='translate3d('+x+'px,'+y+'px,0)'
  }
  function tick(now){
    frame=requestAnimationFrame(tick)
    if(!visible||document.hidden||(!dirty&&elapsed>=1&&paused&&zoom===targetZoom)||(!dirty&&now-last<30))return
    const dt=Math.min(.35,(now-last)/1000)
    last=now;dirty=false
    elapsed=Math.min(1,elapsed+dt/duration)
    const f=elapsed*elapsed*elapsed*(10+elapsed*(-15+6*elapsed))
    const s=u.stage.value=T.MathUtils.lerp(from,to,f)
    if(!paused)u.t.value+=dt
    const t=u.t.value
    if(elapsed<1){yaw*=Math.exp(-dt*4);tilt*=Math.exp(-dt*4)}
    zoom=reduced||Math.abs(zoom-targetZoom)<.001?targetZoom:T.MathUtils.damp(zoom,targetZoom,6,dt)
    pose(camera,s,yaw,zoom,tilt)
    land.visible=s<5.2
    probe.visible=s<1.15
    // A single rigid rig rises with its tether under tension. The camera passes
    // the instrument on the way into the molecular close-up.
    probe.position.copy(launch).addScaledVector(lift,s*.95)
    probe.rotation.y=.028*Math.sin(t*.22)
    probe.rotation.z=.008*Math.sin(t*.57)
    demo.update(s,t)
    renderer.render(scene,camera)
    label(s)
  }
  frame=requestAnimationFrame(tick)
  return {
    visit(n){
      from=u.stage.value;to=n;targetZoom=1
      duration=3.35*Math.sqrt(Math.max(.2,Math.abs(to-from)))
      elapsed=reduced||to===from?1:0
      if(reduced){yaw=0;tilt=0}
      dirty=true
    },
    pause(v){paused=v;dirty=true},
    zoom(k){targetZoom=k?T.MathUtils.clamp(targetZoom*k,.78,1.45):1;if(!k)yaw=tilt=0;dirty=true},
    dispose(){
      cancelAnimationFrame(frame);io.disconnect();resize.disconnect()
      canvas.onpointermove=canvas.onpointerdown=canvas.onlostpointercapture=null
      scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
      Object.values(u).forEach(({value})=>value?.dispose?.())
      renderer.dispose()
    }
  }
}
