import { grains } from './grains.js'
import { lake } from './lake.js'
import { bowl, soak } from './soak.js'
import { swamp } from './swamp.js'
import { bed } from './bed.js'
import { layers } from './layers.js'
import { breaking } from './breaking.js'
import { land } from './land.js'
import { reef } from './reef.js'
import { builder } from './builder.js'
import { buildBlock } from '../block.js'
import { cubeKit } from '../cubes.js'
import { mix, rnd, rockKit, soft } from '../kit.js'
import { runChapter } from '../runner.js'

export const X = { trap: 0, reef: 6200, land: 7200, breaking: 8200, bed: 9200, layers: 10200, grains: 11200, swamp: 12200, lake: 13200, bowl: 14200, soak: 15200, coals: 16200, builder: 17200 }

// ---- oil and gas: made in one rock, kept in another, stopped by a third
const FOLD = (x) => 1.9 * Math.exp(-((x / 5.4) ** 2)) - .5
const trap = (kit, R) => buildBlock(kit, R, X.trap, {
  vars: { uShow: 0, uFull: 0, uWell: 0 }, LOW: -9.5, more: 'float fold(float x, float z){ return 1.9*exp(-pow(x/5.4,2.))-.5+.12*sin(z*.5); }',
  land: 'return 2.6+.30*sin(q.x*.3+1.)*cos(q.y*.35)+.12*sin(q.x*.9+q.y*.6);',
  paint: `float n0 = fbm(q*.09)-.5, f = fold(p.x,p.z); if (top) c = grass(q,b); else { float y = p.y-f*(1.-.0)+n0*.35; float seal = smoothstep(-.03,.03,y+2.0)*smoothstep(.03,-.03,y+.8), store = smoothstep(-.03,.03,y+4.4)*smoothstep(.03,-.03,y+2.0), src = smoothstep(-.03,.03,y+6.6)*smoothstep(.03,-.03,y+4.4);
      c = beds(q,y+3.4,b); vec3 cl = scan(q,.2,5.,b2)*vec3(.72,.80,.98)*(.85+.2*sin(y*16.)); c = mix(c,cl,seal); b = mix(b,b2*.4,seal);
      vec3 ce = cell(q*5.2); float gr = smoothstep(.10,.18,ce.y); vec3 sa = mix(vec3(.10,.09,.08), mix(vec3(.86,.58,.26),vec3(.74,.44,.18),ce.z), gr); c = mix(c,sa,store); b = mix(b,vec2(0.),store); vec3 sh = scan(q,.3,0.,b2)*vec3(1.5,1.4,1.5)*(.70+.45*step(.5,fract(y*4.+n0*3.))); c = mix(c,sh,src); b = mix(b,b2*.5,src);
      // what fills the small spaces of the sandstone: gas on top, oil below it, water at the bottom
      float gasL = mix(.0,-1.75,uFull), oilL = mix(.0,-3.0,uFull); float gas = store*smoothstep(gasL-.04,gasL+.04,p.y)*step(.02,uFull), oil = store*smoothstep(oilL-.04,oilL+.04,p.y)*(1.-gas)*step(.02,uFull), wat = store*(1.-gas)*(1.-oil); c = mix(c, sa*vec3(1.35,1.30,1.05)+vec3(.20,.17,.05)*(1.-gr), gas); c = mix(c, sa*vec3(.24,.17,.12), oil); glow += (1.-gr)*(vec3(.9,.7,.12)*gas*.35+vec3(.02,.12,.36)*wat*.8*uShow);
      soil(q,over,c,b); if (front) { float d = abs(p.x)-.10; float w = smoothstep(.02,-.02,d)*step(mix(3.,-2.4,uWell),p.y)*step(.01,uWell); c = mix(c,vec3(.55,.60,.66)*(1.-pow(abs(p.x)/.12,2.)*.6),w); glow *= 1.-w; } }`,
  async make({ u, atoms, forest, group }) {
    const wood = await forest(170); wood.set((i) => { const x = mix(-13.5, 13.5, rnd(i)), z = mix(-7.6, 5.4, rnd(i, 1)); return Math.hypot(x, z - 5) < 2.4 ? null : [x, 2.6 + .30 * Math.sin(x * .3 + 1) * Math.cos(z * .35), z, .15 + .15 * rnd(i, 2)] })
    const { THREE } = kit, rig = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0xb8c2cf, metalness: .6, roughness: .35 }), rod = (a, b, r = .035) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), steel); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); rig.add(m) }
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { rod([x * .6, 0, z * .6], [x * .12, 3.2, z * .12], .05); for (let i = 0; i < 4; i++) { const a = .6 - .12 * i, b = .6 - .12 * (i + 1), n = x === z ? [-x, z] : [x, -z]; rod([x * a, i * .8, z * a], [n[0] * b, (i + 1) * .8, n[1] * b]); rod([x * b, (i + 1) * .8, z * b], [n[0] * b, (i + 1) * .8, n[1] * b]) } } rig.position.set(0, 2.75, 5.1); group.add(rig)
    return (t, time) => {
      u.uShow.value = 1; u.uFull.value = soft(t, .30, .66); u.uWell.value = soft(t, .84, .96); const k0 = soft(t, .80, .86); rig.visible = k0 > .01; rig.scale.setScalar(Math.max(.01, k0))
      const on = soft(t, .14, .22) * (1 - soft(t, .64, .72)); if (on > .01) for (let i = 0; i < 150; i++) { const k = (rnd(i) + time * (.05 + .03 * rnd(i, 1))) % 1, x0 = mix(-9, 9, rnd(i, 2)), y0 = FOLD(x0) - 5.2 + .7 * rnd(i, 3), a = Math.min(1, k * 1.8), b = Math.max(0, k * 1.8 - .8), x = x0 * (1 - .82 * b), y = mix(mix(y0, FOLD(x0) - 2.5, a), FOLD(x) - 2.35, Math.min(1, b)), gas = i % 3 === 0; atoms.ball([x + .06 * Math.sin(time * 2 + i), y, 6.08], (gas ? .085 : .075) * on * Math.sin(Math.min(1, k * 1.02) * 3.14) ** .5, gas ? [1, .80, .16] : [.05, .035, .025]) }
    }
  },
})

export async function buildChapter(kit) {
  const R = rockKit(kit), C = await cubeKit(kit, R)
  const MAKE = {
    lake: () => lake(kit, R, X.lake), swamp: () => swamp(kit, R, X.swamp), bowl: () => bowl(kit, C, X.bowl), soak: () => soak(kit, C, X.soak),
    // the four kinds side by side, with bars for the water and the carbon in them
    coals: () => C.scene(X.coals, null, (g, { add, bar }) => { const N = ['peat', 'lignite', 'coal', 'anthracite'], M = N.map((n, i) => add(n, [(i - 1.5) * 3.3, .98, 0], 1.05, { turn: .3 - i * .14 })), W = N.map((_, i) => bar(g, [(i - 1.5) * 3.3 - .42, .02, 2.1], .52, [.02, .16, .55], 1, .42)), B = N.map((_, i) => bar(g, [(i - 1.5) * 3.3 + .42, .02, 2.1], .52, [.012, .012, .015], 1, .42)); return (t) => M.forEach((_, i) => { const h = soft(t, .70, .84); W[i]([1.5, .95, .45, .15][i] * h); B[i]([.45, .75, 1.25, 1.65][i] * h) }) }),
    reef: () => reef(kit, R, X.reef), builder: () => builder(kit, R, X.builder), land: () => land(kit, R, X.land), breaking: () => breaking(kit, R, X.breaking), bed: () => bed(kit, R, X.bed), layers: () => layers(kit, R, X.layers), grains: () => grains(kit, R, X.grains), trap: () => trap(kit, R),
  }
  return runChapter(kit, { X, kindOf: (s) => s.scene, MAKE })
}
