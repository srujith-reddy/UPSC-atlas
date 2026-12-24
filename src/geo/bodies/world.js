import { CRYSTALS, GRAIN, puffMaker, random, smoothstep as sm, trees } from '../scenery.js'
import { NOISE_GLSL } from '../stage.js'

// A long block of layered rock, 36 wide and 16 deep, sliced open at z = cut. Six bodies of magma push into it, one by one.
// The rock is worked out for every point by the shader (strata() below): each body lifts, bends or cuts the layers as it grows,
// glows while hot, and turns to crystals as it cools. The same shapes are worked out in JS for the land on top.
// Values: g0–g5 growth and h0–h5 heat of batholith, dyke, sill, laccolith, lopolith, phacolith; cut; worn and bare: rain wears the land down.

const X = 18, Z = 8, BOT = -13
const FOLD = (x) => 1.05 * Math.cos((x - 14.1) * 1.27) * sm(10.4, 12, x) * sm(18.6, 17.2, x)
const lerp = (a, b, t) => a + (b - a) * t
const LAC = { x: 1.6, l: -3.4, r: 2.9, t: 1.75 }, SILL = { x: -6.4, l: -2.7, r: 3.7, t: .46 }

const ROCK = /* glsl */`
uniform highp sampler2DArray uRock; uniform float uG[6], uH[6], uCut, uBare; varying vec3 vAt; varying float vTop;
${CRYSTALS}
float grow(float g){ return clamp((g-.28)/.72, 0., 1.); }
// a sheet of magma pushed in at level l: up and dn are its thickness above and below. What lies above moves up, what lies below moves down
void push(inout float s, inout float sd, inout int who, int me, float l, float up, float dn, float fade){
  if (up+dn < .004) return; float a = s-(l+up), b = (l-dn)-s, d = max(a,b);
  if (d < sd) { sd = d; who = me; }
  if (a > 0.) s -= up*exp(-a/fade); else if (b > 0.) s += dn*exp(-b/fade); else s = l;
}
void pipe(inout float sd, inout int who, int me, vec3 p, float x, float l, float g){ // the way up for the magma
  if (g < .004) return; float w = .15+.05*sin(p.y*2.3+x), f = mix(${BOT.toFixed(1)}, l, smoothstep(0.,.3,g));
  float d = max(length(vec2(p.x-x-.14*sin(p.y*1.1+x), p.z))-w*min(1.,(f-p.y)*1.6+.2), p.y-f); if (d < sd) { sd = d; who = me; }
}
float strata(vec3 p, out float sd, out int who){
  sd = 9.; who = -1; float n = texture2D(uNoise, p.xy*.03+p.z*.021).r-.5, m = texture2D(uNoise, p.xy*.13+p.z*.09).r-.5;
  float s = p.y+.24*sin(p.x*.33+.8+p.z*.12)+n*.75+m*.12;
  s -= 1.05*cos((p.x-14.1)*1.27)*smoothstep(10.4,12.,p.x)*smoothstep(18.6,17.2,p.x);
  float g, r;
  g = grow(uG[4]); r = length(vec2(p.x-8.2, p.z*.8))/3.; float bowl = max(0.,1.-r*r); s += .75*g*bowl*exp(-abs(s+4.3)/2.6); push(s, sd, who, 4, -4.3, 0., 1.5*g*bowl, 5.);
  g = grow(uG[5]); float c = cos((p.x-14.1)*1.27)*smoothstep(10.8,12.,p.x)*smoothstep(18.4,17.4,p.x), zz = smoothstep(7.,3.,abs(p.z)); push(s, sd, who, 5, -3.3, .72*smoothstep(.15,1.,c)*g*zz, .5*smoothstep(.2,1.,-c)*g*zz, 4.);
  g = grow(uG[3]); r = length(vec2(p.x-${LAC.x}, p.z*.9))/(${LAC.r}*(.15+.85*smoothstep(0.,.45,g))+.001); push(s, sd, who, 3, ${LAC.l}, (.16*smoothstep(1.,.9,r)+${LAC.t}*smoothstep(.3,1.,g)*sqrt(max(0.,1.-r*r))*smoothstep(1.,.85,r))*step(.001,g), 0., 9.);
  g = grow(uG[2]); r = length(vec2(p.x-(${SILL.x}), p.z*.75))+m*.5; push(s, sd, who, 2, ${SILL.l}, ${SILL.t}*smoothstep(0.,.25,g)*smoothstep(${SILL.r}*g, ${SILL.r}*g-.55, r), 0., 30.);
  pipe(sd, who, 2, p, ${SILL.x}, ${SILL.l + .1}, uG[2]); pipe(sd, who, 3, p, ${LAC.x}, ${LAC.l + .1}, uG[3]); pipe(sd, who, 4, p, 8.2, -5.2, uG[4]); pipe(sd, who, 5, p, 14.1, -2.2, uG[5]);
  if (uG[1] > .003) { // dykes: walls of magma that follow a crack
    float tip = mix(${BOT.toFixed(1)}, -1.15, uG[1])+m*.6; float d = abs(p.x-(-13.2+.2*(p.y+5.)+.16*sin(p.y*1.25)+m*.25))-.3*min(1.,sqrt(max(0.,(tip-p.y)*.55))); d = max(d, p.y-tip); if (d < sd) { sd = d; who = 1; }
    float t2 = mix(${(BOT - 3).toFixed(1)}, -3.1, uG[1]); d = max(abs(p.x-(-15.6-.12*(p.y+5.)+.12*sin(p.y*1.7)))-.13*min(1.,sqrt(max(0.,(t2-p.y)*.5))), p.y-t2); if (d < sd) { sd = d; who = 1; }
  }
  if (uG[0] > .003) { // the batholith melts and breaks its way up
    float w = (p.x+3.2)/8.2, top = -6.9-4.6*w*w*w*w-1.6*pow(abs(p.z)/8.,4.)+n*2.2+m*.7-(1.-uG[0])*8.5; float d = (p.y-top)*.8; if (d < sd) { sd = d; who = 0; }
  }
  return s;
}
vec4 tile(vec2 q, float k){ return texture(uRock, vec3(q, k)); }`

const PAINT = (q) => /* glsl */`
  if (vAt.z > uCut+.001) discard;
  vec2 q = ${q}; float sd; int who; float s = strata(vAt, sd, who); float close = smoothstep(26.,5.,vViewPosition.z);
  float n1 = texture2D(uNoise, q*.21).r-.5, ss = s+n1*.10;
  vec3 col; float edge = 9.; { float at[6]; at[0]=-1.35; at[1]=-2.2; at[2]=-3.75; at[3]=-5.5; at[4]=-8.4; at[5]=-99.; float k = 1.; for (int i=0;i<5;i++) { edge = min(edge, abs(ss-at[i])); if (ss < at[i]) k = float(i)+2.; }
    vec2 lay = vec2(q.x, s)*vec2(.30,.34); col = tile(lay, k).rgb; if (close > .05) col *= mix(vec3(1.), .35+1.3*texture2D(uGrain, q*.9).bbb, close*.8);
    float bed = k < 1.5 ? 11. : k < 2.5 ? 8. : k < 3.5 ? 15. : 4.; col *= .84+.24*sin(s*bed+n1*1.5); }
  col *= .42+.58*smoothstep(0.,.07,edge);
  float deepHot = smoothstep(-9.,-13.,vAt.y+n1*2.);
  vec3 glowing = col*vec3(1.5,.2,.03)*deepHot;
  float body = smoothstep(.02,-.02,sd), hot = who < 0 ? 0. : uH[who];
  if (who >= 0 && sd < 1.6) {
    float bake = exp(-max(sd,0.)/.42); col *= 1.-.45*bake*(1.-hot*.5); glowing += col*vec3(5.,.75,.07)*bake*bake*hot*(1.-body);
  }
  if (body > .001) {
    // slow cooling makes big crystals (deep and thick bodies), quick cooling makes tiny ones (thin sheets)
    float cell = who==0 ? .21 : who==3 ? .13 : who==4 ? .12 : .055; vec3 cr = vec3(.5,.5,.3);
    float seen = smoothstep(200., 40., vViewPosition.z/cell); if (seen > .004) { vec2 wq = q+(texture2D(uNoise,q*1.3/cell*.12).rb-.5)*cell*.9; cr = crystals(wq, cell); vec3 c2 = crystals(wq+5., cell*.45); if (c2.x > .62) cr = vec3(c2.xy, min(cr.z,c2.z)); } float a = mix(.5, cr.x, seen), b = mix(.5, cr.y, seen);
    vec3 pale = a < .42 ? vec3(.62,.36,.27) : a < .72 ? vec3(.68,.64,.59) : a < .86 ? vec3(.40,.40,.43) : vec3(.035,.03,.035); pale = mix(vec3(.50,.37,.31), pale, seen);
    vec3 dark = a < .45 ? vec3(.10,.115,.12) : a < .75 ? vec3(.20,.21,.20) : vec3(.045,.05,.05); dark = mix(vec3(.115,.125,.125), dark, seen);
    vec3 stone = ((who==0||who==3) ? pale : dark)*(.72+.5*b)*mix(1.,smoothstep(0.,.05,cr.z)*.35+.65,seen)*mix(.5+texture2D(uGrain,q*.34).r, .85+.3*texture2D(uGrain,q*3.).g, seen)*(.72+.56*texture2D(uNoise,q*.33).b);
    float set = smoothstep(-.04,.04, (1.-hot)*1.08-(.12+.88*mix(texture2D(uNoise,q*.6).r,cr.y,seen))); // which crystals have already set
    vec3 inside = heat(melt(q*(who==0?.26:.5), vec2(.04,who==0?.13:.42), .34)+.12-.38*smoothstep(-.4,0.,sd)+.12*smoothstep(-1.5,-5.,sd)); float raft = who==0 ? smoothstep(.70,.76,texture2D(uNoise, vec2(q.x,q.y-uTime*.012*uH[0])*.17+3.).r)*smoothstep(-2.8,-.4,sd) : 0.;
    col = mix(col, mix(vec3(.02), stone, set), body); glowing = mix(glowing, inside*(1.-set)*(1.-.75*raft), body); col = mix(col, vec3(.13,.09,.09), body*raft*(1.-set*.5));
  }`

export async function buildBodies({ THREE, scene, renderer, sun, texture, uniforms, smoke, small, calm }) {
  const atlas = await texture('/geo/bodies/rock.webp')
  const ctx = Object.assign(document.createElement('canvas'), { width: 512, height: 4096 }).getContext('2d', { willReadFrequently: true })
  ctx.drawImage(atlas.image, 0, 0); atlas.dispose()
  const rock = new THREE.DataArrayTexture(new Uint8Array(ctx.getImageData(0, 0, 512, 4096).data.buffer), 512, 512, 8)
  Object.assign(rock, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true })
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 13, bottom: -19 }); sun.shadow.camera.updateProjectionMatrix()
  const G = [0, 0, 0, 0, 0, 0], HOT = [0, 0, 0, 0, 0, 0]
  const u = { uRock: { value: rock }, uG: { value: G }, uH: { value: HOT }, uCut: { value: Z }, uBare: { value: 0 } }

  const paint = (q, key, after) => {
    const m = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float top; varying vec3 vAt; varying float vTop;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vTop = top;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE_GLSL}\n${GRAIN}\n${ROCK}`)
        .replace('#include <map_fragment>', PAINT(q) + after + '\n diffuseColor.rgb = col; vec2 gu = q*1.15; float g0 = texture2D(uGrain,gu).b; vec2 slope = vec2(texture2D(uGrain,gu+dFdx(gu)).b-g0, texture2D(uGrain,gu+dFdy(gu)).b-g0);')
        .replace('#include <normal_fragment_maps>', 'normal = bumpy(normal, -vViewPosition, slope, (.05+.03*close)*(1.-.8*body));')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += glowing;')
    }
    m.customProgramCacheKey = () => 'bodies' + key
    return m
  }
  const soil = '\n float dep = vTop-vAt.y; float so = smoothstep(.34,.2,dep+n1*.35)*(1.-body)*(1.-uBare); col = mix(col, tile(q*.5,0.).rgb*1.2, so); col = mix(col, tile(q*.6,7.).rgb*.6, smoothstep(.10,.03,dep+n1*.1)*(1.-uBare)*(1.-body));'
  const turf = '\n float flat_ = smoothstep(.55,.86,normalize(cross(dFdx(vAt),dFdy(vAt))).y*sign(cross(dFdx(vAt),dFdy(vAt)).y)); float gr = smoothstep(-.12,.10,n1+flat_*.75-.42-uBare*.42)*(1.-body*.94); vec3 lawn = tile(q*.33,7.).rgb*(.55+.9*texture2D(uNoise,q*.05).r); lawn *= mix(vec3(1.),vec3(.45,.75,.5),smoothstep(.5,.62,texture2D(uNoise,q*.09).g)); col = mix(col, lawn*mix(1.,.3+1.4*texture2D(uGrain,q*.9).g,close), gr); glowing *= 1.-gr;'

  // ---- the land on top
  const nx = small ? 181 : 325, nz = small ? 61 : 121, P = nx * nz
  const base = new Float32Array(P), worn = new Float32Array(P), bare = new Float32Array(P), y = new Float32Array(P), xs = Float32Array.from({ length: nx }, (_, i) => -X + 2 * X * i / (nx - 1)), zs = Float32Array.from({ length: nz }, (_, j) => -Z + 2 * Z * j / (nz - 1))
  const wob = (x, z, f, p) => Math.sin(x * f + p) * Math.cos(z * f * 1.17 + p * 1.7) + .5 * Math.sin(x * f * 2.3 + z * f * 1.9 + p * 3) + .28 * Math.sin(x * f * 4.9 - z * f * 4.1 + p) + .16 * Math.cos(x * f * 9.1 + z * f * 8.3)
  const lacUp = (x, z, g) => { const k = Math.max(0, (g - .28) / .72); if (!k) return 0; const r = Math.hypot(x - LAC.x, z * .9) / (LAC.r * (.15 + .85 * sm(0, .45, k))); return LAC.t * sm(.3, 1, k) * Math.sqrt(Math.max(0, 1 - r * r)) * sm(1, .85, r) }
  const sillUp = (x, z, g) => { const k = Math.max(0, (g - .28) / .72); return SILL.t * sm(0, .25, k) * sm(SILL.r * k + .3, SILL.r * k - .9, Math.hypot(x - SILL.x, z * .75)) }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i], z = zs[j], k = j * nx + i, w = wob(x, z, .42, 1.3), f = wob(x, z, 1.5, 4)
    base[k] = .16 * w + .035 * f + .12 * sm(-3, -7, z)
    // hard rock stands up after the soft layers are gone
    const dyke = -1.5 + .12 * f - 1.6 * sm(.22, .62, Math.abs(x - (-13.2 + .2 * 3.4 + .16 * Math.sin(-1.9))))
    const mesa = SILL.l + SILL.t - .28 + .03 * f - 1.5 * sm(SILL.r - .8, SILL.r + .1, Math.hypot(x - SILL.x, z * .75) + .2 * w)
    const dome = LAC.l - .2 + lacUp(x, z, 1) + .12 * (lacUp(x, z, 1) > .3 ? 1 : 0)
    worn[k] = Math.max(-3.15 + .17 * w + .07 * f + .16 * FOLD(x), dyke, mesa, dome)
    const q = (x + 3.2) / 8.2; bare[k] = Math.max(-8.1 + .2 * w + .08 * f, -7.05 - 4.6 * q ** 4 - 1.6 * (Math.abs(z) / 8) ** 4 + .32 * w + .1 * f)
  }
  const land = new THREE.BufferGeometry(), pos = new Float32Array(P * 3), nor = new Float32Array(P * 3), ix = []
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; pos[k * 3] = xs[i]; pos[k * 3 + 2] = zs[j]; if (i < nx - 1 && j < nz - 1) ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1) }
  land.setAttribute('position', new THREE.BufferAttribute(pos, 3)); land.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); land.setAttribute('top', new THREE.BufferAttribute(new Float32Array(P), 1)); land.setIndex(ix)
  const ground = new THREE.Mesh(land, paint('vAt.xz', 'top', turf)); ground.receiveShadow = true; ground.frustumCulled = false
  scene.add(ground)

  // ---- the cut face and the ends: columns of points from the bottom up to the land
  const face = (n, put, normal, q) => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 6), t = new Float32Array(n * 2), m = new Float32Array(n * 6), id = []
    for (let i = 0; i < n; i++) { m.set([...normal, ...normal], i * 6); if (i) id.push(...(normal[0] - normal[2] > 0 ? [i * 2, i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1] : [i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1])) } // turned the right way round, or the light falls on the wrong side
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); g.setAttribute('top', new THREE.BufferAttribute(t, 1)); g.setIndex(id)
    const mesh = new THREE.Mesh(g, paint(q, q, soil)); mesh.receiveShadow = true; mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh)
    return () => { for (let i = 0; i < n; i++) { const [x, h, z] = put(i); p.set([x, BOT, z, x, h, z], i * 6); t[i * 2] = t[i * 2 + 1] = h } g.attributes.position.needsUpdate = g.attributes.top.needsUpdate = true }
  }
  const high = (x, z) => { const a = Math.min(nx - 1.001, Math.max(0, (x + X) / (2 * X) * (nx - 1))), b = Math.min(nz - 1.001, Math.max(0, (z + Z) / (2 * Z) * (nz - 1))), i = Math.floor(a), j = Math.floor(b), k = j * nx + i, s = a - i, t = b - j; return lerp(lerp(y[k], y[k + 1], s), lerp(y[k + nx], y[k + nx + 1], s), t) }
  let cut = Z
  const faces = [face(nx, (i) => [xs[i], high(xs[i], cut), cut], [0, 0, 1], 'vAt.xy'), face(nx, (i) => [xs[i], high(xs[i], -Z), -Z], [0, 0, -1], 'vAt.xy+3.'),
    face(nz, (j) => { const z = Math.min(cut, zs[j]); return [X, high(X, z), z] }, [1, 0, 0], 'vAt.zy'), face(nz, (j) => { const z = Math.min(cut, zs[j]); return [-X, high(-X, z), z] }, [-1, 0, 0], 'vAt.zy+5.')]

  // ---- woods
  const [tree, leaf] = trees(uniforms), rnd = random(5), want = small ? 1500 : 4200, wood = []
  for (let k = 0; k < 60000 && wood.length < want; k++) { const x = (rnd() * 2 - 1) * 17.8, z = (rnd() * 2 - 1) * 7.8; if (wob(x, z, .55, 2.2) + rnd() * .7 > .75) wood.push([x, z, .055 + rnd() * .06, rnd() * 6.3, .85 + rnd() * .4]) }
  const crowns = new THREE.InstancedMesh(tree, leaf, wood.length), col = new THREE.Color(), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v0 = new THREE.Vector3(), v1 = new THREE.Vector3()
  wood.forEach((_, i) => crowns.setColorAt(i, col.setHSL(.2 + rnd() * .09, .42 + rnd() * .2, .04 + rnd() * .05))); crowns.castShadow = crowns.receiveShadow = true; crowns.frustumCulled = false
  scene.add(crowns)

  // ---- clouds and rain
  const puffs = puffMaker({ scene, uniforms, smoke }), below = puffs(small ? 60 : 120, -5), cl = []
  for (let i = 0; i < (small ? 14 : 24); i++) cl.push({ t: i * 2.399, r: 24 + rnd() * 24, y: -19 - rnd() * 3, size: 14 + rnd() * 13, kind: rnd(), spin: (rnd() - .5) * .9, alpha: .95 })
  for (const [t, r, h, k] of [[3.9, 34, -3, 1.9], [5.1, 36, -2, 2.2], [4.5, 38, -6, 1.8], [2.8, 33, -8, 1.6], [.2, 33, -9, 1.5]]) for (let i = 0; i < (small ? 7 : 18); i++) { const o = rnd() + rnd() - 1, a = Math.max(0, 1 - Math.abs(o) * 1.5) * rnd(); cl.push({ t: t + o * .17 * k, r: r + (rnd() - .5) * 3, y: h + a * 4.2 * k, size: (2.8 + rnd() * 2.8) * k * (1.15 - a * .35), kind: rnd(), spin: (rnd() - .5) * .8, alpha: .97 }) }
  const storm = puffs(small ? 26 : 46, 7), sc = Array.from({ length: small ? 26 : 46 }, () => ({ x0: (rnd() * 2 - 1) * 17, z0: -Z + rnd() * 9, y: 7.6 + rnd() * 1.3, size: 4 + rnd() * 3.4, kind: rnd(), spin: (rnd() - .5) * .6, o: rnd() }))
  storm.m.material.uniforms.uTint.value.set(.62, .66, .74)
  const R = small ? 500 : 1300, rp = new Float32Array(R * 6), rs = new Float32Array(R * 2); for (let i = 0; i < R; i++) { const x = (rnd() * 2 - 1) * X, z = -Z + rnd() * 8.4, o = rnd(); rp.set([x, 0, z, x - .1, 1, z], i * 6); rs.set([o, o], i * 2) }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setAttribute('o', new THREE.BufferAttribute(rs, 1))
  const rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uniforms, k: { value: 0 } }, vertexShader: 'attribute float o; uniform float uTime; varying float vA; void main(){ vA = position.y; float f = fract(o*7.+uTime*(.9+o*.3)); vec3 p = vec3(position.x, 7.4-f*10.6+position.y*.55, position.z); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float k; varying float vA; void main(){ gl_FragColor = vec4(.80,.88,1.,vA*.5*k); }' })); rain.frustumCulled = false; rain.renderOrder = 6
  scene.add(rain)

  let was = ''
  const build = (v) => {
    const key = [v.g2, v.g3, v.worn, v.bare, v.cut].map((n) => n.toFixed(3)).join(); if (key === was) return; was = key
    const w = sm(0, 1, v.worn), b = sm(0, 1, v.bare); cut = v.cut
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = xs[i], z = zs[j]; y[k] = lerp(lerp(base[k] + lacUp(x, z, v.g3) * .8 + sillUp(x, z, v.g2), worn[k], w), bare[k], b); pos[k * 3 + 1] = y[k] }
    const dx = 4 * X / (nx - 1), dz = 4 * Z / (nz - 1)
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, a = (y[k - (i ? 1 : 0)] - y[k + (i < nx - 1 ? 1 : 0)]) / dx, c = (y[k - (j ? nx : 0)] - y[k + (j < nz - 1 ? nx : 0)]) / dz, l = Math.hypot(a, 1, c); nor[k * 3] = a / l; nor[k * 3 + 1] = 1 / l; nor[k * 3 + 2] = c / l }
    land.attributes.position.needsUpdate = land.attributes.normal.needsUpdate = true
    faces.forEach((f) => f())
    const thin = Math.max(0, 1 - Math.min(w, 1 - .0) * 1.0) + .55 * (w > .98 && b < .02 ? 1 : 0)
    wood.forEach(([x, z, s, t, h], i) => { const hide = z > cut - .08 || (w > .02 && i % 3) || (w > .02 && high(x, z) > -2.5 && b < .5); const k = hide ? 0 : s * Math.min(1, thin + b); crowns.setMatrixAt(i, m4.compose(v0.set(x, high(x, z) - .015, z), qt.setFromAxisAngle(up, t), v1.set(k, k * h, k))) })
    crowns.instanceMatrix.needsUpdate = true; renderer.shadowMap.needsUpdate = true
  }
  const keys = ['g0', 'g1', 'g2', 'g3', 'g4', 'g5'], heat = ['h0', 'h1', 'h2', 'h3', 'h4', 'h5']
  return {
    state: [...keys, ...heat, 'cut', 'worn', 'bare', 'rain'],
    rates: { cut: 1.5, rain: 1.4, dark: 1.6, ...Object.fromEntries(heat.map((k) => [k, .9])) },
    even: { ...Object.fromEntries(keys.map((k) => [k, .125])), worn: .14, bare: .14 },
    fill: .6,
    solid: (x, h, z, v) => x > -X && x < X && z > -Z && z < v.cut && h > BOT && h < 3 && h < high(x, z),
    frame(v, time, dt, camera) {
      keys.forEach((k, i) => { G[i] = v[k]; HOT[i] = v[heat[i]] }); u.uCut.value = v.cut; u.uBare.value = Math.max(sm(0, .5, v.worn) * .8, v.bare * .8)
      build(v)
      below.set(cl.map((c) => Object.assign(c, { x: Math.cos(c.t + time * .003) * c.r, z: Math.sin(c.t + time * .003) * c.r })), camera)
      storm.m.visible = rain.visible = v.rain > .02; rain.material.uniforms.k.value = v.rain
      if (storm.m.visible) storm.set(sc.map((c) => Object.assign(c, { x: c.x0 + (calm ? 0 : Math.sin(time * .1 + c.o * 6) * .6), z: c.z0, alpha: v.rain * .93 })), camera)
    },
  }
}
