import drift from './drift.json'
import { makeThings } from './things.js'

// The Earth whose continents can go back in time. Every piece of continent is turned to where it stood (drift.json, made by scripts/geo/drift.py);
// the picture card looks up, for each spot, which piece lies there. The same globe can lose its water, show the borders of the plates and how they move.
// A step gives `film(t)`: what to show at the moment t. age: million years ago, dry: 0–1 how far the sea has gone, flat: the globe unrolls into a map, move: 0–1 the plates go on for twelve million years, borders, tint, flow, coast, spot: 0–1, grow and cut: see things.js,
// proof: [ice, fern, lizard, old rock] 0–1, fix: the piece that stays still.

export const PLANET = -400
const R = 6, D = Math.PI / 180, IDS = drift.ids.slice(0, 10)
export const ball = (lat, lon, r = 1) => [r * Math.cos(lat * D) * Math.sin(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lon * D)]
const COLORS = { PA: [.16, .52, .95], NA: [.95, .56, .20], SA: [.30, .78, .42], AF: [.95, .80, .25], EU: [.62, .45, .92], AU: [.92, .36, .42], AN: [.55, .75, .88], IN: [.10, .78, .70], AR: [.96, .47, .68], NZ: [.85, .30, .75], PS: [.35, .90, .30], CO: [.98, .70, .55], CA: [.45, .55, 1], SC: [.75, .85, .35], SO: [.80, .62, .15], BU: [.95, .90, .60], JF: [.6, .9, .9] }

// where two plates meet, the later one in this list stays on top
const RANK = ['NZ', 'CO', 'JF', 'PA', 'IN', 'AU', 'AR', 'PS', 'AN', 'AF', 'SO', 'SC', 'CA', 'SA', 'NA', 'BU', 'EU']

export async function buildPlanet({ THREE, scene, camera, renderer, texture, uniforms, small, sky, rest = async () => {} }) {
  const load = (n, o) => (o?.gray ? new Promise((ok, no) => new THREE.TextureLoader().load(`/geo/plates/${n}.webp`, (t) => { t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; ok(t) }, undefined, no)) : texture(`/geo/plates/${n}.webp`, o))
  const [day, depth, pieces, today, borders, proof, next] = await Promise.all([texture(`/geo/globe/day${small ? '-small' : ''}.webp`, { color: true, repeat: true }), load('depth'), load('pieces'), load('today'), load('borders'), load('proof'), load('next', { gray: true })])
  for (const t of [pieces, today]) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true }
  for (const t of [depth, borders, proof, next]) { t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true }
  const group = new THREE.Group(); group.position.x = PLANET; scene.add(group)
  const u = { ...uniforms, uDay: { value: day }, uDepth: { value: depth }, uPieces: { value: pieces }, uToday: { value: today }, uBorders: { value: borders }, uProof: { value: proof }, uBack: { value: IDS.map(() => new THREE.Matrix3()) }, uLit: { value: new THREE.Vector3(0, 0, 1) },
    uFine: { value: depth }, uHas: { value: 0 }, uCut: { value: 0 }, uCutC: { value: new THREE.Vector4(0, 0, 1, .16) }, uCutE: { value: new THREE.Vector3(1, 0, 0) }, uFlat: { value: 0 }, uMove: { value: 0 }, uGo: { value: drift.plates.map(() => new THREE.Matrix3()) }, uRank: { value: drift.plates.map((k) => RANK.indexOf(k)) }, uNext: { value: next }, uWrap: { value: 0 }, uSide: { value: 0 }, uAge: { value: 0 }, uDry: { value: 0 }, uLine: { value: 0 }, uTint: { value: 0 }, uCoast: { value: 0 }, uLava: { value: 0 }, uSpot: { value: 0 }, uPick: { value: 0 }, uShow: { value: new THREE.Vector4() }, uPal: { value: [new THREE.Vector3(), ...drift.plates.map((k) => new THREE.Vector3(...COLORS[k]))] } }
  const MAPS = /* glsl */`
uniform sampler2D uDepth, uPieces; uniform float uAge, uDry, uFlat; 
vec2 uvOf(vec3 d){ return vec2(atan(d.x,d.z)/6.2831853+.5, asin(clamp(d.y,-1.,1.))/3.14159265+.5); }
vec2 uv0(vec3 d){ return uvOf(d); }
float four(sampler2D m, vec2 uv, float k, float n, float lod){ return textureLod(m, vec2(uv.x, (clamp(uv.y,.003,.997)+n-1.-k)/n), lod).r; }`
  const vertex = /* glsl */`uniform float uWrap; varying float vL; varying vec3 vE, vW; varying vec2 vA; ${MAPS}
void main(){ vec2 a = (uv-.5)*vec2(6.2831853,3.14159265); vec3 d = vec3(cos(a.y)*sin(a.x), sin(a.y), cos(a.y)*cos(a.x)); float roll = 1.-min(uFlat,.999); vL = a.x+uWrap; vA = (a+vec2(uWrap,0.))*roll; vec3 dn = vec3(cos(vA.y)*sin(vA.x), sin(vA.y), cos(vA.y)*cos(vA.x)); vE = d; vec2 k = uvOf(d); float e = four(uDepth, k, 0., 4., 1.+1.6*uDry), deep_ = e-.56, land_ = max(deep_-.05,0.)*(1.-smoothstep(0.,14.,uAge)); float up = uDry*(min(deep_,0.)*1.35+max(deep_,0.)*.30)+land_*land_*3.2; vec3 p = dn*(${R.toFixed(1)}/roll+up)-vec3(0.,0.,${R.toFixed(1)}/roll-${R.toFixed(1)}); vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`
  const fragment = /* glsl */`varying vec3 vE, vW; varying vec2 vA; ${MAPS}
uniform mat3 uGo[${drift.plates.length}]; uniform float uMove, uRank[${drift.plates.length}];
uniform sampler2D uFine, uNext; uniform float uHas; uniform vec4 uCutC; uniform vec3 uCutE; uniform float uCut; uniform sampler2D uDay, uToday, uBorders, uProof, uNoise, uGrain; uniform mat3 uBack[10]; uniform vec3 uLit; uniform vec3 uPal[${drift.plates.length + 1}]; uniform vec4 uShow; uniform float uTime, uLine, uTint, uCoast, uLava, uSpot, uPick;
vec3 bump(vec3 d, vec2 uv, float lod, float k){ vec2 g = vec2(four(uDepth,uv,1.,4.,lod), four(uDepth,uv,2.,4.,lod))-.5; if (uHas > 0.) g = mix(g, vec2(four(uFine,uv,0.,2.,max(0.,lod+.1)), four(uFine,uv,1.,2.,max(0.,lod+.1)))-.5, uHas); vec3 e = normalize(vec3(d.z,0.,-d.x)+1e-5), n = cross(d,e); return -(e*g.x+n*g.y)*k; }
vec3 heat_(float t){ t = clamp(t,0.,1.); return mix(mix(vec3(.12,.02,.01),vec3(.85,.16,.02),smoothstep(.15,.5,t)),vec3(1.,.72,.22),smoothstep(.5,.95,t)); }
void main(){ if (abs(vA.x) > 3.1417) discard;
  vec3 d = normalize(vE), V0 = normalize(cameraPosition-vW); float gap = 0., d1 = 99., d2 = 99.; int side_ = 0; float px = length(fwidth(d)), L = log2(max(px*652.,1e-3)), Ls = max(0.,L-1.), Lb = max(0.,L-1.);
  // the plates on their way: which one covers this place now? Where none does, new sea floor is born
  if (uMove > .0005) { float top_ = -1.; vec3 dm = d; for (int i=0;i<${drift.plates.length};i++) { vec3 q = uGo[i]*d; vec2 qv = uvOf(q); vec4 id = textureLod(uToday,qv,0.); if (int(id.r*21.25+.5) == i+1) { if (uRank[i] > top_) { top_ = uRank[i]; dm = q; } } else if (int(id.g*21.25+.5) == i+1) { float e = textureLod(uNext,qv,0.).r*10.5; if (e < d1) { d2 = d1; d1 = e; side_ = i+1; } else if (e < d2) d2 = e; } } if (top_ < 0.) { gap = 1.; if (side_ > 0) dm = uGo[side_-1]*d; } d = dm; }
  // light and view, seen from the ground (east, north, up), so that they are right on the globe and on the flat map
  vec3 dn = vec3(cos(vA.y)*sin(vA.x), sin(vA.y), cos(vA.y)*cos(vA.x)), en = normalize(vec3(dn.z,0.,-dn.x)+1e-5), kn = cross(dn,en), eo = normalize(vec3(d.z,0.,-d.x)+1e-5), ko = cross(d,eo); mat3 toG = mat3(eo,ko,d); vec3 Lg = toG*vec3(dot(uLit,en),dot(uLit,kn),dot(uLit,dn)), V = toG*vec3(dot(V0,en),dot(V0,kn),dot(V0,dn));
  // which piece of continent lies here?
  float most = .47; int who = -1; vec3 b = d; vec2 uv = uvOf(d); bool still = uAge < .02;
  for (int i=0;i<10;i++) { vec3 q = uBack[i]*d; vec2 k = uvOf(q); float id = textureLod(uPieces,k,0.).r*12.75; if (abs(id-float(i+1)) < .4) { float e = four(uDepth,k,3.,4.,0.); if (e > most) { most = e; who = i; b = q; uv = k; } } }
  float now_ = 1.-smoothstep(0.,14.,uAge); vec2 here = uvOf(d); float id0 = textureLod(uPieces,here,0.).r*12.75; bool isle = id0 > 10.6 && now_ > .5; 
  float close = smoothstep(.6,-1.6,L); vec3 near1 = texture2D(uGrain,uv0(d)*vec2(110.,55.)).rgb, near2 = texture2D(uGrain,uv0(d)*vec2(310.,155.)+.37).rgb; float tex_ = (near1.g-.5)*1.1+(near2.g-.5)*.8; vec3 rough_ = vec3(near1.r-near2.b, near2.g-near1.b, near1.g-near2.r); float grain = texture2D(uNoise,d.xy*1.3+d.z).r-.5, fine = texture2D(uGrain,uv*vec2(26.,13.)).g-.5;
  vec3 n = d, c; float sea = 1., e = .56, spec = 0.;
  if (who >= 0 || isle) { if (isle && who < 0) { uv = here; b = d; } e = four(uDepth,uv,0.,4.,Ls); sea = 1.-smoothstep(.548,.566,e); 
    vec3 sat = textureLod(uDay,uv,max(0.,L)).rgb; sat = pow(sat,vec3(.92))*1.22; float white = smoothstep(.55,.8,min(sat.r,min(sat.g,sat.b))), old = smoothstep(25.,60.,uAge)*(who == 9 || who == 3 ? 1. : 0.); 
    sat = mix(sat, mix(vec3(.10,.16,.05),vec3(.26,.22,.11),smoothstep(-.2,.25,grain+fine*.3))*(.7+.9*fine+.4), white*old); // no ice on Antarctica and Greenland in those warm times
    vec3 shelf = mix(vec3(.02,.20,.34), vec3(.05,.36,.44), smoothstep(.47,.56,e)); sat *= 1.+tex_*close*.95; c = mix(sat, shelf, sea); vec3 bn = bump(b,uv,Lb,1.9); if (who >= 0) bn = bn*uBack[who]; n = normalize(d+bn*mix(1.,.15,sea)+rough_*close*.30*(1.-sea)); spec = sea; if (isle) most = max(most, .55+.4*(1.-sea)); }
  // open sea
  float shore = who < 0 && !isle ? 1. : smoothstep(.53,.47,most); if (shore > 0.) { float e0 = four(uDepth,here,0.,4.,Ls), dk = mix(.30+.10*grain, e0, now_); vec3 w = mix(vec3(.004,.022,.085), vec3(.012,.085,.20), smoothstep(.10,.45,dk)); w = mix(w, vec3(.03,.20,.32), smoothstep(.42,.54,dk)); c = mix(c, w, shore); n = normalize(mix(n, d+bump(d,here,Lb,.22)*now_, shore)); spec = max(spec,shore); }
  // the sea goes away: the highest parts of its floor come out first
  if (uDry > .001) { float e0 = four(uDepth,here,0.,4.,max(0.,L-1.)), wide = four(uDepth,here,0.,4.,4.6), wider = four(uDepth,here,0.,4.,6.2), level = mix(.565,-.02,uDry), out_ = smoothstep(-.004,.006,e0-level)*step(e0,.563);
    vec3 rock = mix(vec3(.018,.024,.070), vec3(.075,.085,.150), smoothstep(.02,.17,e0)); rock = mix(rock, vec3(.150,.155,.195), smoothstep(.15,.225,e0)); rock = mix(rock, vec3(.34,.27,.21), smoothstep(.215,.29,e0)); rock = mix(rock, vec3(.46,.33,.20), smoothstep(.285,.39,e0)); rock = mix(rock, vec3(.52,.44,.31), smoothstep(.42,.55,e0)); rock *= .88+.8*fine+.4*grain+tex_*close*.9;
    // hollows lie in the dark; the light throws long shadows behind ridges and the edges of the land
    float hollow = clamp(1.+(e0-wide)*6.5+(wide-wider)*3.2,.22,1.45), dark_ = 0.; vec3 lt = normalize(Lg-d*dot(Lg,d)); for (int i=1;i<9;i++) { float s = float(i)*.0052; float hi = four(uDepth,uvOf(normalize(d+lt*s)),0.,4.,1.); dark_ = max(dark_, (min(hi,.60)-e0-s*1.9)*smoothstep(9.,1.,float(i))); } float lit_ = 1.-.80*smoothstep(.004,.075,dark_);
    vec3 water = mix(vec3(.006,.05,.15), vec3(.03,.30,.42), smoothstep(.10,.0,level-e0)); float foam = smoothstep(.010,.0,abs(e0-level))*(1.-smoothstep(.9,1.,uDry)); if (e0 < .563) { c = mix(water, rock*hollow*lit_*.88, out_)+vec3(.5)*foam; spec = 1.-out_; n = normalize(d+bump(d,here,Lb,2.9)*out_+rough_*close*.35*out_); } else n = normalize(d+bump(d,here,Lb,2.6)+rough_*close*.25); }
  // light
  float l = dot(n,Lg), day_ = smoothstep(-.15,.35,dot(d,Lg)); vec3 o = c*(vec3(1.,.96,.88)*max(l,0.)*2.7+vec3(.34,.46,.70)*.42)*mix(.35,1.,day_);
  vec3 h = normalize(Lg+V); float wave = texture2D(uNoise,here*vec2(60.,30.)+uTime*.01).b-.5; o += vec3(1.,.95,.85)*pow(max(dot(normalize(d+wave*.02),h),0.),240.)*.035*spec;
  float rim = pow(1.-clamp(dot(d,V),0.,1.),2.8); o = mix(o, vec3(.20,.50,1.)*(.25+1.2*day_), rim*.6);
  gl_FragColor = vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // marks are put on last, in clear colours
  vec3 g = gl_FragColor.rgb; float beat = .82+.18*sin(uTime*2.6);
  if (uTint > .001) { int id = gap > .5 && side_ > 0 ? side_ : int(textureLod(uToday,here,0.).r*21.25+.5); vec3 t = uPal[id]; float me = uPick > .5 ? (abs(float(id)-uPick) < .5 ? 1. : .25) : .62; float lum = dot(g,vec3(.3,.6,.1)); g = mix(g, t*(.28+1.05*lum), uTint*me*.78); }
  if (who == 0 || who == 1) { float k = smoothstep(.075,.0,abs(most-.53)); g = mix(g, vec3(1.,.82,.25), k*uCoast*beat); }
  if (who >= 0 && dot(uShow,vec4(1.)) > .001) { vec2 pv = uv+((texture2D(uNoise,uv*vec2(5.,2.5)).rg-.5)*vec2(.018,.036)+(texture2D(uNoise,uv*vec2(17.,8.5)+.4).rg-.5)*vec2(.005,.010))*(1.-smoothstep(.72,.95,abs(b.y))); pv.y += ((texture2D(uNoise,b.xz*.42+.2).r-.5)*.085+(texture2D(uNoise,b.xz*1.7).g-.5)*.022)*smoothstep(.80,.93,abs(b.y)); vec4 s = vec4(four(uProof,pv,0.,4.,0.), four(uProof,pv,1.,4.,0.), four(uProof,pv,2.,4.,0.), four(uProof,pv,3.,4.,0.)); vec4 f = smoothstep(.40,.56,s+(fine*.10+grain*.12))*uShow, r = smoothstep(.10,.0,abs(s-.48))*uShow; float t = texture2D(uGrain,uv*vec2(40.,20.)).g;
    g = mix(g, mix(vec3(.72,.88,1.),vec3(1.),t), f.x*.86); g = mix(g, vec3(.10,.62,.16)*(.6+.8*t), f.y*.62); g = mix(g, vec3(1.,.55,.12)*(.7+.6*t), f.z*.85); g = mix(g, vec3(.86,.22,.42)*(.6+.8*t), f.w*.85); g = mix(g, vec3(1.), max(max(r.x,r.y),max(r.z,r.w))*.7); }
  if (uLine > .001 && gap < .5) { vec3 s = vec3(four(uBorders,here,0.,3.,max(0.,L-1.)), four(uBorders,here,1.,3.,max(0.,L-1.)), four(uBorders,here,2.,3.,max(0.,L-1.))), k = smoothstep(.80,.90,s), a = smoothstep(.25,1.,s)*.35; g = mix(g, vec3(.45,.95,1.), max(k.z,a.z)*uLine*(1.-smoothstep(.02,.10,uMove)*smoothstep(.05,.45,s.x))); g = mix(g, vec3(1.,.70,.10), max(smoothstep(.72,.84,s.x),a.x)*uLine*(1.-smoothstep(.02,.10,uMove))); g = mix(g, vec3(1.,.20,.26), max(k.y,a.y)*uLine); }
  // new sea floor: each half belongs to the plate beside it. It is warm at the line where it is made and cools on its way out
  if (gap > .5) { float x = d2 < 90. ? (d2-d1)*.5 : 3., w = d1+min(d2,9.), half_ = max(w*.5,.05), land1 = smoothstep(.50,.60,four(uDepth,here,0.,4.,3.5)); vec3 sea = mix(g, vec3(.075,.27,.43)*(.8+.4*texture2D(uGrain,here*vec2(24.,12.)).g), land1);
    float on_ = smoothstep(.12,.5,w), u_ = x/half_, wide_ = min(half_*.62,.75), glow_ = exp(-x*x/(wide_*wide_)*2.2)*smoothstep(1.,.55,u_), lw = min(.15,half_*.4), line_ = smoothstep(lw,lw*.45,x); sea *= 1.+.22*(1.-smoothstep(0.,1.6,x))*smoothstep(1.,.6,u_); sea = mix(sea, vec3(.80,.25,.06), glow_*.55*on_); g = mix(sea, mix(vec3(1.,.62,.14), vec3(1.,.92,.62), smoothstep(lw*.6,lw*.15,x)), line_*on_); }
  if (uCut > .001) { vec3 ex = uCutE, ey = cross(uCutC.xyz,ex); vec2 q = vec2(dot(d,ex),dot(d,ey))*step(0.,dot(d,uCutC.xyz)); vec2 hs = vec2(uCutC.w, uCutC.w*${(4.4 / 11).toFixed(4)}); vec2 o_ = abs(q)-hs; float edge = max(o_.x,o_.y), in_ = smoothstep(.0012,-.0012,edge); 
    vec3 hot = heat_(.42+.5*texture2D(uNoise,q*3.+uTime*.01).r-.25*smoothstep(.03,.0,-edge)); float wall = smoothstep(.030,.006,-edge); hot = mix(hot, vec3(.10,.07,.06), wall*.92); g = mix(g, hot, in_*smoothstep(.45,.6,uCut)); float run = smoothstep(.0,.4,uCut); float ring = smoothstep(.0042,.0012,abs(edge))*step(q.x/hs.x*.5+.5, run*1.2); g = mix(g, vec3(1.,.93,.62), ring); }
  gl_FragColor.rgb = g; }`
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, small ? 200 : 420, small ? 100 : 210), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment })); group.add(earth)
  // the flat map goes on to the left and to the right, so that it never ends in empty space
  const more = [-2 * Math.PI, 2 * Math.PI].map((w) => { const m = new THREE.Mesh(earth.geometry, new THREE.ShaderMaterial({ uniforms: { ...u, uWrap: { value: w } }, vertexShader: vertex, fragmentShader: fragment.replace('varying vec3 vE', 'uniform float uSide; varying float vL; varying vec3 vE').replace('if (abs(vA.x) > 3.1417) discard;', 'if (abs(vL) > 3.1416*(1.+2.*uSide)) discard;') })); m.frustumCulled = false; m.visible = false; group.add(m); return m })
  const under = new THREE.Mesh(new THREE.PlaneGeometry(140, 90), new THREE.ShaderMaterial({ uniforms: { uFlat: u.uSide }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uFlat; varying vec2 vP; void main(){ gl_FragColor = vec4(mix(vec3(.045,.13,.27), vec3(.015,.045,.12), smoothstep(9.,24.,abs(vP.y))), uFlat); }' })); under.position.z = R - .6; under.renderOrder = -5; under.visible = false; group.add(under)
  const air = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 96, 64), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vN, vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(position); gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'varying vec3 vN, vW; uniform vec3 uLit; uniform float uFlat; void main(){ vec3 V = normalize(cameraPosition-vW); float k = max(dot(-vN,V),0.); gl_FragColor = vec4(vec3(.22,.52,1.)*pow(smoothstep(0.,.38,k),2.2)*(.35+.9*smoothstep(-.4,.7,dot(vN,uLit)))*(1.-smoothstep(0.,.30,uFlat)),1.); }' })); group.add(air)
  // stars
  const star = (n, size, o) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const z = Math.sin(i * 12.9898 + size) * 43758.5453, a = (z - Math.floor(z)) * 6.283, w = Math.sin(i * 78.233 + size) * 12543.123, y = (w - Math.floor(w)) * 2 - 1, r = Math.sqrt(1 - y * y) * 150; p.set([Math.cos(a) * r, y * 150, Math.sin(a) * r], i * 3) } const m = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.PointsMaterial({ color: 0xdfe8ff, size, sizeAttenuation: false, transparent: true, opacity: o, depthWrite: false })); m.frustumCulled = false; m.renderOrder = -9; group.add(m) }
  star(1500, 1.1, .5); star(260, 2, .85)

  // ---- how the plates move today (NUVEL-1A, no net rotation of all plates together); plates without a value of their own go with a neighbour
  const spin = new THREE.Vector3(...ball(-63.045, 107.325)).multiplyScalar(.6408 * D * 637.1), pole = Object.fromEntries(Object.entries(drift.poles).map(([k, v]) => [k, new THREE.Vector3(...v).add(spin)])) // cm a year at the surface
  for (const [k, n] of Object.entries({ PS: 'EU', BU: 'EU', SC: 'AN', SO: 'AF', JF: 'NA' })) pole[k] ??= pole[n]
  const c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 512; const cx = c2.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingEnabled = false; cx.drawImage(today.image, 0, 0, 1024, 512); const idAt = cx.getImageData(0, 0, 1024, 512).data
  const idOf = (v) => { const i = Math.floor((Math.atan2(v.x, v.z) / 6.2831853 + .5) * 1024) & 1023, j = Math.max(0, Math.min(511, Math.floor((.5 - Math.asin(Math.max(-1, Math.min(1, v.y))) / Math.PI) * 512))); return Math.round(idAt[(j * 1024 + i) * 4] / 12) - 1 }, tapV = new THREE.Vector3(), tapQ = new THREE.Vector3()
  const plateAt = (x, y, z) => { if (u.uFlat.value > .5) { if (Math.abs(y / R) > Math.PI / 2) return null; tapV.set(Math.cos(y / R) * Math.sin(x / R), Math.sin(y / R), Math.cos(y / R) * Math.cos(x / R)) } else tapV.set(x, y, z).normalize(); if (u.uMove.value < .0005) return drift.plates[idOf(tapV)]; let best = -1, k = null; drift.plates.forEach((id, i) => { if (u.uRank.value[i] > best && idOf(tapQ.copy(tapV).applyMatrix3(u.uGo.value[i])) === i) { best = u.uRank.value[i]; k = id } }); return k }
  // from a direction to its place on the globe, or on the map into which the globe unrolls
  const lay = (d, up, out, near) => { const k = 1 - Math.min(u.uFlat.value, .999); let lo = Math.atan2(d.x, d.z); if (near != null) { if (lo - near > Math.PI) lo -= 2 * Math.PI; else if (near - lo > Math.PI) lo += 2 * Math.PI } const a = lo * k, b = Math.asin(Math.max(-1, Math.min(1, d.y))) * k, r = R / k + up; return out.set(r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a) - R / k + R) }
  // one solid arrow for each plate, that travels with it: long when the plate is fast
  const ARROWS = [['PA', -4, -138], ['PA', 26, -152], ['PA', -34, -146], ['NA', 44, -98], ['SA', -12, -54], ['AF', 8, 18], ['EU', 56, 78], ['AU', -26, 128], ['IN', 14, 77], ['NZ', -18, -90], ['CO', 9, -96], ['AR', 23, 46], ['AN', -76, 70], ['AF', -30, 2], ['SA', -34, -26], ['AU', -12, 100]].map(([id, la, lo]) => ({ id, p: new THREE.Vector3(...ball(la, lo)), w: pole[id], ax: pole[id].clone().normalize(), v: new THREE.Vector3().crossVectors(pole[id], new THREE.Vector3(...ball(la, lo))).length() }))
  const STEP = 12, SIDE = 2 * (STEP + 1) + 3, AN = ARROWS.length, LAYS = 3, aPos = new Float32Array(AN * LAYS * SIDE * 3), aInfo = new Float32Array(AN * LAYS * SIDE * 3), aIdx = []
  for (let l = 0; l < LAYS; l++) for (let i = 0; i < AN; i++) { const o = (l * AN + i) * SIDE; for (let j = 0; j < STEP; j++) aIdx.push(o + 2 * j, o + 2 * j + 1, o + 2 * j + 2, o + 2 * j + 1, o + 2 * j + 3, o + 2 * j + 2); const h = o + 2 * (STEP + 1); aIdx.push(h, h + 1, h + 2); for (let j = 0; j < SIDE; j++) aInfo.set([l, j < 2 * (STEP + 1) ? Math.floor(j / 2) / STEP * .72 : j === SIDE - 1 ? 1 : .72, i], (o + j) * 3) }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(aPos, 3)); fg.setAttribute('info', new THREE.BufferAttribute(aInfo, 3)); fg.setIndex(aIdx)
  const flow = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: { uFlow: { value: 0 }, uTime: uniforms.uTime }, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, vertexShader: 'attribute vec3 info; varying vec3 vI; void main(){ vI = info; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uFlow, uTime; varying vec3 vI; void main(){ float k = smoothstep(vI.y-.05,vI.y+.05,uFlow*1.3); if (vI.x < .5) gl_FragColor = vec4(0.,.01,.05,.45*k); else if (vI.x < 1.5) gl_FragColor = vec4(.02,.05,.13,k); else gl_FragColor = vec4(vec3(1.)*(.95+.05*sin(uTime*2.)),k); }' })); flow.frustumCulled = false; flow.renderOrder = 4; group.add(flow); const flows = [-12, 12].map((x) => { const m = new THREE.Mesh(fg, flow.material); m.position.x = x * Math.PI; m.frustumCulled = false; m.renderOrder = 4; m.visible = false; group.add(m); return m })
  const ax = new THREE.Vector3(), q0 = new THREE.Vector3(), q1 = new THREE.Vector3(), q2 = new THREE.Vector3()
  const FAR_ = 12e6 * .01 / 6371e3 // twelve million years, as an angle for each cm a year
  const arrows = (move, big) => { ARROWS.forEach(({ p, w, ax: a, v }, i) => { const sl = v / Math.max(w.length(), .01), long = (.10 + v * .021) * big, turnTo = move * w.length() * FAR_, half = long / 2 / Math.max(sl, .2), lon0 = Math.atan2(p.x, p.z)
    for (let l = 0; l < LAYS; l++) { const grow = l === 2 ? 0 : l === 1 ? .036 : .040, up = l === 0 ? .02 : .10, sh = l === 0 ? .035 : 0; let o = (l * AN + i) * SIDE; const at_ = (f, wide, back = 0) => { q1.copy(p).applyAxisAngle(a, turnTo + (f - .5) * 2 * half); q0.crossVectors(a, q1).cross(q1).normalize(); q2.copy(q1).addScaledVector(q0, wide * big / R); q0.crossVectors(a, q1).normalize(); q2.addScaledVector(q0, back / R).normalize(); lay(q2, up, ax, lon0); aPos.set([ax.x + sh, ax.y - sh, ax.z], o++ * 3) }
      for (let j = 0; j <= STEP; j++) { const f = j / STEP * .72, b = j === 0 ? -grow : 0; at_(f, .058 + .034 * (j / STEP) + grow, b); at_(f, -.058 - .034 * (j / STEP) - grow, b) } at_(.70, .225 + grow * 1.9, -grow); at_(.70, -.225 - grow * 1.9, -grow); at_(1, 0, grow * 2.1) } }); fg.attributes.position.needsUpdate = true }
  // a hot spot that burns its way through the plate above it
  const plume = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 16), new THREE.ShaderMaterial({ uniforms: { ...uniforms, uSpot: u.uSpot }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix*m; }', fragmentShader: 'uniform float uSpot, uTime; varying vec3 vN, vV; void main(){ float k = max(dot(vN,vV),0.); gl_FragColor = vec4(vec3(1.,.34,.05)*pow(k,1.6)*(1.6+.5*sin(uTime*4.))*uSpot,1.); }' })); plume.position.set(...ball(-21, 55.5, R * 1.004)); group.add(plume)

  // ---- time
  const Q = IDS.map(() => new THREE.Quaternion()), A = new THREE.Quaternion(), B = new THREE.Quaternion(), still = new THREE.Quaternion(), M = new THREE.Matrix4(), v3 = new THREE.Vector3()
  const setAge = (age, fix) => { const t = Math.max(0, Math.min(199.99, age)) / 10, j = Math.floor(t), f = t - j; IDS.forEach((k, i) => { const a = drift.turns[k]; Q[i].copy(A.fromArray(a, j * 4)).slerp(B.fromArray(a, j * 4 + 4), f) }); if (fix) { still.copy(Q[IDS.indexOf(fix)]).invert(); Q.forEach((q) => q.premultiply(still)) } Q.forEach((q, i) => { M.makeRotationFromQuaternion(A.copy(q).invert()); u.uBack.value[i].setFromMatrix4(M) }) }
  const M3 = new THREE.Matrix3()
  let film = () => ({}), show = {}
  const at = (lat, lon, piece, lift = 1.004) => { v3.set(...ball(lat, lon, R * lift)); const i = IDS.indexOf(piece); if (i >= 0) v3.applyQuaternion(Q[i]); else if (piece && u.uMove.value > .0005) { q2.set(0, 0, 0); for (const k of piece.split('+')) q2.add(q0.copy(v3).applyMatrix3(M3.copy(u.uGo.value[drift.plates.indexOf(k)]).transpose())); v3.copy(q2).setLength(R * lift) } if (u.uFlat.value > .001) { q1.copy(v3).normalize(); lay(q1, R * (lift - 1), v3) } return [PLANET + v3.x, v3.y, v3.z] }
  const things = makeThings({ THREE, group, uniforms, lit: u.uLit, Q, IDS, small, proof: proof.image, pieces: pieces.image, ball, R, day, depth })
  things.load(proof); u.uCutC.value.set(...things.cut.dir, things.cut.half); u.uCutE.value.set(...things.cut.east)
  setAge(0); u.uLit.value.set(...ball(30, 0)); await renderer.compileAsync(group, camera, scene)
  if (!small) rest().then(() => load('slopes', { gray: true })).then((t) => { t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; renderer.initTexture(t); u.uFine.value = t; u.uHas.value = 1 }).catch(() => {}) // finer slopes come when nothing moves
  return {
    group, at, plateAt,
    rocks: (a, b) => things.rocks(a, b),
    pick(id) { u.uPick.value = id ? drift.plates.indexOf(id) + 1 : 0 },
    onStep(s) { film = s.film || (() => ({})); u.uPick.value = 0 },
    solid: (x, y, z) => u.uFlat.value > .5 ? z < R * .985 && z > R * .8 && Math.abs(x - PLANET) < 3 * Math.PI * R && Math.abs(y) < Math.PI * R / 2 : (x - PLANET) ** 2 + y * y + z * z < (R * .985) ** 2,
    frame(t, time, cam) {
      show = film(t); setAge(show.age ?? 0, show.fix); u.uAge.value = show.age ?? 0
      for (const [k, n] of [['uDry', 'dry'], ['uLine', 'borders'], ['uTint', 'tint'], ['uCoast', 'coast'], ['uSpot', 'spot'], ['uFlat', 'flat'], ['uSide', 'side'], ['uMove', 'move']]) u[k].value = show[n] ?? 0
      const pr = show.proof ?? [0, 0, 0, 0]; u.uShow.value.set(0, pr[1] * .30, pr[2] * .28, pr[3] * .30); things.frame(show, time); u.uCut.value = show.cut ?? 0; flow.material.uniforms.uFlow.value = show.flow ?? 0; flow.visible = (show.flow ?? 0) > .01; more.forEach((m) => { m.visible = u.uSide.value > .001 }); under.visible = u.uSide.value > .001; flows.forEach((m) => { m.visible = flow.visible && u.uFlat.value > .98 }); if (flow.visible) arrows(show.move ?? 0, Math.min(1.9, Math.max(.75, (cam.position.distanceTo(v3.set(PLANET, 0, 0)) - 4) / 17))); if (show.move > .0005) drift.plates.forEach((k, i) => { const w = pole[k]; if (w) u.uGo.value[i].setFromMatrix4(M.makeRotationAxis(ax.copy(w).normalize(), -w.length() * FAR_ * show.move)); else u.uGo.value[i].identity() }); plume.visible = (show.spot ?? 0) > .01
      v3.set(cam.position.x - PLANET, cam.position.y, cam.position.z).normalize(); q0.set(v3.z, 0, -v3.x).normalize(); q1.crossVectors(v3, q0); u.uLit.value.copy(v3).multiplyScalar(.72).addScaledVector(q0, -.55).addScaledVector(q1, .48).normalize() // light from the upper left of the viewer
      sky.visible = false
    },
  }
}
