import * as T from 'three'
import { sky } from './sky'
import { stops } from './story'

// One texture atlas for the lettering wrapped around the visible limb.
function lettering(){
  const c=document.createElement('canvas')
  c.width=1024;c.height=12*96
  const g=c.getContext('2d')
  g.textAlign='center'
  g.textBaseline='middle'
  g.font='600 58px sans-serif'
  g.fillStyle='#fff'
  g.shadowColor='#001333'
  g.shadowBlur=10
  stops.forEach(([,name],i)=>{
    const word=name.toUpperCase().split('').join(' ')
    g.fillText(word,512,96*i+48,970)
  })
  return new T.CanvasTexture(c)
}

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
export function fly(canvas,pin,start,reduced){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.01,100)
  camera.position.z=5
  const probe=balloon()
  const sun=new T.DirectionalLight(0xffdd99,4.2)
  sun.position.set(4,1.4,-1)
  scene.add(probe,sun,new T.HemisphereLight(0xb4deff,0x815041,1.64))
  let dirty=true
  function map(path){
    const tex=new T.TextureLoader().load('/geo/'+path,()=>{dirty=true})
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    return tex
  }
  const u={letters:{value:lettering()},earth:{value:map('globe/day.webp')},clouds:{value:map('air/clouds.png')},stage:{value:start},t:{value:0},yaw:{value:0},zoom:{value:1},aspect:{value:1}}
  const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,fragmentShader:sky,
    vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,1.,1.);}'
  }))
  back.renderOrder=-100
  scene.add(back)
  let frame,last=0,visible=true,paused=reduced,from=start,to=start,elapsed=2,drag=null
  const resize=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!h||!w)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,1900/w))
    renderer.setSize(w,h,false)
    camera.aspect=u.aspect.value=w/h
    camera.updateProjectionMatrix()
    dirty=true
  })
  resize.observe(canvas)
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true})
  io.observe(canvas)
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointermove=e=>{
    if(drag===null)return
    u.yaw.value=T.MathUtils.clamp(u.yaw.value+(e.clientX-drag)/canvas.clientWidth,-.64,.64)
    drag=e.clientX;dirty=true
  }
  const point=new T.Vector3()
  function tick(now){
    frame=requestAnimationFrame(tick)
    if(!visible||document.hidden||(!dirty&&elapsed>=1&&paused)||(!dirty&&now-last<30))return
    const dt=Math.min(.1,(now-last)/1000)
    last=now;dirty=false
    elapsed=Math.min(1,elapsed+dt/1.65)
    const stage=u.stage.value=T.MathUtils.lerp(from,to,T.MathUtils.smoothstep(elapsed,0,1))
    if(!paused)u.t.value+=dt
    const t=u.t.value
    probe.visible=stage<6.95
    const away=T.MathUtils.smoothstep(stage,0,1)
    probe.scale.setScalar((1-.85*away)*Math.min(1,camera.aspect*.92)*(.86+.11*Math.sin(stage*1.35)+.27*Math.max(0,stage-5))*u.zoom.value*(1-T.MathUtils.smoothstep(stage,6.36,6.95)))
    probe.position.set(away*camera.aspect*.72+(camera.aspect>1?.62:0)*camera.aspect+.09*Math.sin(t*.37)-u.yaw.value,away*1.26+.04+.08*Math.sin(t*.84)+.13*Math.sin(stage*1.3),0)
    probe.rotation.z=.042*Math.sin(t*.92)
    probe.rotation.y=t*.08+u.yaw.value
    renderer.render(scene,camera)
    point.set(0,-1,0).applyMatrix4(probe.matrixWorld).project(camera)
    pin.style.transform='translate('+((point.x+1)*canvas.clientWidth/2)+'px,'+((1-point.y)*canvas.clientHeight/2)+'px)'
  }
  frame=requestAnimationFrame(tick)
  return {
    visit(n){from=u.stage.value;to=n;elapsed=reduced?1:0;dirty=true},
    pause(v){paused=v;dirty=true},
    zoom(k){u.zoom.value=k?T.MathUtils.clamp(u.zoom.value*k,.77,1.35):1;if(!k)u.yaw.value=0;dirty=true},
    dispose(){
      cancelAnimationFrame(frame);io.disconnect();resize.disconnect()
      canvas.onpointermove=canvas.onpointerdown=canvas.onlostpointercapture=null
      scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
      u.letters.value.dispose();u.clouds.value.dispose();u.earth.value.dispose();renderer.dispose()
    }
  }
}
