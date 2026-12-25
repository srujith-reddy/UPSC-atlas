import { puffMaker, random, smoothstep as sm, trees } from '../scenery.js'
import { pixels, stones } from './stones.js'
import { DEEP, SHAPES, X, Z, shapeJS } from './shape.js'
import { fragment, hasSea, heightPass, passVertex, seaFragment, seaVertex, slopePass, vertex, width, treeFragment, treeVertex } from './paint.js'

// Blocks of the Earth's crust, far apart from each other (400 units), one for each thing that plates do. shape.js says how the ground
// rises, paint.js what it is made of. One value, go (0–1), runs each story.

export const ORDER = Object.keys(SHAPES), GAP = 400
export const placeOf = (n) => ORDER.indexOf(n) * GAP

export async function buildPlates({ THREE, scene, camera, renderer, texture, uniforms, small, calm, opening, sun, sky, smoke, fill, real = scene, rest = async () => {} }) {
  const [{ rock, bump }, relief] = await Promise.all([stones({ THREE, renderer, texture, small }), texture('/geo/plates/relief.webp')])
  const RW = 1024, RH = 512, raw = pixels(relief.image, RW, RH), high = new Float32Array(RW * RH), half = new Uint16Array(RW * RH * 2)
  for (let i = 0; i < RW * RH; i++) { high[i] = (raw[i * 4] * 256 + raw[i * 4 + 1]) / 65535; half[i * 2] = THREE.DataUtils.toHalfFloat(high[i]); half[i * 2 + 1] = THREE.DataUtils.toHalfFloat(raw[i * 4 + 2] / 255) }
  const relTex = new THREE.DataTexture(half, RW, RH, THREE.RGFormat, THREE.HalfFloatType)
  Object.assign(relTex, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, needsUpdate: true })
  const rel = (u, v) => { const a = (u - Math.floor(u)) * RW - .5, b = (v - Math.floor(v)) * RH - .5, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, at = (p, q) => high[((q + RH) % RH) * RW + ((p + RW) % RW)]; return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g }

  const lit = new THREE.Vector3(-.52, .62, .58).normalize(); sun.position.copy(lit).multiplyScalar(40); sun.castShadow = false; sun.intensity = 3; fill.intensity = 1.1; fill.position.set(10, 10, 30); scene.environmentIntensity = .5
  // the net: a fine sheet for the ground, thin ones for the cut faces. `face`: 0 ground, 1 front and back, 2 sides
  const net = (parts) => { const P = [], F = [], I = []; for (const [nu, nv, f, at] of parts) { const o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...at(i / nu, j / nv)); F.push(f) } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, c, b, d, c) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('face', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -2, 0), 16); return g }
  const nx = small ? 260 : 400, nz = small ? 100 : 160
  const block = net([[nx, nz, 0, (a, b) => [(a * 2 - 1) * X, 0, (1 - b * 2) * Z]], [nx, 1, 1, (a, b) => [(a * 2 - 1) * X, b, Z]], [nx, 1, 1, (a, b) => [(1 - a * 2) * X, b, -Z]], [nz, 1, 2, (a, b) => [X, b, (1 - a * 2) * Z]], [nz, 1, 2, (a, b) => [-X, b, (a * 2 - 1) * Z]]])
  const seaNet = net([[200, 80, 0, (a, b) => [(a * 2 - 1) * X, 0, (1 - b * 2) * Z]], [nx, 1, 1, (a, b) => [(a * 2 - 1) * X, b, Z + .004]], [80, 1, 2, (a, b) => [-X - .004, b, (a * 2 - 1) * Z]], [80, 1, 2, (a, b) => [X + .004, b, (1 - a * 2) * Z]]])

  const LW = small ? 720 : 1100, LH = small ? 300 : 450, target = (type, filter) => new THREE.WebGLRenderTarget(LW, LH, { type, minFilter: filter, magFilter: filter, depthBuffer: false, generateMipmaps: false })
  const highRT = target(renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, THREE.NearestFilter), landRT = target(THREE.HalfFloatType, THREE.LinearFilter), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), passes = new THREE.Scene(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); sheet.frustumCulled = false; passes.add(sheet)
  const pass = (u, fragmentShader) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: passVertex, fragmentShader, depthTest: false, depthWrite: false })

  // one wood for all scenes: each scene hides the trees where nothing can grow
  const [crown] = trees(uniforms), woods = new THREE.InstancedBufferGeometry(), COUNT = small ? 2600 : 7000, r3 = random(41); for (const k of ['position', 'normal', 'color']) woods.setAttribute(k, crown.attributes[k]); woods.index = crown.index; woods.instanceCount = COUNT
  woods.setAttribute('t', new THREE.InstancedBufferAttribute(Float32Array.from({ length: COUNT * 4 }, (_, i) => (i % 4 === 0 ? (r3() * 2 - 1) * (X - .08) : i % 4 === 1 ? (r3() * 2 - 1) * (Z - .08) : i % 4 === 2 ? .042 + r3() * .045 : r3())), 4))
  const worlds = ORDER.map((name, i) => {
    const u = { ...uniforms, uRel: { value: relTex }, uRock: { value: rock }, uBump: { value: bump }, uLit: { value: lit }, uGo: { value: 0 }, uWide: { value: 1 }, uGlow: { value: 0 }, uLand: { value: landRT.texture } }, group = new THREE.Group(); group.position.x = i * GAP; scene.add(group)
    const m = new THREE.Mesh(block, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex(name), fragmentShader: fragment(name), side: THREE.DoubleSide })); group.add(m)
    if (hasSea(name)) { const s = new THREE.Mesh(seaNet, new THREE.ShaderMaterial({ uniforms: u, vertexShader: seaVertex(name), fragmentShader: seaFragment, transparent: true, depthWrite: false, side: THREE.DoubleSide })); s.renderOrder = 2; group.add(s) }
    const w = new THREE.Mesh(woods, new THREE.ShaderMaterial({ uniforms: u, vertexShader: treeVertex(name), fragmentShader: treeFragment })); w.frustumCulled = false; group.add(w)
    return { name, group, u, js: shapeJS(name, rel), high: pass(u, heightPass(name)), slope: pass({ uHigh: { value: highRT.texture }, uWide: u.uWide, uLit: u.uLit }, slopePass(LW, LH)) }
  })

  // ---- smoke, steam and rain clouds
  const maker = puffMaker({ scene, uniforms, smoke }), puffs = maker(small ? 90 : 200, 6), rnd = random(11), far = maker(180, -5), heap = [], r2 = random(29);
  // white heaped clouds far behind, all the way round
  far.m.material.uniforms.uTint.value.setRGB(1.12, 1.12, 1.14); for (let i = 0; i < 22; i++) { const a = (i + r2() * .7) / 22 * 6.283, el = -34 + r2() * 46, big = .6 + r2() * .8, D = 95 + r2() * 30; for (let j = 0; j < 8; j++) { const w = (r2() * 2 - 1), up = (1 - w * w) * r2(); const aa = a + w * .115 * big; heap.push({ ax: Math.sin(aa) * D, y0: el + up * 9 * big, az: Math.cos(aa) * D, x: 0, y: 0, z: 0, size: (9 + (1 - Math.abs(w)) * 10) * big, kind: r2(), spin: (r2() - .5) * .9, alpha: .92, glow: 0 }) } }
  const seeds = Array.from({ length: 66 }, (_, i) => ({ i, k: rnd(), a: rnd(), b: rnd(), kind: rnd() })), clouds = Array.from({ length: 46 }, () => ({ x: rnd() * 2 - 1, z: rnd() * 2 - 1, y: rnd(), size: rnd(), kind: rnd() }))
  const drops = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 6), 3)), new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .55 })); drops.frustumCulled = false; scene.add(drops); const rain = Array.from({ length: 900 }, () => [rnd() * 2 - 1, rnd(), rnd() * 2 - 1])
  // sparks thrown out of the craters
  const SPARKS = 150, sparks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3)), new THREE.PointsMaterial({ color: new THREE.Color(5, 1.7, .3), size: .05, transparent: true, depthWrite: false })); sparks.frustumCulled = false; scene.add(sparks); const fire = Array.from({ length: SPARKS }, (_, i) => [i % 3, rnd(), rnd() * 6.283, .3 + rnd() * .7, .6 + rnd() * .5])

  const which = (x) => Math.max(0, Math.min(ORDER.length - 1, Math.round(x / GAP)))
  // get the scene that opens ready first; the others follow one by one in the moments when nothing moves, or when the student goes to them
  const done = new Map(), ready = (w) => { if (!done.has(w)) done.set(w, renderer.compileAsync(w.group, camera, real).then(() => { w.done = true })); return done.get(w) }
  const opens = worlds[which(opening?.at[0] ?? 0)]; await ready(opens)
  ;(async () => { for (const w of worlds) if (!done.has(w)) { await rest(); await ready(w) } })().catch(() => {})
  let baked = ''; const bake = (w) => { const key = w.name + w.u.uGo.value.toFixed(4); if (key === baked) return; baked = key; const old = renderer.getRenderTarget(); for (const [m, t] of [[w.high, highRT], [w.slope, landRT]]) { sheet.material = m; renderer.setRenderTarget(t); renderer.render(passes, flat) } renderer.setRenderTarget(old) }
  let now = worlds[0], W = 1
  const VENTS = { andes: [[2.05, 4.45], [2.05, .9], [2.05, -2.7]], mariana: [[.15, 4.45], [.15, 1.1], [.15, -2.4]] }
  const LISTS = { melts: (j) => [[-6.9, 4.4, .28 * j.a1(), 1.2, 1], [.1, 4.4, j.a2(), 3.2, 1.15], [6.9, 4.4, j.a3(), 5.4, 2.2], [6.9, 4.4, j.a3(), 4.2, 1.9], [6.9, 4.4, j.a3(), 2.8, 1.7], [6.9, 4.4, j.a3(), 4.8, 2.4]], hotspot: (j) => [[j.newest(), 4.45, j.born()]], rift: (j) => [[.1, 4.45, j.smoke()], [-.1, -1.4, j.smoke()]], engine: () => [[7.6, 4.45, 1], [7.6, .9, 1], [7.6, -2.7, 1]] }
  const twin = () => now.name === 'tethys', strong = (i, t) => (LISTS[now.name] ? LISTS[now.name](now.js)[i % LISTS[now.name](now.js).length][2] : twin() ? (i < 3 ? now.js.isleOn() : now.js.asiaOn()) : VENTS[now.name] ? sm(.77, .86, t) : 0)
  const vent = (i) => { if (LISTS[now.name]) { const l = LISTS[now.name](now.js), [x, z] = l[i % l.length]; return [x, now.js.top(x, z), z] } if (twin()) { const x = i < 3 ? now.js.isleX() : now.js.asiaX(), z = [4.45, .9, -2.7][i % 3]; return [x, now.js.top(x, z), z] } const [x, z] = VENTS[now.name][i % 3], q = now.js.bend(z) + x; return [q, now.js.top(q, z), z] }
  // a place in the sinking plate: s along it, d below its top
  const inPlate = (s, d) => { const j = now.js, P = { andes: [-4.6, -1.35, 4, .75], mariana: [-4.4, -1.95, 3.4, 1.02], himalaya: [-2.6, -1.05, 7, .40] }[now.name], [xt, y0, rb, th] = P; if (s < 0) return [xt + s, y0 - d]; const a = Math.min(s / rb, th), l = Math.max(0, s - rb * th); return [xt + (rb - d) * Math.sin(a) + l * Math.cos(th), y0 - rb + (rb - d) * Math.cos(a) - l * Math.sin(th)] }
  return { rock, bump, prepare: (s) => { const w = worlds[which(s.at[0])]; return w.done ? null : ready(w) },
    state: ['go'], ownLight: true, rates: { go: 3 }, even: { go: .062 },
    // labels: p [x, y] on the front face; g [x, z, lift] on the ground; u [distance from the end of the sinking plate, depth], it moves with the plate; v [volcano, lift]
    where(m) {
      const ox = now.group.position.x; if (m.p) return [ox + m.p[0] * W, m.p[1], m.p[2] ?? Z + .06]
      if (m.bed) { const [x, b] = m.bed; let y = b; for (let i = 0; i < 4; i++) y = b + now.js.lift(x, y); return [ox + x * W, y, Z + .06] }
      if (m.gf) { const [x, z, up] = m.gf(now.js); return [ox + x * W, now.js.top(x, z) + up, z] }
      if (m.g) return [ox + m.g[0] * W, now.js.top(m.g[0], m.g[1]) + (m.g[2] ?? .04), m.g[1]]
      if (m.u) { const s = now.js.ride() + m.u[0]; if (s < -6) return [0, 1e5, 0]; const [x, y] = inPlate(s, m.u[1]); return y < DEEP + .2 ? [0, 1e5, 0] : [ox + x, y, Z + .06] }
      if (m.f) { const [x, y] = m.f(now.js); return [ox + x, y, Z + .06] }
      if (m.v) { const [x, y, z] = vent(m.v[0]); return [ox + x, y + (m.v[1] ?? .1), z] }
      return m.at
    },
    solid(x, y, z) { const lx = (x - now.group.position.x) / W; return Math.abs(lx) < X - .05 && Math.abs(z) < Z - .05 && y > DEEP && y < 5 && y < now.js.top(lx, z) - .06 },
    onStep(s) { now = worlds[which(s.at[0])]; now.js.set(0) },
    frame(v, time, dt, cam) {
      now = worlds[which(cam.position.x)]; for (const w of worlds) w.group.visible = w === now
      const t = v.go, n = now.name, ox = now.group.position.x; now.group.position.y = n === 'slide' && !calm ? Math.sin(time * 71) * .035 * Math.max(sm(.458, .464, t) * (1 - sm(.464, .53, t)), sm(.778, .784, t) * (1 - sm(.784, .85, t))) : 0; now.js.set(t); W = width(n, t); now.u.uGo.value = t; now.u.uWide.value = W; bake(now); sky.position.copy(cam.position)
      const list = [], erupt = LISTS[n] ? Math.max(...LISTS[n](now.js).map((l) => l[2])) : Math.max(strong(0, t), strong(5, t)), six = twin() ? 6 : LISTS[n] ? LISTS[n](now.js).length : 3
      if (erupt > .01) for (const p of seeds) { const v = p.i % six, pow = strong(v, t); if (pow < .01) continue; const k = (p.k + time * .055) % 1, [x, y, z] = vent(v), L = LISTS[n]?.(now.js)[v], up = k * (L?.[3] ?? 2.5), fat = L?.[4] ?? 1; list.push({ x: ox + x + (p.a - .5) * k * 1.1 + k * k * 1.5, y: y + up, z: z + (p.b - .5) * k * .8, size: (.22 + k * 1.35) * fat, kind: p.kind, spin: p.a * 6 + k, alpha: pow * Math.min(1, k * 9) * (1 - k) ** (fat > 1.5 ? .7 : 1.1) * (fat > 1.5 ? .95 : .62), glow: Math.max(0, .55 - k * 7) }) }
      // rain on the scenes where water does the carving
      const wet = n === 'fold' ? sm(.60, .68, t) * (1 - sm(.96, 1, t)) : n === 'aravalli' ? sm(.10, .18, t) * (1 - sm(.9, .98, t)) : n === 'dome' ? sm(.70, .77, t) * (1 - sm(.95, 1, t)) : 0
      if (wet > .01) for (const c of clouds) list.push({ x: ox + ((c.x + time * .012 + 5) % 2 - 1) * 7.4, y: 4.15 + c.y * .5, z: c.z * 3.2, size: 1.7 + c.size * 1.5, kind: c.kind, spin: c.y * 6, alpha: wet * .42, glow: 0 })
      const da = time * .0012; for (const c of heap) { c.x = ox + c.ax * Math.cos(da) - c.az * Math.sin(da); c.z = c.ax * Math.sin(da) + c.az * Math.cos(da); c.y = c.y0 } far.set(heap, cam)
      puffs.m.material.uniforms.uTint.value.setScalar(n === 'melts' ? 1 - .62 * now.js.a3() * (1 - sm(.92, .97, t)) : 1); puffs.set(list, cam)
      drops.visible = wet > .01; if (drops.visible) { const p = drops.geometry.attributes.position; rain.forEach(([x, k, z], i) => { const y = 4 - ((k + time * .9) % 1) * 4.2; p.setXYZ(i * 2, ox + x * 7.6, y, z * 4); p.setXYZ(i * 2 + 1, ox + x * 7.6 + .02, y - .16, z * 4) }); p.needsUpdate = true; drops.material.opacity = .4 * wet }
      sparks.visible = erupt > .01; if (sparks.visible) { const p = sparks.geometry.attributes.position; fire.forEach(([i, k0, a, sp, up], j) => { const k = (k0 + time * .55) % 1, [x, y, z] = strong(j % six, t) > .05 ? vent(j % six) : [0, -99, 0]; p.setXYZ(j, ox + x + Math.cos(a) * sp * k * .55, y + (up * 2.6 * k - 2.9 * k * k) * .75, z + Math.sin(a) * sp * k * .55) }); p.needsUpdate = true }
    },
  }
}
