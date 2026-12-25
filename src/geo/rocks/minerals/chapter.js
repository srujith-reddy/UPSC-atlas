import { rockKit } from '../kit.js'
import { runChapter } from '../runner.js'
import { atomScenes } from './atoms.js'
import { buildBench } from './bench.js'
import { buildEarth } from './earth.js'
import { buildPlace } from './place.js'
import { X, kindOf } from './sets.js'

// The story moves between a real place, the world of atoms, two cuts through the ground and a table with stones.
const ATOMS = ['order', 'count', 'cool', 'carbon', 'mica'], BENCH = ['ladder', 'streak', 'family', 'ores'], part = (k) => (ATOMS.includes(k) ? 'atoms' : BENCH.includes(k) ? 'bench' : k)
// every scene among the atoms has its own colours behind it: [top, light in the middle, light at the side]
const HUES = { count: [[.004, .030, .070], [.010, .200, .260], [.030, .050, .340]], order: [[.016, .010, .090], [.075, .090, .420], [.330, .030, .250]], cool: [[.010, .018, .090], [.030, .130, .380], [.140, .030, .300]], carbon: [[.012, .020, .045], [.060, .125, .230], [.340, .130, .020]], mica: [[.030, .010, .070], [.190, .050, .340], [.020, .130, .330]] }
export async function buildChapter(kit) {
  const { small } = kit, R = rockKit(kit)
  const MAKE = {
    place: () => buildPlace(kit, R), grow: () => buildEarth(kit, R, X.grow, 'grow'), vein: () => buildEarth(kit, R, X.vein, 'vein'), bench: () => buildBench({ ...kit, X }, R),
    async atoms() {
      const list = atomScenes(small), S = R.stage(0), A = R.atoms(S.group, 1400, 1900), put = R.arrows(S.group), out = {}
      for (const k of ATOMS) out[k] = { box: S.group, light: [2.3, 0xffffff, .50], low: -1, where: (m) => [X[k] + m.d[0], m.d[1], m.d[2] ?? 0], enter() { S.group.position.x = X[k]; R.hideArrows(put); S.tint(HUES[k]); S.heat(0) }, frame(t, time) { A.begin(); list[k].draw(t, time, A, put); A.end(); if (k === 'cool') S.heat(list.cool.heat(t)) } }
      return out
    },
  }
  return runChapter(kit, { X, kindOf, part, MAKE, many: (p) => p === 'atoms' || p === 'bench' })
}
