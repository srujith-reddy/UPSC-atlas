import { NOISE_GLSL } from '../stage.js'

// The Sun with its planets, and the Earth on its yearly path. The Sun is at the centre and the paths lie on y = 0.
// The axis of the Earth always leans towards +x. So at -90° (pos) it is June, at 0° September, at 90° December, at 180° March.
// Values: pos (degrees, where the Earth is), year (one trip, 0–1), day (one turn, 0–1), face (degrees, which side looks where at day 0), spin and flow (free turning, free travelling),
// lean (degrees), big (size of the Earth), all (the other planets), belt, path (all paths), own (the Earth’s path), trail (what it has covered), zone (where water can be liquid),
// axis, angle (the lean measured), lines (tropics and circles), four (the Earth at four places), beam (two equal bundles of light), moon, light (how much the night side is lifted), pin (India).

const D = Math.PI / 180, SUN = 2.6, E = .62, ORBIT = 10
// distance, size, lean, speed on the path, place, speed of its own turning, kind
const PLANETS = [
  ['Mercury', 5.3, .26, 0, 1.9, 150, .02, 0], ['Venus', 7.4, .52, 177, 1.35, 35, .015, 1], ['Mars', 12.7, .38, 25, .74, 40, .4, 2], ['Jupiter', 17.6, 1.75, 3, .4, -18, .9, 3],
  ['Saturn', 23.6, 1.4, 26.7, .28, 74, .85, 4], ['Uranus', 28.8, .92, 98, .2, 150, .5, 5], ['Neptune', 33, .9, 28, .15, -150, .5, 6],
]
const VERT = 'varying vec3 vE, vW, vN, vL; void main(){ vE = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vL = normalize(-(modelMatrix*vec4(0.,0.,0.,1.)).xyz); gl_Position = projectionMatrix*viewMatrix*w; }'
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
const TRI = /* glsl */`varying vec3 vE, vW, vN, vL;
vec3 tri(vec3 d, float f){ vec3 w = pow(abs(d),vec3(4.)); w /= w.x+w.y+w.z; return texture2D(uNoise,d.zy*f).rgb*w.x+texture2D(uNoise,d.xz*f+.3).rgb*w.y+texture2D(uNoise,d.xy*f+.6).rgb*w.z; }`

const EARTH = /* glsl */`
uniform mat4 modelMatrix; uniform sampler2D uDay, uMore; uniform float uLight, uLines, uBeam, uPin, uBig; varying vec3 vE, vW, vN, vL; const float DEG = 57.29578;
float more(vec2 uv, float k){ return texture2D(uMore, vec2(uv.x, (clamp(uv.y,.002,.998)+2.-k)/3.)).r; }
void main(){
  vec3 d = normalize(vE), L = normalize(transpose(mat3(modelMatrix))*vL); vec2 ll = vec2(atan(d.x,d.z)*DEG, asin(clamp(d.y,-1.,1.))*DEG), uv = vec2(ll.x/360.+.5, ll.y/180.+.5);
  vec2 wrap = vec2(fract(uv.x+.5)-.5, uv.y), gx = abs(dFdx(uv.x))<abs(dFdx(wrap.x))?dFdx(uv):dFdx(wrap), gy = abs(dFdy(uv.x))<abs(dFdy(wrap.x))?dFdy(uv):dFdy(wrap);
  vec3 col = textureGrad(uDay, uv, gx, gy).rgb; float px = 1./2048., cl = max(cos(ll.y/DEG),.08), sea = more(uv,1.);
  float hx = more(uv+vec2(px,0.),0.)-more(uv-vec2(px,0.),0.), hy = more(uv+vec2(0.,px*2.),0.)-more(uv-vec2(0.,px*2.),0.);
  vec3 e = normalize(vec3(d.z,0.,-d.x)+1e-5), no = cross(d,e), n = normalize(d-(e*hx/cl+no*hy)*2.2*(1.-sea)), V = normalize(cameraPosition-vW);
  float fl = dot(d,L), lit = smoothstep(-.10,.18,fl)*max(dot(n,L),0.); vec3 warm = mix(vec3(1.,.55,.30), vec3(1.,.97,.92), smoothstep(0.,.35,fl));
  vec3 c = col*warm*(lit*2.9+.04)+col*vec3(.40,.52,.80)*uLight*(1.-smoothstep(-.1,.4,fl))*.9;
  vec3 h = normalize(L+normalize(transpose(mat3(modelMatrix))*V)); c += warm*pow(max(dot(d,h),0.),90.)*sea*.25*smoothstep(0.,.2,fl);
  c += vec3(1.,.66,.30)*pow(more(uv,2.),1.5)*3.4*smoothstep(.06,-.14,fl)*(1.-uLight*.7);
  vec3 q = d*vec3(1.,1.8,1.); vec3 cn = texture2D(uNoise,q.xy*.42+q.z*.2+uTime*.0008).rgb; float cloud = smoothstep(.52,.76,cn.r*.7+texture2D(uNoise,q.zx*1.1+q.y*.3).r*.3+.05*cos(ll.y*.13))*.62*(1.-uLines*.75)*(1.-uBeam*.8);
  c = mix(c, warm*(max(fl,0.)*1.6+.02+uLight*.14), cloud);
  float rim = pow(1.-max(dot(normalize(vN),V),0.),2.6); c = mix(c, vec3(.20,.48,1.)*(.12+1.6*smoothstep(-.2,.5,fl)), rim*.62*smoothstep(-.35,.25,fl));
  gl_FragColor = vec4(c,1.);${OUT}
  float fy = fwidth(ll.y); vec4 ink = vec4(0.); vec3 split = mix(vec3(.30,.46,1.), vec3(1.,.83,.12), smoothstep(-.015,.015,fl));
  #define LINE(D_, W_) ink = mix(ink, vec4(split,1.), smoothstep(W_*fy+fy, W_*fy, abs(D_))*uLines);
  LINE(ll.y,1.9) LINE(abs(ll.y)-23.5,1.6) LINE(abs(ll.y)-66.5,1.6)
  // the same amount of light, falling straight and falling at a slant
  if (uBeam > .01 && fl > 0.) { vec3 r = (vW-(modelMatrix*vec4(0.,0.,0.,1.)).xyz)/(${E}*uBig); float a = length(r.yz), b = length(r.yz-vec2(-.82,0.)), w = fwidth(a)*1.6; float in_ = max(step(a,.13), step(b,.13)), edge = max(smoothstep(w*1.8,w,abs(a-.13)), smoothstep(w*1.8,w,abs(b-.13))); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.80,.16), in_*.62*uBeam); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.97,.8), edge*uBeam); }
  gl_FragColor.rgb = mix(gl_FragColor.rgb, ink.rgb, ink.a);
}`

const PLANET = (kind) => /* glsl */`
#define KIND ${kind}
uniform float uLight;
void main(){
  vec3 d = normalize(vE), n = normalize(vN), V = normalize(cameraPosition-vW), c; float bump = 0.;
  vec3 a = tri(d,.35), b = tri(d+.2,1.1), f = tri(d+.5,3.);
  #if KIND == 0
    c = mix(vec3(.20,.18,.165), vec3(.52,.47,.42), a.r*.5+b.r*.5); float cr = smoothstep(.16,.0,b.g); c = mix(c, vec3(.75,.70,.62), cr*.6)*(.6+.8*f.r); bump = b.g*.6+f.g*.5;
  #elif KIND == 1
    float w = a.r*.9+d.y*1.7*sign(d.y)+sin(atan(d.x,d.z)*2.)*.12; vec3 s = tri(vec3(d.x,d.y*3.+w*.7,d.z),.5); c = mix(vec3(.72,.43,.15), vec3(1.,.86,.58), smoothstep(.25,.75,s.r*.7+b.r*.3)); 
  #elif KIND == 2
    c = mix(vec3(.46,.15,.05), vec3(.86,.42,.19), smoothstep(.3,.7,a.r*.6+b.r*.4)); c = mix(c, vec3(.17,.08,.05), smoothstep(.55,.7,a.b*.7+b.g*.3)*.7); c *= .75+.5*f.r; c = mix(c, vec3(.95,.93,.90), smoothstep(.93,.95,abs(d.y)+(b.r-.5)*.05)); bump = b.r*.5+f.g*.4;
  #elif KIND == 3 || KIND == 4
    float lon = atan(d.x,d.z), y = d.y; vec3 s = tri(vec3(d.x,y*4.,d.z),.55), s2 = tri(vec3(d.x,y*9.,d.z)+.4,1.1); float yy = y+(s.r-.5)*.11+(s2.r-.5)*.05;
    float band = .5+.5*sin(yy*23.)*.6+.25*sin(yy*47.+1.)+.12*sin(yy*96.); 
    #if KIND == 3
      c = mix(vec3(.55,.27,.12), vec3(.97,.89,.76), smoothstep(.15,.85,band)); c = mix(c, vec3(.88,.60,.36), smoothstep(.6,.8,s2.r)*.5); c = mix(c, vec3(.42,.36,.33), smoothstep(.72,1.,abs(y))*.6);
      vec2 sp = vec2((lon-.6)*1.5, (y+.36)*3.4); float rs = length(sp); float sw = .5+.5*sin(rs*26.+atan(sp.y,sp.x)*2.); c = mix(c, vec3(.96,.88,.75), smoothstep(.46,.36,rs)*.8); c = mix(c, mix(vec3(.66,.17,.06),vec3(.84,.36,.17),sw*.5), smoothstep(.33,.27,rs));
    #else
      c = mix(vec3(.72,.55,.32), vec3(.99,.90,.69), smoothstep(-.1,1.1,band)); c = mix(c, vec3(.62,.55,.42), smoothstep(.8,1.,abs(y))*.6);
    #endif
  #elif KIND == 5
    c = mix(vec3(.27,.58,.66), vec3(.44,.74,.79), smoothstep(-.6,1.,d.y+(a.r-.5)*.15));
  #elif KIND == 6
    vec3 s = tri(vec3(d.x,d.y*5.,d.z),.5); c = mix(vec3(.06,.18,.72), vec3(.18,.42,1.), s.r); c = mix(c, vec3(.85,.93,1.), smoothstep(.66,.74,s.g)*.7*smoothstep(.7,.2,abs(d.y))); float rs = length(vec2(atan(d.x,d.z)-.4, (d.y+.3)*2.4)); c *= 1.-.6*smoothstep(.3,.2,rs);
  #else
    c = mix(vec3(.20,.20,.21), vec3(.62,.61,.59), smoothstep(.3,.62,a.r*.7+b.r*.3)); c *= .7+.6*f.r; bump = b.g*.5+f.g*.5;
  #endif
  vec3 g = vec3(dFdx(bump),dFdy(bump),0.); n = normalize(n-(normalize(cross(dFdy(vW),vN))*g.x+normalize(cross(vN,dFdx(vW)))*g.y)*1.2);
  float l = smoothstep(-.06,.16,dot(normalize(vN),vL))*max(dot(n,vL),0.); vec3 o = c*c*(l*3.2+.035)+c*uLight*.34;
  float rim = pow(1.-max(dot(normalize(vN),V),0.),3.); o += c*rim*l*(KIND == 0 ? 0. : .9);
  gl_FragColor = vec4(o,1.);${OUT}}`

const SUNF = /* glsl */`
void main(){ vec3 d = normalize(vE), V = normalize(cameraPosition-vW); float t = uTime*.006, m = max(dot(normalize(vN),V),0.);
  vec3 w = tri(d+t,.5), a = tri(d+(w-.5)*.12-t,1.6), b = tri(d+(w-.5)*.1+t*2.,4.5); float g = a.r*.68+b.r*.32, spot = smoothstep(.34,.26,w.r*.8+a.r*.2)*smoothstep(.7,.35,abs(d.y));
  vec3 c = mix(vec3(1.5,.34,.02), vec3(3.4,1.75,.42), smoothstep(.12,.85,g*.7+w.r*.3)); c += vec3(1.5,.9,.3)*smoothstep(.55,.85,g*.6+w.b*.4); c = mix(c, vec3(.5,.09,.01), spot*.75); c *= .42+.78*pow(m,.55); c += vec3(1.6,.42,.05)*pow(1.-m,2.5);
  gl_FragColor = vec4(c,1.);${OUT}}`

// the paths, drawn on one flat sheet, so that every line stays equally thin
const PATHS = /* glsl */`
uniform float uPath, uOwn, uTrail, uFrom, uTo, uZone; varying vec3 vW;
float ring(float r, float w){ float d = abs(length(vW.xz)-r), f = fwidth(length(vW.xz)); return smoothstep(w*f+f, w*f, d); }
void main(){ float r = length(vW.xz); vec4 o = vec4(.62,.76,1., 0.); float a = 0.; ${PLANETS.map((p) => `a = max(a, ring(${p[1].toFixed(2)},.5));`).join(' ')} o.a = a*uPath*.5;
  float z = smoothstep(8.35,8.9,r)*smoothstep(11.9,11.2,r); o = mix(o, vec4(.20,.95,.45,.34), z*uZone*(1.-o.a));
  float own = ring(${ORBIT.toFixed(1)},.9); o = mix(o, vec4(.55,.80,1.,1.), own*uOwn*.85);
  if (uTrail > .01) { float g = mod(degrees(atan(vW.x,vW.z))-uFrom+720., 360.), k = step(g, uTo); float t = ring(${ORBIT.toFixed(1)},2.4)*k; o = mix(o, vec4(1.,.70,.18,1.), t*uTrail); }
  gl_FragColor = o;
  #include <colorspace_fragment>
}`

export async function buildOrbit({ THREE, scene, texture, uniforms, sky, sun, small, calm }) {
  const [day, more] = await Promise.all([texture(`/geo/globe/day${small ? '-small' : ''}.webp`, { color: true }), texture('/geo/globe/more.webp')])
  day.wrapS = THREE.RepeatWrapping; more.generateMipmaps = false; more.minFilter = THREE.LinearFilter
  sky.visible = false; sun.intensity = 0; scene.environmentIntensity = 0
  const u = { ...uniforms, uDay: { value: day }, uMore: { value: more } }
  for (const k of ['uLight', 'uLines', 'uBeam', 'uPin', 'uBig', 'uPath', 'uOwn', 'uTrail', 'uFrom', 'uTo', 'uZone']) u[k] = { value: 0 }
  const mat = (frag, o) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: `${NOISE_GLSL}\n${frag}`, ...o })
  const ball = (r, m, to = scene, n = 64) => { const x = new THREE.Mesh(new THREE.SphereGeometry(r, small ? n * .75 | 0 : n, n / 2 | 0), m); to.add(x); return x }
  const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, toneMapped: false, ...o })
  const rod = (a, b, w, m, to) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), x = new THREE.Mesh(new THREE.CylinderGeometry(w, w, p.distanceTo(q), 10), m); x.position.copy(p).add(q).multiplyScalar(.5); x.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); to.add(x); return x }

  // ---- the Sun and its glow
  const star = ball(SUN, mat(TRI + SUNF), scene, 96)
  const halo = (size, stops, o = 1) => { const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), x = c.getContext('2d'), g = x.createRadialGradient(256, 256, 0, 256, 256, 256); stops.forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: o })); s.scale.setScalar(size); scene.add(s); return s }
  const glows = [halo(SUN * 6.4, [[0, 'rgba(255,190,90,1)'], [.30, 'rgba(255,170,60,.85)'], [.36, 'rgba(255,140,40,.45)'], [.55, 'rgba(255,110,30,.13)'], [1, 'rgba(255,90,20,0)']]),
  halo(SUN * 12, [[0, 'rgba(255,180,90,.5)'], [.12, 'rgba(255,160,70,.32)'], [.4, 'rgba(255,130,60,.07)'], [1, 'rgba(255,120,60,0)']])]

  // ---- the paths, the planets, the belt of rocks
  const paths = new THREE.Mesh(new THREE.CircleGeometry(36, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, vertexShader: 'varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: PATHS })); paths.renderOrder = 1; scene.add(paths)
  const planets = PLANETS.map(([name, r, size, lean, speed, place, turn, kind]) => { const g = new THREE.Group(), body = ball(size, mat(TRI + PLANET(kind)), g); g.rotation.z = -lean * D; scene.add(g); return { name, r, size, speed, place, turn, g, body } })
  const saturn = planets[4], ringMat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, depthWrite: false, vertexShader: 'varying vec3 vP, vW, vC; void main(){ vP = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vC = (modelMatrix*vec4(0.,0.,0.,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D uNoise; varying vec3 vP, vW, vC; void main(){ float r = length(vP.xz)/1.4, k = (r-1.24)/(2.27-1.24); if (k < 0. || k > 1.) discard; float n = texture2D(uNoise,vec2(k*1.7,.3)).r*.5+texture2D(uNoise,vec2(k*6.,.7)).r*.5; float a = mix(.25,.95,smoothstep(.08,.35,k)); a *= 1.-.93*smoothstep(.018,.0,abs(k-.745)-.012); a *= mix(1.,.6,step(.76,k)); a *= .5+.9*n;
      vec3 L = normalize(-vW), o = vW-vC; float b = dot(o,L); float hit = b < 0. ? smoothstep(1.32,1.44,length(o-L*b)) : 1.; gl_FragColor = vec4(mix(vec3(.55,.42,.28),vec3(1.,.90,.70),n)*(.10+1.25*hit), a*smoothstep(1.,.985,k)); ${OUT} }` })
  { const m = new THREE.Mesh(new THREE.RingGeometry(1.7, 3.2, 160, 1).rotateX(-Math.PI / 2), ringMat); m.renderOrder = 2; saturn.g.add(m) }
  const N = small ? 900 : 1700, belt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), N)
  { const m = new THREE.Object3D(), c = new THREE.Color(); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < N; i++) { const a = rnd() * Math.PI * 2, r = 14.75 + (rnd() + rnd() - 1) * .8; m.position.set(Math.sin(a) * r, (rnd() + rnd() - 1) * .32, Math.cos(a) * r); m.rotation.set(rnd() * 6, rnd() * 6, 0); const k = .012 + .04 * rnd() ** 4; m.scale.set(k, k * (.6 + rnd() * .5), k * (.7 + rnd() * .5)); m.updateMatrix(); belt.setMatrixAt(i, m.matrix); const g = .25 + rnd() * .4; belt.setColorAt(i, c.setRGB(g, g * .88, g * .74)) } }
  scene.add(belt)

  // ---- the Earth, four times
  const earthMat = mat(EARTH), airMat = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VERT, fragmentShader: 'varying vec3 vN, vW, vL; void main(){ vec3 V = normalize(cameraPosition-vW); float a = pow(clamp(dot(normalize(vN),-V)*3.2,0.,1.),2.2); gl_FragColor = vec4(vec3(.20,.50,1.)*a*smoothstep(-.4,.6,dot(normalize(vN),vL)+.25)*.8,1.);\n#include <colorspace_fragment>\n}' })
  const axisMat = glow(0xffffff), poleMat = glow(0xff5a4a)
  const makeEarth = () => {
    const g = new THREE.Group(), lean = new THREE.Group(), body = ball(E, earthMat, lean, 128); ball(E * 1.07, airMat, g, 64).renderOrder = 3
    const ax = new THREE.Group(); rod([0, E * .99, 0], [0, E * 1.42, 0], .014, axisMat, ax); rod([0, -E * .99, 0], [0, -E * 1.42, 0], .014, axisMat, ax); const tip = new THREE.Mesh(new THREE.ConeGeometry(.045, .12, 16), poleMat); tip.position.y = E * 1.42 + .05; ax.add(tip)
    lean.add(ax); g.add(lean); scene.add(g); return { g, lean, body, ax }
  }
  const earth = makeEarth(), others = [0, 90, 180].map((a) => { const e = makeEarth(); e.g.position.set(Math.sin(a * D) * ORBIT, 0, Math.cos(a * D) * ORBIT); return e })
  const pin = ball(.03, glow(0xffc21a), earth.body, 16); { const a = 24 * D, b = 79 * D; pin.position.set(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)).multiplyScalar(E * 1.01) }
  const moon = ball(.17, mat(TRI + PLANET(9)))

  // the lean, measured: a line that stands straight up, the arc between the two lines, and the floor on which the Earth travels
  const rule = new THREE.Group(); earth.g.add(rule); const upMat = glow(0x8fe3ff), arcMat = glow(0xffc33d), floorMat = glow(0x58a6ff, { side: THREE.DoubleSide, depthWrite: false }), fanMat = glow(0xffc33d, { side: THREE.DoubleSide, depthWrite: false })
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const a = E * (1.01 + i * .062); rod([0, s * a, 0], [0, s * (a + .022), 0], .011, upMat, rule) }
  const floor = new THREE.Mesh(new THREE.RingGeometry(E * 1.02, E * 2, 96).rotateX(-Math.PI / 2), floorMat); rule.add(floor)
  const arc = new THREE.Mesh(new THREE.BufferGeometry(), fanMat), edge = new THREE.Mesh(new THREE.BufferGeometry(), arcMat); rule.add(arc, edge); let drawn = -1
  const wedge = (deg) => { // from straight up to the axis
    if (Math.abs(deg - drawn) < .05) return; drawn = deg; const n = 24, r = E * 1.36, p = [0, 0, 0], ix = [], q = [], iq = []
    for (let i = 0; i <= n; i++) { const a = deg * D * i / n; p.push(Math.sin(a) * r, Math.cos(a) * r, 0); q.push(Math.sin(a) * (r - .01), Math.cos(a) * (r - .01), 0, Math.sin(a) * (r + .012), Math.cos(a) * (r + .012), 0); if (i) { ix.push(0, i, i + 1); iq.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) } }
    arc.geometry.dispose(); edge.geometry.dispose(); arc.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setIndex(ix); edge.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(q, 3)).setIndex(iq)
  }
  arcMat.side = THREE.DoubleSide

  // two equal bundles of sunlight, for the Earth in June
  const beamMat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float uBeam, uTime; void main(){ float s = .6+.4*smoothstep(.3,.0,abs(fract(vU.y*7.+uTime*.35)-.5)); gl_FragColor = vec4(vec3(1.,.76,.22)*s*.5*uBeam*smoothstep(0.,.25,1.-vU.y),1.); }' })
  const beams = new THREE.Group(); earth.g.add(beams)
  for (const y of [0, -.82]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(E * .13, E * .13, E * 2.6, 40, 1, true), beamMat); m.rotation.z = -Math.PI / 2; m.position.set(E * 1.62, E * y, 0); m.renderOrder = 4; beams.add(m) }

  const space = new THREE.Mesh(new THREE.SphereGeometry(320, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uNoise; float h3(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
      vec3 stars(vec3 d, float s, float k){ vec3 q = d*s, i = floor(q), f = fract(q)-.5; float r = h3(i); if (r < k) return vec3(0.); vec3 o = (vec3(h3(i+1.),h3(i+2.),h3(i+3.))-.5)*.6; float b = pow(h3(i+4.),5.)*1.8+.22; return mix(vec3(1.,.82,.62),vec3(.70,.84,1.),h3(i+5.))*b*smoothstep(.17,.0,length(f-o)); }
      void main(){ vec3 d = normalize(vD); vec3 c = mix(vec3(.004,.008,.028), vec3(.010,.022,.066), smoothstep(-.8,.7,d.y)); float n = texture2D(uNoise,d.xy*.3+d.z*.12+.5).r, m = texture2D(uNoise,d.yz*.36+d.x*.1+.5).r; float band = exp(-pow(dot(d,normalize(vec3(.35,.8,-.5)))*3.4+(n-.5)*1.3,2.)); c += (vec3(.10,.08,.17)+vec3(.12,.06,.06)*m)*band*smoothstep(.35,.85,n*.55+m*.5)*.38; c += stars(d,62.,.955)+stars(d,120.,.95)*(.35+band*.7); gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n}` })); space.renderOrder = -10; scene.add(space)

  const t = new THREE.Vector3(); let whirled = 0, flowed = 0, size = E
  const home = (x, dt) => x + (Math.round(x / 360) * 360 - x) * Math.min(1, dt * 3)
  return {
    state: ['pos', 'year', 'day', 'face', 'spin', 'flow', 'lean', 'big', 'all', 'belt', 'path', 'own', 'trail', 'zone', 'axis', 'angle', 'lines', 'four', 'beam', 'moon', 'light', 'pin'], ownLight: true,
    rates: { pos: 1.6, big: 1.6, all: 2.2, lean: 1.6 }, even: { year: .05, day: .06, lean: 4.5 },
    // labels: p (a planet), e (near the Earth, in Earth radii, does not turn), ll (a place on the Earth), at (a place in the scene)
    where(m) {
      if (m.p) { const p = planets.find((x) => x.name === m.p); return [p.g.position.x, p.size * (m.up ?? 1.05) * p.g.scale.x, p.g.position.z] }
      if (m.e) return [earth.g.position.x + m.e[0] * size, m.e[1] * size, earth.g.position.z + m.e[2] * size]
      if (m.ll) { const [a, b] = m.ll; t.set(Math.cos(a * D) * Math.sin(b * D), Math.sin(a * D), Math.cos(a * D) * Math.cos(b * D)).multiplyScalar(E * 1.03); earth.body.localToWorld(t); return t.toArray() }
      return m.at
    },
    solid(x, y, z, v) {
      if (Math.hypot(x, y, z) < SUN * .98) return true
      const e = earth.g.position; if (Math.hypot(x - e.x, y, z - e.z) < size * .985) return true
      if (v.four > .5) for (const o of others) if (Math.hypot(x - o.g.position.x, y, z - o.g.position.z) < size * .985) return true
      if (v.all > .5) for (const p of planets) if (Math.hypot(x - p.g.position.x, y, z - p.g.position.z) < p.size * .97) return true
      return false
    },
    frame(v, time, dt, camera) {
      whirled = v.spin > .02 ? whirled + dt * (calm ? 4 : 26) * v.spin : home(whirled, dt); flowed = v.flow > .02 ? flowed + dt * (calm ? .4 : 2.6) * v.flow : home(flowed, dt)
      space.position.copy(camera.position); { const k = Math.min(1, Math.max(0, (camera.position.length() - 9) / 9)); glows.forEach((g) => { g.material.opacity = k }) } // no haze when we stand close to the Sun
      star.rotation.y = time * .02
      for (const [k, w] of [['uLight', v.light], ['uLines', v.lines], ['uBeam', v.beam], ['uPin', v.pin], ['uBig', v.big], ['uPath', v.path], ['uOwn', v.own], ['uTrail', v.trail], ['uFrom', v.pos], ['uTo', v.year * 360], ['uZone', v.zone]]) u[k].value = w
      planets.forEach((p) => { const a = (p.place + flowed * p.speed) * D; p.g.position.set(Math.sin(a) * p.r, 0, Math.cos(a) * p.r); p.g.scale.setScalar(Math.max(.001, v.all)); p.g.visible = v.all > .02; p.body.rotation.y = time * p.turn * .4 })
      belt.visible = v.belt > .05; belt.scale.setScalar(1); belt.rotation.y = time * .008
      const a = (v.pos + v.year * 360 + flowed) * D; size = E * v.big
      earth.g.position.set(Math.sin(a) * ORBIT, 0, Math.cos(a) * ORBIT); earth.g.scale.setScalar(v.big)
      const turned = (v.face + v.day * 360 + whirled) * D
      ;[earth, ...others].forEach((e, i) => { if (i) { e.g.visible = v.four > .02; e.g.scale.setScalar(v.big * Math.max(.001, v.four)) } e.lean.rotation.z = -v.lean * D; e.body.rotation.y = turned; e.ax.visible = v.axis > .02 })
      axisMat.opacity = poleMat.opacity = v.axis; pin.visible = v.pin > .05
      rule.visible = v.angle > .02; if (rule.visible) { wedge(v.lean); upMat.opacity = v.angle; arcMat.opacity = v.angle; fanMat.opacity = v.angle * .4; floorMat.opacity = v.angle * .22 }
      beams.visible = v.beam > .02
      moon.visible = v.moon > .02; if (moon.visible) { const b = time * .22 + 1; moon.position.set(earth.g.position.x + Math.sin(b) * 1.5, Math.sin(b + .6) * .13, earth.g.position.z + Math.cos(b) * 1.5); moon.scale.setScalar(v.moon); moon.rotation.y = b }
    },
  }
}
