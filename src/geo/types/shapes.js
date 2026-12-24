import { random, smoothstep as sm } from '../scenery.js'

// The six kinds of volcano as heights on a square of land (24 × 24), and where lava runs on each of them.
// H: height of the finished mountain. layer: the surface its inner layers follow. arrive, cover, thick, dirX, dirZ: the lava.

export const S = 12
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const value = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v }
export const fbm = (x, y, n = 5) => { let s = 0, a = .5, t = 0; for (let k = 0; k < n; k++) { s += a * value(x, y); t += a; a *= .5; const q = x * 1.62 - y * 1.18; y = x * 1.18 + y * 1.62 + 7.1; x = q + 3.7 } return s / t }
const gully = (x, z, r, f, n) => { const a = Math.atan2(z, x), w = fbm(x * .5 + 9, z * .5 + 2, 3) * 2.2; return Math.abs(fbm(Math.cos(a) * f + 20, Math.sin(a) * f + 20 + r * .12 + w * .12, n) * 2 - 1) }

const cone = (x, z, r) => 7.2 * Math.exp(-Math.max(0, r - .35) / 3.5) * (1 - .30 * (1 - gully(x, z, r, 4.2, 4)) ** 3 * sm(.6, 2.4, r)) + .12 * (fbm(x * 2, z * 2) - .5)
export const KINDS = {
  shield: { // very wide, very low: thin lava runs far
    h: (x, z, r, a) => { const w = r * (1 + .16 * Math.cos(a * 2 + .7)); return Math.max(0, 2.9 * (1 - (w / 11.8) ** 1.35)) + .16 * (fbm(x * .8, z * .8) - .5) - .5 * sm(1.35, 1.12, r) + .05 * fbm(x * 3, z * 3) },
    lava: { n: 46, vents: (k, rnd) => k < 22 ? [[.75, 2.0, 3.9, 5.3][k % 4] + rnd() * .35, 1.5] : [1.15 + rnd() * .3, 3.1 + rnd() * .3], len: 13, wide: .2, thick: .06, wander: .8, seed: 3, joint: .75 }, speed: .10,
  },
  composite: {
    h: (x, z, r) => cone(x, z, r) - 1.5 * sm(.72, .15, r),
    lava: { n: 9, vents: (k, rnd) => [k * .7 + .25 + rnd() * .3, .8], len: 6.4, wide: .27, thick: .2, wander: .25, seed: 5, joint: .5 }, speed: .075,
  },
  cinder: { // straight sides at the angle of loose gravel, a wide bowl on top, lava from the foot
    h: (x, z, r) => { const e = r * (1 + .05 * fbm(x, z)); return Math.max(0, Math.min(3.9 - e * .74, 9)) * sm(5.4, 5, e) - Math.max(0, 1.25 - e) * 1.5 * sm(1.3, 1.1, e) + .05 * fbm(x * 4, z * 4) + .1 * (fbm(x * .6, z * .6) - .5) },
    lava: { n: 9, vents: (k, rnd) => [.95 + rnd() * .35, 4.5], len: 8.5, wide: .42, thick: .3, wander: .5, seed: 8, joint: .4 }, speed: .07,
  },
  dome: { // a steep heap of sticky lava in an old broken crater
    h: (x, z, r, a) => { const q = r / (2.9 * (1 + .12 * (fbm(Math.cos(a) * 2 + 4, Math.sin(a) * 2 + 4, 3) * 2 - 1))), lump = fbm(x * 1.5, z * 1.5, 5); return 3.1 * Math.max(0, 1 - q ** 3.2) ** .55 * (.78 + .44 * lump) + 2.1 * Math.exp(-(((r - 5.6) / 1.35) ** 2)) * (.5 + .7 * fbm(Math.cos(a) * 1.7 + 8, Math.sin(a) * 1.7 + 2, 4)) * sm(-1, .35, Math.cos(a - 1.1) * -1 + .45) + .16 * (fbm(x * 1.2, z * 1.2) - .5) },
    lava: { n: 7, vents: (k, rnd) => [.75 + k * .13, 1.2], len: 4.6, wide: .72, thick: .62, wander: .12, seed: 2, joint: .3 }, speed: .045,
  },
  caldera: { // a mountain that fell into itself
    h: (x, z, r, a) => { const R = 4.7 * (1 + .06 * Math.cos(a * 3 + 1)), out = 3.5 * Math.exp(-Math.max(0, r - R) / 3.3) * (.72 + .42 * fbm(Math.cos(a) * 2.4 + 5, Math.sin(a) * 2.4 + 5, 4) + .12 * gully(x, z, r, 4, 4)), isle = 1.25 * Math.max(0, 1 - Math.hypot(x + 1.7, z + 1.1) / 1.25); return r > R ? out : Math.max(-.9 + .15 * fbm(x, z) + isle, out - (R - r) * 4.6 * (.8 + .4 * fbm(a * 3, r * 2))) },
    old: (x, z, r) => cone(x, z, r) * .98 - 1.2 * sm(.7, .1, r), lava: { n: 0, vents: () => [0, 1], len: 1, wide: .1, thick: 0, wander: 0, seed: 4, joint: 0 }, speed: .08,
  },
  fissure: { // no mountain at all: sheet over sheet of lava from a long crack
    h: (x, z) => { const v = 1.9 + .25 * (fbm(x * .35, z * .35) - .5), d = x - 6.7 - 1.5 * (fbm(z * .28, 3) - .5) * 2, cut = v - 2.7 * sm(2.9, .2, Math.abs(d)), step = Math.round(cut / .42) * .42; return cut * .25 + step * .75 + .05 * fbm(x * 2, z * 2) - .22 * sm(.35, .05, Math.abs(x + 2 + .35 * Math.sin(z * .8))) },
    lava: { n: 90, line: true, vents: (k, rnd) => [k % 2 ? 0 : Math.PI, 0], len: 9, wide: .34, thick: .09, wander: .7, seed: 6, joint: 1 }, speed: .085,
  },
}

export function make(kind, N) {
  const K = KINDS[kind], M = N * N, out = { H: new Float32Array(M), layer: new Float32Array(M), arrive: new Float32Array(M).fill(2), cover: new Float32Array(M), thick: new Float32Array(M), dirX: new Float32Array(M), dirZ: new Float32Array(M), top: 0, speed: K.speed }
  const d = 2 * S / (N - 1), pos = (i) => -S + i * d
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = pos(i), z = pos(j), r = Math.hypot(x, z), a = Math.atan2(z, x), k = j * N + i; out.H[k] = K.h(x, z, r, a); out.layer[k] = K.old ? K.old(x, z, r, a) : out.H[k]; out.top = Math.max(out.top, out.layer[k]) }
  // lava: threads that run downhill with a little of their old direction, and leave a trail with the time they passed
  const L = K.lava, rnd = random(L.seed * 97 + 1), H = out.H
  const h = (x, z) => { const a = Math.min(N - 1.01, Math.max(0, (x + S) / d)), b = Math.min(N - 1.01, Math.max(0, (z + S) / d)), i = Math.floor(a), j = Math.floor(b), k = j * N + i, s = a - i, t = b - j; return (H[k] * (1 - s) + H[k + 1] * s) * (1 - t) + (H[k + N] * (1 - s) + H[k + N + 1] * s) * t }
  for (let n = 0; n < L.n; n++) {
    const [a0, r0] = L.vents(n, rnd); let x = Math.cos(a0) * r0, z = Math.sin(a0) * r0, vx = Math.cos(a0), vz = Math.sin(a0), gone = 0
    if (L.line) { z = (rnd() * 2 - 1) * 10.5; x = -2 - .35 * Math.sin(z * .8) }
    const len = L.len * (.62 + .38 * rnd()), start = L.line ? rnd() * .1 : rnd() * .06, phase = rnd() * 9
    while (gone < len && Math.abs(x) < S && Math.abs(z) < S) {
      const e = .16, gx = (h(x - e, z) - h(x + e, z)) / (2 * e), gz = (h(x, z - e) - h(x, z + e)) / (2 * e), w = (fbm(x * .55 + phase, z * .55 + phase, 3) - .5) * 2 * L.wander
      vx = vx * .8 + gx * .75 - vz * w * .35; vz = vz * .8 + gz * .75 + vx * w * .35
      const l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l; x += vx * .07; z += vz * .07; gone += .07
      const t = start + (1 - start) * (gone / L.len) ** .9, fat = L.wide * (.75 + .55 * fbm(gone * .8 + phase, phase, 2)) * (1 + (gone / len) ** 2 * L.joint), R = Math.ceil(fat * 1.5 / d), ci = Math.round((x + S) / d), cj = Math.round((z + S) / d), nose = Math.sqrt(Math.max(0, 1 - Math.max(0, gone / len - .82) / .18))
      for (let j = Math.max(0, cj - R); j <= Math.min(N - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(N - 1, ci + R); i++) {
        const q = Math.hypot(pos(i) - x, pos(j) - z) / fat; if (q > 1.4) continue
        const k = j * N + i, c = sm(1.35, .55, q) * nose; if (c <= .01) continue
        if (c > out.cover[k]) { out.cover[k] = c; out.dirX[k] = vx; out.dirZ[k] = vz; out.thick[k] = Math.max(out.thick[k], L.thick * Math.sqrt(Math.max(0, 1 - (q / 1.4) ** 2)) * nose) }
        out.arrive[k] = Math.min(out.arrive[k], t + q * .02)
      }
    }
  }
  return out
}
