import { DAL, buildDal } from './dal.js'
import { LAND, buildLand } from './land.js'
import { PLANET, buildPlanet } from './planet.js'
import { PLATE_CARDS } from './planet-steps.js'
import { buildPlates } from './world.js'

// The chapter has four stages: a globe, blocks of the Earth's crust, a real valley, and a pot of dal. Only the one that the open step needs is loaded first; the others come while the student is already watching.
const kindOf = (s) => (s.at[0] === PLANET ? 'globe' : s.at[0] === DAL ? 'dal' : s.at[0] === LAND ? 'land' : 'blocks')
export async function buildChapter(kit) {
  const { THREE, scene, renderer, opening, sky, steps } = kit, idle = () => hold.rest(), made = {}, soon = {}, hold = { rest: async () => {} }
  const MAKE = {
    async globe() { const w = await buildPlanet({ ...kit, opening, rest: idle }); w.box = w.group; return w },
    async blocks() { const group = new THREE.Group(); group.visible = false; scene.add(group); const w = await buildPlates({ ...kit, scene: group, real: scene, rest: idle }); w.box = group; return w },
    dal: () => buildDal(kit),
    land: () => buildLand(kit),
  }
  // send the pictures of a stage to the graphics card one at a time, so that no single stop is long
  const pictures = async (box) => { const all = new Set(); box.traverse((o) => { for (const m of [o.material].flat()) for (const u of Object.values(m?.uniforms ?? {})) if (u.value?.isTexture && u.value.image && !u.value.isRenderTargetTexture) all.add(u.value) }); for (const t of all) { renderer.initTexture(t); await new Promise((r) => setTimeout(r, 0)) } }
  const get = (k) => (soon[k] ??= MAKE[k]().then(async (w) => { await pictures(w.box); made[k] = w; w.box.visible = w === on; if (made.globe && made.blocks) made.globe.rocks(made.blocks.rock, made.blocks.bump); return w }))
  let on = null, kind = kindOf(opening); const first = kind; on = await get(first); on.box.visible = true
  // getting a stage ready makes the picture stop for a moment, so it is done only while nothing moves (the film has ended or is paused), or when the student goes to a step that needs it
  let moved = Infinity, last = -1, here = steps.indexOf(opening); const rest = async () => { do await new Promise((r) => setTimeout(r, 250)); while (!(performance.now() - moved > 2500) || document.hidden) }; hold.rest = rest
  ;(async () => { for (;;) { await rest(); const s = [...steps.slice(here), ...steps].find((s) => !soon[kindOf(s)]); if (!s) return; await get(kindOf(s)).catch(() => {}) } })() // the stage of the nearest step first
  return {
    state: ['go'], ownLight: true, rates: { go: 3 }, even: { go: .062 }, low: () => (kind === 'globe' ? -1.2 : -.02),
    prepare: (s) => { const k = kindOf(s); return made[k] ? made[k].prepare?.(s) ?? null : get(k).then((w) => w.prepare?.(s)) },
    where: (m) => (kind === 'globe' ? (m.ll ? made.globe.at(m.ll[0], m.ll[1], m.piece, m.lift) : m.at ?? [0, 1e5, 0]) : on.where(m)),
    fov: () => on.fov ?? 30, eye: () => on.eye, roam: () => on.roam?.() ?? 1e3,
    solid: (x, y, z) => on?.solid(x, y, z),
    onStep(s) { here = Math.max(0, steps.indexOf(s)); kind = kindOf(s); const was = on; on = made[kind]; if (was !== on) was?.leave?.(); for (const w of Object.values(made)) w.box.visible = w === on; sky.visible = kind === 'blocks'; this.map = s.map; on.onStep(s) },
    // a click on the map of the plates
    tap(p) { if (kind !== 'globe' || !this.map) return null; const id = made.globe.plateAt(p.x - PLANET, p.y, p.z), c = PLATE_CARDS[id]; made.globe.pick(c ? id : null); return c ?? null },
    untap() { made.globe?.pick(null) },
    frame(v, time, dt, cam) { if (Math.abs(v.go - last) > 1e-6 || moved === Infinity) moved = performance.now(); last = v.go; for (const w of Object.values(made)) w.box.visible = w === on; if (kind === 'globe') on.frame(v.go, time, cam); else on.frame(kind === 'dal' ? v.go : v, time, dt, cam) },
  }
}
