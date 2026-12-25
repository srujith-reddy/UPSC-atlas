import { mix, rnd, soft } from '../kit.js'
import { NOISE_GLSL } from '../../stage.js'
import { puffMaker, trees } from '../../scenery.js'
import { stones } from '../../plates/stones.js'

// A block of the Earth with one corner cut out, so that we look into it from two sides. Two stories happen in it:
// 'grow': magma that cools slowly below and fast on top. 'vein': hot water that carries metals into a crack.
const L = -14, RT = 14, BACK = -9, FRONT = 6, CX = 3, CZ = -1.5, FLOOR = -8.4, LOW = -10
const land = (x, z) => 3.9 + .75 * Math.sin(x * .22 + 1) * Math.cos(z * .2) + .38 * Math.sin(x * .5 + z * .4) + .20 * Math.sin(z * .9 - x * .3)
const lobe = (x, z) => 1.55 * soft(x, 5.2, 7.8) * (1 - soft(x, 11.6, 13.7)) * soft(z, -7.2, -3.4) * (1 + .16 * Math.sin(x * 1.7 + z * .8) + .12 * Math.sin(z * 2.1 - x * .6))
const LAND = `float land(vec2 q){ return 3.9+.75*sin(q.x*.22+1.)*cos(q.y*.2)+.38*sin(q.x*.5+q.y*.4)+.20*sin(q.y*.9-q.x*.3); }
float lobe(vec2 q){ return 1.55*smoothstep(5.2,7.8,q.x)*(1.-smoothstep(11.6,13.7,q.x))*smoothstep(-7.2,-3.4,q.y)*(1.+.16*sin(q.x*1.7+q.y*.8)+.12*sin(q.y*2.1-q.x*.6)); }`
const mid = (y) => -5.0 + .62 * Math.sin(y * .50 + .6) + .24 * Math.sin(y * 1.2 + 2), wide = (y) => .50 + .15 * Math.sin(y * .7 + 1.2) + .10 * soft(y, -2, 2)

export async function buildEarth(kit, R, X, kind) {
  const { THREE, scene, uniforms, small, smoke } = kit, V = R.V, grow = kind === 'grow', group = new THREE.Group(); group.position.x = X; group.visible = false; scene.add(group)
  const [{ rock, bump }, pic, when] = await Promise.all([stones(kit), grow ? R.pic('granite') : null, grow ? R.pic('grow', { color: false }) : null])
  const SUN = V(.34, .66, .67).normalize(), u = { ...uniforms, uRock: { value: rock }, uBump: { value: bump }, uSun: { value: SUN }, uSlow: { value: 0 }, uFast: { value: 0 }, uFill: { value: 0 }, uWet: { value: 0 }, uRise: { value: 0 }, uShine: { value: 0 } }; if (grow) { u.tPic = { value: pic }; u.tGrow = { value: when } }
  // ---- the shape: ground, walls, floor
  const P = [], N = [], I = [], top = (x, z) => land(x, z) + (grow ? lobe(x, z) : 0)
  const sheet = (nx, ny, f, n) => { const o = P.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = f(i / nx, j / ny); P.push(...p); N.push(...(typeof n === 'function' ? n(p) : n)) } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1) } }
  const up = ([x, , z]) => { const e = .06, a = (top(x - e, z) - top(x + e, z)) / (2 * e), b = (top(x, z - e) - top(x, z + e)) / (2 * e), l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l] }, q = small ? .6 : 1, k = (n) => Math.round(n * q)
  sheet(k(150), k(44), (i, j) => { const x = mix(L, RT, i), z = mix(BACK, CZ, j); return [x, top(x, z), z] }, up); sheet(k(64), k(44), (i, j) => { const x = mix(CX, RT, i), z = mix(CZ, FRONT, j); return [x, top(x, z), z] }, up)
  const wall = (n, a, b, nx, nz, low) => sheet(k(n), 1, (i, j) => { const x = mix(a[0], b[0], i), z = mix(a[1], b[1], i); return [x, j ? low : top(x, z), z] }, [nx, 0, nz])
  wall(90, [L, CZ], [CX, CZ], 0, 1, FLOOR); wall(50, [CX, CZ], [CX, FRONT], -1, 0, FLOOR); wall(64, [CX, FRONT], [RT, FRONT], 0, 1, LOW); wall(40, [L, BACK], [L, CZ], -1, 0, LOW); wall(60, [RT, BACK], [RT, FRONT], 1, 0, LOW); wall(90, [L, BACK], [RT, BACK], 0, -1, LOW)
  sheet(1, 1, (i, j) => [mix(L, CX, i), FLOOR, mix(CZ, FRONT, j)], [0, 1, 0]); sheet(1, 1, (i, j) => [mix(L, CX, i), mix(FLOOR, LOW, j), FRONT], [0, 0, 1]); sheet(1, 1, (i, j) => [L, mix(FLOOR, LOW, j), mix(CZ, FRONT, i)], [-1, 0, 0])
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setIndex(I)

  const COMMON = `${NOISE_GLSL}\nuniform highp sampler2DArray uRock, uBump; uniform sampler2D uGrain; uniform vec3 uSun; varying vec3 vP, vN; ${LAND}
    float fbm(vec2 p){ return texture2D(uNoise,p).r*.6+texture2D(uNoise,p*2.7+.3).g*.28+texture2D(uNoise,p*6.1+.7).b*.12; }
    vec2 GX, GY; // how fast the place on the wall changes from point to point: with it a picture can be read only where it is needed
    vec3 scan(vec2 q, float f, float k, inout vec2 b){ vec3 c = textureGrad(uRock,vec3(q,k),GX*f,GY*f).rgb, t = textureGrad(uBump,vec3(q,k),GX*f,GY*f).rgb; b = (t.rg-.502)*2.; return c*c*(.62+.62*smoothstep(.05,.8,t.b)); }
    // the beds of the rock, one on the other, gently bent. Only the bed that is seen is painted
    vec3 beds(vec3 p, vec2 q, inout vec2 b){ float y = p.y-.46*sin(p.x*.25+p.z*.32)-.24*sin(p.x*.62-p.z*.21)-(fbm(q*.05)-.5); vec3 c;
      if (y>2.15) c = scan(q*.16,.16,1.,b)*vec3(1.75,1.16,.52); else if (y>.95) c = scan(q*.15,.15,2.,b)*vec3(1.55,1.42,1.18); else if (y>-1.25) c = scan(q*.15,.15,3.,b)*vec3(1.9,1.05,.72); else if (y>-3.7) c = scan(q*.17,.17,4.,b)*vec3(1.75,1.55,1.40); else if (y>-6.1) c = scan(q*.14,.14,2.,b)*vec3(.62,.68,.98); else c = scan(q*.15,.15,5.,b)*vec3(1.75,.80,.66);
      float line = smoothstep(.10,.01,min(min(min(abs(y-2.15),abs(y-.95)),min(abs(y+1.25),abs(y+3.7))),abs(y+6.1))); c = mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.22); return c*(1.-.6*line)*.60; }
    vec3 light(vec3 c, vec3 n, float ao){ float l = max(dot(n,uSun),0.); return c*(vec3(1.,.93,.80)*l*2.7*ao+vec3(.40,.54,.90)*(.34+.26*n.y)*ao+vec3(.24,.15,.10)*.55); }`
  const FRAME = `vec3 p = vP, N = normalize(vN), T = vec3(1.,0.,0.), B = vec3(0.,1.,0.); vec2 q = p.xy; bool ground = N.y>.3 && p.y>-6., flo = N.y>.3 && !ground; if (abs(N.x)>.5) { q = vec2(p.z+${(CX - CZ).toFixed(1)},p.y); T = vec3(0.,0.,1.); } if (N.y>.3) { q = p.xz; B = vec3(0.,0.,1.); }
    GX = dFdx(q); GY = dFdy(q); float g0 = land(p.xz), over = p.y-g0, px = fwidth(q.x)+fwidth(q.y); vec2 b, b2; vec3 glowc = vec3(0.); vec3 c; float ao = 1.;
    if (!ground) { c = beds(p,q,b); ao *= flo ? smoothstep(-2.,3.,min(${CX.toFixed(1)}-p.x, p.z-(${CZ.toFixed(1)}))*1.4) *.5+.5 : 1.; if (!flo && p.x<${(CX + .01).toFixed(2)} && p.z>${(CZ - .01).toFixed(2)}) { float corner = max(${CX.toFixed(1)}-p.x, p.z-(${CZ.toFixed(1)})); ao *= .55+.45*smoothstep(0.,2.4,corner); ao *= .6+.4*smoothstep(0.,2.2,p.y-(${FLOOR.toFixed(1)})); }
      if (over>-.85) { float soil = smoothstep(-.62,-.50,over+.18*(fbm(q*.3)-.5)); vec3 so = scan(q*.3,.3,5.,b2); c = mix(c, so*vec3(.50,.29,.19), soil); b = mix(b,b2,soil); float turf = smoothstep(-.20,-.13,over+.22*(texture2D(uNoise,vec2(q.x*.9,.3)).r-.5)); vec3 tu = scan(q*.4,.4,6.,b2); c = mix(c, tu*vec3(.7,1.2,.36), turf); } }
    else { vec3 a = scan(q*.11,.11,6.,b), m = scan(q*.10+.4,.10,7.,b2); float k = smoothstep(.40,.62,fbm(q*.035)); c = mix(a*vec3(.62,1.15,.34), m*vec3(.62,.80,.32), k*.75); b = mix(b,b2,k*.7); c *= .75+.7*fbm(q*.09+.3); }`
  const END = `vec3 n = normalize(N+T*b.x*1.05+B*b.y*1.05); vec3 o = light(c,n,ao)+glowc; gl_FragColor = vec4(o,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`
  const GROW = `uniform sampler2D tPic, tGrow; uniform float uSlow, uFast;
    vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
    vec3 cell(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(float(x),float(y)), o = h2(i+g); float d = length(g+o-f); if (d<a){ b = a; a = d; id = h2(i+g+7.).x; } else b = min(b,d); } return vec3(a,b-a,id); }
    vec3 fine(vec2 q){ vec3 v = cell(q*22.), w = cell(q*47.+3.); vec3 c = mix(vec3(.20,.105,.082), vec3(.33,.215,.17), v.z)*(.72+.5*w.z); c = mix(c, vec3(.42,.37,.33), step(.90,w.z)*.8); c = mix(c, vec3(.045,.035,.04), step(.93,v.z)*.9); return c*(.78+.22*smoothstep(0.,.12,v.y)); }
    void main(){ ${FRAME}
      vec3 e = (p-vec3(-1.8,-3.5,-1.5))/vec3(6.0,3.5,5.6); float n0 = fbm(q*.05)-.5, r = (length(e)-1.)*3.6+n0*1.5+(texture2D(uNoise,q*.31).g-.5)*.22; float m = melt(q*.085, vec2(.03,.05), 0.), be = px*.8; float hot0 = clamp(.10+m*.80,0.,.93); vec3 lq = heat(hot0)*(.72+.5*m);
      if (!ground && !flo) {
        glowc += vec3(1.,.20,.025)*exp(-max(r,0.)*1.25)*(1.-uSlow)*.55*(.4+c); c *= 1.-.45*exp(-max(r,0.)*3.)*uSlow;
        // the way up, and the lava on the ground, cut through
        float pipe = abs(p.x-(8.6-(4.-p.y)*.30+.32*sin(p.y*.9))-(fbm(q*.12)-.5)*.9)-.30; vec3 fi = over>-.1 || pipe<.1 ? fine(q) : vec3(0.); float cold = smoothstep(.2,.85,uFast), pk = smoothstep(be,-be,pipe)*step(3.2,p.x)*smoothstep(.15,-.02,over);
        c = mix(c, mix(vec3(0.),fi,cold), pk); glowc = mix(glowc, lq*(1.-cold), pk); glowc += vec3(1.,.20,.025)*exp(-max(pipe,0.)*3.)*(1.-cold)*.25*step(3.2,p.x)*step(over,0.);
        float th = max(lobe(p.xz),.001), lk = smoothstep(-.03,.03,over)*step(.02,th); if (lk>0.) { float d = clamp(over/th,0.,1.), edge = min(1.-d, d+.30)*.62+.16*(fbm(q*.2)-.3), front = uFast*1.35-.10, on = smoothstep(edge-.03,edge+.03,front); vec3 rim = vec3(1.,.16,.015)*smoothstep(edge+.26,edge,front)*on; c = mix(c, fi*on, lk); glowc = mix(glowc, lq*(1.-on)+rim, lk); b *= 1.-lk; }
        // the big chamber: grains grow in it, out of the photograph of a real granite
        if (r<.6) { vec2 uv = vec2(q.x+1.8-2.4,(p.y+3.5)*1.5)*.0565+.5; vec3 s = texture2D(tPic,uv).rgb, w = texture2D(tGrow,uv).rgb; vec2 t = vec2(.0016,0.); vec2 slope = vec2(texture2D(tGrow,uv+t.xy).b-texture2D(tGrow,uv-t.xy).b, texture2D(tGrow,uv+t.yx).b-texture2D(tGrow,uv-t.yx).b); float k = uSlow*1.08-.03, age = k-w.b, on = smoothstep(-.012,.012,age), done = smoothstep(.93,1.05,uSlow); vec3 solid = mix(vec3(dot(s,vec3(.33))),s,1.10)*vec3(1.02,.74,.80)*.54; float warm = smoothstep(.30,0.,age)*(1.-done), rim = smoothstep(.022,0.,abs(age))*(1.-done), ck = smoothstep(be,-be,r);
          c = mix(c, solid*on, ck); b = mix(b, slope*2.2*on, ck); glowc = mix(glowc, heat(clamp(.10+m*.80-.12*uSlow,0.,.93))*(.72+.5*m)*(1.-on)+vec3(1.,.15,.012)*(warm*.42+rim*.8)*on, ck); c *= 1.-.6*smoothstep(.16,0.,abs(r))*done; }
      } else if (ground) { float th = lobe(p.xz), k = smoothstep(.05,.16,th+.10*(fbm(q*.25)-.5)); if (k>0.) { vec3 cr = scan(q*.16,.16,4.,b2)*vec3(1.15,.82,.70); float crack = smoothstep(.36,.12,texture2D(uNoise,q*.12+uTime*.0015).g+.25*(texture2D(uNoise,q*.33).r-.5)); float cool = clamp(uFast*1.6-.55*fbm(q*.08),0.,1.), hot = mix(1.,crack*.9,smoothstep(0.,.45,cool))*(1.-smoothstep(.45,1.,cool)); c = mix(c, mix(cr*.35,cr,smoothstep(.3,1.,cool))*(1.-hot), k); b = mix(b,b2*1.5,k); glowc += lq*hot*k; } else glowc += vec3(1.,.2,.02)*0.; }
      ${END} }`
  const VEIN = `uniform float uFill, uWet, uRise, uShine;
    float mid(float y){ return -5.+.62*sin(y*.50+.6)+.24*sin(y*1.2+2.); } float wid(float y){ return .50+.15*sin(y*.7+1.2)+.10*smoothstep(-2.,2.,y); }
    void main(){ ${FRAME}
      if (!ground) { float rough = (texture2D(uNoise,q*.33).r-.5)*.30+(texture2D(uNoise,q*1.1).g-.5)*.10, be = px*.8;
        float mg = -6.9+.42*sin(p.x*.35+p.z*.4)+(fbm(q*.05)-.5)*1.1-p.y; if (flo) mg = 1.; float m0 = melt(q*.085,vec2(.05,.02),0.); vec3 lq = heat(clamp(.08+m0*.78,0.,.9))*(.72+.5*m0); float mk = smoothstep(-be,be,mg); glowc += vec3(1.,.20,.025)*exp(-max(-mg,0.)*1.05)*.55*(.3+c); c *= 1.-mk; glowc = mix(glowc, lq*(flo?.55:1.), mk);
        if (!flo && p.x<3.02 && p.z>-1.52) { // the inner walls: rain sinks along two cracks, the big crack stands between them
          float way = smoothstep(-3.6,-6.0,p.y);
          for (int i=0;i<2;i++) { float at = i==0 ? -10.6+.4*sin(p.y*.7)+way*4.4 : (abs(N.x)>.5 ? 99. : .9+.35*sin(p.y*.8+2.)-way*4.6); float d = abs(p.x-at-rough)-.065; if (p.y>-6.35 && over<0.) { float run = clamp((g0-p.y)/(g0+6.3),0.,1.), k = smoothstep(run-.02,run+.02,uWet*1.06), hotd = smoothstep(-2.5,-6.,p.y); vec3 wat = mix(vec3(.02,.30,1.05),vec3(1.25,.34,.07),hotd)*(.7+.8*texture2D(uNoise,vec2(q.x*.5,p.y*.12+uTime*.06)).r); float ck = smoothstep(be+.02,-be,d); c *= 1.-.88*ck; glowc = mix(glowc, wat*k*.75, ck); glowc += wat*.13*k*exp(-max(d,0.)*6.); } }
          if (N.z>.5) { float w = wid(p.y)*smoothstep(-6.9,-5.4,p.y)*smoothstep(3.3,1.7,p.y), in_ = w-abs(p.x-mid(p.y)-rough); if (p.y>-6.6 && p.y<3.3) { float cool = smoothstep(-5.2,-.2,p.y), th = w*uFill*mix(.10,1.05,cool), upk = smoothstep(p.y-.5,p.y+.5,mix(-7.4,4.6,uRise)); vec3 hw = mix(vec3(1.35,.36,.06),vec3(.03,.40,1.0),cool), wat = hw*(.55+1.0*texture2D(uNoise,vec2(q.x*.5,p.y*.10-uTime*.08)).r);
            float qn = texture2D(uNoise,q*.8).g; vec3 quartz = mix(vec3(.50,.47,.42),vec3(.92,.90,.84),qn)*(.75+.5*texture2D(uGrain,q*.3).b); float vein = smoothstep(.50,.60,texture2D(uNoise,q*.42+.2).r*.72+.16+.10*sin(in_*16.+qn*5.)); vec3 gold = mix(vec3(.70,.33,.02),vec3(1.15,.68,.10),texture2D(uNoise,q*2.2).b); float inn = smoothstep(-be,be,in_), dep = smoothstep(th+.03,th-.03,in_)*step(.001,uFill), open = inn*(1.-dep);
            c = mix(c, mix(quartz,gold,vein*.95), inn*dep); vec3 dark = c*(.10+.16*smoothstep(.35,0.,in_))+vec3(.006,.004,.004); c = mix(c,dark,open); b = mix(b, (vec2(texture2D(uNoise,q*1.6).r,texture2D(uNoise,q*1.6+.4).g)-.5)*1.1, inn); glowc = mix(glowc, wat*upk*open + gold*vein*dep*(.12+uShine*.5*smoothstep(.55,.8,texture2D(uNoise,q*2.2+uTime*.02).r)), inn); glowc += hw*.35*upk*(1.-uFill)*exp(-max(-in_,0.)*3.)*(1.-inn); c *= 1.-.7*smoothstep(.10,0.,abs(in_))*step(-.10,in_); } }
        } }
      ${END} }`
  const block = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec3 vP, vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: COMMON + (grow ? GROW : VEIN) })); block.frustumCulled = false; group.add(block)

  // ---- trees and clouds
  const [tg, tm] = trees(uniforms), list = []; for (let i = 0; i < 2600 && list.length < (small ? 150 : 400); i++) { const x = mix(L + .5, RT - .5, rnd(i)), z = mix(BACK + .5, FRONT - .4, rnd(i, 1)); if ((x < CX + .5 && z > CZ - .5) || (grow && x > 4.2 && z > -7.6) || Math.sin(x * .9 + 1) * Math.cos(z * 1.1) < -.05) continue; list.push([x, z, .13 + .15 * rnd(i, 2), i]) }
  const wood = new THREE.InstancedMesh(tg, tm, list.length), m4 = new THREE.Matrix4(), col = new THREE.Color(); list.forEach(([x, z, s, i], n) => { m4.makeRotationY(i).scale(V(s, s * 1.25, s)).setPosition(x, land(x, z) + s * .15, z); wood.setMatrixAt(n, m4); wood.setColorAt(n, col.setRGB(.05 + .09 * rnd(i, 3), .17 + .11 * rnd(i, 4), .022)) }); wood.frustumCulled = false; group.add(wood)
  const puffs = puffMaker({ scene: group, uniforms, smoke })(90, 8), eye = { position: V(0, 0, 0) }
  const A = R.atoms(group, 240, 160), put = R.arrows(group, 6)
  return { box: group, group, sky: true, sun: SUN, light: [3.4, 0xfff0d8, .55], low: -.12, where: (m) => [X + m.d[0], m.d[1], m.d[2] ?? CZ + .05],
    frame(t, time, dt, cam) {
      const P = [], cloud = (n, y) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + time * .004, r = 25 + 9 * rnd(i, 20); P.push({ x: Math.cos(a) * r, y: y + 4 * rnd(i, 21), z: Math.sin(a) * r - 4, size: 11 + 8 * rnd(i, 22), kind: rnd(i, 23), spin: i, alpha: .55, glow: 0 }) } }; cloud(small ? 9 : 15, -17)
      A.begin()
      if (grow) {
        u.uFast.value = soft(t, .17, .36); u.uSlow.value = soft(t, .46, .92) ** 1.15; const hot = 1 - u.uFast.value
        for (let i = 0; i < 22; i++) { const k = (rnd(i, 6) + time * .06) % 1; P.push({ x: 8.6 + (rnd(i, 7) - .5) * 5 + k * 1.6, y: 5.0 + k * 5, z: -2 + 7 * rnd(i, 8), size: 1.2 + 3 * k, kind: rnd(i, 9), spin: i + k, alpha: .34 * (.25 + .75 * hot) * Math.min(1, k * 5) * (1 - k), glow: .35 * hot * (1 - k) ** 4 }) }
        const o = soft(t, .16, .20) * (1 - soft(t, .33, .38)), s = soft(t, .42, .48) * (1 - soft(t, .60, .66)); for (let i = 0; i < 3; i++) { const k = (time * .35 + i * .33) % 1, x = 7.6 + i * 2; put(i, [x, 6.5 + k * .8, 5.4], [x, 8.1 + k * .8, 5.4], o * Math.sin(k * 3.14) * 1.2, .42, [1, .70, .38]) }
        ;[[-8.0, -3.5, -9.4, -3.5], [-2.2, .7, -2.4, 1.7]].forEach(([a, b, c, d], i) => { const k = (time * .10 + i * .5) % 1; put(3 + i, [a + (c - a) * k * .4, b + (d - b) * k * .4, CZ + .3], [c + (c - a) * k * .4, d + (d - b) * k * .4, CZ + .3], s * Math.sin(k * 3.14) * 1.2, .42, [1, .70, .38]) })
      } else {
        u.uWet.value = soft(t, .10, .34); u.uRise.value = soft(t, .38, .56); u.uFill.value = soft(t, .60, .94) * .95; u.uShine.value = soft(t, .90, 1)
        const rain = soft(t, .06, .10) * (1 - soft(t, .34, .40)); for (let i = 0; i < 16; i++) P.push({ x: mix(-13, 9, rnd(i, 11)) + Math.sin(time * .1 + i) * .3, y: 10.6 + 1.6 * rnd(i, 12), z: -6 + 6 * rnd(i, 13), size: 5 + 3 * rnd(i, 14), kind: rnd(i, 15), spin: i, alpha: .60 * rain, glow: 0 }); if (rain > .02) for (let i = 0; i < 130; i++) { const k = (rnd(i) + time * (1.1 + .4 * rnd(i, 1))) % 1, x = mix(-13.5, 10, rnd(i, 2)), z = mix(-8, x < CX ? -1.8 : 5.5, rnd(i, 3)), g = land(x, z), y = mix(10, g, k); A.stick([x, y, z], [x + .05, y + .55, z], .014 * rain, [.55, .75, 1]) }
        const on = soft(t, .42, .50) * (1 - soft(t, .92, .98)), rise = mix(-7.4, 4.6, u.uRise.value); for (let i = 0; i < (small ? 80 : 150); i++) { const k = (rnd(i) + time * (.05 + .02 * rnd(i, 1))) % 1, y = -5.6 + k * 8.4; if (y > rise) continue; const open = 1 - u.uFill.value * soft(y, -5.2, -.2), a = (rnd(i, 2) * 2 - 1) * .74 * wide(y) * open; A.ball([mid(y) + a + .05 * Math.sin(time * 2 + i), y, CZ + .10], (.055 + .035 * rnd(i, 3)) * on * Math.min(1, k * 8) * (1 - soft(k, .82, 1)), i % 3 ? [1.0, .52, .05] : [.70, .72, .78], .08 * (1 - soft(y, -3, 0))) }
        const r = soft(t, .11, .16) * (1 - soft(t, .34, .40)), s = soft(t, .40, .46) * (1 - soft(t, .60, .66)), k = (time * .24) % 1; [[-11.7, 1], [2.0, 1]].forEach(([x], i) => put(i, [x, 2.6 - k * 1.4, CZ + .4], [x, .8 - k * 1.4, CZ + .4], r * Math.sin(k * 3.14) * 1.2, .42)); put(2, [-3.2, -3.8 + k * 1.6, CZ + .4], [-3.2, -2.0 + k * 1.6, CZ + .4], s * Math.sin(k * 3.14) * 1.2, .42)
      }
      A.end(); eye.position.set(cam.position.x - X, cam.position.y, cam.position.z); puffs.set(P, eye)
    } }
}
