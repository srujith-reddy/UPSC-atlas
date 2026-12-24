import { GRAIN, puffMaker, random, smoothstep, trees } from '../scenery.js'
import { NOISE_GLSL } from '../stage.js'

// The volcano block: 20 × 20 wide, 9 deep. One quarter lifts off to show the inside. The land and the walls are painted from
// photographed rock by scripts/geo/volcano_*.py; here they get light, moving lava, smoke, water and trees.
// Values that steps can set: open 0–1 (the quarter lifts), fill 0–1 (magma: chamber .15–.35, pipe .36–.7, side pipe –.82, other bodies .9),
// gas, erupt, steam, flow 0–1 (lava down the slopes).

const D = '/geo/volcano/'
const N = 385, S = 10, SEA = -0.12, BOT = -9

// how close we are decides how much of the fine grain shows
const LAND_GRAIN = /* glsl */`
  vec3 gn = pow(abs(texture2D(normalMap, vNormalMapUv).xyz*2.-1.), vec3(4.)); gn /= gn.x+gn.y+gn.z; float close = smoothstep(30.,6.,vViewPosition.z);
  vec3 g3 = texture2D(uGrain,vAt.zy*.42).rgb*gn.x + texture2D(uGrain,vAt.xz*.42).rgb*gn.y + texture2D(uGrain,vAt.xy*.42).rgb*gn.z;
  if (close > .02) g3 = mix(g3, g3*.45+.55*(texture2D(uGrain,vAt.zy*1.7).rgb*gn.x + texture2D(uGrain,vAt.xz*1.7).rgb*gn.y + texture2D(uGrain,vAt.xy*1.7).rgb*gn.z), close);
  float grain = mix(g3.r, g3.g, smoothstep(.0,.03,diffuseColor.g-diffuseColor.r)); diffuseColor.rgb *= mix(1., .28+1.44*grain, .55+.4*close);
  vec2 gp = gn.y > .5 ? vAt.xz : gn.x > gn.z ? vAt.zy : vAt.xy; vec2 gu = gp*1.1; float g0 = texture2D(uGrain,gu).r; vec2 slope = vec2(texture2D(uGrain,gu+dFdx(gu)).r-g0, texture2D(uGrain,gu+dFdy(gu)).r-g0);`
const WALL_GRAIN = (along) => /* glsl */`
  vec2 gq = vec2(vAt.${along}, vAt.y); float close = smoothstep(30.,6.,vViewPosition.z); vec3 g3 = texture2D(uGrain, gq*.55).rgb;
  if (close > .02) g3 = mix(g3, g3*.45+.55*texture2D(uGrain, gq.yx*2.1).rgb, close);
  float grain = mix(g3.b, g3.r, smoothstep(.2,.6,vAt.y)); diffuseColor.rgb *= mix(1., .3+1.4*grain, .4+.5*close);
  vec2 gu = gq*1.15; float g0 = texture2D(uGrain,gu).b; vec2 slope = vec2(texture2D(uGrain,gu+dFdx(gu)).b-g0, texture2D(uGrain,gu+dFdy(gu)).b-g0);`

export async function buildVolcano({ THREE, scene, texture, binary, uniforms, smoke, small, calm }) {
  const [land, landN, landM, heights, wood, ...w] = await Promise.all([
    texture(D + 'land.webp', { color: true }), texture(D + 'land-n.webp'), texture(D + 'land-m.webp'), binary(D + 'land.u16'), binary(D + 'wood.u8'),
    ...['A', 'A-n', 'A-m', 'B', 'B-n', 'B-m', 'C', 'C-n', 'D', 'D-n', 'E', 'E-n', 'F', 'F-n'].map((k) => texture(`${D}wall${k}.webp`, { color: k.length === 1 })),
  ])
  const H = Float32Array.from(new Uint16Array(heights), (v) => v / 65535 * 12 - 4)
  const at = (i, j) => H[j * N + i], pos = (i) => -S + (2 * S * i) / (N - 1), mid = (N - 1) / 2
  const stride = small ? 2 : 1

  const u = { uFill: { value: 0 }, uFlow: { value: 0 }, uGas: { value: 0 }, uErupt: { value: 0 } }
  const lavaInto = (mat, mask, body, key, grain) => {
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, u, { uMask: { value: mask } })
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; uniform sampler2D uMask; uniform float uFill, uFlow, uGas, uErupt;\n${NOISE_GLSL}\n${GRAIN}`)
        .replace('#include <emissivemap_fragment>', body)
      if (grain) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + grain).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumpy(normal, -vViewPosition, slope, .045+.03*close);')
    }
    mat.customProgramCacheKey = () => key
    return mat
  }

  // ---- the land
  const landMat = lavaInto(new THREE.MeshStandardMaterial({ map: land, normalMap: landN, normalMapType: THREE.ObjectSpaceNormalMap, roughness: .94, metalness: 0 }), landM, /* glsl */`
    vec3 mk = texture2D(uMask, vMapUv).rgb; float r = length(vAt.xz);
    float here = mk.g*smoothstep(uFlow+.012, uFlow-.035, mk.r)*step(.002,uFlow);
    float hot = melt(vAt.xz*.55, normalize(vAt.xz+.0001)*.5, .55+.4*smoothstep(.1,.9,mk.r));
    float core = smoothstep(.25,.95,mk.g); hot = hot*(.55+.6*core) + smoothstep(uFlow-.12,uFlow,mk.r)*.25;
    totalEmissiveRadiance += heat(hot)*here*1.15; diffuseColor.rgb *= 1.-.75*here;
    totalEmissiveRadiance += diffuseColor.rgb*vec3(2.6,.55,.08)*mk.b*smoothstep(uFlow+.1,uFlow-.1,mk.r)*step(.002,uFlow);
    float pool = smoothstep(.62,.40,r+(texture2D(uNoise,vAt.xz*.5).r-.5)*.3)*smoothstep(.55,.72,uFill);
    totalEmissiveRadiance += heat(melt(vAt.xz*.6, vec2(.1,.06), .35))*pool; totalEmissiveRadiance += diffuseColor.rgb*vec3(3.,.6,.08)*smoothstep(1.1,.35,r)*smoothstep(.55,.72,uFill)*(.7+uErupt);`, 'land', LAND_GRAIN)
  const grid = (keep) => {
    const n = (N - 1) / stride + 1, p = [], uv = [], ix = [], id = new Int32Array(n * n).fill(-1)
    const v = (i, j) => { const k = j * n + i; if (id[k] < 0) { id[k] = p.length / 3; const x = pos(i * stride), z = pos(j * stride); p.push(x, at(i * stride, j * stride), z); uv.push((x + S) / (2 * S), 1 - (z + S) / (2 * S)) } return id[k] }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      const front = i * stride >= mid && j * stride >= mid
      if (front !== keep) continue
      const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1)
      if ((i + j) % 2) ix.push(a, c, b, b, c, d); else ix.push(a, c, d, a, d, b)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_, k) => k % 3 === 1 ? 1 : 0), 3))
    return g
  }

  // ---- the walls. axis 'x' runs along x at a fixed z; 'z' runs along z at a fixed x. face: which way it looks
  const wall = (mat, axis, fixed, i0, i1, face, [s0, s1, top]) => {
    const p = [], uv = [], nn = [], ix = []
    for (let i = i0; i <= i1; i += stride) {
      const s = pos(i), f = Math.round((fixed + S) / (2 * S) * (N - 1)), y = axis === 'x' ? at(i, f) : at(f, i)
      for (const q of [BOT, y]) { p.push(...(axis === 'x' ? [s, q, fixed] : [fixed, q, s])); uv.push((s - s0) / (s1 - s0), (q - BOT) / (top - BOT)); nn.push(...(axis === 'x' ? [0, 0, face] : [face, 0, 0])) }
      if (i > i0) { const k = p.length / 3 - 4; const flip = (axis === 'x') === (face > 0); ix.push(...(flip ? [k, k + 2, k + 1, k + 1, k + 2, k + 3] : [k, k + 1, k + 2, k + 1, k + 3, k + 2])) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ix)
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = true
    return m
  }
  const rock = (map, normalMap) => new THREE.MeshStandardMaterial({ map, normalMap, normalScale: new THREE.Vector2(1.15, 1.15), roughness: .88, metalness: 0 })
  const magma = (map, normalMap, mask, along, key) => lavaInto(rock(map, normalMap), mask, /* glsl */`
    vec3 mk = texture2D(uMask, vMapUv).rgb; vec2 q = vec2(vAt.${along}${along === 'z' ? '*-1.+3.7' : ''}, vAt.y); vec3 eye = normalize(vViewPosition);
    float on = smoothstep(uFill+.006, uFill-.006, mk.b); float body = smoothstep(.35,.65,mk.r)*on;
    vec2 deep = q + vec2(eye.x,eye.y)*.22; float pipe = smoothstep(.34,.38,mk.b)*step(mk.b,.86);
    float hot = melt(deep*mix(.34,.5,pipe), mix(vec2(.10,.13),vec2(0.,.9+uErupt*1.3),pipe), .12) + .1*pipe;
    hot -= .5*(1.-smoothstep(.5,1.,mk.r)); hot += .16*smoothstep(uFill-.06,uFill,mk.b)*pipe;
    vec3 lava = heat(hot);
    if (uGas > .01) { for (int i=0;i<2;i++) { float f = i==0?3.2:6.5; vec2 g = q*f; g.y -= uTime*(i==0?.9:1.5); vec2 c = floor(g); vec4 h = texture2D(uNoise,(c+.5)*.037); vec2 o = fract(g)-.5-(vec2(h.r,h.b)-.5)*.7;
      float rad = .13+.2*h.g, d = length(o)/rad; float bub = smoothstep(1.,.86,d)*step(.42,h.r+h.b*.3)*uGas*smoothstep(-7.4,-5.6,q.y); lava = mix(lava, lava*.42+vec3(1.4,.5,.12)*smoothstep(.55,1.,d)+vec3(3.,2.4,1.6)*smoothstep(.34,.0,length(o/rad-vec2(-.35,.4))), bub); } }
    totalEmissiveRadiance += lava*body; diffuseColor.rgb *= 1.-body; diffuseColor.rgb *= 1.-.62*on*smoothstep(.45,1.,mk.g);
    totalEmissiveRadiance += diffuseColor.rgb*vec3(4.2,.55,.05)*pow(mk.g,1.8)*on*(1.+.12*sin(uTime*1.7+q.y*2.));
    float mantle = smoothstep(-6.9,-9.2,vAt.y+(texture2D(uNoise,q*.13).r-.5)*1.6); totalEmissiveRadiance += diffuseColor.rgb*vec3(1.6,.22,.03)*mantle + heat(.2+.55*(1.-smoothstep(.0,.22,texture2D(uNoise,q*.16).g)))*mantle*.55;`, key, WALL_GRAIN(along))
  const outer = (map, normalMap, along) => lavaInto(rock(map, normalMap), w[2], /* glsl */`
    vec2 q = vec2(vAt.${along}, vAt.y); float mantle = smoothstep(-6.9,-9.2,vAt.y+(texture2D(uNoise,q*.13).r-.5)*1.6);
    totalEmissiveRadiance += diffuseColor.rgb*vec3(1.6,.22,.03)*mantle + heat(.2+.55*(1.-smoothstep(.0,.22,texture2D(uNoise,q*.16).g)))*mantle*.55;`, 'outer' + along, WALL_GRAIN(along))
  const A = magma(w[0], w[1], w[2], 'x', 'A'), B = magma(w[3], w[4], w[5], 'z', 'B'), C = outer(w[6], w[7], 'x'), E = outer(w[8], w[9], 'z'), farX = outer(w[10], w[11], 'x'), farZ = outer(w[12], w[13], 'z')
  const inA = [0, 10, 6], out = [-10, 10, 3], high = [-10, 10, 6], last = N - 1

  const main = new THREE.Group(), lid = new THREE.Group()
  const ground = (keep) => { const m = new THREE.Mesh(grid(keep), landMat); m.castShadow = m.receiveShadow = true; return m }
  main.add(ground(false), wall(A, 'x', 0, mid, last, 1, inA), wall(B, 'z', 0, mid, last, 1, inA), wall(C, 'x', 10, 0, mid, 1, out), wall(E, 'z', 10, 0, mid, 1, out), wall(farX, 'x', -10, 0, last, -1, high), wall(farZ, 'z', -10, 0, last, -1, high))
  lid.add(ground(true), wall(A, 'x', 0, mid, last, -1, inA), wall(B, 'z', 0, mid, last, -1, inA), wall(C, 'x', 10, mid, last, 1, out), wall(E, 'z', 10, mid, last, 1, out))
  // the floor of the cut
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), lavaInto(new THREE.MeshStandardMaterial({ color: 0x1a0b08, roughness: 1 }), w[2], 'vec2 q = vAt.xy; totalEmissiveRadiance += heat(.10+.6*(1.-smoothstep(.0,.3,texture2D(uNoise,q*.12+(texture2D(uNoise,q*.05).rb-.5)*.2).g))+(texture2D(uNoise,q*.21).r-.5)*.3)*.8;', 'floor')); floor.rotation.x = -Math.PI / 2; floor.position.y = BOT; floor.receiveShadow = true
  scene.add(main, lid, floor)

  // ---- the sea: see-through near the shore, deep blue further out
  const depth = new THREE.DataTexture(Float32Array.from(H), N, N, THREE.RedFormat, THREE.FloatType); depth.minFilter = depth.magFilter = THREE.NearestFilter; depth.needsUpdate = true
  const seaMat = new THREE.MeshPhysicalMaterial({ color: 0x0a86b8, roughness: .12, metalness: 0, transparent: true, clearcoat: 1, clearcoatRoughness: .06 })
  seaMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms, { uH: { value: depth } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; uniform sampler2D uNoise, uH; uniform float uTime;
      float lh(vec2 g){ return texelFetch(uH, ivec2(clamp(g, 0., ${N - 1}.)), 0).r; }
      float land(vec2 p){ vec2 g = (p+10.)/20.*${N - 1}.; vec2 i = floor(g), f = g-i; return mix(mix(lh(i),lh(i+vec2(1.,0.)),f.x), mix(lh(i+vec2(0.,1.)),lh(i+1.),f.x), f.y); }`)
      .replace('#include <color_fragment>', `float deep = ${SEA.toFixed(3)}-land(vAt.xz); if (deep < 0.) discard;
        diffuseColor.rgb = mix(vec3(.10,.72,.72), vec3(.004,.10,.30), smoothstep(.0,.95,deep)); diffuseColor.a = mix(.35,.95,smoothstep(.0,.5,deep));
        float foam = smoothstep(.10,.0,deep+(texture2D(uNoise,vAt.xz*.9+uTime*.01).r-.5)*.12)*(.6+.4*sin(uTime*.9+deep*60.)); diffuseColor = mix(diffuseColor, vec4(1.), foam*.75);`)
      .replace('#include <normal_fragment_maps>', `vec3 a = texture2D(uNoise, vAt.xz*.34+uTime*.011).rgb, b = texture2D(uNoise, vAt.xz*.8-uTime*.017).rgb;
        normal = normalize(normal + mat3(viewMatrix)*vec3((a.r-.5)*.34+(b.b-.5)*.2, 0., (a.b-.5)*.34+(b.r-.5)*.2));`)
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\nclearcoatNormal = normal;')
  }
  const seaGeo = new THREE.PlaneGeometry(9.99, 9.99).rotateX(-Math.PI / 2).translate(5, SEA, -5)
  const sea = new THREE.Mesh(seaGeo, seaMat); sea.renderOrder = 2
  scene.add(sea)
  const side = [], sideIx = []
  const strip = (pt, h) => { let open = false; for (let i = mid; i <= last; i++) { const y = h(i); if (y >= SEA) { open = false; continue } const k = side.length / 3; side.push(...pt(i, y), ...pt(i, SEA)); if (open) sideIx.push(k - 2, k, k - 1, k - 1, k, k + 1); open = true } }
  strip((i, y) => [10.004, y, pos(last - i)], (i) => at(last, last - i)); strip((i, y) => [pos(i), y, -10.004], (i) => at(i, 0))
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(side, 3)); sg.setIndex(sideIx); sg.computeVertexNormals()
  const seaSide = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x0b6fae, transparent: true, opacity: .8, roughness: .1, side: THREE.DoubleSide, depthWrite: false })); seaSide.renderOrder = 1
  scene.add(seaSide)

  // ---- woods: small rounded crowns, packed together where the land has forest
  const [tree, treeMat] = trees(uniforms), rnd = random(11)
  const green = new Uint8Array(wood), spots = [[], []], want = small ? 3500 : 9000
  for (let k = 0; k < 160000 && spots[0].length + spots[1].length < want; k++) {
    const x = (rnd() * 2 - 1) * 9.9, z = (rnd() * 2 - 1) * 9.9, g = green[Math.min(255, Math.floor((z + S) / 20 * 256)) * 256 + Math.min(255, Math.floor((x + S) / 20 * 256))] / 255
    if (rnd() > g ** 1.5 + .004 || Math.abs(x) < .1 && z > 0 || Math.abs(z) < .1 && x > 0) continue
    const i = Math.round((x + S) / 20 * (N - 1)), j = Math.round((z + S) / 20 * (N - 1)), h = at(i, j)
    if (h > .05 && h < 1.7) spots[x > 0 && z > 0 ? 1 : 0].push([x, h - .015, z])
  }
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color()
  spots.forEach((list, k) => {
    const t = new THREE.InstancedMesh(tree, treeMat, list.length); t.castShadow = true; t.receiveShadow = true
    list.forEach(([x, y, z], i) => { const s = .05 + rnd() * .05; m4.compose(new THREE.Vector3(x, y, z), qt.setFromAxisAngle(up, rnd() * 6.3), new THREE.Vector3(s, s * (.9 + rnd() * .4), s)); t.setMatrixAt(i, m4); t.setColorAt(i, col.setHSL(.2 + rnd() * .09, .42 + rnd() * .2, .035 + rnd() * .045)) })
    ;(k ? lid : main).add(t)
  })

  const puffs = puffMaker({ scene, uniforms, smoke })
  const floorClouds = puffs(small ? 70 : 150, -5), plume = puffs(small ? 70 : 130, 6)
  const cl = Array.from({ length: small ? 16 : 28 }, (_, i) => { const t = i * 2.399, r = 17 + rnd() * 26; return { t, r, y: -14 - rnd() * 3, size: 12 + rnd() * 12, kind: rnd(), spin: (rnd() - .5) * .9, alpha: .95 } })
  const heaps = [[3.5, 25, -4, 1.5], [4.4, 30, -1, 1.9], [2.5, 27, -5, 1.5], [5.3, 25, -5, 1.6], [0.1, 24, -8, 1.3], [1.6, 24, -8.5, 1.3]]
  for (const [t, r, y, k] of heaps) for (let i = 0; i < (small ? 8 : 20); i++) { const o = (rnd() + rnd() - 1), up = Math.max(0, 1 - Math.abs(o) * 1.5) * rnd(); cl.push({ t: t + o * .19 * k, r: r + (rnd() - .5) * 3, y: y + up * 4.2 * k, size: (2.6 + rnd() * 2.6) * k * (1.15 - up * .35), kind: rnd(), spin: (rnd() - .5) * .8, alpha: .97 }) }
  const pf = Array.from({ length: small ? 70 : 130 }, (_, i) => ({ born: i / (small ? 70 : 130), a: rnd() * 6.3, r: Math.sqrt(rnd()), kind: rnd(), spin: rnd() * 6.3, w: rnd() }))
  const ash = new THREE.Color(.23, .205, .20), white = new THREE.Color(.95, .95, .97)

  // ---- the fountain: glowing drops thrown out of the crater
  const F = small ? 220 : 520, fp = new Float32Array(F * 3), fr = new Float32Array(F * 4)
  for (let i = 0; i < F; i++) fr.set([rnd(), rnd(), rnd(), rnd()], i * 4)
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('r', new THREE.BufferAttribute(fr, 4))
  const fountain = new THREE.Points(fg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...uniforms, ...u },
    vertexShader: `attribute vec4 r; uniform float uTime, uErupt; varying float vT; void main(){ float life = 1.5+r.z*1.4, t = fract(uTime/life+r.x)*life; float a = r.y*6.283, s = pow(r.w,1.6)*1.5;
      vec3 p = vec3(cos(a)*s*t, 4.35+(4.2+r.z*3.2)*uErupt*t-4.1*t*t, sin(a)*s*t); vT = t/life; vec4 q = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*q; gl_PointSize = (r.w*r.z>.62?170.:80.)*(1.-vT*.55)*uErupt/-q.z*(projectionMatrix[1][1]/3.7)*${small ? '1.4' : '1.6'}; }`,
    fragmentShader: 'varying float vT; void main(){ float d = length(gl_PointCoord-.5)*2.; float k = smoothstep(1.,.0,d); vec3 c = mix(vec3(3.2,1.7,.45), vec3(1.6,.16,.01), vT); gl_FragColor = vec4(c*k*k, k); }',
  })); fountain.frustumCulled = false; fountain.renderOrder = 7
  scene.add(fountain)
  const glow = new THREE.PointLight(0xff6a1e, 0, 14, 1.6); glow.position.set(0, 5.6, 0)
  const hearth = new THREE.PointLight(0xff5512, 0, 12, 1.7); hearth.position.set(1.7, -5.6, 1.7)
  scene.add(glow, hearth)

  // a soft halo where it is brightest, instead of a costly full-screen bloom
  const halo = (size, y, order) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv*2.-1.; vec4 p = modelViewMatrix*vec4(0.,0.,0.,1.); p.xy += position.xy; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying vec2 v; uniform float k; void main(){ float d = max(0.,1.-length(v)); gl_FragColor = vec4(vec3(1.,.30,.045)*pow(d,2.6)*k, 1.); }' })); m.position.y = y; m.renderOrder = order; m.frustumCulled = false; scene.add(m); return m }
  const crown = halo(9, 5.1, 8), belly = halo(15, -6, 8)
  // is this point inside the block? (for labels, for zooming to what is under the pointer, and to keep the camera out of the rock)
  const solid = (x, y, z, v) => {
    if (x < -S || x > S || z < -S || z > S || y < BOT || y > 6.5) return false
    if (x > 0 && z > 0 && v.open > .5) return false
    return y < Math.max(at(Math.round((x + S) / 20 * (N - 1)), Math.round((z + S) / 20 * (N - 1))), x > 0 && z < 0 ? SEA : -9)
  }
  return {
    solid,
    state: ['open', 'fill', 'gas', 'erupt', 'steam', 'flow'],
    rates: { open: 1.5, fill: .75, flow: .33, erupt: 1.3, dark: 1.6 },
    frame(v, time, dt, camera) {
      u.uFill.value = v.fill; u.uFlow.value = v.flow; u.uGas.value = v.gas; u.uErupt.value = v.erupt
      const o = v.open; lid.visible = o < .985
      lid.position.set(o * o * 5, o * o * 22, o * o * 5); lid.rotation.set(o * .12, 0, -o * .12)
      const flick = 1 + (calm ? 0 : .12 * Math.sin(time * 9.1) * Math.sin(time * 5.3))
      glow.intensity = (smoothstep(.55, .7, v.fill) * 6 + v.erupt * 60) * flick
      hearth.intensity = smoothstep(.15, .35, v.fill) * 34 * o * flick
      crown.material.uniforms.k.value = (v.erupt * 1.15 + smoothstep(.55, .7, v.fill) * .16) * flick; belly.material.uniforms.k.value = smoothstep(.15, .35, v.fill) * (.1 + .32 * v.dark) * o * flick
      crown.visible = crown.material.uniforms.k.value > .01; belly.visible = belly.material.uniforms.k.value > .01
      fountain.visible = v.erupt > .03
      floorClouds.set(cl.map((c) => Object.assign(c, { x: Math.cos(c.t + time * .003) * c.r, z: Math.sin(c.t + time * .003) * c.r })), camera)
      const e = v.erupt, list = []
      plume.m.material.uniforms.uTint.value.copy(white).lerp(ash, smoothstep(.05, .5, e))
      for (const s of pf) {
        if (s.w > .3 + e * .7) continue
        const t = (s.born + time * (.05 + .035 * e)) % 1, tall = 2.6 + e * 6.6, y = 4.3 + tall * t ** .72
        const wide = .28 + t * (.7 + e * .9) + e * 2.1 * smoothstep(.52, 1, t), sw = s.a + t * 2.2
        s.x = Math.cos(sw) * s.r * wide - t * t * (1.5 + e * 1.4); s.z = Math.sin(sw) * s.r * wide - t * .5; s.y = y + (s.w - .5) * .5
        s.size = (.75 + t * 1.9) * (.75 + e * 1.05) * (.8 + s.kind * .45); s.alpha = Math.min(1, t * 9) * smoothstep(1, .62, t) * (e > .05 ? .96 : .42) * Math.max(v.steam, e); s.glow = Math.exp(-t * 11) * e * 1.25
        list.push(s)
      }
      plume.set(list, camera)
    },
  }
}
