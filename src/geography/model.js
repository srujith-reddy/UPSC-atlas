import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { vertexShader, section, surface } from './materials.js'

const clamp = T.MathUtils.clamp
const v = (...xyz) => new T.Vector3(...xyz)
const views = [
  [0, 0, -1, 16, 0.53, .415],
  [-.15, -1.55, 0, 8, -.14, .14],
  [0, .24, 0, 10.1, .16, .12],
  [0, 2.13, 0, 8.9, -.4, .32],
  [0, 1.28, -1, 12, .74, .63],
  [0, 0, -1, 16, .26, .26],
]

// Each frame samples the same relief for the top, the section and the shoreline.
function elevation(x,z){
  const a=Math.atan2(z,x), r=Math.hypot(x,z)
  const ridges=Math.sin(a*13+r*.7)*.038+Math.sin(a*21-r)*.029+Math.sin(a*37+r*1.8)*.022+Math.sin(a*85-r*3)*.011
  const k=r*(1+ridges+.073*Math.cos(a*5))
  let h=3.43*Math.exp(-.505*k)-.06*k-.45*Math.max(0,k-3.65)
  h-=.63*Math.max(0,1-r/.47)
  h+=.067*Math.sin(x*4-z*3)*Math.cos(z*5+x)+.038*Math.sin(x*19+z*7)*Math.sin(z*16)
  return Math.max(-.52,h)
}

function grid(cols,rows,point){
  const g=new T.PlaneGeometry(1,1,cols,rows)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++) pos.setXYZ(i,...point(i%(cols+1)/cols,Math.floor(i/(cols+1))/rows))
  g.computeVertexNormals()
  return g
}

export function mountModel(canvas, labels, reduced){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,90)
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.enableZoom=false // Preserve wheel scrolling through the chapter.
  controls.minAzimuthAngle=-1.42
  controls.maxAzimuthAngle=1.42
  controls.minPolarAngle=.16
  controls.maxPolarAngle=1.63
  const loader=new T.TextureLoader()
  let dirty=true, disposed=false
  function texture(name){
    const map=loader.load('/art/geography/'+name+'.webp',()=>{dirty=true})
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    return {value:map}
  }
  const uniforms={cliff:texture('rock_face_03'),grass:texture('aerial_grass_rock'),stone:texture('aerial_rocks_02'),time:{value:0},stage:{value:0}}
  const material=fragmentShader=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide})
  const cut=material(section), top=material(surface)
  function mesh(g,m){
    const item=new T.Mesh(g,m)
    scene.add(item)
    return item
  }
  mesh(grid(300,156,(u,w)=>{
    const x=u*10-5,z=(w-1)*5.5
    const y=elevation(x,z)
    return [x,y<0?y*.09:y,z]
  }),top)
  // Close the geological block along the exposed section and all three sides.
  for(const edge of [u=>[u*10-5,0],u=>[5,-5.5*u],u=>[-5,-5.5*u],u=>[u*10-5,-5.5]]){
    mesh(grid(300,1,(u,w)=>{
      const [x,z]=edge(u),y=elevation(x,z)
      return [x,w?-3.15:y<0?y*.09:y,z]
    }),cut)
  }
  let seed=78
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  // Small basalt outcrops and irregular forest canopy follow the slope.
  const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({roughness:1}),3600)
  const obj=new T.Object3D(), color=new T.Color()
  for(let i=0;i<rocks.count;i++){
    const a=random()*Math.PI, r=1.2+random()*3
    const x=Math.cos(a)*r,z=-Math.sin(a)*r,y=elevation(x,z)
    const size=.013+.071*random()**2
    const green=y<.86 && y>.09 && Math.sin(5*x+z)*Math.sin(z*4)+random()>.41
    obj.position.set(x,y,z)
    obj.rotation.set(random(),random()*5,random())
    obj.scale.setScalar(z<-.09 && y>.055 ? size : 0)
    obj.scale.y*=green?1.48:.7
    obj.updateMatrix()
    rocks.setMatrixAt(i,obj.matrix)
    rocks.setColorAt(i,color.setHSL(green?.215+random()*.09:.06,green?.57:.13,.08+random()*.21))
  }
  scene.add(rocks,new T.HemisphereLight(0xcbe6ff,0x4c3121,1.46))
  const sun=new T.DirectionalLight(0xffe8b7,2.1)
  sun.position.set(-5,6,3)
  scene.add(sun)
  const sea=mesh(new T.PlaneGeometry(160,160),new T.ShaderMaterial({
    uniforms,vertexShader,transparent:true,
    fragmentShader:`varying vec3 p; uniform sampler2D cliff; uniform float time;
    void main(){
      vec2 uv=p.xy;
      float n=texture2D(cliff,uv*vec2(.09,.43)+time*.012).g;
      float m=texture2D(cliff,uv*vec2(.16,.8)-time*.018).r;
      vec3 col=mix(vec3(.015,.105,.19),vec3(.22,.67,.81),n*m+.55*smoothstep(.58,.96,m*n+.29));
      gl_FragColor=vec4(col,1.-smoothstep(2.,8.,length(uv-vec2(0,2))));
    }`
  }))
  sea.rotation.x=-Math.PI/2
  sea.position.y=-3.18
  // Soft volume particles for steam, ash and incandescent fragments.
  function cloudMap(haze){
    const c=document.createElement('canvas')
    c.width=c.height=128
    const ctx=c.getContext('2d')
    for(let i=0;i<(haze?86:1);i++){
      const a=random()*6.28,r=haze?random()*40:0,x=64+r*Math.cos(a),y=64+r*Math.sin(a)
      const grad=ctx.createRadialGradient(x,y,0,x,y,haze?random()*15+10:64)
      grad.addColorStop(0,haze?'rgba(255,405,405,.26)':'white')
      grad.addColorStop(.42,haze?'rgba(255,405,405,.12)':'rgba(255,405,405,.24)')
      grad.addColorStop(1,'rgba(255,405,405,0)')
      ctx.fillStyle=grad
      ctx.fillRect(0,0,128,128)
    }
    return new T.CanvasTexture(c)
  }
  const smoke=cloudMap(true), light=cloudMap(false)
  const plume=Array.from({length:38},(_,i)=>{
    const s=new T.Sprite(new T.SpriteMaterial({map:smoke,transparent:true,depthWrite:false,rotation:i*1.74}))
    scene.add(s)
    return s
  })
  const corona=new T.Sprite(new T.SpriteMaterial({map:light,blending:T.AdditiveBlending,color:0xff5815,depthWrite:false}))
  corona.position.set(0,2.85,.02)
  corona.scale.set(2.8,1.9,1)
  scene.add(corona)
  const sparks=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(360*3),3)
  sparks.setAttribute('position',xyz)
  const particles=new T.Points(sparks,new T.PointsMaterial({color:0xffac43,size:.047,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  particles.frustumCulled=false
  scene.add(particles)
  const anchors=[v(-.12,-1.65,.02),v(.04,.54,.02),v(.05,2.8,0),v(1.59,1.15,-.78)]
  let active=0, transition, scale=1, paused=reduced, inView=true, frame, last=0
  function focus(step,instant=false){
    active=step
    const [x,y,z,r,az,tilt]=views[step]
    const target=v(x,y,z)
    const end=v(Math.sin(az)*Math.cos(tilt),Math.sin(tilt),Math.cos(az)*Math.cos(tilt)).multiplyScalar(r*scale).add(target)
    transition={start:performance.now(),duration:instant||reduced?0:1400,from:camera.position.clone(),to:end,old:controls.target.clone(),target,stage:uniforms.stage.value}
    dirty=true
  }
  controls.addEventListener('start',()=>{transition=null;uniforms.stage.value=active;dirty=true})
  controls.addEventListener('change',()=>{dirty=true})
  function zoom(factor){
    transition=null
    uniforms.stage.value=active
    const d=camera.position.clone().sub(controls.target)
    camera.position.copy(d.setLength(clamp(d.length()*factor,5,40))).add(controls.target)
    controls.update()
    dirty=true
  }
  const resize=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    scale=Math.max(1,1.30/camera.aspect)
    camera.updateProjectionMatrix()
    focus(active,true)
  })
  resize.observe(canvas)
  const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting})
  visibility.observe(canvas)
  function draw(now){
    if(disposed)return
    frame=requestAnimationFrame(draw)
    if(!inView||document.hidden||(!dirty&&!transition&&(paused||now-last<32)))return
    const dt=Math.min(.08,(now-last)/1000)
    last=now
    if(transition){
      const m=transition
      const f=m.duration?clamp((now-m.start)/m.duration,0,1):1
      const ease=f*f*(3-2*f)
      camera.position.lerpVectors(m.from,m.to,ease)
      controls.target.lerpVectors(m.old,m.target,ease)
      uniforms.stage.value=T.MathUtils.lerp(m.stage,active,ease)
      if(f===1)transition=null
    }
    controls.update()
    if(!paused)uniforms.time.value+=dt
    const t=uniforms.time.value
    const stage=uniforms.stage.value
    const erupt=stage<.65||stage>2.64
    particles.visible=erupt
    corona.visible=erupt
    corona.material.opacity=.78+.1*Math.sin(6*t)
    plume.forEach((s,i)=>{
      const f=(i/plume.length+t*.15)%1
      s.position.set(-f*f*2+.42*f*Math.sin(i*26),2.75+f*3.8,-.22+f*.4*Math.cos(i*4))
      s.scale.setScalar(.62+f*2.68)
      s.material.color.set(f<.13?0xff7042:i%3?0xb7bbc1:0x454451)
      s.material.opacity=(erupt?.74:.11)*(1-f**2)
      s.material.rotation=i+t*.07
    })
    if(erupt)for(let i=0;i<xyz.count;i++){
      const f=(i*.618+t*(.53+.05*(i%9)))%1
      const radius=f*(.25+(i%27)*.042)
      xyz.setXYZ(i,Math.sin(i*54)*radius,2.81+f*(3.7+1.5*Math.sin(i))-5.25*f*f,Math.cos(i*54)*radius-.12)
    }
    xyz.needsUpdate=true
    renderer.render(scene,camera)
    labels.forEach((el,i)=>{
      if(!el)return
      const a=anchors[i].clone().project(camera)
      el.style.left=(a.x+1)*50+'%'
      el.style.top=(1-a.y)*50+'%'
      el.style.visibility=Math.abs(a.x)>.88||Math.abs(a.y)>.88?'hidden':'visible'
    })
    dirty=false
  }
  focus(0,true)
  frame=requestAnimationFrame(draw)
  return {focus,zoom,pause:value=>{paused=value;dirty=true},dispose(){
    disposed=true
    cancelAnimationFrame(frame)
    controls.dispose()
    resize.disconnect()
    visibility.disconnect()
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    rocks.dispose()
    for(const map of [light,smoke,uniforms.cliff.value,uniforms.grass.value,uniforms.stone.value])map.dispose()
    renderer.dispose()
  }}
}
