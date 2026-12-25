import * as T from 'three'
import {station} from './flight'
const V=T.Vector3
const smooth=T.MathUtils.smoothstep

function sphere(parent,r,color,x=0,y=0,z=0,shine=0){
  const mesh=new T.Mesh(new T.SphereGeometry(r,40,28),new T.MeshStandardMaterial({
    color,roughness:.32,metalness:.12,emissive:color,emissiveIntensity:shine
  }))
  parent.add(mesh)
  mesh.position.set(x,y,z)
  return mesh
}

function wave(group,points,r,color){
  const path=new T.CatmullRomCurve3(points)
  const tube=new T.Mesh(new T.TubeGeometry(path,88,r,10),new T.MeshBasicMaterial({color}))
  group.add(tube)
  const photon=sphere(group,r*3.1,0xfff9df,0,0,0,2)
  return f=>path.getPoint(f,photon.position)
}

// Integrate a world-space cloud bank along the viewing ray, including when
// the observer flies through it. Self-shadowing samples the sunward density.
function cloudBank(scene,u){
  const cloud=new T.Mesh(new T.BoxGeometry(70,8,40),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,uniforms:u,
    vertexShader:`varying vec3 world;
    void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`
    varying vec3 world;
    uniform float t,stage;
    uniform sampler2D grain;
    float n(vec3 p){
      vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec2 q=i.xz+vec2(37.,17.)*i.y+f.xz;
      vec2 a=texture2D(grain,(q+.5)/256.,-20.).rg;
      return mix(a.x,a.y,f.y);
    }
    float rho(vec3 p){
      vec3 v=p*.57+vec3(.038*t,0.,0.);
      float a=n(v)*.58+n(v*2.07)*.26+n(v*4.1)*.12+n(v*8.4)*.06;
      return max(0.,(a-.35-.20*abs(p.y)))*smoothstep(0.,4.,20.-abs(p.z))*smoothstep(0.,6.,35.-abs(p.x));
    }
    void main(){
      vec3 dir=normalize(world-cameraPosition);
      vec3 eye=cameraPosition-vec3(27.,1009.,6.);
      vec3 bounds=vec3(35.,4.,20.);
      vec3 nearP=(-bounds-eye)/dir,farP=(bounds-eye)/dir;
      vec3 lo=min(nearP,farP),hi=max(nearP,farP);
      float a=max(0.,max(lo.x,max(lo.y,lo.z))),b=min(hi.x,min(hi.y,hi.z));
      float stepL=(b-a)/28.;
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      vec4 col=vec4(0.);
      for(int j=0;j<28;j++){
        vec3 p=eye+dir*(a+stepL*(float(j)+jitter));
        float d=rho(p);
        if(d>.001){
          float l=clamp(.58+p.y*.25+(d-rho(p+vec3(.25,.41,-.31)))*3.,0.,1.);
          vec3 light=mix(vec3(.31,.43,.64),vec3(1.12,1.,.87),l);
          float density=1.-exp(-d*stepL*1.9);
          col+=(1.-col.a)*vec4(light,1.)*density;
          if(col.a>.98)break;
        }
      }
      gl_FragColor=vec4(col.rgb/max(col.a,.001),col.a*.82*(1.-smoothstep(3.65,4.55,stage)));
    }`
  }))
  cloud.position.set(27,1009,6)
  cloud.renderOrder=1
  scene.add(cloud)
  return cloud
}

export function exhibits(scene,u){
  const bank=cloudBank(scene,u)
  const groups=[],anchors=[],motions=[]
  function setup(i,d,x,y){
    const g=new T.Group()
    g.position.copy(station(i,d,x,y))
    groups[i]=g
    anchors[i]=g
    scene.add(g)
    return g
  }
  const air=setup(1,1.3,.236,.01)
  for(let j=0;j<18;j++){
    const pair=new T.Group()
    const a=j*2.4,r=.086*Math.sqrt(j)
    pair.position.set(Math.cos(a)*r,Math.sin(a)*r*.82,j===0?.12:-.13-.055*(j%6))
    pair.rotation.z=a+.35
    pair.rotation.y=.6*Math.sin(a)
    const size=j===0?.078:.043
    for(const k of [-1,1])sphere(pair,size,j%5===4?0xff7044:0x3bbaf9,k*size*.82,0,0,.11)
    air.add(pair)
    if(!j)anchors[1]=pair
  }
  motions[1]=t=>{air.rotation.y=.33*Math.sin(t*.38);air.children.forEach((o,j)=>o.rotation.x=t*.22+j)}
  const heat=setup(2,3,.23,0)
  sphere(heat,.18,0x172535)
  for(const k of [-1,1])sphere(heat,.225,0xff4f21,.33*k,.115*k,0,.2)
  const incoming=wave(heat,[new V(-1,-1.8,.7),new V(0,0,0)],.013,0xff8326)
  const emitted=wave(heat,[new V(0,0,0),new V(.9,-1.65,-.5)],.013,0xff8326)
  const outgoing=wave(heat,[new V(0,0,0),new V(.61,1.65,0)],.013,0xff8326)
  motions[2]=t=>{
    const f=(t*.32)%1
    incoming(Math.min(1,f*2));emitted(Math.max(0,f*2-1));outgoing(Math.max(0,f*2-1))
    heat.rotation.y=Math.sin(t*.32)*.38
  }
  const drop=setup(3,.86,.19,.01)
  const salt=new T.Mesh(new T.OctahedronGeometry(.07),new T.MeshStandardMaterial({color:0xffe2ac,flatShading:true}))
  drop.add(salt)
  const water=sphere(drop,.19,0x66c7ff)
  Object.assign(water.material,{roughness:.08,transparent:true,opacity:.32,depthWrite:false})
  const beads=Array.from({length:36},(_,j)=>{
    const ball=sphere(drop,.008+.006*(j%3),0x9efaff,0,0,0,.33)
    const dir=new V(Math.cos(j*2.4),Math.sin(j*2.4),Math.sin(j*1.18)).normalize()
    return t=>ball.position.copy(dir).multiplyScalar(.14+.35*(1-(t*.13+j/36)%1))
  })
  motions[3]=t=>{salt.rotation.y=t*.2;beads.forEach(fn=>fn(t))}
  // A rising parcel expands as the pressure around it falls. A group of
  // unconnected particles keeps the changing distances between them visible.
  const parcel=setup(4,3,.225,0)
  const particles=Array.from({length:64},(_,j)=>{
    const atom=sphere(parcel,.034,0xbaf5ff,0,0,0,.45)
    const a=j*2.39996,y=1-(j+.5)/32,k=Math.sqrt(1-y*y)
    return {atom,dir:new V(k*Math.cos(a),y,k*Math.sin(a)).multiplyScalar(.6+.4*(j%5)/4)}
  })
  const baseY=parcel.position.y
  motions[4]=t=>{
    const radius=.42+.41*(.5-.5*Math.cos(.79*t))
    for(const {atom,dir} of particles)atom.position.copy(dir).multiplyScalar(radius)
    parcel.rotation.y=t*.19
    parcel.position.y=baseY+(radius-.6)
  }
  // A short section of the actual spherical boundary, with its label
  // attached at the tangent point rather than the centre of the screen.
  for(const i of [5,7]){
    const eye=station(i,0), up=eye.clone().normalize()
    const radius=i===5?1015:1050
    const direction=station(i,1,.22).sub(eye).projectOnPlane(up).normalize()
    const a=Math.acos(radius/eye.length())
    const arc=Array.from({length:81},(_,j)=>{
      const dir=direction.clone().applyAxisAngle(up,(j-40)*.025)
      return up.clone().multiplyScalar(radius*Math.cos(a)).addScaledVector(dir,radius*Math.sin(a))
    })
    const band=setup(i,0)
    band.position.copy(arc[40])
    const curve=new T.CatmullRomCurve3(arc.map(v=>v.sub(band.position)))
    for(const [width,alpha] of [[.0018,.95],[.006,.25],[.013,.11]]){
      band.add(new T.Mesh(new T.TubeGeometry(curve,88,width*radius*Math.sin(a),8),
        new T.MeshBasicMaterial({color:i===5?0x99faff:0xffbb76,depthWrite:false,opacity:alpha})))
    }
  }
  const ozone=setup(6,9,.24,0)
  for(const k of [-1,0,1])sphere(ozone,.86,0x6a79ff,k*1.33,-Math.abs(k)*.78,0,.3)
  const uv=wave(ozone,[new V(1.4,4,-1),new V(0,0,0)],.06,0xc176ff)
  motions[6]=t=>{ozone.rotation.y=.7*Math.sin(t*.41);uv(t*.52%1)}
  const meteor=setup(8,52,.25,.08)
  const stone=sphere(meteor,.46,0xffda88,0,0,0,3)
  const tail=new T.Mesh(new T.ConeGeometry(.56,38,32,64),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying float v; void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    uniforms:{fade:{value:1}},fragmentShader:'uniform float fade;varying float v;void main(){gl_FragColor=vec4(mix(vec3(.65,.91,1.),vec3(1.,.35,.07),v*3.),pow(1.-v,3.)*fade);}'
  }))
  const axis=new V(.78,.62,-.2).normalize()
  tail.quaternion.setFromUnitVectors(new V(0,1,0),axis)
  tail.position.copy(axis).multiplyScalar(19)
  meteor.add(tail)
  const start=meteor.position.clone()
  motions[8]=t=>{meteor.position.copy(start).addScaledVector(axis,11-22*((t*.18+.45)%1));stone.scale.setScalar(1+.12*Math.sin(t*18))}
  const aurora=setup(9,170,.27,0)
  const sheet=new T.Mesh(new T.PlaneGeometry(310,95,180,32),new T.ShaderMaterial({
    uniforms:{...u,fade:{value:1}},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float t; varying vec2 q;
    void main(){q=uv;vec3 p=position;p.z+=32.*sin(p.x*.048+t*.24)+15.*sin(p.x*.11);p.y+=.001*p.x*p.x+6.*sin(.06*p.x+t*.36);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float t,fade;varying vec2 q;
    void main(){float h=q.y;float a=.58+.22*sin(q.x*571.+t)+.15*sin(q.x*963.-t*1.5)+.05*sin(q.x*2343.);
    gl_FragColor=vec4(mix(vec3(.04,1.,.57),vec3(.47,.19,1.),smoothstep(.1,.65,h)),a*smoothstep(0.,.13,h)*pow(1.-h,2.)*2.2*fade*sin(q.x*3.14159)*smoothstep(0.,.15,q.x)*smoothstep(0.,.15,1.-q.x));}`
  }))
  aurora.add(sheet)
  aurora.rotation.x=-.38
  aurora.rotation.y=-.52
  const radio=setup(10,570,.25,0)
  const up=radio.position.clone().normalize()
  const across=new V(.58,0,.82).cross(up).normalize().cross(up).normalize()
  const ends=[-1,1].map(sign=>up.clone().multiplyScalar(1000).addScaledVector(across,240*sign).setLength(1002).sub(radio.position))
  const peak=up.clone().multiplyScalar(1130).sub(radio.position)
  const relay=wave(radio,[ends[0],peak,ends[1]],2.1,0x4cf9ff)
  anchors[10]=sphere(radio,5,0xeeffff,...peak.toArray(),1)
  motions[10]=t=>relay((t*.24)%1)
  // Fade on the approach. Scaling a suspended object as the eye moves past
  // it makes the object appear to jump towards the viewer.
  groups.forEach(g=>g.traverse(m=>{
    if(m.material){
      m.userData.opacity=m.material.opacity
      m.material.transparent=true
    }
  }))
  return {anchors,update(s,t){
    bank.visible=s<5
    groups.forEach((g,i)=>{
      const dist=Math.abs(s-i)
      g.visible=dist<.43
      if(!g.visible)return
      const fade=1-smooth(dist,.06,.43)
      g.traverse(m=>{if(m.material)m.material.opacity=m.userData.opacity*fade})
      if(i===8)tail.material.uniforms.fade.value=fade
      if(i===9)sheet.material.uniforms.fade.value=fade
      motions[i]?.(t)
      if(i===8){
        const f=(t*.18+.45)%1
        const opacity=fade*smooth( Math.min(f,1-f),0,.12)
        tail.material.uniforms.fade.value=stone.material.opacity=opacity
      }
    })
  }}
}
