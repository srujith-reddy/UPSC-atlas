import { DIR, rnd } from './kit.js'
import { unpack } from './unpack.js'

// Things made from real scans: corals, shells, trees, ferns. All are kept once and drawn many times.
const made = new WeakMap(), keep = (kit, name, f) => { const m = made.get(kit.renderer) ?? made.set(kit.renderer, {}).get(kit.renderer); return (m[name] ??= f()) }

// one above the other in one picture file → a pile of pictures for the graphics card
export const pile = (kit, src, size, n, { aniso = 4, srgb = false } = {}) => keep(kit, src, async () => {
  const { THREE, texture } = kit, t = await texture(src), data = await unpack(t.image, size, size * n)
  return Object.assign(new THREE.DataArrayTexture(new Uint8Array(data.buffer), size, size, n), { format: THREE.RGBAFormat, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: aniso, needsUpdate: true })
})
// a scanned model (scripts/geo/model.py); `open`: how much sky each point sees
export const model = (kit, name) => keep(kit, 'm:' + name, async () => {
  const { THREE, binary } = kit, raw = await binary(`${DIR}${name}.bin`), [n, m] = new Uint32Array(raw, 0, 2); let o = 8; const take = (T, k) => { const a = new T(raw.slice(o, o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(take(Int16Array, n * 3), (v) => v / 32767), 3)); g.setAttribute('normal', new THREE.BufferAttribute(take(Int16Array, n * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(take(Uint16Array, n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, m), 1)); if (raw.byteLength >= o + n) g.setAttribute('open', new THREE.BufferAttribute(take(Uint8Array, n), 1, true)); else g.setAttribute('open', new THREE.BufferAttribute(new Uint8Array(n).fill(230), 1, true)); return g
})
// a small fish, 1 long, that looks along +x. It is made of rings, a forked tail and fins
export function fish(THREE) {
  const P = [], I = [], C = [], NR = 14, NS = 10, ring = (t) => { const x = .5 - t * .86, h = .165 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .045)), .72) * (1 - .30 * t) + .012, w = h * .46; return [x, h, w] }
  for (let i = 0; i <= NR; i++) { const [x, h, w] = ring(i / NR); for (let j = 0; j < NS; j++) { const a = j / NS * 6.2832; P.push(x, Math.sin(a) * h, Math.cos(a) * w); C.push(i / NR, Math.sin(a) * .5 + .5, 0) } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS; I.push(a, a + NS, b, b, a + NS, b + NS) }
  const fin = (pts, k) => { const o = P.length / 3; pts.forEach(([x, y, z = 0], i) => { P.push(x, y, z); C.push(.5 - x, i / pts.length, k) }); for (let i = 1; i < pts.length - 1; i++) I.push(o, o + i, o + i + 1) }
  fin([[-.33, 0], [-.40, .05], [-.62, .19], [-.52, .02], [-.52, -.02], [-.62, -.19], [-.40, -.05]], 1); fin([[.18, .14], [.12, .23], [-.05, .235], [-.24, .15], [-.27, .06], [-.05, .13]], 1); fin([[-.02, -.13], [-.12, -.22], [-.24, -.14], [-.24, -.06]], 1); fin([[.2, -.12], [.08, -.26], [.06, -.13]], 1); fin([[.18, -.02, .07], [.03, -.09, .17], [.05, .02, .13]], 1)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
export const rand = rnd
