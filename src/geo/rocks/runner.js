// What moves every rock story from scene to scene. Only what the open step needs is loaded first; the rest comes while nothing moves.
// X: where each scene stands. kindOf(step): its scene. part(scene): what is built together. MAKE: the builders. many(part): the builder gives more than one scene.
export async function runChapter(kit, { X, kindOf, part = (k) => k, MAKE, many = () => false }) {
  const { THREE, scene, renderer, camera, sun, sky, steps, opening } = kit; scene.add(sun.target); sun.castShadow = true // the lights stay the same in all scenes: a change would make the graphics card prepare everything again
  const made = {}, soon = {}
  // a pile of pictures goes to the graphics card one by one, so that the film does not stop
  const sent = new Set(), nap = () => new Promise((r) => setTimeout(r, 12))
  const pictures = async (box) => { const all = new Set(); box.traverse((o) => { for (const m of [o.material].flat()) for (const u of [...Object.values(m?.uniforms ?? {}), ...Object.values(m?.userData?.u ?? {}), { value: m?.map }, { value: m?.normalMap }]) if (u?.value?.isTexture && u.value.image) all.add(u.value) }); for (const t of all) { if (t.isDataArrayTexture && !sent.has(t)) { sent.add(t); const n = t.image.depth; for (let i = 0; i < n; i++) { t.addLayerUpdate(i); t.needsUpdate = true; renderer.initTexture(t); await nap() } } else renderer.initTexture(t); await nap() } }
  // draw every thing once in a corner of one point, one after the other, so that the first real look at a scene does not stop the picture
  const once = async (s) => {
    const all = []; s.traverse((o) => { if (o.isMesh) all.push([o, o.visible, o.frustumCulled, o.count]) }); const boxes = Object.values(made).map((w) => w.box), size = renderer.getDrawingBufferSize(new THREE.Vector2()), ratio = renderer.getPixelRatio(), seen = new Set()
    for (const [o] of all) {
      const id = o.material.uuid + o.geometry.uuid; if (seen.has(id)) continue; seen.add(id)
      const was = [s.visible, ...boxes.map((b) => b.visible)], back = all.map(([m]) => [m.visible, m.frustumCulled, m.count]); boxes.forEach((b) => { b.visible = false }); s.visible = true; all.forEach(([m]) => { m.visible = m === o; if (m === o) { m.frustumCulled = false; if (m.isInstancedMesh) m.count = Math.max(1, m.count) } })
      const up = []; for (let p = o.parent; p && p !== s; p = p.parent) if (!p.visible) { up.push(p); p.visible = true }
      renderer.setScissorTest(true); renderer.setScissor(0, 0, 1 / ratio, 1 / ratio); renderer.setViewport(0, 0, 1 / ratio, 1 / ratio); renderer.shadowMap.needsUpdate = o.castShadow; renderer.render(scene, camera)
      renderer.setScissorTest(false); renderer.setViewport(0, 0, size.x / ratio, size.y / ratio); up.forEach((p) => { p.visible = false }); all.forEach(([m], i) => { [m.visible, m.frustumCulled, m.count] = back[i] }); [s.visible] = was; boxes.forEach((b, i) => { b.visible = was[i + 1] })
      await (on ? new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 250) }) : new Promise((r) => setTimeout(r, 0))) // in the same moment as the real picture, so that no empty picture is ever shown
    }
    renderer.shadowMap.needsUpdate = true
  }
  let phase = 0, on = null, kind = kindOf(opening), moved = Infinity, last = -1, here = steps.indexOf(opening), fresh = 0
  const show = () => { for (const w of Object.values(made)) w.box.visible = false; if (on) on.box.visible = true }
  const get = (p) => (soon[p] ??= MAKE[p]().then(async (w) => {
    const all = many(p) ? w : { [p]: w }
    for (const s of new Set(Object.values(all).map((v) => v.box))) { await pictures(s); s.visible = s === on?.box; await renderer.compileAsync(s, camera, scene); await once(s) } Object.assign(made, all); show(); return w
  }))
  await get(part(kind)); on = made[kind]; show()
  const rest = async () => { do await new Promise((r) => setTimeout(r, 250)); while (!(performance.now() - moved > 2500) || document.hidden) }
  ;(async () => { for (;;) { await rest(); const s = [...steps.slice(here), ...steps].find((s) => !soon[part(kindOf(s))]); if (!s) return; await get(part(kindOf(s))).catch(() => {}) } })()
  const D = new THREE.Vector3(-.40, .75, .62).normalize()
  return {
    state: ['go'], toEnd: true, crisp: true, nearest: () => on?.nearest ?? .13, ownLight: true, rates: { go: 3 }, even: { go: .062 }, low: () => on?.low ?? -.02,
    prepare: (s) => { const k = kindOf(s); return made[k] ? null : get(part(k)) },
    where: (m) => on.where(m), solid: (x, y, z) => on?.solid?.(x - X[kind], y, z) ?? false, fov: () => 30,
    onStep(s) {
      here = Math.max(0, steps.indexOf(s)); kind = kindOf(s); phase = s.phase ?? 0; on = made[kind]; show(); on.enter?.(); sky.visible = !!on.sky; sky.position.x = X[kind]; sky.material.uniforms.uPop.value = on.sky ? 1 : 0; fresh = 0
      const [power, col, env] = on.light, d = on.sun ?? D; sun.color.set(col); sun.intensity = power; scene.environmentIntensity = env; sun.target.position.set(X[kind], 0, 0); sun.position.copy(d).multiplyScalar(40); sun.position.x += X[kind]; sun.target.updateMatrixWorld()
    },
    frame(v, time, dt, cam) { if (Math.abs(v.go - last) > 1e-6 || moved === Infinity) { moved = performance.now(); fresh = 0 } last = v.go; on.frame(v.go + phase, time, dt, cam); if (on.shadow && fresh++ < 4) renderer.shadowMap.needsUpdate = true },
  }
}
