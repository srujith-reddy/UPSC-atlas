// How earthquake waves really bend inside the Earth. Speeds (km/s) by depth follow the standard Earth model PREM;
// a wave is followed down step by step until it turns, and comes up the same way. The shadow zones come out by themselves.
const KM = 6371, CORE = 3480, INNER = 1221.5
// depth, P speed, S speed
const M = [[0, 5.8, 3.2], [24, 6.8, 3.9], [25, 8.1, 4.49], [220, 8.0, 4.42], [221, 8.56, 4.64], [400, 8.9, 4.77], [401, 9.13, 4.93], [600, 10.16, 5.52], [670, 10.27, 5.57], [671, 10.75, 5.95], [771, 11.07, 6.24], [1271, 11.73, 6.56], [1771, 12.29, 6.82], [2271, 12.85, 7.06], [2741, 13.68, 7.27], [2891, 13.72, 7.26], [2892, 8.06, 0], [3371, 8.91, 0], [3871, 9.57, 0], [4371, 9.98, 0], [5149, 10.36, 0], [5150, 11.03, 3.5], [6371, 11.26, 3.67]]
const speed = (r, k) => { const d = KM - r; let i = 1; while (i < M.length - 1 && M[i][0] < d) i++; const a = M[i - 1], b = M[i], t = Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t }

// one path: points [angle from the epicentre in degrees, distance from the centre 0–1, minutes]
function path(p, k) {
  const pts = [[0, 1, 0]]; let r = KM, a = 0, t = 0, low = KM
  while (r > 0) { // thin shells, each with one speed: inside a shell the path is a straight line, so angle and time are exact
    const h = Math.min(r, r > KM - 40 ? 2 : 8), v = speed(r - h / 2, k), c = p * v, r2 = r - h; if (k === 2 && r - h / 2 < CORE) return { pts, stopped: true, low: CORE, end: a * 57.2958 }
    if (c >= r) break // it cannot enter the faster shell
    if (c >= r2) { a += Math.acos(c / r); t += Math.sqrt(r * r - c * c) / v; low = c; pts.push([a * 57.2958, c / KM, t / 60]); break }
    a += Math.acos(c / r) - Math.acos(c / r2); t += (Math.sqrt(r * r - c * c) - Math.sqrt(r2 * r2 - c * c)) / v; r = r2; low = r; pts.push([a * 57.2958, r / KM, t / 60])
  }
  for (let i = pts.length - 2, A = pts.at(-1)[0], T = pts.at(-1)[2]; i >= 0; i--) pts.push([2 * A - pts[i][0], pts[i][1], 2 * T - pts[i][2]])
  return { pts, end: 2 * a * 57.2958, low, minutes: pts.at(-1)[2] }
}
// choose paths that come up at the wanted angles
const pick = (k, want, ok) => { const all = []; for (let p = 0; p <= KM / 5.8; p += .5) { const x = path(p, k); if (!x.stopped && ok(x)) all.push(x) } return want.map((w) => all.reduce((b, x) => (Math.abs(x.end - w) < Math.abs(b.end - w) ? x : b))) }
// the last waves before the shadow creep along the edge of the core and then come up: they reach a little farther than any straight-going wave
const creep = (k, to) => { let x = null; for (let p = 200; p < 700; p += .5) { const q = path(p, k); if (!q.stopped && q.low > CORE && (!x || q.end > x.end)) x = q } const m = x.pts.reduce((b, q, i) => (q[1] < x.pts[b][1] ? i : b), 0), more = Math.max(0, to - x.end), slow = CORE / speed(CORE + 1, k) / 57.2958 / 60; const run = Array.from({ length: 8 }, (_, i) => [x.pts[m][0] + more * (i + 1) / 8, x.pts[m][1], x.pts[m][2] + slow * more * (i + 1) / 8]); return { ...x, end: x.end + more, pts: [...x.pts.slice(0, m + 1), ...run, ...x.pts.slice(m + 1).map(([a, r, t]) => [a + more, r, t + slow * more])] } }
export function rays() {
  const direct = (x) => x.low > CORE, through = (x) => x.low < CORE && x.end >= 143.5
  // straight through the middle first, then further and further from it, as long as the paths stay in order
  const inner = () => { const out = []; for (let p = 1; p < 110; p += 1) { const x = path(p, 1); if (x.end < 145 || (out.length && x.end > out.at(-1).end + .5)) break; out.push(x) } return Array.from({ length: 14 }, (_, i) => out[Math.round((13 - i) * (out.length - 1) / 13)]) }
  return {
    p: [...pick(1, [12, 25, 38, 52, 66, 80, 91], direct), creep(1, 105), ...pick(1, [145, 152, 162, 172, 180], through)],
    s: [...pick(2, [12, 25, 38, 52, 66, 80, 91], direct), creep(2, 105), ...[0, 90, 180, 270, 360, 430].map((p) => path(p, 2)).filter((x) => x.stopped)],
    // many more paths, for the line of the wave front
    fp: [...pick(1, Array.from({ length: 23 }, (_, i) => 4 + i * 4), direct), creep(1, 98), creep(1, 101), creep(1, 105), ...inner()],
    fs: [...pick(2, Array.from({ length: 23 }, (_, i) => 4 + i * 4), direct), creep(2, 99), creep(2, 102), creep(2, 105), ...Array.from({ length: 12 }, (_, i) => path(470 - i * 42, 2)).filter((x) => x.stopped)],
  }
}

// Saves the paths for the scene, with about 60 points each. Run again after a change: node scripts/geo/rays.mjs
import { writeFileSync } from 'node:fs'
const thin = (most) => ({ pts }) => { const n = Math.min(most, pts.length - 1); return Array.from({ length: n + 1 }, (_, i) => pts[Math.round(i * (pts.length - 1) / n)].map((x) => +x.toFixed(4))) }
const all = rays(); for (const k of ['fp', 'fs']) all[k] = all[k].filter((x, i, l) => x.stopped || !l[i + 1] || l[i + 1].stopped || (x.end < l[i + 1].end && x.pts.at(-1)[2] < l[i + 1].pts.at(-1)[2])) // no kinks in the front
 writeFileSync('src/geo/inside/rays.json', JSON.stringify({ p: all.p.map(thin(60)), s: all.s.map(thin(60)), fp: all.fp.map(thin(26)), fs: all.fs.map(thin(26)) }) + '\n')
