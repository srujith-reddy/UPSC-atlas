// What all rock stories share: atoms that move and hold each other, stones with a real skin, arrows, and a quiet studio to show them in.
export const DIR = '/geo/rocks/'
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k
export const soft = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k) }
export const rnd = (i, k = 0) => { const v = Math.sin(i * 91.7 + k * 213.3 + 2.1) * 43758.5453; return v - Math.floor(v) }
export const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]
// colours of the atoms: always the same, in every scene
export const EL = { O: [.80, .045, .035], Si: [.86, .40, .035], C: [.055, .062, .078], Na: [.26, .09, .80], Cl: [.045, .46, .10], K: [.52, .10, .72], Al: [.17, .32, .62], Fe: [.62, .20, .035], Ca: [.10, .55, .60], Mg: [.22, .72, .30], H: [.92, .92, .92] }
export const SIZE = { O: .30, Si: .40, C: .36, Na: .30, Cl: .46, K: .50, Al: .38, Fe: .40, Ca: .44, Mg: .36, H: .20 }

// ---- real crystals, measured in ångström. Each atom: { p, el }
const cells = (basis, X, R, keep) => { const out = [], n = Math.ceil(R / 2.2) + 2; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) for (const [x, y, z, el] of basis) { const p = X(x + i, y + j, z + k); if (keep(p)) out.push({ p, el }) } return out }
export function quartz(keep, R) { // the true structure of quartz: every silicon holds four oxygens, every oxygen two silicons
  const ops = [(x, y, z) => [x, y, z], (x, y, z) => [-y, x - y, z + 2 / 3], (x, y, z) => [y - x, -x, z + 1 / 3], (x, y, z) => [y, x, -z], (x, y, z) => [x - y, -y, 1 / 3 - z], (x, y, z) => [-x, y - x, 2 / 3 - z]], w = (v) => ((v % 1) + 1) % 1, basis = []
  for (const [el, ...s] of [['Si', .4697, 0, 2 / 3], ['O', .4133, .2672, .7855]]) for (const f of ops) { const q = f(...s).map(w); if (!basis.some((r) => q.every((v, i) => { const d = Math.abs(v - r[i]); return Math.min(d, 1 - d) < 1e-3 }))) basis.push([...q, el]) }
  return cells(basis, (x, y, z) => [4.913 * (x - y / 2), 5.405 * z, 4.913 * y * .8660254], R, keep)
}
export const diamond = (keep, R) => { const b = []; for (const [x, y, z] of [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]]) b.push([x, y, z, 'C'], [x + .25, y + .25, z + .25, 'C']); return cells(b, (x, y, z) => [3.567 * x, 3.567 * y, 3.567 * z], R, keep) }
export const graphite = (keep, R) => cells([[0, 0, 0, 'C'], [1 / 3, 2 / 3, 0, 'C'], [0, 0, .5, 'C'], [2 / 3, 1 / 3, .5, 'C']], (x, y, z) => [2.461 * (x - y / 2), 6.708 * z, 2.461 * y * .8660254], R, keep)
export const bondsOf = (atoms, reach) => { const out = []; for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) { const a = atoms[i].p, b = atoms[j].p; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < reach) out.push([i, j]) } return out }

// cut a stone along a plane: keep what lies at n·p <= d. Gives the shape that is left and the edge of the cut, so that the flat face can be closed
export function slice(THREE, geo, n, d) {
  const names = ['position', 'normal', 'uv'].filter((k) => geo.attributes[k]), g = geo.index ? geo.toNonIndexed() : geo, at = names.map((k) => g.attributes[k]), out = names.map(() => []), edge = [], read = (i) => at.map((a) => Array.from({ length: a.itemSize }, (_, c) => a.getComponent(i, c)))
  const far = (v) => v[0][0] * n[0] + v[0][1] * n[1] + v[0][2] * n[2] - d, put = (...vs) => { for (const v of vs) v.forEach((a, k) => out[k].push(...a)) }, cross = (a, b, x, y) => a.map((v, k) => v.map((q, c) => q + (b[k][c] - q) * (x / (x - y))))
  for (let i = 0; i < at[0].count; i += 3) {
    const t = [read(i), read(i + 1), read(i + 2)], f = t.map(far), inside = f.filter((v) => v <= 0).length; if (!inside) continue; if (inside === 3) { put(...t); continue }
    const k = f.findIndex((v) => (inside === 1 ? v <= 0 : v > 0)), [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]], [x, y, z] = [f[k], f[(k + 1) % 3], f[(k + 2) % 3]], p = cross(a, b, x, y), q = cross(a, c, x, z); edge.push([p[0], q[0]])
    if (inside === 1) put(a, p, q); else put(p, b, c, p, c, q)
  }
  const o = new THREE.BufferGeometry(); names.forEach((k, i) => o.setAttribute(k, new THREE.Float32BufferAttribute(out[i], at[i].itemSize))); return { geo: o, edge }
}
// the flat face of a cut across z: the edge is walked round once and filled
export function face(THREE, edge, z, look) {
  const key = (p) => `${Math.round(p[0] * 4000)},${Math.round(p[1] * 4000)}`, next = new Map(); for (const [a, b] of edge) for (const [p, q] of [[a, b], [b, a]]) { const k = key(p); if (key(q) !== k) next.set(k, [...(next.get(k) ?? []), q]) }
  const used = new Set(); let best = []; const ends = [...next].filter(([, l]) => l.length === 1).map(([k]) => k)
  for (const start of [...ends, ...next.keys()]) { if (used.has(start)) continue; const line = [start.split(',').map((v) => v / 4000)]; used.add(start); for (let k = start; ;) { const q = next.get(k).find((v) => !used.has(key(v))); if (!q) break; k = key(q); used.add(k); line.push(q) } if (line.length > best.length) best = line }
  const flat = best.map((p) => new THREE.Vector2(p[0], p[1])), tri = THREE.ShapeUtils.triangulateShape(flat, []), g = new THREE.BufferGeometry(), up = THREE.ShapeUtils.isClockWise(flat) ? -1 : 1
  g.setAttribute('position', new THREE.Float32BufferAttribute(flat.flatMap((p) => [p.x, p.y, z]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(flat.flatMap(() => [0, 0, look]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(flat.flatMap((p) => [p.x * .46 + .5, p.y * .69 + .5]), 2)); g.setIndex(tri.flatMap(([a, b, c]) => (up * look > 0 ? [a, b, c] : [a, c, b]))); return g
}

export function rockKit(kit) {
  const { THREE, renderer, scene, texture, binary, uniforms, small } = kit, V = (x, y, z) => new THREE.Vector3(x, y, z)
  // a set: its own little world, far from the others, with a quiet backdrop that follows the eye
  const stage = (x, { low = [.003, .005, .030], high = [.010, .016, .085], glow = [.030, .110, .300], side = [.22, .035, .30] } = {}) => {
    const group = new THREE.Group(); group.position.x = x; group.visible = false; scene.add(group)
    const back = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { ...uniforms, a: { value: V(...low) }, b: { value: V(...high) }, g: { value: V(...glow) }, s: { value: V(...side) }, uHeat: { value: 0 } }, vertexShader: 'varying vec3 vD, vR; void main(){ vD = position; vR = (viewMatrix*vec4(position,0.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 vD, vR; uniform vec3 a, b, g, s; uniform float uHeat, uTime; uniform sampler2D uNoise; float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec3 d = normalize(vD); vec3 c = mix(a, b, smoothstep(.05,.75,d.y*.5+.5)); vec3 r = normalize(vR); float n = texture2D(uNoise,r.xy*.22+uTime*.0016).r-.5, m = texture2D(uNoise,r.yx*.35-uTime*.0012+.4).g-.5; c += g*1.15*exp(-pow(length(r.xy-vec2(.10,.03))*3.4,1.6))*(1.+n*1.1); c += s*.85*exp(-pow(length(r.xy-vec2(-.30,-.20))*4.2,1.5))*(1.+m*1.3); c += g.bgr*.22*exp(-pow(length(r.xy-vec2(.36,.22))*4.8,1.5)); c *= 1.-.55*smoothstep(.16,.55,length(r.xy)); c = mix(c, vec3(.085,.014,.004)+vec3(.60,.095,.010)*.6*exp(-4.*abs(d.y+.10)), uHeat*.82); c += (hash(gl_FragCoord.xy)-.5)/200.; gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n}' }))
    back.renderOrder = -9; back.onBeforeRender = (_, __, cam) => { back.position.copy(cam.position).sub(group.position); back.updateMatrixWorld(); back.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, back.matrixWorld) }; back.frustumCulled = false; group.add(back)
    // fine dust that floats in front and behind: it gives the picture depth
    const N = small ? 60 : 130, dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, (_, i) => (rnd(i, 31) - .5) * [44, 26, 30][i % 3]), 3)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...uniforms, s: { value: V(...glow) } }, vertexShader: 'uniform float uTime; varying float vA; void main(){ vec3 p = position+vec3(sin(uTime*.12+position.y),sin(uTime*.10+position.z)*1.4,cos(uTime*.09+position.x)); vec4 w = modelViewMatrix*vec4(p,1.); float z = -w.z; vA = .5+.5*sin(position.x*9.+uTime*.6); gl_PointSize = min(46., (abs(z-20.)*1.5+5.)*18./max(z,3.)*.35); vA *= smoothstep(2.,7.,z)/(1.+abs(z-20.)*.22); gl_Position = projectionMatrix*w; }', fragmentShader: 'uniform vec3 s; varying float vA; void main(){ float r = length(gl_PointCoord-.5)*2.; gl_FragColor = vec4((s*2.+.12)*smoothstep(1.,.55,r)*vA*.55,1.); }' })); dust.frustumCulled = false; group.add(dust)
    const tint = (hue) => { const u = back.material.uniforms; u.b.value.set(...hue[0]); u.g.value.set(...hue[1]); u.s.value.set(...hue[2]); dust.material.uniforms.s.value.set(...hue[1]) }
    return { group, back, tint, heat: (v) => { back.material.uniforms.uHeat.value = v } }
  }
  // balls and sticks, set again in every picture
  const atoms = (group, most = 700, sticks = 1400) => {
    const ball = new THREE.InstancedMesh(new THREE.SphereGeometry(1, small ? 14 : 20, small ? 10 : 14), new THREE.MeshStandardMaterial({ roughness: .24, metalness: 0, envMapIntensity: 1 }), most), stick = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, small ? 6 : 8, 1, true), new THREE.MeshStandardMaterial({ roughness: .4, envMapIntensity: .9 }), sticks)
    for (const o of [ball, stick]) { o.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float edge = pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.6); outgoingLight += (diffuseColor.rgb*1.5+vec3(.05,.10,.22))*edge*(.55+.6*normal.y)*.9;\n#include <opaque_fragment>') }; o.material.customProgramCacheKey = () => 'edge' }
    const m = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), up = V(0, 1, 0), d = V(0, 0, 0), s = V(1, 1, 1), p = V(0, 0, 0); let n = 0, k = 0
    ball.setColorAt(0, c); stick.setColorAt(0, c); ball.frustumCulled = stick.frustumCulled = false; group.add(ball, stick)
    return {
      begin() { n = k = 0 },
      ball(at, r, col, glow = 0) { if (n >= most || r < .004) return; m.makeScale(r, r, r).setPosition(at[0], at[1], at[2]); ball.setMatrixAt(n, m); ball.setColorAt(n++, c.setRGB(col[0] + glow * 2.2, col[1] + glow * .55, col[2] + glow * .05)) },
      stick(a, b, r, col = [.62, .66, .72]) { if (k >= sticks || r < .004) return; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length(); if (l < 1e-4) return; q.setFromUnitVectors(up, d.divideScalar(l)); m.compose(p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, s.set(r, l, r)); stick.setMatrixAt(k, m); stick.setColorAt(k++, c.setRGB(...col)) },
      end() { ball.count = n; stick.count = k; ball.visible = n > 0; stick.visible = k > 0; ball.instanceMatrix.needsUpdate = stick.instanceMatrix.needsUpdate = true; ball.instanceColor.needsUpdate = stick.instanceColor.needsUpdate = true },
    }
  }
  // slim white arrows with a thin dark edge, always turned to the student
  const arrows = (group, most = 8) => {
    const all = Array.from({ length: most }, () => { const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: { A: { value: V(0, 0, 0) }, B: { value: V(0, 0, 0) }, uK: { value: 0 }, uW: { value: .3 }, uC: { value: V(1, 1, 1) } }, vertexShader: 'uniform vec3 A, B; uniform float uW; varying vec2 vU; varying float vL; void main(){ vec4 a = modelViewMatrix*vec4(A,1.), b = modelViewMatrix*vec4(B,1.); vec2 d = b.xy-a.xy; float l = max(length(d),.001); d /= l; vL = l/uW; vU = vec2(uv.x*(l/uW+1.)-.5, (uv.y-.5)*3.); vec4 p = mix(a,b,uv.x); p.xy += d*(uv.x-.5)*uW + vec2(-d.y,d.x)*(uv.y-.5)*3.*uW; gl_Position = projectionMatrix*p; }', fragmentShader: 'uniform float uK; uniform vec3 uC; varying vec2 vU; varying float vL; float sd(vec2 p){ float shaft = max(abs(p.y)-.16, max(-p.x, p.x-(vL-.8))); float head = max(abs(p.y)*1.25+(p.x-vL)*.72, (vL-1.05)-p.x); return min(shaft, head); } void main(){ float grow = min(1.,uK*4.), d = max(sd(vU), vU.x-vL*grow-.05), w = fwidth(d)+.01; float a = smoothstep(w,-w,d), e = smoothstep(.20,.0,d); gl_FragColor = vec4(mix(vec3(.01,.02,.05), uC, a), max(a, e*.45)*min(1.,uK*1.4)); }' }); const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 20; group.add(mesh); return mesh })
    return (i, a, b, k, w = .30, col) => { const o = all[i]; if (!o) return; o.visible = k > .01; if (!o.visible) return; const u = o.material.uniforms; u.A.value.set(...a); u.B.value.set(...b); u.uK.value = k; u.uW.value = w; u.uC.value.set(...(col ?? [1, 1, 1])) }
  }
  const hideArrows = (put, n = 8) => { for (let i = 0; i < n; i++) put(i, [0, 0, 0], [0, 0, 0], 0) }
  // a scanned stone. File: number of points, number of corners, places, normals, picture places, corners
  const shape = async (name) => {
    const raw = await binary(`${DIR}${name}.bin`), [n, m] = new Uint32Array(raw, 0, 2); let o = 8; const take = (T, k) => { const a = new T(raw.slice(o, o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(take(Int16Array, n * 3), (v) => v / 32767), 3)); g.setAttribute('normal', new THREE.BufferAttribute(take(Int16Array, n * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(take(Uint16Array, n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, m), 1)); g.computeBoundingBox(); return g
  }
  // a skin made from a photo, laid on from three sides, so that it fits any shape without a seam
  const skin = (tex, { scale = 1, tint = [1, 1, 1], much = 1, ...o } = {}) => {
    const m = new THREE.MeshStandardMaterial({ roughness: .8, ...o }); m.userData.u = { tPic: { value: tex }, uScale: { value: scale }, uTint: { value: V(...tint) }, uMuch: { value: much } }
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc, vLon;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position; vLon = normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc, vLon; uniform sampler2D tPic; uniform float uScale, uMuch; uniform vec3 uTint;').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 w = pow(abs(normalize(vLon)), vec3(5.)); w /= w.x+w.y+w.z; vec3 q = vLoc*uScale; vec3 c = texture2D(tPic,q.zy).rgb*w.x+texture2D(tPic,q.xz+.37).rgb*w.y+texture2D(tPic,q.xy+.71).rgb*w.z; diffuseColor.rgb = mix(diffuseColor.rgb, c*uTint, uMuch); }') }
    m.customProgramCacheKey = () => 'skin' + !!o.map + !!o.normalMap; return m
  }
  const pic = async (name, o) => { const t = await texture(`${DIR}${name}.webp`, { color: true, repeat: true, ...o }); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t }
  return { V, stage, atoms, arrows, hideArrows, shape, skin, pic, ready: (g) => renderer.compileAsync(g, kit.camera, scene) }
}
