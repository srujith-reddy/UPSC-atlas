import { NOISE_GLSL } from '../stage.js'
import { dateLine, sideMap } from './dateline.js'

// The Earth with its grid of lines. Longitude 0 faces +z, so a camera turned by λ looks at longitude λ.
// Values: cloud, flat (how much the poles are pressed in), par and mer (parallels, meridians, 0–1 drawn), eq, trop, circ, prime, ist, zones, idl (lines),
// wedge (a slice of longitudes cut away) with lat (the angle shown in it), lid (the top taken off) with lon, day (one turn of the Earth, 0–1),
// lean (degrees, towards the Sun), sun (degrees, where the sunlight comes from), whirl, light (how much the night side is lifted), arcs (day and night on the lines), pole (star), pin. The values for the date line are in dateline.js.

const R = 6, D = Math.PI / 180
const at = (lat, lon, r = R) => [r * Math.cos(lat * D) * Math.sin(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lon * D)]
const WEDGE = [77.2, 167.2] // the longitudes that are taken out to show the angle of latitude
// the date line, drawn simply: it leaves 180° so that no country is split
const IDL = [[90, 180], [75, 180], [68, 191], [65.6, 191], [53, 170], [48, 180], [1, 180], [1, 200], [4.6, 200], [4.6, 205], [-2, 205], [-7, 210], [-12, 210], [-10, 200.5], [-9, 189], [-15.5, 189], [-17, 187.5], [-45, 187.5], [-51, 180], [-90, 180]]

const COMMON = /* glsl */`
uniform float uPar, uMer, uEq, uTrop, uCirc, uPrime, uIst, uZones, uWedge, uLid, uArcs, uAngLat, uAngLon, uLight, uCloud, uSpin; uniform vec3 uSunE; varying vec3 vE;
const float DEG = 57.29578;
vec2 where_(vec3 d){ return vec2(atan(d.x,d.z)*DEG, asin(clamp(d.y,-1.,1.))*DEG); }
bool gone(vec2 ll){ return (uWedge > .001 && ll.x > ${WEDGE[0].toFixed(1)} && ll.x < ${WEDGE[0].toFixed(1)}+uWedge*${(WEDGE[1] - WEDGE[0]).toFixed(1)}) || (uLid > .001 && sin(ll.y/DEG) > 1.-uLid); }`
const VERT = 'varying vec3 vE; varying vec3 vW; varying vec3 vN; void main(){ vE = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }'

const EARTH = /* glsl */`
uniform mat4 modelMatrix; uniform sampler2D uDay, uMore, uSide; uniform float uSides; varying vec3 vW, vN;
float more(vec2 uv, float k){ return texture2D(uMore, vec2(uv.x, (clamp(uv.y,.002,.998)+2.-k)/3.)).r; }
float line(float d, float w){ float f = fwidth(d); return smoothstep(w*f+f, w*f, abs(d)); }
float each(float v, float s, float w, float f){ float d = abs(fract(v/s-.5)-.5)*s; return smoothstep(w*f+f, w*f, d); }
void main(){
  vec3 d = normalize(vE); vec2 ll = where_(d); if (gone(ll)) discard;
  vec2 uv = vec2(ll.x/360.+.5, ll.y/180.+.5); vec2 wrap = vec2(fract(uv.x+.5)-.5, uv.y); vec2 gx = abs(dFdx(uv.x))<abs(dFdx(wrap.x))?dFdx(uv):dFdx(wrap), gy = abs(dFdy(uv.x))<abs(dFdy(wrap.x))?dFdy(uv):dFdy(wrap);
  vec3 col = textureGrad(uDay, uv, gx, gy).rgb; float px = 1./2048., cl = max(cos(ll.y/DEG),.08);
  float sea = more(uv,1.), hx = more(uv+vec2(px,0.),0.)-more(uv-vec2(px,0.),0.), hy = more(uv+vec2(0.,px*2.),0.)-more(uv-vec2(0.,px*2.),0.);
  vec3 e = normalize(vec3(d.z,0.,-d.x)+1e-5), no = cross(d,e); vec3 n = normalize(d-(e*hx/cl+no*hy)*2.6*(1.-sea));
  vec3 V = normalize(cameraPosition-vW); float ndl = dot(n,uSunE), flat_ = dot(d,uSunE), lit = smoothstep(-.10,.18,flat_)*max(ndl,0.);
  vec3 warm = mix(vec3(1.,.55,.30), vec3(1.,.97,.92), smoothstep(0.,.35,flat_));
  float shade = texture2D(uNoise, d.xz*.2).r; 
  vec3 c = col*warm*(lit*2.9+.05); c += col*vec3(.40,.52,.80)*uLight*(1.-smoothstep(-.1,.4,flat_))*.9;
  // light on the sea
  vec3 h = normalize(uSunE+transpose(mat3(modelMatrix))*V); float wave = texture2D(uNoise, uv*vec2(60.,30.)+uTime*.01).b; float sp = pow(max(dot(normalize(d+(wave-.5)*.03),h),0.),130.); c += warm*sp*sea*.22*smoothstep(0.,.2,flat_);
  c += vec3(1.,.66,.30)*pow(more(uv,2.),1.5)*3.2*smoothstep(.06,-.14,flat_)*(1.-uLight*.8);
  float rim = pow(1.-max(dot(normalize(vN),V),0.),2.6); c = mix(c, vec3(.20,.48,1.)*(.25+1.5*smoothstep(-.2,.5,flat_)), rim*.62*mix(smoothstep(-.35,.25,flat_),1.,uLight*.4));
  // hour stripes
  if (uZones > .001) { float z = mod(floor((ll.x+187.5)/15.),2.); c = mix(c, c*mix(vec3(.62,.80,1.25),vec3(1.35,1.12,.72),z)+mix(vec3(.0,.012,.05),vec3(.05,.03,.0),z), uZones*.85); c += vec3(.9,.95,1.)*each(ll.x+7.5,15.,.4,fwidth(uv.x)>.5?.0:fwidth(ll.x))*.35*uZones; }
  // the grid: put on after the picture has its final colours, so that the lines stay bright and clear
  vec4 ink = vec4(0.);
  float fy = fwidth(ll.y), fx = max(abs(gx.x),abs(gy.x))*360.; vec3 pale = vec3(.85,.94,1.);
  float inPar = step(abs(ll.y), uPar*92.), g = each(ll.y,10.,.55,fy)*inPar*step(abs(ll.y),85.)*step(.001,uPar); g = max(g, each(ll.x,15.,.55,fx)*step(90.-ll.y,uMer*181.)*step(.001,uMer)*step(abs(ll.y),86.)); ink = vec4(pale, g*.6);
  float dayside = smoothstep(-.012,.012,flat_); vec3 split = mix(vec3(.30,.46,1.), vec3(1.,.83,.12), dayside);
  #define DRAW(D_, F_, W_, K_, C_) { float k_ = smoothstep(W_*F_+F_, W_*F_, abs(D_))*K_; ink = vec4(mix(ink.rgb, C_, k_), max(ink.a, k_)); }
  DRAW(ll.y, fy, 2.0, uEq, mix(vec3(1.,.27,.20),split,uArcs))
  DRAW(abs(ll.y)-23.5, fy, 1.7, uTrop, mix(vec3(1.,.70,.08),split,uArcs))
  DRAW(abs(ll.y)-66.5, fy, 1.7, uCirc, mix(vec3(.25,.88,1.),split,uArcs))
  DRAW(ll.x, fx, 2.0, uPrime, vec3(1.,.36,.78))
  DRAW(ll.x-82.5, fx, 1.9, uIst, vec3(1.,.60,.08))
  gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // two dates, two colours, strongest near the line
  if (uSides > .001) { float lo = mod(ll.x+360.,360.), s_ = texture2D(uSide, vec2(lo/360., uv.y)).r; vec3 tint = mix(vec3(.13,.45,1.), vec3(1.,.60,.08), s_); float k_ = uSides*mix(.62,.3,smoothstep(5.,75.,abs(lo-186.))); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb*.42+tint*.82, k_); }
  gl_FragColor.rgb = mix(gl_FragColor.rgb, ink.rgb, ink.a);
}`

const CLOUDS = /* glsl */`
varying vec3 vW, vN;
float field(vec3 d){ vec3 w = pow(abs(d),vec3(4.)); w /= w.x+w.y+w.z; float t = uTime*.0009, s = 0.;
  #define TRI(q,f) (texture2D(uNoise,(q).zy*f+t)*w.x+texture2D(uNoise,(q).xz*f+t+.3)*w.y+texture2D(uNoise,(q).xy*f+t+.6)*w.z)
  vec4 a = TRI(d,.22); vec3 q = d*vec3(1.,1.9,1.)+(a.rgb-.5)*.62; float b = TRI(q,.42).r*.52+TRI(q*1.+.2,1.1).r*.29+TRI(q+.5,2.7).r*.19; float l = asin(clamp(d.y,-1.,1.))*DEG+(a.b-.5)*22.;
  float band = .085*exp(-pow((l-5.)/8.,2.))-.075*exp(-pow((abs(l)-24.)/10.,2.))+.085*exp(-pow((abs(l)-54.)/13.,2.)); return smoothstep(.50,.72,b+band+.02); }
void main(){ vec3 d = normalize(vE); vec2 ll = where_(d); if (gone(ll)) discard; float a = field(d), s = field(normalize(d+uSunE*.018)); float ndl = dot(d,uSunE), lit = smoothstep(-.12,.35,ndl);
  vec3 warm = mix(vec3(1.,.5,.28), vec3(1.), smoothstep(0.,.35,ndl)); vec3 c = warm*lit*(1.55-.75*s)+vec3(.03,.05,.09)*(1.+uLight*2.5);
  gl_FragColor = vec4(c, a*uCloud*.95); 
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// the rock inside, for the cut faces: crust, mantle, outer core, inner core, and an angle drawn from the centre
const INNER = (angle) => /* glsl */`
varying vec3 vW, vN;
void main(){
  float r = length(vE)/${R.toFixed(1)}; vec2 ll = where_(normalize(vE)); if (r > 1.) discard; ${angle === 'lat' ? 'if (uLid > .001 && vE.y > (1.-uLid)*6.) discard;' : ''}
  vec2 q = ${angle === 'lat' ? 'vec2(length(vE.xz), vE.y)' : 'vE.xz'}; float n = texture2D(uNoise,q*.06).r, m = texture2D(uNoise,q*.23+n*.3).g, f = texture2D(uNoise,q*.9).b;
  vec3 c = mix(vec3(.36,.045,.012), vec3(.95,.20,.02), smoothstep(1.,.55,r+(n-.5)*.18))*(.62+.35*m+.45*f);
  c = mix(c, heat(.74+.14*(m-.5)+.5*(n-.5)+.12*(f-.5)), smoothstep(.555,.54,r)); c = mix(c, vec3(3.,2.3,1.15)*(.75+.4*m), smoothstep(.20,.18,r)); c = mix(c, vec3(.12,.085,.07)*(.6+.9*f), smoothstep(.972,.982,r)); c *= mix(1.,.45,smoothstep(.012,.0,min(abs(r-.547),abs(r-.977))));
  float ang = ${angle === 'lat' ? 'uAngLat' : 'uAngLon'}, a = ${angle === 'lat' ? 'll.y' : 'll.x'}, w = fwidth(length(q))*2.6, on = smoothstep(.3,1.5,abs(ang));
  float in_ = step(0.,a)*step(a,ang)*step(r,.5); c = mix(c*mix(1.,.55,on), vec3(.55,1.25,1.7), in_*.62*on);
  vec2 u = vec2(cos(ang/DEG), sin(ang/DEG)), v0 = ${angle === 'lat' ? 'q' : 'vec2(q.y,q.x)'}; float l1 = abs(v0.y)+step(v0.x,0.)*9., l2 = abs(v0.x*u.y-v0.y*u.x)+step(dot(v0,u),0.)*9.; float arc = abs(r-.5)*${R.toFixed(1)}+(1.-step(-.2,a)*step(a,ang+.2))*9.;
  c = mix(c, vec3(1.9,.20,.10), smoothstep(w*1.4,w*.7,l1)*on*${angle === 'lat' ? '1.' : '0.'}); c = mix(c, vec3(1.8,.22,.95), smoothstep(w*1.4,w*.7,l1)*on*${angle === 'lat' ? '0.' : '1.'}); c = mix(c, vec3(1.9,1.7,.5), smoothstep(w*1.4,w*.7,l2)*on); c = mix(c, vec3(1.6), smoothstep(w,w*.5,arc)*on);
  gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export async function buildGlobe({ THREE, scene, texture, uniforms, sky, sun, small, calm }) {
  const [day, more] = await Promise.all([texture(`/geo/globe/day${small ? '-small' : ''}.webp`, { color: true }), texture('/geo/globe/more.webp')])
  day.wrapS = THREE.RepeatWrapping; more.generateMipmaps = false; more.minFilter = THREE.LinearFilter
  sky.visible = false; sun.intensity = 0; scene.environmentIntensity = 0
  const val = (v) => ({ value: v }), u = { ...uniforms, uDay: val(day), uMore: val(more), uSunE: val(new THREE.Vector3(0, 0, 1)), uSide: val(sideMap(THREE, IDL)) }
  for (const k of ['uPar', 'uMer', 'uEq', 'uTrop', 'uCirc', 'uPrime', 'uIst', 'uZones', 'uWedge', 'uLid', 'uArcs', 'uAngLat', 'uAngLon', 'uLight', 'uCloud', 'uSides']) u[k] = val(0)
  const mat = (frag, o) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: `${NOISE_GLSL}\n${COMMON}\n${frag}`, ...o })
  const earth = new THREE.Group(); scene.add(earth) // it leans and turns
  const add = (g, m, order = 0) => { const x = new THREE.Mesh(g, m); x.renderOrder = order; earth.add(x); return x }
  add(new THREE.SphereGeometry(R, small ? 128 : 220, small ? 80 : 140), mat(EARTH))
  const clouds = add(new THREE.SphereGeometry(R * 1.013, 128, 80), mat(CLOUDS, { transparent: true, depthWrite: false }), 2)

  // cut faces: two half discs that meet at the axis, and a full disc under the lid
  const half = (lon) => { const g = new THREE.CircleGeometry(R * .9995, 128, -Math.PI / 2, Math.PI); g.rotateY((lon - 90) * D); return add(g, mat(INNER('lat'), { side: THREE.DoubleSide })) }
  const side0 = half(WEDGE[0]), side1 = half(WEDGE[1]), disc = add(new THREE.CircleGeometry(R * .9995, 160).rotateX(-Math.PI / 2), mat(INNER('lon'), { side: THREE.DoubleSide }))

  // lines and pins in space
  const glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, toneMapped: false })
  const rod = (a, b, w, m, parent = earth) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), x = new THREE.Mesh(new THREE.CylinderGeometry(w, w, p.distanceTo(q), 10), m); x.position.copy(p).add(q).multiplyScalar(.5); x.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); parent.add(x); return x }
  const axis = glow(0xdfe9ff); rod([0, R * .99, 0], [0, R + 1.15, 0], .035, axis); rod([0, -R * .99, 0], [0, -R - 1.15, 0], .035, axis)
  const path = []; IDL.forEach(([a, b], i) => { if (!i) return; const [c, d] = IDL[i - 1], n = Math.max(1, Math.ceil(Math.hypot(a - c, b - d) / 2)); for (let k = i === 1 ? 0 : 1; k <= n; k++) path.push(new THREE.Vector3(...at(c + (a - c) * k / n, d + (b - d) * k / n, R * 1.006))) })
  const curve = new THREE.CurvePath(); for (let i = 1; i < path.length; i++) curve.add(new THREE.LineCurve3(path[i - 1], path[i]))
  const idlMat = glow(0xff3d6e), idl = add(new THREE.TubeGeometry(curve, path.length * 2, .045, 8), idlMat, 3)
  const dates = dateLine({ THREE, parent: earth, at })
  // pins: Delhi, London
  const pinMat = glow(0xffc21a), pins = [[28.6, 77.2], [51.5, 0]].map(([a, b]) => { const m = add(new THREE.SphereGeometry(.1, 20, 14), pinMat, 4); m.position.set(...at(a, b, R * 1.01)); return m })
  // the pole star: light from very far, so its rays are all parallel to the axis
  const star = new THREE.Group(); earth.add(star); const rayMat = glow(0xa9ceff), flatMat = new THREE.MeshBasicMaterial({ color: 0x9ff0c0, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  const P0 = at(28.6, 77.2), up = new THREE.Vector3(...P0).normalize(), north = new THREE.Vector3(...at(118.6, 77.2, 1))
  rod(P0, [P0[0], 11.6, P0[2]], .03, rayMat, star); rod([0, R + 1.1, 0], [0, 11.6, 0], .03, rayMat, star)
  const horizon = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), flatMat); horizon.position.set(...P0).addScaledVector(up, .04); horizon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up); horizon.renderOrder = 4; star.add(horizon)
  const e1 = new THREE.Vector3(...P0), fan = [e1.x, e1.y, e1.z]; const tri = []; for (let i = 0; i <= 24; i++) { const a = 28.6 * D * i / 24, v = e1.clone().addScaledVector(north, 1.6 * Math.cos(a)).addScaledVector(up, 1.6 * Math.sin(a)); fan.push(v.x, v.y, v.z); if (i) tri.push(0, i, i + 1) }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fan, 3)); fg.setIndex(tri); const fanMat = new THREE.MeshBasicMaterial({ color: 0x35b6ff, transparent: true, side: THREE.DoubleSide, depthWrite: false }); star.add(new THREE.Mesh(fg, fanMat))
  const flare = (inner, outer) => { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(.09, inner); g.addColorStop(.28, outer + '55'); g.addColorStop(1, outer + '00'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })) }
  const polaris = flare('#e6f0ff', '#7fb2ff'); polaris.position.set(0, 12, 0); polaris.scale.setScalar(2.4); star.add(polaris)
  const sunBall = flare('#fff3cf', '#ffb84a'); sunBall.scale.setScalar(46); scene.add(sunBall)

  // ---- the blue rim of air, and the stars
  const air = new THREE.Mesh(new THREE.SphereGeometry(R * 1.09, 96, 64), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...u, uSunW: val(new THREE.Vector3(0, 0, 1)), uAir: val(1) }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uSunW; uniform float uAir; void main(){ vec3 ro = cameraPosition, rd = normalize(vP-ro); float b = -dot(ro,rd); vec3 c = ro+rd*b; float h = length(c)/${R.toFixed(1)}; float a = exp(-max(h-1.,0.)*42.)*smoothstep(1.09,1.03,h); float l = smoothstep(-.35,.6,dot(normalize(c),uSunW)); gl_FragColor = vec4(mix(vec3(.55,.32,.2),vec3(.22,.52,1.),smoothstep(.1,.5,l))*a*l*1.25*uAir, 1.);\n#include <colorspace_fragment>\n}` })); air.renderOrder = 5; scene.add(air)
  const space = new THREE.Mesh(new THREE.SphereGeometry(190, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uNoise; uniform float uTime; float h3(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
      vec3 stars(vec3 d, float s, float k){ vec3 q = d*s, i = floor(q), f = fract(q)-.5; float r = h3(i); if (r < k) return vec3(0.); vec3 o = (vec3(h3(i+1.),h3(i+2.),h3(i+3.))-.5)*.6; float b = pow(h3(i+4.),5.)*1.8+.22; return mix(vec3(1.,.82,.62),vec3(.70,.84,1.),h3(i+5.))*b*smoothstep(.17,.0,length(f-o)); }
      void main(){ vec3 d = normalize(vD); vec3 c = mix(vec3(.004,.010,.034), vec3(.012,.026,.075), smoothstep(-.8,.7,d.y)); float n = texture2D(uNoise,d.xy*.3+d.z*.12+.5).r, m = texture2D(uNoise,d.yz*.36+d.x*.1+.5).r; float band = exp(-pow(dot(d,normalize(vec3(.35,.8,-.5)))*3.4+(n-.5)*1.3,2.)); c += (vec3(.10,.09,.16)+vec3(.12,.07,.05)*m)*band*smoothstep(.35,.85,n*.55+m*.5)*.6; c += stars(d,62.,.955)+stars(d,120.,.95)*(.35+band*.7); gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n}` })); space.renderOrder = -10; scene.add(space)

  const tiltQ = new THREE.Quaternion(), spinQ = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), ax = new THREE.Vector3(), inv = new THREE.Quaternion(), t = new THREE.Vector3(), t2 = new THREE.Vector3()
  let whirled = 0
  const state = ['cloud', 'flat', 'par', 'mer', 'eq', 'trop', 'circ', 'prime', 'ist', 'zones', 'idl', 'wedge', 'lat', 'lid', 'lon', 'day', 'lean', 'sun', 'whirl', 'light', 'arcs', 'pole', 'pin', 'gain', 'sides', 'hop', 'sail', 'fly', 'ship', 'plane']
  return {
    state, ownLight: true, rates: { lean: 1.5, sun: 1.5, wedge: 1.6, lid: 1.5 }, even: { par: .17, mer: .17, day: .055, lat: 7, lon: 18, gain: .13, sail: .1, fly: .1 },
    // labels are given as [latitude, longitude, height]; `still` labels do not turn with the Earth
    where: (m) => { if (!m.ll && !m.ride) return m.at; if (m.ride) t2.set(...dates.spot(m.ride)); else { const [a, b, h = 1.004] = m.ll; t2.set(...at(a, b, R * h)) } if (m.still) t2.applyQuaternion(tiltQ); else t2.multiply(earth.scale).applyQuaternion(earth.quaternion); return [t2.x, t2.y, t2.z] },
    solid(x, y, z, v) {
      t.set(x, y, z); const r = t.length(); if (r > R * .992 || r < .01) return false; t.applyQuaternion(inv)
      const lat = Math.asin(t.y / r) / D, lon = Math.atan2(t.x, t.z) / D
      return !(v.lid > .01 && t.y > R * (1 - v.lid) - .05) && !(v.wedge > .01 && lon > WEDGE[0] && lon < WEDGE[0] + v.wedge * 90) && Math.abs(lat) < 91
    },
    frame(v, time, dt) {
      whirled = v.whirl > .02 ? whirled + dt * (calm ? 1 : 7) * v.whirl : whirled + (Math.round(whirled / 360) * 360 - whirled) * Math.min(1, dt * 3)
      const az = v.sun * D; S.set(Math.sin(az), 0, Math.cos(az)); ax.crossVectors(Y, S).normalize()
      tiltQ.setFromAxisAngle(ax, v.lean * D); spinQ.setFromAxisAngle(Y, (v.day * 360 + whirled) * D); earth.quaternion.copy(tiltQ).multiply(spinQ); inv.copy(earth.quaternion).invert()
      earth.scale.set(1 + .035 * v.flat, 1 - .11 * v.flat, 1 + .035 * v.flat)
      u.uSunE.value.copy(S).applyQuaternion(inv); air.material.uniforms.uSunW.value.copy(S); air.material.uniforms.uAir.value = 1 - v.flat; air.visible = v.lid < .05; sunBall.position.copy(S).multiplyScalar(150)
      for (const [k, w] of [['uPar', v.par], ['uMer', v.mer], ['uEq', v.eq], ['uTrop', v.trop], ['uCirc', v.circ], ['uPrime', v.prime], ['uIst', v.ist], ['uZones', v.zones], ['uWedge', v.wedge], ['uLid', v.lid], ['uArcs', v.arcs], ['uAngLat', v.lat], ['uAngLon', v.lon], ['uLight', v.light], ['uCloud', v.cloud], ['uSides', v.sides]]) u[k].value = w
      side0.visible = v.wedge > .002; side1.visible = side0.visible; side1.rotation.y = (v.wedge - 1) * 90 * D
      disc.visible = v.lid > .002; { const h = (1 - v.lid) * R, p = disc.geometry.attributes.position, a = disc.userData.flat ??= p.array.slice(), k = Math.sqrt(Math.max(0, 1 - (h / R) ** 2)); for (let i = 0; i < p.count; i++) p.setXYZ(i, a[i * 3] * k, h, a[i * 3 + 2] * k); p.needsUpdate = true }
      clouds.visible = v.cloud > .01; clouds.rotation.y = 0
      dates.frame(v)
      idl.visible = v.idl > .01; idlMat.opacity = v.idl; star.visible = v.pole > .01; rayMat.opacity = v.pole * .9; flatMat.opacity = v.pole * .45; fanMat.opacity = v.pole * .75; polaris.material.opacity = v.pole
      pins.forEach((p, i) => { p.visible = v.pin > .02 && (i === 0 || v.pin > 1.02); p.scale.setScalar(Math.min(1, v.pin)) })
      axis.opacity = v.lid > .5 ? .25 : .9
    },
  }
}
