import { puffMaker, random, smoothstep as sm } from '../scenery.js'
import { painted } from './paint.js'
import { pixels, stones } from './stones.js'

// We stand on the ground, on the real eastern edge of the Great Rift Valley in Kenya (0.955° S, 36.622° E, above Mai Mahiu), and look west: Mount Longonot in front, Lake Naivasha
// to the right, Suswa to the left, the Mau cliffs far behind. Heights and colours are real (scripts/geo/rift_land.py); the grass, the trees and the rocks near us are ours.
// -z is west, x is north. Far away 1 unit = 40 m along the ground and 11 m upwards. `go` (0–1): one whole land → it cracks → we rise, the land is cut open through Longonot: hot rock comes up, the plate gets thin, the middle drops, a volcano grows → back at the edge (today) → the sea comes → cut open again: lava makes new sea floor → an ocean.
export const LAND = -1600
const KM = 87.5, OX = (36.622 - 36.27) * 111.2 / 3.5, OZ = -(1.44 - .955) * 111.2 / 3.5, TOP = (2510 - 1500) * .0012, UP = 75
const BOX = { x: (35.2 - 36.27) * 111.2 / 3.5, w: 1.8 * 111.2 / 3.5, d: 1.44 * 111.2 / 3.5 }, NEAR = { x: (35.92 - 36.27) * 111.2 / 3.5, w: .8 * 111.2 / 3.5, d: .8 * 111.2 / 3.5 }
const SEA = -43, LIT = [-.70, .52, .49]
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10) }
const CUT = 112, MID = 600 // the land is cut open through Longonot (x); the two halves part in the middle of the valley (-z)
// before the pull the far side stood PULL units nearer. The plate between z = -100 and -1100 is the part that stretches (like dough), while the middle slides down
const PULL = 300, pulled = (t) => .38 * soft(.335, .435, t) + .62 * soft(.425, .545, t), apart = (z) => Math.min(1, Math.max(0, (-z - 100) / 1000))
const at = (t) => { const cut = soft(.135, .205, t) - soft(.655, .705, t) + soft(.862, .908, t) - soft(.957, .985, t); return { rise: soft(.23, .33, t), crack: soft(.065, .12, t), drop: soft(.43, .55, t), grow: soft(.545, .63, t), sea: soft(.79, .855, t), open: 460 * soft(.88, .956, t) + (t < .95 ? 0 : 3740 * ((t - .95) / .05) ** 2), isle: soft(.955, .99, t),
  cut, hot: soft(.22, .335, t), thin: soft(.335, .44, t), pull: pulled(t) } }
const f = (v) => v.toFixed(4)

const NET = (small) => (small ? [340, 230] : [560, 340]), NEAR_ = 90, GROW = 3.2, PART = .74, END = 6200 // the rings of the net
const BASE = /* glsl */`
uniform highp sampler2D uHigh, uShape, uFace; uniform vec2 uNet; uniform float uRise, uCrack, uDrop, uGrow, uFlood, uOpen, uSea, uCut, uTall, uNear_;
float nz(vec2 p){ return textureLod(uNoise, p, 0.).r-.5; }
vec2 east(vec2 p){ return vec2(${f(OX)}+p.y/${f(KM)}, ${f(OZ)}-p.x/${f(KM)}); }
vec4 raw(vec2 p){ vec2 t = east(p); vec4 a = textureLod(uHigh, vec2((t.x-(${f(BOX.x)}))/${f(BOX.w)}, 1.+t.y/${f(BOX.d)}), 0.); a.xz = (a.xz-${f(TOP)})*${f(UP)}; a.w *= ${f(UP)}; return a; }
float rim(float x){ float a = abs(x-1.); return 8.-19.*exp(-(a-18.)*(a-18.)/70.)+46.*smoothstep(25.,54.,a)+7.*nz(vec2(x*.013,.3))*smoothstep(2.,14.,a)+2.2*nz(vec2(x*.07,.7)); } // we stand on a point of rock: on both sides the edge goes back into a bay and then comes far out again, so that we see its walls
float beyond(vec2 p){ return -p.y-rim(p.x); }
float wall(float rr, float k, vec2 p){ float w = mix(4.,31.,k), s = clamp((rr+3.4*nz(p*.045)*k)/w,0.,1.), t = s*5.+1.2*nz(p*.021)*smoothstep(0.,.15,s), l = (floor(t)+smoothstep(.10,.62,fract(t))-1.2*nz(p*.021)*smoothstep(0.,.15,s))/5.; return clamp(mix(s,l,.72*smoothstep(0.,.1,s)*smoothstep(1.,.9,s)),0.,1.); } // steps of hard rock
`
const SHAPE = /* glsl */`float shape(vec2 p){
  float r = length(p), b = smoothstep(240.,430.,r+.35*p.x), rr = beyond(p); vec4 a = raw(p); float bumps = (.55*nz(p*.018)+.16*nz(p*.09))*smoothstep(1.5,14.,r);
  float before = mix(bumps, a.z*.45, b)-(1.-uRise)*(9.*smoothstep(12.,140.,rr)+16.*smoothstep(100.,700.,rr)); // the land in front of us heaves up
  float low = -56.+5.*nz(p*.006)+1.6*nz(p*.03), k = uDrop, near = mix(bumps, low, wall(rr,k,p)), after = mix(near, a.x+a.w*uGrow, b);
  float h = mix(before, after, mix(k, smoothstep(0.,1.,k*1.25-.25*smoothstep(150.,900.,r)), b));
  h -= uCrack*(1.-k)*15.*smoothstep(.0,.22,rr+3.4*nz(p*.045)*k)*(1.-smoothstep(3.0,4.3,rr-3.2*nz(p*.12)-1.2*nz(p*.45)))*smoothstep(.0,.35,uCrack*1.7-abs(p.x)*.012);
  float in_ = max(smoothstep(8.,32.,rr)*(1.-b), a.y*b); return mix(h, -64.+.30*(h+56.), in_*uFlood); }`
const GROUND = BASE + /* glsl */`
vec2 polar(vec2 p){ float r = length(p), y = abs(atan(p.x,-p.y))/3.14159265, a = (sqrt(1.+8.*y)-1.)*.5, k = r < ${f(NEAR_)} ? ${f(PART)}*log(1.+r/${f(NEAR_)}*${f(Math.exp(GROW) - 1)})/${f(GROW)} : ${f(PART)}+${f((1 - PART) / Math.log(END / NEAR_))}*log(r/${f(NEAR_)}); return (vec2(p.x < 0. ? .5-.5*a : .5+.5*a, min(k,1.))*uNet+.5)/(uNet+1.); }
float ground(vec2 p){ return textureLod(uShape, polar(p), 0.).r; }
float seam(float x){ return ${f(MID)}+120.*nz(vec2(x*.0017,.5))+70.*nz(vec2(x*.0071,.2))+22.*nz(vec2(x*.031,.8)); } // where the land parts
float drift(vec2 p){ return step(seam(p.x), -p.y)*uOpen-uNear_*clamp((-p.y-100.)*.001,0.,1.); }
float rest(float z){ return z > -100. ? z : z < uNear_-1100. ? z-uNear_ : (z+.1*uNear_)/(1.-uNear_*.001); } // the same, the other way round: which piece of land is here now
`
const PASS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy,0.,1.); }'
const LIGHT = /* glsl */`
uniform sampler2D uSky; uniform vec3 uSun;
vec3 sky(vec3 d, float lod){ float u = atan(d.x,-d.z)/6.28318+.985+uTime*.00006, v = acos(clamp(d.y,-1.,1.))/3.14159*(2048./1100.); vec3 e = pow(textureLod(uSky, vec2(u, 1.-min(v,.925)), lod).rgb, vec3(2.2)); vec3 c = e/max(1.02-e,.02);
  float l = dot(c,vec3(.3,.55,.15)), cloud = smoothstep(.62,1.02,c.r/max(c.b,.001)); c = mix(l+(c-l)*1.95, l+(c-l)*.7, cloud); c = max(c,0.)*mix(vec3(.62,.95,1.34), vec3(1.62,1.50,1.40), cloud); return c*mix(1., .55+1.05*smoothstep(.25,1.1,l), cloud*.6); }
uniform float uClear;
vec3 haze(vec3 d){ vec3 h = mix(vec3(.25,.50,.93), vec3(.80,.84,.92), .10+.16*smoothstep(-.2,1.,-d.x)); return mix(h, vec3(.27,.54,1.0), .85*uClear); }
vec3 air(vec3 c, vec3 P){ vec3 v = P-cameraPosition; float d = length(v); vec3 k = (1.-exp(-pow(d*(1.-.86*uClear)/vec3(7200.,5600.,4100.),vec3(1.35))))*vec3(.97); k = max(k, vec3(smoothstep(4000.,5900.,d))); return mix(c, haze(v/d), k); }
float clouds(vec2 p){ float a = texture2D(uNoise, p*.00052+uTime*.0012).r*.65+texture2D(uNoise, p*.0017-uTime*.0010).g*.35; return mix(.38,1.,smoothstep(.61,.47,a)); }
vec3 vivid(vec3 c){ float l = dot(c,vec3(.27,.60,.13)); return max(l+(c-l)*1.16,0.); }
const vec3 SUNLIGHT = vec3(1.,.88,.68)*3.7, SKYLIGHT = vec3(.36,.52,.84)*.66;
`
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n', TIME = 'uniform sampler2D uNoise; uniform float uTime;'

// an umbrella thorn tree (acacia). It grows from the crown down: first the places of the leaves, then a twig for each, a branch for each group of twigs, an arm for each group of branches.
// Every branch starts ON its parent, runs on in the same direction and is thinner than it, so nothing can hang in the air.
function acacia(THREE, seed, small) {
  const r = random(seed), P = [], N = [], U = [], I = [], v = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), V = (x, y, z) => new THREE.Vector3(x, y, z)
  const spot = (l, t) => l.a.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(l.b, 2 * (1 - t) * t).addScaledVector(l.c, t * t), way = (l, t) => l.b.clone().sub(l.a).multiplyScalar(1 - t).addScaledVector(l.c.clone().sub(l.b), t).normalize(), thick = (l, t) => l.r0 + (l.r1 - l.r0) * t
  const limb = (a, b, c, r0, r1, n, m, flare = 0) => {
    const l = { a, b, c, r0, r1 }, o = P.length / 3
    for (let j = 0; j <= m; j++) { const t = j / m, p = spot(l, t), d = way(l, t), q = thick(l, t) * (1 + flare * Math.exp(-t * 7)); side.set(d.y, -d.x, .01).normalize(); up.crossVectors(d, side); for (let i = 0; i <= n; i++) { const g = i / n * 6.2832, k = q * (1 + (flare ? .16 * Math.sin(g * 3 + seed) * Math.exp(-t * 3) : 0)); v.copy(side).multiplyScalar(Math.cos(g)).addScaledVector(up, Math.sin(g)); P.push(p.x + v.x * k, p.y + v.y * k, p.z + v.z * k); N.push(v.x, v.y, v.z); U.push(-1 - i / n * Math.max(.2, r0 * 22), t * p.distanceTo(a) * 3 + seed) } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = o + j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2) }
    return l
  }
  const grow = (from, t, to, k, tip, n, m) => { const a = spot(from, t), len = a.distanceTo(to), b = a.clone().addScaledVector(way(from, t), len * .42); b.y = Math.min(b.y, to.y - len * .10); const q = Math.min(thick(from, t) * k, from.r0 * .9); return limb(a, b, to, q, Math.min(tip, q * .7), n, m) }
  const mid = (list, drop) => list.reduce((p, e) => p.add(e), V(0, 0, 0)).multiplyScalar(1 / list.length).add(V(0, -drop, 0))
  // the crown: a wide, nearly flat dome with gaps in it
  const R = .60 + r() * .22, top = .98 + r() * .16, off = [(r() - .5) * .22, (r() - .5) * .22], long = .82 + r() * .3, tips = [], count = small ? 20 : 30, spin = r() * 6.283
  for (let i = 0; i < count; i++) { if (r() < .12) continue; const d = Math.sqrt((i + .5) / count), g = i * 2.39996 + spin + (r() - .5) * .5; tips.push(V(Math.cos(g) * d * R * long + off[0], top + .13 * (1 - d * d) - (r() < .22 ? .10 + r() * .06 : r() * .04), Math.sin(g) * d * R / long + off[1])) }
  const trunk = limb(V(0, -.06, 0), V((r() - .5) * .16, .16, (r() - .5) * .16), V(off[0] * .55, .33 + r() * .12, off[1] * .55), .044, .031, 8, 8, .75)
  const arms = 3 + Math.floor(r() * 2.99), turn0 = r() * 6.283, parts = Array.from({ length: arms }, () => [])
  for (const e of tips) parts[Math.floor(((Math.atan2(e.z - off[1], e.x - off[0]) - turn0) / 6.2832 % 1 + 1) % 1 * arms)].push(e)
  parts.filter((l) => l.length).forEach((list, i) => {
    const arm = grow(trunk, i ? .72 + .26 * r() : 1, mid(list, .27), .80, .011, 6, 7), byAngle = [...list].sort((p, q) => Math.atan2(p.z - arm.c.z, p.x - arm.c.x) - Math.atan2(q.z - arm.c.z, q.x - arm.c.x)), groups = Math.max(1, Math.round(list.length / 2.6))
    for (let k = 0; k < groups; k++) { const mine = byAngle.filter((_, n) => Math.floor(n * groups / byAngle.length) === k); if (!mine.length) continue; const branch = grow(arm, k ? .50 + .46 * r() : 1, mid(mine, .11), .82, .0055, 5, 5); mine.forEach((e, n) => grow(branch, n ? .55 + .42 * r() : 1, e, .85, .0022, 4, 4)) }
  })
  // small feathered leaves sit around the end of every twig; the ones below are in the shade of the ones above
  for (const c of tips) { const big = .13 + r() * .075, tone = .86 + r() * .28; for (let i = 0; i < (small ? 20 : 30); i++) { const g = r() * 6.283, d = Math.sqrt(r()) * big, h = (r() - .30) * .075 * (1.15 - d / big), o = P.length / 3, s = .026 + r() * .024, tilt = (r() - .5) * 1.3, turn = r() * 6.283, x = c.x + Math.cos(g) * d, y = c.y + h, z = c.z + Math.sin(g) * d, lum = tone * Math.max(.42, Math.min(1.1, .74 + h * 9)); side.set(Math.cos(turn), (r() - .5) * .5, Math.sin(turn)).normalize(); up.set(-Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)); v.set((x - c.x) * 4 + (x - off[0]) * .5, .75 + h * 5, (z - c.z) * 4 + (z - off[1]) * .5).normalize().multiplyScalar(lum); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + (side.x * a + up.x * b) * s, y + (side.y * a + up.y * b) * s, z + (side.z * a + up.z * b) * s); N.push(v.x, v.y, v.z); U.push(a * .5 + .5, b * .5 + .5) } I.push(o, o + 1, o + 2, o, o + 2, o + 3) } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g
}
// a spray of thin twigs with rows of tiny leaves, drawn once
function leaves(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = random(5); x.translate(128, 128); x.lineCap = 'round'
  for (let i = 0; i < 11; i++) { x.save(); x.rotate(i / 11 * 6.283 + (r() - .5) * .5); const len = 88 + r() * 34, tone = 105 + r() * 70; x.strokeStyle = 'rgb(70,70,70)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(len, 0); x.stroke(); for (let k = 10; k < len; k += 6.4) for (const s of [-1, 1]) { const l = 19 * Math.sin(k / len * 2.7 + .25), g = Math.min(255, tone + r() * 80); x.fillStyle = `rgb(${g},${g},${g})`; x.save(); x.translate(k, 0); x.rotate(s * (1.15 + r() * .25)); x.beginPath(); x.ellipse(l * .55, 0, l * .52, 2.7, 0, 0, 6.3); x.fill(); x.restore() } x.restore() }
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t
}

export async function buildLand(kit) {
  const { THREE, scene, camera, renderer, texture, uniforms, small, smoke, calm } = kit, group = new THREE.Group(); group.position.x = LAND; group.visible = false; scene.add(group)
  const load = (n, color) => texture(`/geo/plates/rift-${n}.webp`, { color })
  const [{ rock, bump }, now, old, far, near, sky] = await Promise.all([stones(kit), load('now'), load('old'), load('far', true), load('near', true), load('sky')])
  for (const t of [far, near]) t.anisotropy = small ? 4 : 8
  for (const t of [far, near]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
  Object.assign(sky, { wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
  // heights: today, how much a place belongs to the valley, before, and the volcanoes
  const W = 1024, H = 819, a = pixels(now.image, W, H), b = pixels(old.image, W, H), high = new Float32Array(W * H * 4), exact = renderer.extensions.has('OES_texture_float_linear')
  for (let i = 0; i < W * H * 4; i += 4) { high[i] = (a[i] * 256 + a[i + 1]) / 65535 * 6 - 2; high[i + 1] = a[i + 2] / 255; high[i + 2] = (b[i] * 256 + b[i + 1]) / 65535 * 6 - 2; high[i + 3] = b[i + 2] / 255 * 1.6 }
  now.dispose(); old.dispose()
  const tall = Object.assign(new THREE.DataTexture(exact ? high : Uint16Array.from(high, THREE.DataUtils.toHalfFloat), W, H, THREE.RGBAFormat, exact ? THREE.FloatType : THREE.HalfFloatType), { wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true })
  const num = (v) => ({ value: v }), lit = new THREE.Vector3(...LIT).normalize(), KEYS = { uRise: 'rise', uCrack: 'crack', uDrop: 'drop', uGrow: 'grow', uFlood: 'sea', uOpen: 'open' }
  const u = { ...uniforms, uHigh: num(tall), uRock: num(rock), uBump: num(bump), uFar: num(far), uNear: num(near), uSky: num(sky), uSun: num(lit), uLit: num(lit), uGlow: num(0), uWide: num(1), uSea: num(-90), uShape: num(null), uFace: num(null), uNet: num(new THREE.Vector2(1, 1)), uLeaf: num(leaves(THREE)), uIsle: num(0), uCut: num(-1e5), uNear_: num(0), uTall: num(1), uClear: num(0), uHot: num(0), uThin: num(0) }; for (const k in KEYS) u[k] = num(0)
  const add = (o, order) => { o.frustumCulled = false; if (order != null) o.renderOrder = order; group.add(o); return o }, mat = (o) => new THREE.ShaderMaterial({ uniforms: u, ...o })

  // ---- the land: rings around us, close together near us and at the edge, wide apart far away. The net is fixed to the land, so nothing swims
  const [NA, NR] = NET(small), pos = [], ix = [], radius = (k) => (k < PART ? NEAR_ * ((Math.exp(GROW * k / PART) - 1) / (Math.exp(GROW) - 1)) : NEAR_ * (END / NEAR_) ** ((k - PART) / (1 - PART)))
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const s = i / NA * 2 - 1, g = Math.PI * s * (.5 + .5 * Math.abs(s)), r = radius(j / NR); pos.push(Math.sin(g) * r, 0, -Math.cos(g) * r) } // more rays in front of us than behind
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const o = j * (NA + 1) + i; ix.push(o, o + 1, o + NA + 1, o + 1, o + NA + 2, o + NA + 1) }
  const net = new THREE.BufferGeometry(); net.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); net.setIndex(ix)
  // the shape of the ground, its slopes and the shadows on it: worked out once whenever the land changes, then everything reads them
  const sheet = () => new THREE.WebGLRenderTarget(NA + 1, NR + 1, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), shapeRT = sheet(), faceRT = sheet(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), desk = new THREE.Scene(), paper = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); paper.frustumCulled = false; desk.add(paper); u.uNet.value.set(NA, NR)
  const SPOT = `vec2 k = (vU*(uNet+1.)-.5)/uNet; float s = k.x*2.-1., g = 3.14159265*s*(.5+.5*abs(s)), r = k.y < ${f(PART)} ? ${f(NEAR_)}*(exp(${f(GROW)}*k.y/${f(PART)})-1.)/${f(Math.exp(GROW) - 1)} : ${f(NEAR_)}*pow(${f(END / NEAR_)}, (k.y-${f(PART)})/${f(1 - PART)}); vec2 p = vec2(sin(g),-cos(g))*r;`
  const shapeM = mat({ vertexShader: PASS, depthTest: false, depthWrite: false, fragmentShader: `precision highp float; ${TIME} varying vec2 vU; ${BASE}${SHAPE} void main(){ ${SPOT} gl_FragColor = vec4(shape(p)); }` })
  const faceM = new THREE.ShaderMaterial({ uniforms: { ...u, uShape: num(shapeRT.texture) }, vertexShader: PASS, depthTest: false, depthWrite: false, fragmentShader: /* glsl */`precision highp float; ${TIME} uniform vec3 uSun; varying vec2 vU; ${GROUND} void main(){ ${SPOT} float e = .10+r*.012, h = ground(p); vec3 n = normalize(vec3(ground(p-vec2(e,0.))-ground(p+vec2(e,0.)), 2.*e, ground(p-vec2(0.,e))-ground(p+vec2(0.,e)))); float s1 = 1.; if (r < 330.) { float t = .5; for (int i=0;i<16;i++) { s1 = min(s1, clamp(.5+(h+.10+uSun.y*t-ground(p+uSun.xz*t))*1.8/(t*.22+.3),0.,1.)); t *= 1.36; } } gl_FragColor = vec4(n, s1); }` })
  // the shape follows every frame; its light and shadows every second frame while the land moves, and once more when it stops
  let baked = '', litKey = '', skip = 0
  const press = (m, to) => { paper.material = m; renderer.setRenderTarget(to); renderer.render(desk, flat) }
  const bake = () => { const key = Object.keys(KEYS).map((k) => u[k].value.toFixed(5)).join(), moves = key !== baked, light = key !== litKey && (!moves || !litKey || (skip ^= 1)); if (!moves && !light) return; const was = renderer.getRenderTarget(); u.uShape.value = null; u.uFace.value = null; if (moves) { press(shapeM, shapeRT); baked = key } if (light) { press(faceM, faceRT); litKey = key } renderer.setRenderTarget(was); u.uShape.value = shapeRT.texture; u.uFace.value = faceRT.texture }
  add(new THREE.Mesh(net, mat({ side: THREE.DoubleSide,
    vertexShader: /* glsl */`${TIME} uniform vec3 uSun; varying vec2 vS; varying vec3 vW, vN; varying float vH, vL, vD; ${GROUND}${SHAPE}
float lip(vec2 p){ return beyond(p)+3.4*nz(p*.045)*uDrop; }
void main(){ vec2 p = position.xz; float r = length(p), rr = lip(p), h, gap = .55*(r+${f(90 / (Math.exp(3.2) - 1))})*${f(3.2 / .74)}*1.0/uNet.y; if (r < 88. && abs(rr) < 5.) { vec2 g = vec2(lip(p+vec2(.05,0.))-lip(p-vec2(.05,0.)), lip(p+vec2(0.,.05))-lip(p-vec2(0.,.05)))/.1; float l = length(g); if (abs(rr)/l < gap) p -= g*rr/(l*l); h = shape(p); } else h = ground(p); vS = p; vH = h; /* the points nearest to the edge are moved exactly onto it: a clean lip */ vec4 n = textureLod(uFace, polar(p), 0.); vN = n.xyz; vL = n.w;
  vD = step(seam(p.x),-p.y); vec4 w = modelMatrix*vec4(p.x, h*uTall, p.y-drift(p), 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: painted(/* glsl */`${GROUND}${LIGHT}
uniform sampler2D uFar, uNear; varying vec2 vS; varying vec3 vN; varying float vH, vL, vD;
vec4 photo(vec2 p){ vec2 t = east(p), a = vec2((t.x-(${f(BOX.x)}))/${f(BOX.w)}, -t.y/${f(BOX.d)}), b = vec2((t.x-(${f(NEAR.x)}))/${f(NEAR.w)}, -t.y/${f(NEAR.d)}); vec2 e = min(b,1.-b); vec4 c = texture(uFar,a), d = texture(uNear,b); c.rgb = max(c.rgb+(c.rgb-texture(uFar,a,2.5).rgb)*.40, 0.); d.rgb = max(d.rgb+(d.rgb-texture(uNear,b,2.5).rgb)*.45, 0.); /* sharper than the picture itself */ return mix(c,d,smoothstep(0.,.05,min(e.x,e.y))); }
void main(){ if (vS.x < uCut || uOpen > 1. && vD > .002 && vD < .998) discard; vec2 p = vS; float r = length(p), rr = beyond(p), dist = length(vW-cameraPosition), step_ = log2(max(length(fwidth(p))*.62,1e-4)); PX = step_-3.; vec3 N = normalize(vN), V = normalize(cameraPosition-vW), glow = vec3(0.);
  float n = texture2D(uNoise,p*.011).r-.5, n2 = texture2D(uNoise,p*.055).r-.5, n3 = texture2D(uNoise,p*.31).g-.5, far_ = smoothstep(200.,400.,r+.35*p.x), k = uDrop, inside = smoothstep(-3.,6.,rr);
  // from far away: the satellite picture, with its own sunlight and shadows
  vec4 today = photo(p), was = photo(p+vec2(-250.,900.)); float a = raw(p).y, kk = smoothstep(.15,.9,k+.5*n*(1.-k)*step(.001,k)); vec4 ph = mix(mix(today,was,max(a,1.-far_)), today, kk); vec3 land = ph.rgb; float ll = dot(land,vec3(.3,.59,.11)); land = max(ll+(land-ll)*1.08,0.)*(.45+.50*ll); land = mix(land, land*vec3(.66,1.04,.60), (1.-kk)*.7); float lake = smoothstep(.10,.20,today.b-today.r-.06)*kk*step(200.,r)*(1.-uFlood);
  // fine grain of real ground: stones, small slopes lit by the sun, and shrubs. Read along the view, so that it stays sharp when we look flat over the land
  vec3 fine = vec3(1.); float seen_ = (1.-smoothstep(1300.,3400.,dist))*smoothstep(14.,40.,dist); vec2 dx = dFdx(p), dy = dFdy(p);
  if (seen_ > .01) {
    float q1 = dot(textureGrad(uRock,vec3(p*.0137+.6,0.),dx*.0137,dy*.0137).rgb,vec3(.33)), q2 = dot(textureGrad(uRock,vec3(p*.061+.3,5.),dx*.061,dy*.061).rgb,vec3(.33));
    vec2 b1 = textureGrad(uBump,vec3(p*.0137+.6,0.),dx*.0137,dy*.0137).rg-.5, b2 = textureGrad(uBump,vec3(p*.061+.3,5.),dx*.061,dy*.061).rg-.5; float lit_ = dot(b1*1.5+b2*1.2, normalize(uSun.xz));
    vec4 gr = textureGrad(uGrain,p*.021,dx*.021,dy*.021), ga = textureGrad(uGrain,p*.0083+.4,dx*.0083,dy*.0083); float shrub = smoothstep(.60,.70,gr.g+.35*(ga.g-.5));
    fine = mix(vec3(1.), clamp(vec3(1.)+(q1-.30)*1.5+(q2-.40)*1.3+lit_*1.5, .30, 1.8)*mix(vec3(1.), vec3(.30,.50,.24), shrub*.75), seen_);
  }
  // close to us: grass, bare earth and stones
  PT = step_+8.3-1.7; vec3 g1 = tile(p*.31,6.), g2; PT = step_+8.3-4.2; g2 = tile(p*.052+.3,7.); PT = step_+8.3; vec3 g3 = tile(p*.9+.17,6.); g1 = g1*g1; g2 = g2*g2; g3 = g3*g3;
  vec3 grass = (g1*.6+g3*.5)*mix(vec3(.62,.86,.34), vec3(1.10,.86,.40), smoothstep(-.12,.16,n2+.6*n))*.98; grass = mix(grass, g2*vec3(.95,1.0,.50)*1.05, smoothstep(12.,60.,dist)*.8);
  vec3 earth = (g3*.5+g1*.5)*vec3(1.35,.74,.44)*.95; float bare = smoothstep(.10,.22,n3*.7+n2*.8+.25*smoothstep(-1.2,.4,rr)*k); vec3 close = mix(grass, earth, bare*.75);
  PT = step_+8.3-6.2; vec3 g4 = tile(p*.0136+.6,7.); g4 = g4*g4; float spots = texture2D(uNoise,p*.0075+.2).g*.55+texture2D(uNoise,p*.034).r*.45; vec3 plain = (g2*.55+g4*.75)*mix(vec3(1.18,.80,.36), vec3(.42,.66,.22), smoothstep(.40,.60,spots))*.98; plain = mix(plain, vec3(.25,.115,.05)*(.5+2.6*dot(g2,vec3(.33))), smoothstep(.50,.66,texture2D(uNoise,p*.010+.55).b)*.85);
  vec3 floor_ = mix(plain, land*(.45+3.6*dot(g4,vec3(.33))), .30); close = mix(close, floor_*fine, smoothstep(24.,34.,rr)*k);
  float l = mix(vL*max(dot(N,uSun),0.)*1.25, ph.a, far_); vec3 c = mix(close, land*fine, far_);
  // steep places: thick beds of old lava and ash, one on another
  float cutIn = (1.-smoothstep(-.80,-.12,vH+.35*n3))*(1.-smoothstep(26.,33.,rr+3.*n))*step(0.,rr+.6)*(1.-smoothstep(.90,.975,N.y)), steep = max(1.-smoothstep(.62,.84,N.y+.10*n3), cutIn)*(1.-far_)*smoothstep(.02,.15,k+uCrack); if (steep > .01) { float sc = .17; vec2 q = vec2((p.x*.8+p.y*.6)*sc, vH*sc); PX = log2(max(length(fwidth(q))*.62,1e-4)); PT = PX+8.3; gV = vec2(0.); vec3 s = strata(vH*sc-1.2, q); s = s*s*1.65+s*.06; s *= vec3(1.18,.94,.78); vec3 nb = normalize(N+vec3(gN.x*N.z,gN.y,-gN.x*N.x)*.9); l = mix(l, vL*max(dot(nb,uSun),0.)*1.2, steep); float ledge = smoothstep(.72,.9,nb.y+.3*n3); s = mix(s, grass*.7, ledge*.40*smoothstep(1.5,4.,rr)); c = mix(c, s, steep); N = normalize(mix(N,nb,steep)); }
  // the crack, and hot rock deep in it
  float ck = uCrack*(1.-smoothstep(.0,.35,k))*(1.-smoothstep(.8,2.4,abs(rr-2.)))*(1.-smoothstep(-6.,-1.,vH)); c *= 1.-.93*ck; glow += heat(.62+.5*n3)*(1.-smoothstep(-13.,-8.,vH))*uCrack*(1.-smoothstep(.05,.4,k))*(1.-smoothstep(.5,3.,abs(rr-2.)))*.7;
  float wet = smoothstep(uSea+2.2,uSea+.1,vH+n3)*step(-89.,uSea); c *= 1.-.55*wet; l *= mix(1.,.8,wet);
  vec3 o = c*(SUNLIGHT*l*clouds(p)+SKYLIGHT*(.45+.55*N.y)+vec3(.30,.20,.10)*.22*(1.-N.y))+glow;
  if (lake > .01) { vec3 R = reflect(-V,normalize(vec3((texture2D(uNoise,p*.02+uTime*.004).rg-.5)*.05,1.).xzy)); R.y = abs(R.y); o = mix(o, mix(vec3(.004,.06,.14), sky(normalize(R),3.), .04+.55*pow(1.-max(V.y,0.),5.)), lake); }
  gl_FragColor = vec4(vivid(air(o,vW)),1.);${OUT}}`) })))

  // ---- the water: small waves, the sky and the sun in it, foam where it meets the land
  const wide = []; { const G = 90, R = 70, I2 = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= G; i++) { const g = (i / G * 2 - 1) * 1.75, r = 14 * (6000 / 14) ** (j / R); wide.push(Math.sin(g) * r, 0, -Math.cos(g) * r) } for (let j = 0; j < R; j++) for (let i = 0; i < G; i++) { const o = j * (G + 1) + i; I2.push(o, o + 1, o + G + 1, o + 1, o + G + 2, o + G + 1) } wide.net = new THREE.BufferGeometry(); wide.net.setAttribute('position', new THREE.Float32BufferAttribute(wide, 3)); wide.net.setIndex(I2) }
  const water = add(new THREE.Mesh(wide.net, mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `uniform float uSea, uTall; varying vec3 vP, vW; void main(){ vP = vec3(position.x, uSea*uTall, position.z); vec4 w = modelMatrix*vec4(vP,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: painted(/* glsl */`${GROUND}${LIGHT}
float swell(vec2 q, float d){ float t = uTime, h = 0., k = .16, a = 1.; vec2 w = (texture2D(uNoise,q*.0016+t*.0004).rg-.5)*10.; q += w; float g = .4; for (int i=0;i<9;i++) { vec2 e = vec2(sin(g),cos(g)); float s = sin(dot(q,e)*k+t*sqrt(k)*1.5+float(i)*1.7); h += a*exp((s-1.)*1.5)*exp(-d*k*.012); g += 2.4; k *= 1.66; a *= .615; } return h; } // nine trains of waves that cross each other
void main(){ if (vP.x < uCut) discard; vec2 p = vP.xz, l = p; float d = length(cameraPosition-vW), edge = seam(p.x), dep; PX = log2(max(d*.0011,1e-4))-3.;
  if (-p.y > edge && -p.y < edge+uOpen) dep = 60.; else { if (-p.y > edge) l.y += uOpen; dep = uSea-ground(l); float a = raw(l).y; float side = min(abs(-p.y-edge),abs(-p.y-edge-uOpen)); if (uOpen > 1. && side < 160. && dep < 4.) dep = 4.; else if (length(l) > 300. && a < .03) discard; } if (dep < 0.) discard;
  float e = .06+d*.0025, w0 = swell(p,d); vec3 V = normalize(cameraPosition-vW), N = normalize(vec3((w0-swell(p+vec2(e,0.),d))/e, 2.5+d*.022, (w0-swell(p+vec2(0.,e),d))/e)), R = reflect(-V,N); R.y = abs(R.y)+.01; R = normalize(R);
  float fr = .025+.975*pow(1.-max(dot(N,V),0.),5.); vec3 body = mix(vec3(.02,.40,.40), vec3(.003,.105,.23), 1.-exp(-dep*.16)); body *= .55+.55*clouds(p); body += vec3(.0,.10,.09)*smoothstep(.5,1.6,w0)*(1.-fr);
  vec3 c = mix(body, sky(R,2.6+min(d*.004,1.8)), fr*.92); float s = max(dot(R,uSun),0.); c += vec3(1.,.88,.66)*(pow(s,60.)*.35+pow(s,420.)*6.);
  float fo = texture2D(uNoise,p*.09+uTime*.004).g, fo2 = texture2D(uNoise,p*.42-uTime*.012).r, lap = dep+1.1*sin(uTime*.55+p.x*.11+3.*fo), foam = smoothstep(2.6,.3,lap)*smoothstep(.34,.62,fo2+.35*smoothstep(1.6,.0,lap)); c = mix(c, vec3(1.25,1.28,1.3), foam*.85);
  gl_FragColor = vec4(vivid(air(c,vW)), max(mix(.35,1.,1.-exp(-dep*.45)), foam)*smoothstep(0.,.25,dep));${OUT}}`) })), 2)

  // ---- the cut: what lies under this very valley. Beds, granite, stiff mantle, and the hot soft mantle that rises and pulls the plate apart. Depths are not to scale
  const rows = []; { const Z = []; for (let z = -6000; z < 3000; z += z >= -1600 && z < 300 ? (small ? 5 : 3) : 60) Z.push(z); const P = [], I2 = []; Z.forEach((z, i) => { P.push(z, 1, 0, z, 0, 0); if (i) { const o = i * 2; I2.push(o - 2, o, o - 1, o, o + 1, o - 1) } }); rows.net = new THREE.BufferGeometry(); rows.net.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rows.net.setIndex(I2) }
  const BED = /* glsl */`float bed(float a){ return -112.-18.*pow(clamp(a/230.,0.,1.),.6)+9.*exp(-a*a/500.)-7.*exp(-a*a/60.); } // the new sea floor: a ridge with a crack along its top
float top(float z, out float a, out float zl){ z = rest(z); float e = -seam(uCut); a = -1.; zl = z; if (z > e) return ground(vec2(uCut,z))*uTall; if (z < e-uOpen) { zl = z+uOpen; return ground(vec2(uCut,zl))*uTall; } a = abs(z-(e-uOpen*.5)); return mix(bed(a)*.5, ground(vec2(uCut,e)), smoothstep(max(uOpen*.5-70.,uOpen*.2), uOpen*.5, a))*uTall; }`
  const section = add(new THREE.Mesh(rows.net, mat({ side: THREE.DoubleSide,
    vertexShader: /* glsl */`${TIME} varying vec3 vP, vW; varying float vFace, vTop; ${GROUND}${BED}
void main(){ float a, zl, h = top(position.x, a, zl), up = max(h, uSea*uTall); vFace = 1.; vTop = h; vP = vec3(position.x, mix(-2600., up, position.y), uCut); vec4 w = modelMatrix*vec4(uCut, vP.y, vP.x, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: painted(/* glsl */`${GROUND}${LIGHT}${BED}
uniform float uHot, uThin; const float S = 40., B = 64.;
float bell(float x, float w){ return exp(-x*x/(w*w)); }
void main(){
  float z = rest(vP.x), y = vP.y, a, zl, h = top(vP.x,a,zl), sea = uSea*uTall; if (y > max(h,sea)) discard;
  vec3 V = normalize(cameraPosition-vW); gV = vec2(V.z,V.y)/max(abs(V.x),.35); vec2 q = vec2(z,y)/S; PX = log2(max(length(fwidth(q))*.62,1e-4)); PT = PX+8.3;
  float n = texture2D(uNoise,q*.045).r-.5, m = texture2D(uNoise,q*.19+.3).r-.5, g = texture2D(uGrain,q*.7).g; vec3 c, glow = vec3(0.), hot, deep = soft(q*(1.+.25*n), y/52.+1.2, n, m, g, hot); float col = abs(z+seam(uCut)+uOpen*.5)/(150.+.55*max(-170.-y,0.)), big = texture2D(uNoise,q*.021+.4).g; float plume = uHot*exp(-pow(col,2.)*1.3), lvl = .39+.05*uHot+.17*plume+.46*(texture2D(uNoise, vec2(q.x*.040,q.y*.060-uTime*.0035)+(big-.5)*.10).r-.5)-.16*smoothstep(-330.,-760.,y)*(1.-plume), skin = texture2D(uNoise, q*.16+vec2(0.,-uTime*.008)+(big-.5)*.3).g; vec3 rockh = scan(q*.30,5.); float cellh = smoothstep(.34,.02,skin);
  hot = heat(min(lvl+.13*cellh*(.35+plume)+.30*(dot(rockh,vec3(.33))-.36)+.06*m,.70))*(.72+.28*plume)*(.55+1.1*dot(rockh,vec3(.33))); deep = rockh*vec3(.42,.20,.12)*.9;
  if (y > h) { float k = (sea-y)/90.; c = mix(vec3(.03,.42,.50), vec3(.004,.13,.30), smoothstep(0.,1.,k))*(.85+.35*texture2D(uNoise,vec2(z*.004+uTime*.003,y*.012)).r); c += vec3(.5,.8,.85)*smoothstep(2.2,.0,sea-y)*.5; gl_FragColor = vec4(vivid(air(c,vW)),1.);${OUT} return; }
  float x0 = zl+seam(uCut), mid = bell(x0,430.), way = z > -seam(uCut)-uOpen*.5 ? 1. : -1., ink = 99.;
  if (a >= 0. && uOpen*.5-a < clamp((-y-96.)*.55,0.,.30*uOpen)+9.*n+5.*m) { a = -1.; zl = way > 0. ? z : z+uOpen; x0 = zl+seam(uCut); mid = bell(x0,430.); }
  if (a >= 0.) { // between the two halves: new sea floor, made of lava
    float d = h-y, low = mix(h-25., -170.+10.*n, smoothstep(0.,1.,a/max(uOpen*.5,1.))), dm = 19.; vec2 t = vec2(a,y)/S;
    if (y > low) { c = d < dm ? oceanic(t*1.25, d/S*2.1, m) : stiff(q); ink = min(abs(d-dm),abs(y-low)); c *= mix(.36,1.,smoothstep(-1.,5.,ink)); glow = hot*smoothstep(12.,0.,y-low)*.6; mark(a/34., (y-(h+low)*.5)/30., smoothstep(66.,104.,a)*smoothstep(30.,90.,uOpen)); } else { c = deep; glow = hot; }
    float wob = 5.*(texture2D(uNoise,vec2(.3,y*.011-uTime*.05)).r-.5), pipe = smoothstep(7.,2.5,abs(a+wob)+1.5*m)*step(low-60.,y), room = smoothstep(1.1,.75,length(vec2(a/40.,(y-h+44.)/13.))+.3*m), run = max(pipe,room); c *= 1.-run; glow = mix(glow, heat(.70+.42*(texture2D(uNoise,q*.55+vec2(0.,-uTime*.05)).r-.5)-.45*(1.-run))*vec3(.92,1.08,.50), smoothstep(0.,.5,run)); glow += heat(.95)*bell(a,9.)*smoothstep(7.,0.,d)*1.2;
  } else {
    // the middle slides down between slanting cracks (faults), in steps
    float D = uDrop*47.*uTall, dp = max(-y,0.)*.42, wv = 9.*m, e1 = -66.-dp+wv-zl, e2 = -172.-dp+wv-zl, e3 = -300.-dp+wv-zl, w1 = zl+1165.-dp+wv, w2 = zl+1050.-dp+wv, w3 = zl+915.-dp+wv;
    float inE = .45*step(0.,e1)+.33*step(0.,e2)+.22*step(0.,e3), inW = .45*step(0.,w1)+.33*step(0.,w2)+.22*step(0.,w3), fall = D*1.12*min(inE,inW), crackD = min(min(min(abs(e1),abs(e2)),abs(e3)),min(min(abs(w1),abs(w2)),abs(w3)));
    float lift = -(1.-uRise)*uTall*(9.*smoothstep(12.,140.,-zl-54.)+16.*smoothstep(100.,700.,-zl-54.)), up0 = 5.*uTall+lift-fall;
    float moho = -235.*(1.-.40*uThin*mid)+26.*uHot*mid+7.*n+.35*lift, low = min(-385.+215.*mix(.55*uHot,1.,uThin*uHot)*bell(x0,390.)+10.*n, moho-16.), squash = 1.+1.1*uThin*mid;
    if (y > low) {
      float b = (y-up0)*squash; vec2 along = vec2(zl/S*1.05, y/S);
      if (y > up0+2. && fall > 1.) c = ashes(zl/S, y/S, h/S, m); else if (b > -92.+9.*n) { c = strata(b/S*1.35-1., along)*vec3(1.14,.98,.82); ink = abs(b+92.-9.*n); } else if (y > moho) { c = (basement(along)*mix(vec3(1.16,.90,.66),vec3(.98,.86,.80),smoothstep(-.18,.18,n+.5*m))); ink = min(abs(b+92.-9.*n),abs(y-moho)); } else { c = stiff(q)*vec3(.84,.88,.72); ink = min(abs(y-moho),abs(y-low)); }
      c *= mix(.34,1.,smoothstep(-1.,5.,ink)); float line = uDrop*smoothstep(moho-10.,moho+30.,y); c *= 1.-.86*line*smoothstep(4.2,1.2,crackD); glow = hot*smoothstep(16.,0.,y-low)*.6*uHot;
      // the plate is pulled to both sides
      float pull = smoothstep(.02,.25,uThin)*(1.-smoothstep(.02,.35,uGrow))+smoothstep(30.,90.,uOpen); mark(abs(x0)/B, (y-(moho+low)*.5)/(B*.92), pull*smoothstep(110.,190.,abs(x0))*smoothstep(470.,400.,abs(x0))); float big_ = 104.; mark(abs(x0)/big_, (y-(up0-92.+moho)*.5)/(big_*.92), pull*smoothstep(520.,600.,abs(x0)));
    } else { c = deep; glow = hot; mark(y/B, x0/(B*1.1), uHot*(1.-smoothstep(.1,.5,uGrow))*smoothstep(0.,40.,low-y-14.)); mark(y/B+.9, (abs(x0)-150.)/(B*1.1), uHot*(1.-smoothstep(.1,.5,uGrow))*smoothstep(0.,40.,low-y-14.)); }
    // hot rock melts, gathers under Longonot and climbs through its pipe; when the land has parted it is cold
    float live = uGrow*(1.-smoothstep(60.,240.,uOpen)); if (uGrow > .01) { float vx = zl+486., yr = -150., wob = 7.*(texture2D(uNoise,vec2(.7,y*.012-uTime*.03)).r-.5)*smoothstep(h,h-40.,y), reach = mix(low, h+4., smoothstep(.15,.85,uGrow)), pipe = smoothstep(7.5,3.,abs(vx-wob)+2.*m)*step(yr,y)*step(y,reach), room = smoothstep(1.12,.80,length(vec2(vx/62.,(y-yr)/17.))+.32*m)*smoothstep(.05,.4,uGrow), stem = smoothstep(1.,.4,abs(vx-wob*2.)/(9.+.10*max(yr-y,0.))+.6*m)*step(y,yr)*step(low-30.,y)*smoothstep(0.,.3,uGrow), run = max(room,max(pipe,stem*.92)); c = mix(c, vec3(.30,.27,.27)*(.55+g)*(1.-.97*live), run); glow = mix(glow, heat(.70+.44*(texture2D(uNoise,q*.50+vec2(0.,-uTime*.05)).r-.5)-.45*(1.-run))*vec3(.92,1.08,.50)*live, smoothstep(0.,.5,run)); glow += heat(.7)*live*.25*smoothstep(30.,0.,abs(vx)-6.)*step(yr,y)*(1.-run); }
    float soil = smoothstep(5.,1.5,h-y+3.*m); vec3 so = tile(q*1.4,6.)*.8; c = mix(c, so*so*vec3(.9,1.,.6), soil*(1.-step(.2,dot(glow,vec3(1.)))));
  }
  c = c*c*1.28+c*.03; vec3 N = normalize(vec3(-1.+0.*gN.x, .12+gN.y*1.1, gN.x*1.1)); vec3 o = c*(SUNLIGHT*max(dot(N,uSun),0.)*.74+SKYLIGHT*(.70+.3*N.y))+glow; o = max(mix(vec3(dot(o,vec3(.27,.60,.13))), o, 1.10), 0.);
  // two dashed lines stay where the edges of the valley were before: the sides move away from them
  float was_ = abs(abs(vP.x+615.5-.5155*uNear_)-400.), show = smoothstep(.10,.30,uDrop)*(1.-smoothstep(.02,.25,uGrow))*smoothstep(-250.,-235.,y)*step(y,h-4.); o = mix(o, vec3(.02), show*smoothstep(5.5,2.,was_)*.55); o = mix(o, vec3(1.5), show*smoothstep(2.6,1.2,was_)*smoothstep(.62,.56,fract(y/22.)));
  o = mix(o, gA.rgb, gA.a);
  gl_FragColor = vec4(o,1.);${OUT}}`) })))

  // ---- where things stand
  const rnd = random(77), HAS = /* glsl */`float slip(vec2 p){ vec3 n = textureLod(uFace, polar(p), 0.).xyz; return (abs(n.x)+abs(n.z))/max(n.y,.05); }`
  const crowd = (g, n, spot) => { const t = new Float32Array(n * 4); for (let i = 0; i < n; i++) t.set(spot(i), i * 4); g.setAttribute('t', new THREE.InstancedBufferAttribute(t, 4)); g.instanceCount = n; return g }
  // grass that bends in the wind
  const blades = new THREE.InstancedBufferGeometry(); { const P = [], C = [], I2 = [], r = random(3); for (let i = 0; i < 14; i++) { const g = r() * 6.283, d = Math.sqrt(r()) * .13, h = .07 + r() ** 1.6 * .24, lean = (r() - .3) * .16, w = .0021 + r() * .0022, x = Math.cos(g) * d, z = Math.sin(g) * d, cx = Math.sin(g * 3), cz = Math.cos(g * 3), o = P.length / 3; for (const [k, s] of [[0, 1], [.55, .8], [1, 0]]) for (const q of s ? [-1, 1] : [0]) { P.push(x + cz * w * s * q + cx * lean * k * k, h * k, z - cx * w * s * q + cz * lean * k * k); C.push(k, r()) } I2.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4) } blades.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); blades.setAttribute('c', new THREE.Float32BufferAttribute(C, 2)); blades.setIndex(I2) }
  crowd(blades, small ? 3600 : 9500, () => { const r = .5 + 21 * rnd() ** 1.25, g = (rnd() * 2 - 1) * Math.PI; return [Math.sin(g) * r, -Math.cos(g) * r - 1, .55 + rnd() * .75, rnd()] })
  add(new THREE.Mesh(blades, mat({ side: THREE.DoubleSide,
    vertexShader: /* glsl */`${TIME} uniform vec3 uSun; attribute vec4 t; attribute vec2 c; varying vec3 vW; varying vec2 vC; varying float vK; ${GROUND}${HAS}
void main(){ vec2 p = t.xy; float n = nz(p*.055)+.6*nz(p*.011), ok = smoothstep(.27,.05,nz(p*.31)*.7+nz(p*.055)*.8+.3*(t.w-.5))*smoothstep(1.3,.5,slip(p)); float a = t.w*6.283, s = t.z*ok*(1.+.5*n)*step(uCut,p.x); vec3 q = position*s; q.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz; float wind = nz(p*.05+uTime*vec2(.020,.013))+.35*sin(uTime*2.3+p.x*1.7+t.w*6.); q.x += c.x*c.x*wind*.075*s; q.z -= c.x*c.x*wind*.05*s;
  vC = vec2(c.x, fract(t.w*7.+c.y*.4)); vK = smoothstep(-.12,.16,n); vec4 w = modelMatrix*vec4(p.x+q.x, ground(p)*uTall+q.y-.01, p.y+q.z, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: painted(/* glsl */`${LIGHT} varying vec2 vC; varying float vK;
void main(){ vec3 c = mix(mix(vec3(.055,.105,.014),vec3(.11,.155,.026),vC.y), mix(vec3(.25,.165,.045),vec3(.40,.27,.095),vC.y), clamp(vK*.75+vC.x*.35-.12,0.,1.)); c *= mix(.28,1.12,vC.x); vec3 V = normalize(vW-cameraPosition); float through = pow(max(dot(V,uSun),0.),3.); vec3 o = c*(SUNLIGHT*(.46+.5*vC.x*through+.18*vC.x)*clouds((vW.xz-vec2(${f(LAND)},0.)))+SKYLIGHT*1.1); gl_FragColor = vec4(vivid(air(o,vW)),1.);${OUT}}`) })))
  // thorn trees: some near us, some on the land beside us, some on the land that will drop
  const place = (lo, hi, n) => { const out = []; for (let k = 0; out.length < n && k < n * 60; k++) { const r = lo + (hi - lo) * rnd() ** 1.5, g = (rnd() * 2 - 1) * Math.PI, x = Math.sin(g) * r, z = -Math.cos(g) * r; if (Math.abs(g) < .30 && r < 22 || out.some((o) => Math.hypot(o[0] - x, o[1] - z) < 2.4)) continue; out.push([x, z, 1.15 + rnd() * .95, rnd()]) } return out }
  const spots = [[-5.2, -7.5, 2.0, .3], [7.4, -9.5, 1.75, .7], [-14, -19, 2.1, .1], [16, -17, 1.7, .5], ...place(9, 130, small ? 26 : 54)], barkV = (extra) => /* glsl */`${TIME} attribute vec4 t; varying vec3 vN, vW; varying vec2 vU; varying float vK; ${GROUND}${HAS}
void main(){ vec2 p = t.xy; float a = t.w*6.283, s = t.z*smoothstep(3.2,1.6,slip(p))*step(uSea,ground(p))*step(uCut,p.x); mat2 m = mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 q = position*s; q.xz = m*q.xz; vN = normal; vN.xz = m*vN.xz; vU = uv; vK = t.w; ${extra} }`
  const treeF = painted(/* glsl */`${LIGHT} uniform sampler2D uLeaf; varying vec3 vN; varying vec2 vU; varying float vK;
void main(){ float lum = length(vN); vec3 N = normalize(vN), V = normalize(vW-cameraPosition), c; float s = clouds(vW.xz-vec2(${f(LAND)},0.)); vec3 o; if (vU.x < -.5) { PX = -7.; PT = 1.; c = tile(vec2(vU.x*1.2,vU.y*.7),0.); c = c*c*vec3(1.30,1.08,.88)*2.0; o = c*(SUNLIGHT*max(dot(N,uSun),0.)*s*.9+SKYLIGHT); } else { vec4 l = texture(uLeaf,vU); if (l.a*(1.+.22*max(0.,log2(length(fwidth(vU))*256.))) < .42) discard; c = mix(vec3(.042,.088,.016), vec3(.155,.20,.045), clamp(l.r*l.r+.35*(vK-.5),0.,1.))*lum; float through = pow(max(dot(V,uSun),0.),2.); o = c*(SUNLIGHT*(max(dot(N,uSun),0.)*.85+.22+.5*through)*s+SKYLIGHT*(.5+.5*N.y)); }
  gl_FragColor = vec4(vivid(air(o,vW)),1.);${OUT}}`)
  for (let v = 0; v < 4; v++) { const mine = spots.filter((_, i) => i % 4 === v), g = crowd(acacia(THREE, 11 + v * 6, small), mine.length, (i) => mine[i]); add(new THREE.Mesh(g, mat({ side: THREE.DoubleSide, vertexShader: barkV(`q.x += .02*s*position.y*sin(uTime*.9+t.w*9.); vec4 w = modelMatrix*vec4(p.x+q.x, ground(p)*uTall+q.y-.02, p.y+q.z, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w;`), fragmentShader: treeF }))) }
  // their shadows on the grass
  const shade = new THREE.InstancedBufferGeometry(); { const q = new THREE.PlaneGeometry(2, 2, 8, 8).rotateX(-Math.PI / 2); shade.index = q.index; for (const k of ['position', 'uv', 'normal']) shade.setAttribute(k, q.attributes[k]) } crowd(shade, spots.length, (i) => spots[i])
  add(new THREE.Mesh(shade, mat({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: `uniform vec3 uSun; ` + barkV(`q = position*s*.82; vec2 d = normalize(uSun.xz); q.xz = d*q.x*1.35+vec2(-d.y,d.x)*q.z; vec2 at_ = p+q.xz-uSun.xz/uSun.y*s*.98; float g = ground(at_); vK = smoothstep(2.4,1.2,abs(g-ground(p))); vec4 w = modelMatrix*vec4(at_.x, g*uTall+.035+length(at_)*.0016, at_.y, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w;`),
    fragmentShader: painted(`varying vec3 vN; varying vec2 vU; varying float vK; void main(){ vec2 q = vU*2.-1.; float n = texture2D(uNoise,vW.xz*.22).r*.6+texture2D(uNoise,vW.xz*.9).g*.4, a = smoothstep(1.05,.45,length(q)+.9*(n-.5)); gl_FragColor = vec4(.012,.018,.035, a*.62*vK); }`) })), 1)
  // small round trees and bushes on the floor of the valley and on the plain
  const bush = new THREE.InstancedBufferGeometry(); { const P = [], N = [], U = [], I2 = [], r = random(9); for (let i = 0; i < 34; i++) { const g = r() * 6.283, y = r(), d = Math.sqrt(1 - y * y) * (.55 + .4 * r()), x = Math.cos(g) * d, z = Math.sin(g) * d, o = P.length / 3, s = .30 + r() * .16, a = r() * 6.283, e = (r() - .5) * 2.2, A = [Math.cos(a), (r() - .5) * .6, Math.sin(a)], B = [-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + (A[0] * p + B[0] * q) * s, y * .78 + .12 + (A[1] * p + B[1] * q) * s, z + (A[2] * p + B[2] * q) * s); const l = Math.hypot(x, y + .25, z); N.push(x / l, (y + .25) / l, z / l); U.push(p * .5 + .5, q * .5 + .5) } I2.push(o, o + 1, o + 2, o, o + 2, o + 3) } bush.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bush.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); bush.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); bush.setIndex(I2) }
  crowd(bush, small ? 1500 : 3600, () => { const r = 26 + 330 * rnd() ** 1.35, g = (rnd() * 2 - 1) * 1.5; return [Math.sin(g) * r, -Math.cos(g) * r, .32 + rnd() ** 2 * .85, rnd()] })
  add(new THREE.Mesh(bush, mat({ side: THREE.DoubleSide, vertexShader: barkV(`float g = ground(p); s = t.z*(1.-smoothstep(1.4,3.,slip(p)))*smoothstep(-.10,.06,nz(p*.021)+.25*(t.w-.5))*step(uSea+.3,g)*step(uCut,p.x); q = position*s; q.xz = m*q.xz*1.15; vec4 w = modelMatrix*vec4(p.x+q.x, g*uTall+q.y*.9-.02, p.y+q.z-drift(p), 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w;`), fragmentShader: treeF })))
  // boulders along the edge
  const stone = new THREE.InstancedBufferGeometry(); { const q = new THREE.IcosahedronGeometry(1, 4), p = q.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .20 * Math.sin(v.x * 2.7 + 1) * Math.cos(v.z * 2.2) + .10 * Math.sin(v.y * 6 + v.x * 4) + .05 * Math.sin(v.z * 13 + v.x * 9); v.multiplyScalar(k); v.y = Math.max(-.35, Math.round(v.y * 3.2) / 3.2 * .35 + v.y * .65); p.setXYZ(i, v.x, v.y * .72, v.z) } q.computeVertexNormals(); stone.setAttribute('position', q.attributes.position); stone.setAttribute('normal', q.attributes.normal); stone.setAttribute('uv', q.attributes.uv) }
  crowd(stone, small ? 40 : 90, (i) => { const x = i < 5 ? [-2.6, 2.3, -1.7, 4.1, -4.4][i] : (rnd() * 2 - 1) * 26; return [x, i < 5 ? [-6.6, -7.2, -7.6, -6.2, -5.4][i] : -(rnd() ** .5) * 9 - Math.abs(x) * .35, i < 5 ? [.42, .30, .17, .50, .28][i] : .06 + rnd() ** 3 * .42, rnd()] })
  add(new THREE.Mesh(stone, mat({ vertexShader: `uniform vec3 uSun; varying vec3 vQ; ` + barkV(`q.y *= .8; vQ = position*(.6+t.w); vec4 w = modelMatrix*vec4(p.x+q.x, ground(p)*uTall+q.y, p.y+q.z, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w;`),
    fragmentShader: painted(/* glsl */`${LIGHT} varying vec3 vN, vQ; varying vec2 vU; varying float vK; void main(){ PX = -6.; PT = log2(max(length(fwidth(vQ))*.5,1e-4))+8.; vec3 N = normalize(vN), b = abs(N); b /= b.x+b.y+b.z; vec3 c = scan(vQ.zy*.5,5.)*b.x+scan(vQ.xz*.5,5.)*b.y+scan(vQ.xy*.5,0.)*b.z; c = c*c*1.7+c*.06; c *= mix(vec3(1.,.92,.82),vec3(1.12,.86,.66),vK); N = normalize(N+vec3(gN.x,gN.y,gN.x)*.5); vec3 o = c*(SUNLIGHT*max(dot(N,uSun),0.)*clouds(vW.xz-vec2(${f(LAND)},0.))+SKYLIGHT*(.4+.6*N.y)); gl_FragColor = vec4(vivid(air(o,vW)),1.);${OUT}}`) })))

  // a part of the ridge that stands above the water, like Iceland
  const isle = add(new THREE.Mesh(new THREE.ConeGeometry(1, 1, 90, 40, true), mat({ side: THREE.DoubleSide, vertexShader: /* glsl */`${TIME} uniform float uIsle; varying vec3 vN, vW, vQ; varying float vR; float hi(vec2 p){ float r = length(p); float n = textureLod(uNoise,p*.22+.1,0.).r-.5, m = textureLod(uNoise,p*.75,0.).g-.5; return pow(max(1.-r,0.),1.25)*(1.+.7*n)+.10*m*smoothstep(1.,.6,r)-.20*smoothstep(.13,.03,r); }
void main(){ float r = .5-position.y, a = atan(position.z,position.x); vec2 p = vec2(cos(a),sin(a))*r; vR = r; float e = .012; vN = normalize(vec3((hi(p-vec2(e,0.))-hi(p+vec2(e,0.)))*.55, 2.*e, (hi(p-vec2(0.,e))-hi(p+vec2(0.,e)))*.55)); vec3 q = vec3(p.x*110., ${f(SEA)}-40.+(hi(p)*78.)*uIsle, p.y*70.); vQ = q; vec4 w = modelMatrix*vec4(q+vec3(95.,0.,-560.),1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: painted(/* glsl */`${LIGHT} varying vec3 vN, vQ; varying float vR; void main(){ PX = -2.; PT = 1.5; vec3 N = normalize(vN), c = tile(vQ.xz*.035,0.); c = c*c*vec3(.62,.60,.62)*1.5; c = mix(c, vec3(.10,.15,.04), smoothstep(.55,.85,N.y)*smoothstep(.45,.75,vR)*.7); vec3 o = c*(SUNLIGHT*max(dot(N,uSun),0.)+SKYLIGHT)+heat(.8)*smoothstep(.075,.02,vR)*.7; gl_FragColor = vec4(vivid(air(o,vW)),1.);${OUT}}`) })))

  // ---- the sky, a real one, all round us
  const dome = add(new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 32), mat({ depthWrite: false, depthTest: false, side: THREE.BackSide,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision highp float; ${TIME} varying vec3 vD; ${LIGHT} void main(){ vec3 d = normalize(vD); vec3 c = sky(normalize(vec3(d.x,max(d.y,.003),d.z)),0.)*1.15; c = mix(c, haze(d), max(smoothstep(.060,-.004,d.y), .80*uClear*smoothstep(.17,.0,d.y))); gl_FragColor = vec4(vivid(c),1.);${OUT}}` })), -10)

  const puffs = puffMaker({ scene: group, uniforms, smoke })(small ? 40 : 90, 6), seeds = Array.from({ length: 80 }, (_, i) => ({ i, k: (i * .618) % 1, a: (i * .377) % 1, b: (i * .731) % 1, kind: (i * .29) % 1 }))

  // ---- places of the labels: real ones, as in the pictures
  const J = at(0), view = (lon, lat) => [((lat + .955) * 111.2 / 3.5) * KM, (lon - 36.622) * 111.2 / 3.5 * KM], mirror = (v, n) => { v = ((v % (2 * n)) + 2 * n) % (2 * n); return Math.min(n - 1, v < n ? v : 2 * n - 1 - v) }
  const real = (x, z) => { const tx = OX + z / KM, tz = OZ - x / KM, o = (mirror(Math.floor((1 + tz / BOX.d) * H), H) * W + mirror(Math.floor((tx - BOX.x) / BOX.w * W), W)) * 4; return [(high[o] - TOP) * UP + high[o + 3] * UP * J.grow, high[o + 1]] }
  const set = (t) => { Object.assign(J, at(t)); for (const k in KEYS) u[k].value = J[KEYS[k]]; u.uSea.value = J.sea < .001 ? -90 : -72 + (SEA + 72) * J.sea; u.uIsle.value = J.isle; water.visible = J.sea > .001; section.visible = J.cut > .001; u.uCut.value = J.cut < .001 ? -1e5 : CUT - 7000 * (1 - J.cut) ** 2.6; u.uTall.value = 1 + J.cut; u.uClear.value = J.cut; u.uHot.value = J.hot; u.uThin.value = J.thin; u.uNear_.value = PULL * (1 - J.pull); isle.visible = J.isle > .001 }
  set(0); const lens = [camera.near, camera.far]
  await renderer.compileAsync(group, camera, scene)
  { // draw everything once in a corner of four pixels: the first look at the sea or the island must not make the picture stop
    const was = group.children.map((o) => o.visible), box = renderer.getScissor(new THREE.Vector4()), port = renderer.getViewport(new THREE.Vector4()), cutting = renderer.getScissorTest(), seen = group.visible, on = scene.children.map((o) => o.visible)
    scene.children.forEach((o) => { if (!o.isLight) o.visible = o === group }); group.children.forEach((o) => { o.visible = true }); renderer.setViewport(0, 0, 4, 4); renderer.setScissor(0, 0, 4, 4); renderer.setScissorTest(true); renderer.render(scene, camera)
    renderer.setScissorTest(cutting); renderer.setScissor(box); renderer.setViewport(port); group.children.forEach((o, i) => { o.visible = was[i] }); scene.children.forEach((o, i) => { o.visible = on[i] }); group.visible = seen
  }
  let shake = 0
  return {
    box: group, ownLight: true, eye: true, roam: () => .30 + 6 * (1 - Math.min(1, J.cut * 1.05)) ** 1.5, // with the ground open we look at the open side, not past its end
    fov: small ? 58 : 48, leave() { camera.near = lens[0]; camera.far = lens[1]; camera.updateProjectionMatrix() },
    where(m) { if (m.isle) return [LAND + 95, SEA - 40 + 62 * J.isle, -560]; if (m.sea) return [LAND + m.sea[0], u.uSea.value, m.sea[1]]; if (m.ll) { const [x, z] = view(m.ll[0], m.ll[1]), [h] = real(x, z); return [LAND + x, (h + (m.up ?? 2)) * u.uTall.value, z - (z < -MID ? J.open : 0) + PULL * (1 - J.pull) * apart(z)] } if (m.was) return J.cut < .97 || J.drop < .3 ? [LAND - 9000, 0, 0] : [LAND + CUT - 1, m.was[1], -615.5 + .5155 * PULL * (1 - J.pull) + m.was[0]]; if (m.cut) return J.cut < .97 || m.after && J[m.after] < .3 ? [LAND - 9000, 0, 0] : [LAND + CUT - 1, m.cut[1], m.cut[2] ? -MID - J.open * .5 + m.cut[0] * J.open / 460 : m.cut[0] - (m.cut[0] < -MID ? J.open : 0) + PULL * (1 - J.pull) * apart(m.cut[0])]; return [LAND + m.g[0], m.g[1], m.g[2]] },
    solid: () => false,
    onStep() { set(0); camera.near = .07; camera.far = 7000; camera.updateProjectionMatrix() },
    frame(v, time, dt, cam) {
      const t = v.go; set(t); bake(); shake = calm ? 0 : .012 * sm(.068, .085, t) * (1 - sm(.12, .14, t)); const near = Math.max(.07, Math.min(5, (cam.position.y - 12) * .05)); if (Math.abs(cam.near - near) > near * .02) { cam.near = near; cam.updateProjectionMatrix() } if (shake) { cam.position.y += shake * (Math.sin(time * 47) + .6 * Math.sin(time * 71 + 1)); cam.position.x += shake * .5 * Math.sin(time * 59) }
      dome.position.set(cam.position.x - LAND, cam.position.y, cam.position.z)
      const list = [], dust = sm(.07, .10, t) * (1 - sm(.13, .16, t)), fire = sm(.60, .64, t) * (1 - sm(.77, .81, t)), steam = sm(.975, .995, t), [vx, vz] = view(36.447, -.914), top = real(vx, vz)[0] * u.uTall.value
      for (const p of seeds.slice(0, small ? 40 : 80)) {
        const k = (p.k + time * .035) % 1
        if (steam > .01) list.push({ x: 95 + (p.a - .5) * 16 * k + k * k * 60, y: SEA + 24 + k * 60, z: -560 + (p.b - .5) * 14 * k, size: 7 + k * 34, kind: p.kind, spin: p.a * 6 + k, alpha: steam * Math.min(1, k * 9) * (1 - k) ** 1.1 * .75, glow: Math.max(0, .5 - k * 9) })
        else if (p.i % 2 && fire > .01) list.push({ x: vx + (p.a - .5) * 14 * k + k * k * 50, y: top + k * 62, z: vz + (p.b - .5) * 14 * k, size: 7 + k * 32, kind: p.kind, spin: p.a * 6 + k, alpha: fire * Math.min(1, k * 9) * (1 - k) ** 1.1 * .8, glow: Math.max(0, .5 - k * 9) })
        else if (dust > .01 && p.i % 6 === 0) { const x = (p.a * 2 - 1) * 60, r = 8 + 34 * (1 - Math.exp(-((x - 3) ** 2) / 950)); list.push({ x, y: -3 - 40 * J.drop * p.b + k * 7, z: -r - 4 - p.b * 26, size: 4 + k * 12, kind: p.kind, spin: p.a * 6 + k, alpha: dust * Math.min(1, k * 5) * (1 - k) * .42, glow: 0 }) }
      }
      puffs.m.material.uniforms.uTint.value.setRGB(...(steam > .01 || fire > .3 ? [1.05, 1.03, 1.02] : [1.02, .84, .66])); puffs.set(list, { position: { x: cam.position.x - LAND, y: cam.position.y, z: cam.position.z } })
    },
  }
}

// Where we stand and look: [moment, x, y, z, turn (plus: to the left), tilt (plus: down)]
// where the volcano, the lake and the island lie, seen from the place where we stand
const NORTH = -Math.PI / 2, OUT_ = CUT - 1080, LON = -.215, LAKE = -.56, ISLE = -.165
export const walk = (line) => { const way = line([ // moment, where we stand (x, height, z), where we look (turn: plus is left, tilt: plus is down), lens (small is closer)
  [0, 0, .50, 3.5, .10, -.035, 1], [.045, 0, .52, 2.6, .04, -.02, 1], [.08, 0, 1.0, -1.6, 0, .15, .94], [.115, 0, 1.45, -4.4, .02, .27, .90], [.135, 0, 1.6, -4.6, .02, .26, .92],
  // up and to the south, to look north at the open side of the land
  [.165, -150, 85, -40, -.55, .20, 1], [.215, OUT_, 250, -610, NORTH, .30, 1.05], [.34, OUT_, 245, -610, NORTH, .31, 1.03], [.43, OUT_, 240, -610, NORTH, .285, 1.05], [.545, OUT_, 230, -610, NORTH, .265, 1.10], [.60, OUT_ + 150, 170, -540, NORTH - .05, .235, .62], [.65, OUT_ + 160, 168, -540, NORTH - .05, .235, .60],
  // back to the edge, the ground is closed again
  [.69, -120, 48, -20, -.75, .12, .90], [.715, 0, .97, -6.3, LON, .045, .60], [.735, 0, .95, -6.4, LON, .045, .56], [.76, 0, .95, -6.6, LAKE, .045, .50], [.785, 0, .95, -6.6, LAKE, .045, .52], [.815, 0, .95, -6.6, .10, .13, 1], [.85, 0, 1.2, -6.6, .08, .12, 1],
  [.885, -330, 110, -210, -.86, .22, 1], [.922, OUT_ + 200, 105, -690, NORTH, .225, .68], [.948, OUT_ + 235, 96, -826, NORTH, .215, .62], [.975, -170, 55, -170, -.55, .10, .90], [1, 0, SEA + 2.4, -52, ISLE, -.03, .62],
]), SOFT = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1], SUM = SOFT.reduce((n, k) => n + 1 - k * k * .9, 0) // the mean of nine near moments: no corner is left in the movement
  return (t) => { const q = Math.min(.012, t * .5, (1 - t) * .5), [x, y, z, turn, tilt, far] = SOFT.reduce((o, k) => { const v = way(t + k * q), n = (1 - k * k * .9) / SUM; return o.map((c, i) => c + v[i] * n) }, [0, 0, 0, 0, 0, 0]); const mid = (1 - pulled(t)) * PULL * .5 * Math.min(1, Math.max(0, x / OUT_)); return { at: [LAND + x, y, z + mid], turn, tilt, far } } }
