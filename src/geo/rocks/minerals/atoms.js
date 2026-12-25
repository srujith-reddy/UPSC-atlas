import { EL, SIZE, bondsOf, clamp, diamond, graphite, mix, mix3, quartz, rnd, soft } from '../kit.js'

// Everything that happens among atoms. Each scene is draw(t, time, A, put): t is the moment of the story, A sets balls and sticks, put sets arrows.
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = (p) => Math.hypot(...p)
const wob = (i, time, s = 1) => [Math.sin(time * (1.3 + rnd(i)) * s + i), Math.sin(time * (1.1 + rnd(i, 1)) * s + i * 2.1), Math.sin(time * (1.2 + rnd(i, 2)) * s + i * 3.7)]
const FIRE = [1.5, .30, .03]

export function atomScenes(small) {
  // ---- 1. inside a grain of quartz: first one atom and its four neighbours, then the pattern, then the same atoms without order (glass)
  const order = (() => {
    const K = .54, R = small ? 8.4 : 9.6, list = quartz((p) => len(p) < R, R), zero = list.filter((a) => a.el === 'Si').sort((a, b) => len(a.p) - len(b.p))[0].p.slice(), at = list.map((a) => ({ el: a.el, p: a.p.map((v, i) => (v - zero[i]) * K) })).filter((a) => len(a.p) < (R - 1.4) * K), links = bondsOf(at, 1.75 * K)
    const mess = at.map((a, i) => { const f = 1.15; return [Math.sin(a.p[1] * f + 1.1) + Math.sin(a.p[2] * f * 1.7 + 2) + (rnd(i) - .5) * .5, Math.sin(a.p[2] * f + .4) + Math.sin(a.p[0] * f * 1.6 + 1) + (rnd(i, 1) - .5) * .5, Math.sin(a.p[0] * f + 2.2) + Math.sin(a.p[1] * f * 1.8 + 4) + (rnd(i, 2) - .5) * .5] })
    return (t, time, A) => {
      const see = mix(1.62 * K + .02, 6, soft(t, .17, .42)) , g = soft(t, .62, .74) * .52
      const P = at.map((a, i) => add(add(a.p, mess[i], g), wob(i, time), .022)), on = at.map((a) => clamp((see - len(a.p)) / .35 + (len(a.p) < 1.62 * K ? 1 : 0)))
      at.forEach((a, i) => A.ball(P[i], SIZE[a.el] * .62 * on[i], EL[a.el])); for (const [i, j] of links) { const k = Math.min(on[i], on[j]); if (k > .05) A.stick(P[i], P[j], .062 * k) }
    }
  })()

  // ---- 2. why atoms line up: in hot magma they fly, when the heat leaves they slow down and catch each other
  const cool = (() => {
    const K = .60, box = (p) => Math.abs(p[0]) < 11 && Math.abs(p[1]) < 6.6 && Math.abs(p[2]) < (small ? 3.0 : 4.0), at = quartz(box, 12).map((a) => ({ el: a.el, p: a.p.map((v) => v * K) })), links = bondsOf(at, 1.75 * K), from = [-1.2, -.6, 0]
    const far = at.map((a) => len(add(a.p, from, -1))), top = Math.max(...far), FIRST = 17, rank = far.map((d) => far.filter((x) => x < d).length), when = far.map((d, i) => (rank[i] < FIRST ? .40 + .045 * rank[i] / FIRST : .53 + .34 * (d / top) ** .8 + (rnd(i, 5) - .5) * .02)), home = at.map((_, i) => [(rnd(i, 7) - .5) * 14, (rnd(i, 8) - .5) * 8.4, (rnd(i, 9) - .5) * 5])
    // when: the first few atoms lock while the story speaks of them, the rest while it grows
    const heat = (t) => 1 - soft(t, .14, .42) * .84 - soft(t, .42, .95) * .16, LOCK = .13
    // how far the atoms have moved along their ways. It grows a little in every picture, by their speed at that moment; time x speed would make them race while the speed changes
    let way = 0, before = null
    return { heat, seed: from, draw(t, time, A, put) {
      const h = heat(t); way += Math.min(.05, Math.max(0, time - (before ?? time))) * mix(.16, 2.1, h); before = time
      const P = at.map((a, i) => { const lock = soft(t, when[i] - LOCK, when[i]), r = mix(.7, 1.6, h), w = wob(i, way, 1), loose = add([mix(a.p[0], home[i][0], .5), mix(a.p[1], home[i][1], .5), mix(a.p[2], home[i][2], .5)], w, r); return add(mix3(loose, a.p, lock), wob(i, time, 4), .006 + .026 * h) })
      at.forEach((a, i) => { const lock = soft(t, when[i] - LOCK, when[i]), glow = h * .75 * (1 - lock * .6); A.ball(P[i], SIZE[a.el] * .84 * (1 - .5 * soft(t, .32, .42) * (1 - lock)), mix3(EL[a.el], FIRE, glow * .55), glow * .18) })
      for (const [i, j] of links) { const k = soft(t, Math.max(when[i], when[j]) - .01, Math.max(when[i], when[j]) + .015); if (k > .02) A.stick(P[i], P[j], .07 * k) }
      const out = soft(t, .13, .2) * (1 - soft(t, .5, .6)); [[-1, .7], [1, .7], [-1, -.7], [1, -.7]].forEach(([x, y], i) => { const k = (time * .28 + i * .25) % 1; put(i, [x * (4.6 + k), y * (2.6 + k * .7), 2.4], [x * (6.4 + k), y * (3.7 + k * .7), 2.4], out * Math.sin(k * 3.1416), .40, [1, .62, .30]) })
    } }
  })()

  // ---- 3. the same carbon twice: held on all sides, or held in loose sheets
  const carbon = (() => {
    const K = .62, D = diamond((p) => Math.abs(p[0]) < 3.9 && Math.abs(p[1]) < 3.9 && Math.abs(p[2]) < 3.0, 6).map((a) => a.p.map((v) => v * K)), dl = bondsOf(D.map((p) => ({ p })), 1.7 * K), G = graphite((p) => Math.abs(p[0]) < 4.6 && Math.abs(p[1]) < 7 && Math.abs(p[2]) < 3.4, 9).map((a) => a.p.map((v) => v * K)), gl = bondsOf(G.map((p) => ({ p })), 1.6 * K), L = 3.354 * K, X = 4.0
    const mid = D.map((p, i) => [len(p), i]).sort((a, b) => a[0] - b[0])[0][1], gm = G.map((p, i) => [len(p), i]).sort((a, b) => a[0] - b[0])[0][1]
    return { X, draw(t, time, A, put) {
      const near = soft(t, .10, .16) * (1 - soft(t, .60, .66)), push = soft(t, .62, .84), sway = Math.sin(time * 5) * .012
      const slip = (y) => push * (Math.round(y / L) + 2) * .40, d = D.map((p, i) => add([p[0] - X, p[1], p[2]], wob(i, time, 3), .012 + push * .012)), g = G.map((p, i) => add([p[0] + X + slip(p[1]), p[1], p[2]], wob(i, time, 2), .016))
      d.forEach((p, i) => A.ball(p, .205, i === mid ? mix3(EL.C, [1.1, .75, .15], near) : EL.C)); g.forEach((p, i) => A.ball(p, .205, i === gm ? mix3(EL.C, [1.1, .75, .15], near) : EL.C))
      dl.forEach(([a, b]) => { const hot = a === mid || b === mid; A.stick(d[a], d[b], hot ? .07 + .05 * near : .07, hot ? mix3([.50, .56, .66], [1.1, .80, .20], near) : [.50, .56, .66]) }); gl.forEach(([a, b]) => { const hot = a === gm || b === gm; A.stick(g[a], g[b], hot ? .07 + .05 * near : .07, hot ? mix3([.50, .56, .66], [1.1, .80, .20], near) : [.50, .56, .66]) })
      const weak = soft(t, .42, .50) * (1 - push); if (weak > .02) for (let i = 0; i < G.length; i += 5) { const p = g[i]; if (p[1] < L * .9 && Math.abs(p[0] - X) < 2.5) for (let k = 0; k < 4; k++) A.ball([p[0], p[1] + L * (.22 + k * .19), p[2]], .035 * weak, [.55, .75, 1.]) } // weak pull between the sheets: only dots
      const f = soft(t, .60, .68) * (1 - soft(t, .93, .98)); put(0, [-X - 5.2 + sway, 1.7, 1], [-X - 2.9 + sway, 1.7, 1], f, .42); put(1, [X - 5.0, L + .1, 1], [X - 2.7, L + .1, 1], f, .42)
    } }
  })()

  // ---- 4. mica: strong sheets, and between them only a few potassium atoms
  const mica = (() => {
    const S = .62, sheet = [], K = []; for (let i = -7; i <= 7; i++) for (let j = -3; j <= 3; j++) { const x = (i + (j & 1) / 2) * S * 1.05, z = j * S * .92; if (Math.abs(x) < 4.4) { sheet.push([x, .30, z, 'Si'], [x, -.30, z, 'Si'], [x + S / 2, 0, z + .16, 'Al'], [x, .60, z, 'O'], [x, -.60, z, 'O'], [x + S / 2, .36, z + .1, 'O'], [x + S / 2, -.36, z + .1, 'O']); if (!((i + j * 2) % 3)) K.push([x, 0, z]) } }
    const Y = [-2.35, 0, 2.35], q = sheet.filter(([x, y, z, el]) => Math.abs(x) > 3.6 || Math.abs(z) > 1.4 || (el === 'O' && Math.abs(y) > .5)) // what lies hidden inside is left out
    return { Y, draw(t, time, A, put) {
      const peel = soft(t, .62, .88), lift = (l, x) => (l === 2 ? peel * (.25 + 1.5 * clamp((x + 4.4) / 8.8) ** 1.6) : 0)
      Y.forEach((y, l) => { if (small && l === 0) return; for (let i = 0; i < q.length; i++) { const [x, a, z, el] = q[i]; A.ball([x, y + a + lift(l, x) + Math.sin(time * 2 + x + l) * .012, z], SIZE[el] * .80, EL[el]) } })
      for (const l of small ? [1] : [0, 1]) K.forEach(([x, , z], i) => { const y = (Y[l] + Y[l + 1]) / 2; A.ball([x, y + (l === 1 && i % 2 ? lift(2, x) : 0) + Math.sin(time * 3 + i) * .02, z], .27, mix3(EL.K, [1.0, .35, 1.3], .4 * soft(t, .30, .36) * (1 - peel))) })
      const f = soft(t, .60, .68) * (1 - soft(t, .95, 1)); put(0, [4.7, 3.2, .8], [4.9, 5.0, .8], f, .42); put(1, [4.7, -.3, .8], [4.9, -2.0, .8], f, .42)
    } }
  })()

  // ---- 5. of every hundred parts of the crust: how much is each element. Then why: silicon and oxygen cling to each other
  const count = (() => {
    const kinds = [['O', 47], ['Si', 28], ['Al', 8], ['Fe', 5], ['Ca', 4], ['Na', 3], ['K', 3], ['Mg', 2]], R = .34, list = []; let i = 0, x = -5.2
    const cols = {}; for (const [el, n] of kinds) { const wide = el === 'O' ? 4 : el === 'Si' ? 3 : 1; cols[el] = [x + (wide - 1) * R, -3 + Math.ceil(n / wide) * R * 2, 0]; for (let k = 0; k < n; k++) list.push({ el, i: i++, to: [x + (k % wide) * R * 2.04, -3 + Math.floor(k / wide) * R * 2.0, 0] }); x += wide * R * 2.04 + .52 }
    list.forEach((b) => { const u = rnd(b.i, 1) * 2 - 1, a = rnd(b.i, 2) * 6.28, r = 2.5 * Math.cbrt(rnd(b.i, 3)), s = Math.sqrt(1 - u * u); b.at = [r * s * Math.cos(a), r * u + .2, r * s * Math.sin(a)] })
    const four = [[0, 1, 0], [.943, -.333, 0], [-.471, -.333, .816], [-.471, -.333, -.816]]
    return { cols, draw(t, time, A) {
      const heap = 1 - soft(t, .66, .72); list.forEach((b) => { const k = soft(t, .14 + b.i * .0022, .22 + b.i * .0022), p = add(mix3(b.at, b.to, k), [0, Math.sin(k * 3.14) * 1.2, 0]); A.ball(p, R * .97 * heap, EL[b.el]) })
      const on = soft(t, .70, .77), more = soft(t, .86, .97); if (on > 0) { const cell = (c, k, spin, flip) => { if (k < .02) return; const O = four.map(([a, b, d]) => { const s = Math.sin(spin), q = Math.cos(spin); return add(c, [(a * q - d * s) * 1.75, b * 1.75 * flip, (a * s + d * q) * 1.75]) }); A.ball(c, .52 * k, EL.Si); O.forEach((p) => { A.ball(p, .62 * k, EL.O); A.stick(c, p, .13 * k, [.9, .75, .4]) }) }
        const s = time * .25 * (1 - more); cell([0, 0, 0], on, s, 1); const w = 1.65 * 2; for (const [cx, cy, f] of [[-w, 1.17, -1], [w, 1.17, -1], [-2 * w, 0, 1], [2 * w, 0, 1]]) cell([cx * mix(1.5, 1, more), cy, 0], more, 0, f) }
    } }
  })()
  return { order: { draw: order }, cool, carbon, mica, count }
}
