import { mix, rnd } from './kit.js'
import { EARTH, END, FAR, OUTDOORS, WAVES, outside, wood } from './earth.js'
import { puffMaker } from '../scenery.js'

const pics = new WeakMap(), granitePic = (kit, R) => { if (!pics.has(kit.renderer)) pics.set(kit.renderer, R.pic('granite')); return pics.get(kit.renderer) }

// A real landscape that is cut open at the front, so that we can look below the ground. Its land may rise, sink and change shape while the story goes on.
// land: GLSL for the height of the ground at q (x, z). paint: GLSL that colours a point: it may change c (colour), b (roughness of the face), glow, ao and gloss.
// vars: numbers that the story moves. sea: GLSL for the height of the water, if there is any. hills: GLSL, 0 where no hills may stand behind. make: puts trees and moving things on it and gives back what happens in every picture.
const HELP = `${EARTH}
  uniform sampler2D uGrain; varying vec3 vP, vN; varying float vTop;
  vec2 GX, GY; float px;
  // a photograph of real rock: q the place, f how small, k which one (0 dark, 1 sand, 2 grey, 3 red beds, 4 stones, 5 soil, 6 grass, 7 moss)
  vec3 scan(vec2 q, float f, float k, inout vec2 b){ float j = 2.; vec3 g = vec3(.61,.53,.26); if (k<.5) { j = 13.; g = vec3(1.12,1.17,1.25); } else if (k<1.5) { j = 11.; g = vec3(.95,1.04,1.18); } else if (k<2.5) { j = 0.; g = vec3(.76,.80,.86); } else if (k<3.5) { j = 14.; g = vec3(1.55,1.50,1.35); } else if (k<4.5) { j = 4.; g = vec3(.55,.42,.32); } else if (k<5.5) { j = 10.; g = vec3(1.15,.99,1.05); }
    vec3 c = textureGrad(uRock,vec3(q*f,j),GX*f,GY*f).rgb, t = textureGrad(uBump,vec3(q*f,j),GX*f,GY*f).rgb; b = (t.rg-.502)*2.; return c*c*g*(.62+.62*smoothstep(.05,.8,t.b)); }
  // the photograph of a real granite; dark: the same crystals in the colours of gabbro
  uniform sampler2D uPic; vec3 granite(vec2 q){ vec3 s = textureGrad(uPic,q*.21+fract(cell(q*.42+.31).z*vec2(17.3,9.7)),GX*.21,GY*.21).rgb; return mix(vec3(dot(s,vec3(.3,.5,.2))),s,.95)*vec3(.50,.36,.36); } vec3 gabbro(vec2 q){ vec3 s = textureGrad(uPic,q*.21+fract(cell(q*.42+.17).z*vec2(17.3,9.7)),GX*.21,GY*.21).rgb; float l = dot(s,vec3(.3,.5,.2)); return mix(vec3(.018,.028,.024),vec3(.24,.25,.25),smoothstep(.16,.62,l)); }
  // beds, one on the other, for the ground that is not the subject of the story. Each has its own photograph and thin lines inside it
  vec3 beds(vec2 q, float y, inout vec2 b){ y += (fbm(q*.05)-.5)*.9; vec3 c = y>1.4 ? scan(q,.16,1.,b)*vec3(1.05,.72,.40) : y>-.4 ? scan(q,.15,3.,b)*vec3(1.35,.92,.70) : y>-3. ? scan(q,.15,2.,b)*vec3(.95,.86,.74) : y>-5.4 ? scan(q,.17,2.,b)*vec3(.66,.52,.42) : scan(q,.16,0.,b)*vec3(2.6,2.3,2.4);
    float thin = fract(y*2.3+fbm(q*.11)*1.6); c *= 1.-.20*smoothstep(.16,.0,min(thin,1.-thin)); float line = smoothstep(.10,.01,min(min(abs(y-1.4),abs(y+.4)),min(abs(y+3.),abs(y+5.4)))); return c*(1.-.6*line)*(.62+.5*(fbm(q*.13+.4)-.3)); }
  vec3 meadow(vec2 q, float f, out vec2 b){ vec3 c = textureGrad(uRock,vec3(q*f,2.),GX*f,GY*f).rgb, t = textureGrad(uBump,vec3(q*f,2.),GX*f,GY*f).rgb; b = (t.rg-.502)*2.; return c*c*(.60+.62*t.b); }
  // a thin coat of soil with grass on it, seen from the side
  void soil(vec2 q, float over, inout vec3 c, inout vec2 b){ if (over<-.9) return; vec2 b2; float s = smoothstep(-.60,-.44,over+.24*(fbm(q*.3)-.5)); vec3 so = scan(q,.3,5.,b2); c = mix(c, so*vec3(.72,.50,.36), s); b = mix(b,b2,s); float t = smoothstep(-.14,-.05,over+.26*(texture2D(uNoise,vec2(q.x*1.4,.3)).r-.5)); vec3 g = meadow(q,.6,b2); c = mix(c, g*vec3(.34,.52,.16), t); }
  vec3 grass(vec2 q, inout vec2 b){ float n0 = fbm(q*.03)-.5, n1 = fbm(q*.15)-.5; vec3 c = meadow(q,.24,b)*vec3(.34,.50,.16)*(.70+.9*(n0+.5)); return mix(c,vec3(.032,.070,.015)*(.7+.9*(n1+.5)),smoothstep(-.02,.14,n0)*.55); }
  // molten rock: the bright melt flows in swirls, and where it is cooler a dark skin swims on it and breaks
  vec3 ember(float t){ t = clamp(t,0.,1.); vec3 c = mix(vec3(.030,.006,.004),vec3(.62,.030,.003),smoothstep(.10,.40,t)); c = mix(c,vec3(1.75,.25,.012),smoothstep(.38,.66,t)); return mix(c,vec3(3.4,1.35,.17),smoothstep(.66,1.,t)); }
  vec3 fire(vec2 q, vec2 way, float hot){ vec2 w = (texture2D(uNoise,q*.030+vec2(.47,.31)+uTime*.003).rg-.5)*1.5; float m = melt((q+w)*.034+vec2(.47,.61),way*.6,0.), f = melt((q-w*.5)*.10+3.,way,0.), g = texture2D(uNoise,q*.31-way*uTime*.05+w*.4).r; float t = hot*(m*.74+f*.13+(g-.5)*.06-.03); float vein = smoothstep(.09,.0,abs(f-.56)), skin = smoothstep(.50,.32,m*.8+f*.2); return mix(ember(t),ember(.24+.30*vein+.05*g),skin*.70)*(.92+.14*g); }`
const SPOT = `attribute vec4 a; varying vec3 vP, vN; varying float vTop;`

export async function buildBlock(kit, R, X, { L = -14, RT = 14, BACK = -8, FRONT = 6, LOW = -8.5, fine = 1, vars = {}, land, more = '', paint, sea, hills = '1.', water = [.006, .085, .105], sun = [-.38, .62, .68], make, where, low = -.12, light = [3.4, 0xfff0d8, .55] }) {
  const { THREE, uniforms, small, smoke } = kit, [out, pic] = await Promise.all([outside(kit, R, X, { sun, far: 200, mist: 40 }), granitePic(kit, R)]), { group, V, SUN } = out, u = { ...out.u, uPic: { value: pic } }; for (const [k, v] of Object.entries(vars)) u[k] = { value: v }
  const VARS = Object.keys(vars).map((k) => `uniform float ${k};`).join(' '), LAND = `${VARS}\n${FAR}\n${more}\nfloat near(vec2 q){ ${land} }\nfloat land(vec2 q){ float h = near(q), f = far(q); return f>0. ? h+f*clamp(${hills},0.,1.) : h; }\n${sea ? `float sea(vec2 q){ ${sea} }` : ''}`
  // every corner carries: x, z, 1 at the ground or 0 at the foot, 1 on the ground's face. The net is fine in the middle and wide outside
  const P = [], A = [], N = [], I = [], q = (small ? .6 : 1) * fine, k = (n) => Math.max(1, Math.round(n * q)), cx = (L + RT) / 2, hw = (RT - L) / 2, gx = (i) => { const a = i * 2 - 1; return cx + hw * 1.25 * a + (66 - hw * 1.25) * a ** 7 }, gz = (j) => FRONT - 16 * j - 84 * j ** 4
  const sheet = (nx, ny, f, n) => { const o = P.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, z, up, top] = f(i / nx, j / ny); P.push(x, 0, z); A.push(x, z, up, top); N.push(...n) } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, a + 1, b + 1, b) } }
  sheet(k(270), k(150), (i, j) => [gx(i), gz(j), 1, 1], [0, 1, 0]); sheet(k(270), 1, (i, j) => [gx(i), FRONT, 1 - j, 0], [0, 0, 1])
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); geo.setIndex(I)
  const block = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: `precision highp float; uniform sampler2D uNoise; uniform float uTime; ${SPOT} ${LAND} void main(){ vec2 q = a.xy; float h = land(q); vP = vec3(q.x, mix(${(LOW - 26).toFixed(2)}, h, a.z), q.y); vTop = a.w; vN = normal; if (a.w>.5) { float e = mix(.07,.5,smoothstep(8.,30.,-q.y)); vN = normalize(vec3(land(q-vec2(e,0.))-land(q+vec2(e,0.)), 2.*e, land(q-vec2(0.,e))-land(q+vec2(0.,e)))); } gl_Position = projectionMatrix*modelViewMatrix*vec4(vP,1.); }`,
    fragmentShader: `${HELP} ${LAND} ${OUTDOORS} void main(){ ${out.CAM} vec3 p = vP, N = normalize(vN), T = vec3(1.,0.,0.), B = vec3(0.,1.,0.); bool top = vTop>.5, front = !top; vec2 q = p.xy; if (top) { q = p.xz; B = vec3(0.,0.,1.); }
      GX = dFdx(q); GY = dFdy(q); px = fwidth(q.x)+fwidth(q.y); float over = p.y-land(p.xz), ao = 1., gloss = 0.; vec2 b = vec2(0.), b2; vec3 c = vec3(.3), glow = vec3(0.);
      ${paint}
      if (top) { float away = smoothstep(-9.,-17.,p.z)*step(.01,far(p.xz)*clamp(${hills.replace(/\bq\b/g, 'p.xz')},0.,1.)); if (away>.01) { vec2 b9 = vec2(0.); float a9 = 1.; vec3 o9 = outdoors(p,N,b9,a9); c = mix(c,o9,away); b = mix(b,b9,away); } }
      vec3 n = top?normalize(N+vec3(b.x,0.,-b.y)*1.05):normalize(N+T*b.x*1.15+B*b.y*1.15), v = normalize(cam-p); vec3 o = light(c,n,ao)+glow+vec3(1.,.95,.85)*gloss*pow(max(dot(n,normalize(v+uSun)),0.),40.); gl_FragColor = vec4(top?hazy(o,p,cam):o,1.);${END}}` })); block.frustumCulled = false; group.add(block)
  if (sea) { // clear water: its top moves softly, and through its cut side the bottom can be seen
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...u, uWater: { value: V(...water) } }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `precision highp float; uniform sampler2D uNoise; uniform float uTime; ${SPOT} varying float vD; ${LAND} void main(){ vec2 q = a.xy; float h = land(q), s = sea(q); vD = s-h; vP = vec3(q.x, mix(min(h,s), s, a.z), q.y); vTop = a.w; vN = normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(vP+vec3(0.,0.,a.w>.5?0.:.004),1.); }`,
      fragmentShader: `${EARTH} varying vec3 vP, vN; varying float vTop, vD; uniform vec3 uWater; ${WAVES} void main(){ if (vD<.004) discard; ${out.CAM} vec3 v = normalize(cam-vP); if (vTop>.5) { float dist = length(cam-vP); vec3 n = wave(vP.xz,dist); float f = .02+.85*pow(1.-max(dot(n,v),0.),5.); vec3 deep = mix(uWater*2.8+vec3(0.,.06,.05),uWater,smoothstep(0.,3.,vD)); float al = max(1.-exp(-vD/max(v.y,.25)/.9),f); vec3 r = heaven(reflect(-v,n)*vec3(1.,0.,1.)+vec3(0.,abs(reflect(-v,n).y),0.)); float fo = smoothstep(.16,.0,vD-.08*sin(uTime*.9+fbm(vP.xz*.2)*14.))*smoothstep(.36,.62,texture2D(uNoise,vP.xz*.55+uTime*.02).r+.12); vec3 o = mix(deep*(1.2+.9*n.y),r,clamp(f/al,0.,1.)*.85)+pow(max(dot(n,normalize(v+uSun)),0.),220.)*2.4; o = mix(o,vec3(.95,.98,1.),fo); gl_FragColor = vec4(hazy(o,vP,cam),max(al,fo*.9)); }
        else { float d = smoothstep(.2,-4.5,vP.y), ray = texture2D(uNoise,vec2(vP.x*.09+vP.y*.06+uTime*.008,.2)).r; gl_FragColor = vec4(mix(vec3(.030,.33,.34),uWater*1.3,d)*(.8+.7*ray*(1.-d)), .62); }${END}}` })); m.frustumCulled = false; m.renderOrder = 4; group.add(m) }
  // trees that can grow, sink or be washed away: at(i) gives [x, y, z, size, lean]. They are pictures of real trees. New ones: ask in make with await forest(...)
  const forest = async (count, { kinds = ['broad', 'tall', 'broad', 'fir'], big = 2.3 } = {}) => {
    const list = Array.from({ length: count }, (_, i) => { const w = .75 + .45 * rnd(i, 6); return { x: 0, y: -99, z: 0, s: .001, kind: kinds[i % kinds.length], tint: [.60 * w, .80 * w, .36 * w] } }), w = await wood(kit, out, list), a = w.m.geometry.attributes.a, b = w.m.geometry.attributes.b
    return { m: w.m, set(at) { for (let i = 0; i < count; i++) { const v = at(i); if (!v || v[3] < .01) { a.array[i * 4 + 3] = 0; a.array[i * 4 + 1] = -99; continue } a.array.set([v[0], v[1] - .04, v[2], v[3] * big], i * 4); b.array[i * 4 + 3] = v[4] ?? 0 } a.needsUpdate = b.needsUpdate = true } }
  }
  const puffs = puffMaker({ scene: group, uniforms, smoke })(90, 8), eye = { position: V(0, 0, 0) }, atoms = R.atoms(group, small ? 420 : 800, 260), put = R.arrows(group, 10)
  const self = { group, u, out, forest, put, atoms, V, L, RT, BACK, FRONT, LOW, small }
  const each = await make(self); R.hideArrows(put, 10)
  return { box: group, sky: false, sun: SUN, light, low, where: where ? (m) => { const d = where(m); return [X + d[0], d[1], d[2]] } : (m) => [X + m.d[0], m.d[1], m.d[2] ?? FRONT + .05],
    enter() { R.hideArrows(put, 10) },
    frame(t, time, dt, cam) { const S = []; atoms.begin(); each(t, time, dt, S); atoms.end(); eye.position.set(cam.position.x - X, cam.position.y, cam.position.z); puffs.set(S, eye) } }
}
