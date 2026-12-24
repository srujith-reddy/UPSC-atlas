import * as THREE from 'three'
import { random, trees } from '../scenery.js'

// A small Indian town for the block that shakes: flat-roof houses with water tanks, blocks of flats, shops, brick and tiled houses, roads, fields, poles and trees.
// Everything is drawn here (no downloads). The ground picture holds the roads, the fields and the shadows. move(go, damage) puts every thing where the ground has carried it.
const C = 512, N = 4, S = C * N // the picture is a table of 4 × 4 squares
const X = 9, Z = 4.5, PX = 2048 / (2 * X), SUN = [.58, -.76] // where a shadow falls, for a height of 1

function picture(rnd) {
  const cv = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = cv.getContext('2d')
  const cell = (i, draw) => { g.save(); g.translate((i % N) * C, Math.floor(i / N) * C); g.beginPath(); g.rect(0, 0, C, C); g.clip(); draw(); g.restore() }
  const base = (c, dirt = 1) => { // plaster: patches, rain marks, a dark foot
    g.fillStyle = c; g.fillRect(0, 0, C, C)
    for (let i = 0; i < 260; i++) { const r = 10 + rnd() * 70; g.fillStyle = rnd() < .5 ? `rgba(255,250,235,${.035 * dirt})` : `rgba(70,58,44,${.045 * dirt})`; g.beginPath(); g.ellipse(rnd() * C, rnd() * C, r, r * (.4 + rnd()), rnd() * 3, 0, 7); g.fill() }
    for (let i = 0; i < 46; i++) { const x = rnd() * C, y = rnd() * C * .5, h = 40 + rnd() * 190, k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, `rgba(52,44,36,${.20 * dirt})`); k.addColorStop(1, 'rgba(52,44,36,0)'); g.fillStyle = k; g.fillRect(x, y, 2 + rnd() * 7, h) }
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.fillRect(rnd() * C, rnd() * C, 2, 2) }
    const f = g.createLinearGradient(0, C * .86, 0, C); f.addColorStop(0, 'rgba(48,36,26,0)'); f.addColorStop(1, 'rgba(48,36,26,.55)'); g.fillStyle = f; g.fillRect(0, C * .86, C, C * .14)
  }
  const glass = (x, y, w, h, frame = '#5a4632') => { // a window set into the wall: shade above, frame, panes, bars, sill
    g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(x - 7, y - 9, w + 18, h + 14); g.fillStyle = frame; g.fillRect(x - 5, y - 5, w + 10, h + 10)
    const k = g.createLinearGradient(x, y, x + w * .6, y + h); k.addColorStop(0, '#0c1319'); k.addColorStop(.55, rnd() < .3 ? '#6b5a3c' : '#1f2f3a'); k.addColorStop(1, '#405663'); g.fillStyle = k; g.fillRect(x, y, w, h)
    if (rnd() < .45) { g.fillStyle = ['rgba(190,170,140,.55)', 'rgba(120,60,50,.5)', 'rgba(90,110,120,.5)'][Math.floor(rnd() * 3)]; g.fillRect(x, y, w * (.25 + rnd() * .3), h) }
    g.fillStyle = frame; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillStyle = 'rgba(15,15,15,.75)'; for (let i = 1; i < 7; i++) g.fillRect(x, y + (h * i) / 7, w, 1.6)
    g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x, y, w, h * .16); g.fillStyle = 'rgba(235,228,214,.8)'; g.fillRect(x - 9, y + h + 5, w + 18, 6); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 9, y + h + 11, w + 18, 5)
  }
  const door = (x, y, w, h, c) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 6, y - 8, w + 14, h + 8); g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; for (const k of [.08, .54]) g.strokeRect(x + w * .14, y + h * k, w * .72, h * .36) }
  const wall = (c, floors, bays, o = {}) => () => {
    base(c, o.dirt); const fh = C / floors, bw = C / bays
    if (o.brick) { for (let y = 0; y < C; y += 11) for (let x = (y / 11 % 2) * 14 - 14; x < C; x += 28) { const l = 34 + rnd() * 20; g.fillStyle = `hsl(${10 + rnd() * 10},${40 + rnd() * 18}%,${l * .8}%)`; g.fillRect(x + 1, y + 1, 26, 9) } g.fillStyle = '#9b958a'; for (let f = 0; f <= floors; f++) g.fillRect(0, f * fh - 14, C, 28); for (const x of [0, C / 2 - 14, C - 28]) g.fillRect(x, 0, 28, C) }
    for (let f = 0; f < floors; f++) { const y = f * fh, low = f === floors - 1; g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(0, y + 1, C, 5); if (o.band) { g.fillStyle = o.band; g.fillRect(0, y + 6, C, 9) }
      for (let b = 0; b < bays; b++) { const w = bw * .44, x = b * bw + bw * .28, h = fh * .42, top = y + fh * .30
        if (low && o.shop) { const c2 = ['#7d8a90', '#5b7f8c', '#8a6d4a', '#66705f'][b % 4]; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(b * bw + 10, y + fh * .30, bw - 20, fh * .70); if (b % 3 !== 1) { g.fillStyle = c2; g.fillRect(b * bw + 14, y + fh * .32, bw - 28, fh * .68); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 16; i++) g.fillRect(b * bw + 14, y + fh * (.32 + i * .0425), bw - 28, 2.5) } else { g.fillStyle = '#17130f'; g.fillRect(b * bw + 14, y + fh * .32, bw - 28, fh * .68); for (let i = 0; i < 26; i++) { g.fillStyle = `hsl(${rnd() * 360},35%,${25 + rnd() * 22}%)`; g.fillRect(b * bw + 18 + rnd() * (bw - 48), y + fh * (.45 + rnd() * .45), 10 + rnd() * 10, 8 + rnd() * 12) } }
          g.fillStyle = ['#8f2f27', '#27506e', '#c08a2b', '#2f6347'][b % 4]; g.fillRect(b * bw + 6, y + fh * .10, bw - 12, fh * .18); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(b * bw + 20, y + fh * .16, bw * .5, fh * .05) }
        else if (low && b === (o.door ?? 1)) door(x + w * .1, y + fh * .28, w * .8, fh * .72, o.wood ?? '#5a3a22')
        else if (!(o.blank && b % 2)) glass(x, top, w, h, o.frame) } }
    if (o.ac) for (let i = 0; i < 3; i++) { const x = rnd() * (C - 60), y = Math.floor(rnd() * floors) * fh + fh * .78; g.fillStyle = '#d9d8d2'; g.fillRect(x, y, 46, 28); g.fillStyle = '#4a4d4e'; g.beginPath(); g.arc(x + 17, y + 14, 10, 0, 7); g.fill() }
    g.fillStyle = 'rgba(70,72,74,.7)'; if (o.pipe) g.fillRect(C - 26, 0, 7, C)
  }
  cell(0, wall('#ddcfb4', 2, 3, { band: 'rgba(150,84,52,.7)', pipe: 1 })); cell(1, wall('#d4c6ac', 2, 3, { blank: 1, door: 9 }))
  cell(2, wall('#cfcabf', 4, 4, { ac: 1, band: 'rgba(120,96,80,.55)', frame: '#43484c', pipe: 1, door: 2 })); cell(3, wall('#c6c0b4', 4, 3, { ac: 1, blank: 1, door: 9, frame: '#43484c' }))
  cell(4, wall('#c9b48f', 2, 4, { shop: 1, band: 'rgba(90,60,40,.6)' })); cell(5, wall('#8d5a43', 2, 3, { brick: 1, frame: '#3b3d3f', dirt: .5 })); cell(6, wall('#d8c49c', 1, 3, { wood: '#2f5a63', dirt: 1.6 }))
  cell(7, () => { base('#a39d92', 2); g.strokeStyle = 'rgba(60,54,46,.4)'; g.lineWidth = 3; g.strokeRect(C * .33, -5, 1, C + 9); g.strokeRect(-5, C * .55, C + 9, 1) })
  cell(8, () => { base('#7d3f2a', 1); for (let y = 0; y < C; y += 20) for (let x = 0; x < C; x += 16) { g.fillStyle = `hsl(${12 + rnd() * 9},${42 + rnd() * 16}%,${22 + rnd() * 17}%)`; g.beginPath(); g.roundRect(x + .5, y, 15, 23, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x, y + 18, 16, 3) } })
  cell(9, () => { base('#1b1c1e', .6); g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 30; y < C; y += 70) g.fillRect(0, y, C, 10) }); cell(10, () => base('#d9ceb9', 1.5)); cell(11, () => base('#8f8b83', 2))
  cell(12, () => { base('#8b9296', 1.8); for (let x = 0; x < C; x += 22) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, 0, 8, C); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 11, 0, 5, C) } for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(120,58,24,.18)'; g.fillRect(rnd() * C, rnd() * C, 20 + rnd() * 60, 30 + rnd() * 90) } })
  cell(13, () => { base('#4b3a2a', 1) }); cell(14, () => { base('#ece9e2', .5); g.fillStyle = '#141b21'; g.fillRect(0, C * .18, C, C * .34) }); cell(15, () => base('#6b675f', 2.4))
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

// joins boxes and roofs into one shape; each side looks at one square of the picture
function builder() {
  const pos = [], nor = [], uv = [], ix = []
  const quad = (p, cell, w = 1, h = 1) => { const a = new THREE.Vector3(...p[0]), n = new THREE.Vector3(...p[1]).sub(a).cross(new THREE.Vector3(...p[3]).sub(a)).normalize(), k = pos.length / 3, u = (cell % N) / N, v = 1 - Math.floor(cell / N) / N, e = 1.5 / S, s = 1 / N - 2 * e
    p.forEach((q, i) => { pos.push(...q); nor.push(n.x, n.y, n.z); uv.push(u + e + s * w * (i === 1 || i === 2 ? 1 : 0), v - 1 / N + e + s * (i > 1 ? h : 0)) }); ix.push(k, k + 1, k + 2, k, k + 2, k + 3) }
  const box = (w, h, d, x, y, z, front, side = front, top = front, k = 1) => { const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h
    quad([[a, y, e], [b, y, e], [b, t, e], [a, t, e]], front, k, k); quad([[b, y, c], [a, y, c], [a, t, c], [b, t, c]], front, k, k); quad([[b, y, e], [b, y, c], [b, t, c], [b, t, e]], side, k, k); quad([[a, y, c], [a, y, e], [a, t, e], [a, t, c]], side, k, k); quad([[a, t, e], [b, t, e], [b, t, c], [a, t, c]], top, k, k); quad([[a, y, c], [b, y, c], [b, y, e], [a, y, e]], 13, k, k) }
  const drum = (r, h, x, y, z, cell, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (t, yy, q = r) => [x + Math.sin(t) * q, yy, z + Math.cos(t) * q]; quad([p(a, y), p(b, y), p(b, y + h), p(a, y + h)], cell, .2); quad([p(a, y + h), p(b, y + h), p(b, y + h * 1.12, r * .3), p(a, y + h * 1.12, r * .3)], cell, .2, .2) } }
  const done = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g }
  return { quad, box, drum, done }
}
const flatRoof = (b, w, h, d, tank = 1) => { const t = .012, p = .035; for (const s of [-1, 1]) { b.box(w + .012, p, t, 0, h, s * (d / 2), 10, 10, 11, .3); b.box(t, p, d, s * (w / 2), h, 0, 10, 10, 11, .3) } b.box(w * .34, .085, d * .36, -w * .26, h, -d * .22, 10, 10, 7, .6); if (tank) { b.box(.09, .02, .09, w * .25, h, -d * .2, 11, 11, 11, .2); b.drum(.038, .07, w * .25, h + .02, -d * .2, 9) } }
const KINDS = [
  { w: .44, d: .36, h: .30, make: (b, w, h, d) => { b.box(w + .03, .018, d + .03, 0, 0, 0, 15); b.box(w, h, d, 0, 0, 0, 0, 1, 7); b.box(w * .55, .012, .075, w * .1, h / 2, d / 2 + .035, 11, 11, 11, .2); b.box(w * .55, .04, .007, w * .1, h / 2 + .01, d / 2 + .07, 14, 14, 14, .1); for (const y of [.40, .90]) b.box(w * .96, .007, .032, 0, h * y, d / 2 + .014, 11, 11, 11, .2); flatRoof(b, w, h, d) } },
  { w: .50, d: .42, h: .66, make: (b, w, h, d) => { b.box(w + .03, .02, d + .03, 0, 0, 0, 15); b.box(w, h, d, 0, 0, 0, 2, 3, 7); for (let f = 1; f < 4; f++) for (const x of [-.27, .27]) for (const s of [-1, 1]) { b.box(w * .30, .011, .07, x * w, h * f / 4, s * (d / 2 + .034), 11, 11, 11, .2); b.box(w * .30, .036, .007, x * w, h * f / 4 + .01, s * (d / 2 + .066), 10, 10, 10, .2) } flatRoof(b, w, h, d); b.drum(.034, .062, w * .1, h, -d * .3, 9) } },
  { w: .46, d: .34, h: .15, make: (b, w, h, d) => { b.box(w + .05, .016, d + .07, 0, 0, .01, 15); b.box(w, h, d, 0, 0, 0, 6, 6, 7); const y = h - .008, r = h + .115, a = w / 2 + .035, e = d / 2 + .065; b.quad([[-a, y, e], [a, y, e], [a, r, 0], [-a, r, 0]], 8); b.quad([[a, y, -e], [-a, y, -e], [-a, r, 0], [a, r, 0]], 8); for (const s of [-1, 1]) { const x = s * w / 2; b.quad(s > 0 ? [[x, h, d / 2], [x, h, -d / 2], [x, r, 0], [x, r, 0]] : [[x, h, -d / 2], [x, h, d / 2], [x, r, 0], [x, r, 0]], 10) } for (const x of [-.45, -.15, .15, .45]) b.box(.011, h - .01, .011, x * w, 0, d / 2 + .052, 13, 13, 13, .1) } },
  { w: .60, d: .32, h: .29, make: (b, w, h, d) => { b.box(w, h, d, 0, 0, 0, 4, 1, 7); for (let i = 0; i < 4; i++) { const x = (-.375 + i * .25) * w, y = h * .37; b.quad([[x - .065, y - .028, d / 2 + .075], [x + .065, y - .028, d / 2 + .075], [x + .065, y, d / 2], [x - .065, y, d / 2]], i % 2 ? 12 : 8, .3, .3) } flatRoof(b, w, h, d, 1) } },
  { w: .42, d: .36, h: .29, make: (b, w, h, d) => { b.box(w, h, d, 0, 0, 0, 5, 5, 7); for (const x of [-.46, 0, .46]) for (const z of [-.45, .45]) { b.box(.026, .055, .026, x * w, h, z * d, 11, 11, 11, .1); for (const k of [-.006, .006]) b.box(.003, .05, .003, x * w + k, h + .055, z * d, 13, 13, 13, .1) } b.box(w * .4, .012, .07, 0, h / 2, d / 2 + .03, 11, 11, 11, .2) } },
  { w: .40, d: .30, h: .13, make: (b, w, h, d) => { b.box(w, h, d, 0, 0, 0, 5, 5, 7); const e = d / 2 + .03, a = w / 2 + .03; b.quad([[-a, h + .005, e], [a, h + .005, e], [a, h + .05, -e], [-a, h + .05, -e]], 12); b.quad([[a, h + .003, e], [-a, h + .003, e], [-a, h + .048, -e], [a, h + .048, -e]], 13) } },
]

const ROAD = 1.95, BACK = -1.35, CROSS = [-4.7, 3.1]
export function buildTown(uniforms, small) {
  const rnd = random(23), map = picture(rnd), mat = new THREE.MeshStandardMaterial({ map, roughness: .86 }), group = new THREE.Group(), homes = [], col = new THREE.Color()
  const clear = (x, z, r) => Math.abs(x) > .3 + r && CROSS.every((c) => Math.abs(x - c) > .17 + r) && Math.abs(z - ROAD) > .2 + r * .6 && Math.abs(z - BACK) > .15 + r * .6 && Math.abs(x) < X - r - .1 && Math.abs(z) < Z - r - .1
  const row = (z, face, from, to, list, gap, skip) => { for (let x = from; x < to;) { const k = list[Math.floor(rnd() * list.length)], K = KINDS[k], px = x + K.w / 2; x += K.w + gap * (.4 + rnd()); if (!clear(px, 0.4, K.w / 2) || rnd() < skip) continue; homes.push({ k, x: px, z: z + face * (rnd() * .04), a: (face > 0 ? 0 : Math.PI) + (rnd() - .5) * .05, s: .92 + rnd() * .18 }) } }
  row(ROAD - .48, 1, -8, 8, [1, 0, 3, 3, 4, 1], .10, .04); row(ROAD + .46, 1, -8.2, 8.2, [0, 2, 3, 0, 4], .18, .12); row(ROAD - 1.05, -1, -7.4, 6.6, [0, 2, 4, 1, 0], .22, .2)
  row(BACK + .42, 1, -7.6, 6.8, [0, 4, 2, 1], .24, .18); row(BACK - .40, 1, -7.8, 7.2, [2, 0, 5, 1, 2], .28, .2); row(ROAD + 1.5, 1, -7.6, 7.6, [2, 5, 0, 2], .75, .3); for (let i = homes.length - 1; i >= 0; i--) if (homes[i].z > 2.95 && Math.abs(homes[i].x) < 3.9) homes.splice(i, 1); row(-3.0, 1, -6.4, 2.6, [2, 5, 2], .9, .45)
  for (const [x, z, k] of [[-3.3, 3.25, 0], [-2.55, 3.2, 1], [-1.9, 3.3, 4], [-1.15, 3.2, 3], [-3.0, 4.05, 2], [-2.2, 4.0, 0], [-1.4, 4.0, 1], [-.8, 3.95, 2], [1.0, 3.3, 0], [1.75, 3.9, 4]]) homes.push({ k, x, z, a: 0, s: 1 }) // near the epicentre
  const tower = { x: 6.2, z: -.35 }; for (let i = homes.length - 1; i >= 0; i--) { const h = homes[i]; if (Math.hypot(h.x - tower.x, h.z - tower.z) < .5) homes.splice(i, 1) }
  const sets = KINDS.map((K, k) => { const b = builder(); K.make(b, K.w, K.h, K.d); const list = homes.filter((h) => h.k === k), m = new THREE.InstancedMesh(b.done(), mat, list.length); list.forEach((h, i) => { h.m = m; h.i = i; m.setColorAt(i, col.set(['#ffffff', '#fff1dc', '#f4e3e0', '#e4eef2', '#fff6c9', '#e9f2df', '#f7d9bf'][Math.floor(rnd() * 7)]).multiplyScalar(.82 + rnd() * .2)) }); return m })
  // the overhead water tank that every Indian town has, electric poles, cars, rubble
  const one = (make, n) => { const b = builder(); make(b); const m = new THREE.InstancedMesh(b.done(), mat, n); sets.push(m); return m }
  const water = one((b) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; b.box(.026, .62, .026, Math.sin(a) * .15, 0, Math.cos(a) * .15, 11, 11, 11, .2) } for (const y of [.2, .42]) b.drum(.162, .016, 0, y, 0, 11); b.drum(.10, .06, 0, .56, 0, 11); b.drum(.235, .2, 0, .62, 0, 10, 24) }, 1)
  const poles = []; for (let x = -8.6; x < 8.8; x += .78) poles.push([x, ROAD + .24]); const pole = one((b) => { b.box(.014, .40, .014, 0, 0, 0, 11, 11, 11, .1); b.box(.008, .008, .12, 0, .355, 0, 13, 13, 13, .1); b.box(.008, .008, .09, 0, .315, 0, 13, 13, 13, .1) }, poles.length)
  const wires = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((poles.length - 1) * 2 * 6 * 3), 3)), new THREE.LineBasicMaterial({ color: 0x14161a, transparent: true, opacity: .7 })); wires.frustumCulled = false
  const cars = []; for (let i = 0; i < 26; i++) { const x = -8.6 + rnd() * 17.2, s = i % 2 ? 1 : -1; if (Math.abs(x) > .4) cars.push([x, ROAD + s * .065, s > 0 ? 0 : Math.PI]) } const car = one((b) => { b.box(.105, .024, .046, 0, .012, 0, 10, 10, 10, .2); b.box(.058, .024, .040, -.006, .034, 0, 9, 9, 10, .2); for (const x of [-.032, .032]) b.box(.02, .018, .049, x, 0, 0, 9, 9, 9, .1) }, cars.length); cars.forEach((_, i) => car.setColorAt(i, col.set(['#ffffff', '#b8bcc0', '#8d1f1c', '#3a4450', '#e0c040', '#ffffff', '#24507a'][i % 7])))
  const bits = []; for (const h of homes) { const r = Math.hypot(h.x + 1.76, h.z - 4.5); if (r < 3.6) for (let i = 0; i < 16; i++) bits.push([h.x + (rnd() - .5) * .62, h.z + (rnd() - .5) * .56, .02 + rnd() * .045, rnd() * 6, rnd() * 6]) } const rubble = one((b) => b.box(1, .6, .8, 0, 0, 0, 11, 15, 10, .3), Math.max(1, bits.length)); bits.forEach((_, i) => rubble.setColorAt(i, col.setScalar(.7 + rnd() * .4)))
  // trees: small ones between the houses, rows along the fields, thick groves outside
  const [tree, leaf] = trees(uniforms), wood = [], MAX = small ? 420 : 1100
  for (let k = 0; k < 30000 && wood.length < MAX; k++) { const x = (rnd() * 2 - 1) * (X - .12), z = (rnd() * 2 - 1) * (Z - .12); if (!clear(x, z, .05) || homes.some((h) => Math.abs(h.x - x) < KINDS[h.k].w / 2 + .07 && Math.abs(h.z - z) < KINDS[h.k].d / 2 + .1)) continue; const wild = Math.sin(x * 1.3 + 2) * Math.cos(z * 1.7 + 1) + Math.sin(x * 3.1 - z * 2.2) * .4, field = z < -2.1 || (z > 2.9 && Math.abs(x) > 3.4); if (field ? wild < .62 : wild + rnd() * 1.1 < .35) continue; const s = .045 + rnd() * rnd() * .085; wood.push([x, z, s, rnd() * 6]) }
  const crowns = new THREE.InstancedMesh(tree, leaf, wood.length); wood.forEach((_, i) => crowns.setColorAt(i, col.setHSL(.21 + rnd() * .11, .42 + rnd() * .2, .055 + rnd() * .075))); sets.push(crowns)
  sets.forEach((m) => { m.frustumCulled = false; group.add(m) }); group.add(wires)

  // the ground picture
  const cv = Object.assign(document.createElement('canvas'), { width: 2048, height: 1024 }), g = cv.getContext('2d'), px = (x) => (x + X) * PX, pz = (z) => (z + Z) * PX
  for (let x = -X; x < X;) { const w = .9 + rnd() * 1.1; for (const [z0, z1] of [[-4.5, -3.35], [-3.3, -2.15], [2.95, 4.5]]) { const far = z0 > 0 && Math.abs(x + w / 2) < 3.6; if (rnd() < .14 || far) continue; const c = [[92, 38, 20], [78, 42, 26], [54, 48, 38], [30, 34, 27], [100, 34, 16], [46, 62, 42]][Math.floor(rnd() * 6)]; g.fillStyle = `hsla(${c[0]},${c[1]}%,${c[2]}%,.86)`; g.fillRect(px(x) + 3, pz(z0) + 3, w * PX - 6, (z1 - z0) * PX - 6); g.fillStyle = 'rgba(0,0,0,.24)'; const along = rnd() < .5; if (along) for (let y = pz(z0) + 5; y < pz(z1) - 5; y += 7) g.fillRect(px(x) + 5, y, w * PX - 10, 2.6); else for (let q = px(x) + 5; q < px(x + w) - 5; q += 7) g.fillRect(q, pz(z0) + 5, 2.6, (z1 - z0) * PX - 10); g.strokeStyle = 'rgba(120,96,62,.8)'; g.lineWidth = 3; g.strokeRect(px(x) + 2, pz(z0) + 2, w * PX - 4, (z1 - z0) * PX - 4) } x += w }
  g.filter = 'blur(5px)'; for (const h of homes) { const K = KINDS[h.k]; g.fillStyle = 'rgba(134,112,82,.72)'; g.fillRect(px(h.x - K.w / 2 - .09), pz(h.z - K.d / 2 - .09), (K.w + .18) * PX, (K.d + .2) * PX) } g.filter = 'none'
  const road = (x, z, w, d, c) => { g.fillStyle = 'rgba(140,118,86,.9)'; g.fillRect(px(x) - 6, pz(z) - 6, w * PX + 12, d * PX + 12); g.fillStyle = c; g.fillRect(px(x), pz(z), w * PX, d * PX) }
  for (const c of CROSS) road(c - .1, -Z, .2, 2 * Z, '#4a4844'); road(-X, BACK - .1, 2 * X, .2, '#4c4a46'); road(-X, ROAD - .15, 2 * X, .30, '#35363a')
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.10)'; g.fillRect(rnd() * 2048, pz(ROAD - .15) + rnd() * .30 * PX, 6 + rnd() * 40, 2 + rnd() * 3) } g.fillStyle = 'rgba(240,238,226,.85)'; for (let x = 0; x < 2048; x += 34) g.fillRect(x, pz(ROAD) - 1.2, 17, 2.4); for (const s of [-.138, .132]) g.fillRect(0, pz(ROAD + s), 2048, 1.5)
  g.filter = 'blur(2px)'; g.fillStyle = 'rgba(6,10,18,.60)'; g.beginPath(); const sweep = (x, z, w, d, h, y0 = 0) => { for (let i = 0; i <= 12; i++) { const k = y0 + (h - y0) * i / 12; g.rect(px(x + SUN[0] * k - w / 2), pz(z + SUN[1] * k - d / 2), w * PX, d * PX) } }
  homes.forEach((h) => { const K = KINDS[h.k]; sweep(h.x, h.z, K.w * h.s, K.d * h.s, (K.h + .03) * h.s) }); sweep(tower.x, tower.z, .4, .4, .82, .6); poles.forEach(([x, z]) => sweep(x, z, .015, .015, .4)); cars.forEach(([x, z]) => sweep(x, z, .11, .05, .06)); wood.forEach(([x, z, s]) => { const a = px(x + SUN[0] * s * 1.2), b = pz(z + SUN[1] * s * 1.2); g.moveTo(a + s * 1.25 * PX, b); g.arc(a, b, s * 1.25 * PX, 0, 7) }); g.fill(); g.filter = 'none'
  const ground = new THREE.CanvasTexture(cv); ground.colorSpace = THREE.SRGBColorSpace; ground.anisotropy = 8; ground.flipY = false

  const o = new THREE.Object3D(); o.rotation.order = 'ZXY'; const wp = wires.geometry.attributes.position
  const put = (m, i, go, x, z, a, sx, sy, sz, lean = 0, e = .2) => { const p = go(x, 0, z), l = go(x - e, 0, z), r = go(x + e, 0, z), f = go(x, 0, z + e), b = go(x, 0, z - e); o.position.set(p[0], p[1], p[2]); o.rotation.set(-Math.atan2(f[1] - b[1], 2 * e) + lean * .5, a - Math.atan2(r[2] - l[2], 2 * e), Math.atan2(r[1] - l[1], r[0] - l[0]) + lean); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); return p }
  const move = (go, harm) => {
    homes.forEach((h, n) => { const r = Math.hypot(h.x + 1.76, h.z - 4.5), hit = harm * THREE.MathUtils.smoothstep(4.6 - r, 0, 2.6), fall = hit > .55 && n % 3 ? 1 : 0; put(h.m, h.i, go, h.x, h.z, h.a, h.s, h.s * (1 - fall * (.45 + (n % 4) * .1) * Math.min(1, hit)), h.s, hit * (n % 2 ? .20 : -.16)) })
    put(water, 0, go, tower.x, tower.z, 0, 1, 1, 1); const tops = poles.map(([x, z], i) => put(pole, i, go, x, z, 0, 1, 1, 1)); let k = 0
    for (let i = 0; i < tops.length - 1; i++) for (const s of [-.05, .05]) { const a = tops[i], b = tops[i + 1], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + .36 + (b[1] - a[1]) * t - .16 * t * (1 - t), a[2] + s + (b[2] - a[2]) * t]; for (let j = 0; j < 3; j++) { wp.setXYZ(k++, ...at(j / 3)); wp.setXYZ(k++, ...at((j + 1) / 3)) } } wp.needsUpdate = true
    cars.forEach(([x, z, a], i) => put(car, i, go, x, z, a, 1, 1, 1)); rubble.visible = harm > .05; if (rubble.visible) bits.forEach(([x, z, s, a, b], i) => { const p = go(x, 0, z); o.position.set(p[0], p[1] + s * .2, p[2]); o.rotation.set(a, b, a * .7); o.scale.setScalar(s * harm); o.updateMatrix(); rubble.setMatrixAt(i, o.matrix) })
    wood.forEach(([x, z, s, a], i) => { const p = go(x, 0, z); o.position.set(p[0], p[1], p[2]); o.rotation.set(0, a, 0); o.scale.set(s, s * 1.15, s); o.updateMatrix(); crowns.setMatrixAt(i, o.matrix) }); sets.forEach((m) => { m.instanceMatrix.needsUpdate = true })
  }
  return { group, ground, move }
}
