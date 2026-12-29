import * as THREE from 'three'
import { BOX, C, OX, OY, stretch, xToWx, zToWy } from './geo.js'
import { fetchFile, loadDem, N, own } from './dem.js'
import { GHOST_FRAG } from './shaders.js'

// The land: a tree of square tiles. Near the eye they are small and detailed (to about 38 m, close to the detail of the heights themselves), far away large and
// coarse. A tile is replaced by its four children only once all of them have arrived, so no hole ever shows.
const IMAGES = '/data/terrain/'
const ZMIN = 4, ZMAX = 12
const wrap = (v) => ((v % 80) + 80) % 80 // where the grain starts; it repeats, so small numbers keep it sharp

function meshShape() {
  const M = N + 1, pos = new Float32Array((M * M + 4 * M) * 3), idx = []
  const put = (k, i, j) => { pos[k * 3] = i / N; pos[k * 3 + 2] = j / N }
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) put(j * M + i, i, j)
  for (let i = 0; i < M; i++) { put(M * M + i, i, 0); put(M * M + M + i, i, N); put(M * M + 2 * M + i, 0, i); put(M * M + 3 * M + i, N, i) }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i; idx.push(a, a + M, a + 1, a + 1, a + M, a + M + 1) }
  for (let i = 0; i < N; i++) for (const [top, low] of [[(k) => k, M * M], [(k) => N * M + k, M * M + M], [(k) => k * M, M * M + 2 * M], [(k) => k * M + N, M * M + 3 * M]]) {
    idx.push(top(i), low + i, top(i + 1), top(i + 1), low + i, low + i + 1)
  }
  return { pos: new THREE.BufferAttribute(pos, 3), idx: new THREE.BufferAttribute(new Uint16Array(idx), 1) }
}

export function makeTiles({ scene, material, lines, small, renderer, onChange, onError }) {
  const shape = meshShape()
  const keep = small ? 150 : 320, atOnce = small ? 9 : 14
  const tiles = new Map(), images = new Map()
  let late = 0, have = null, stamp = 0, stopped = false, failures = 0, arrived = 0

  // ---- elevation, worked out away from the page's own thread
  let workers = []
  const waiting = new Map()
  let nextId = 1
  try {
    workers = Array.from({ length: small ? 2 : 3 }, () => {
      const w = new Worker(new URL('./demWorker.js', import.meta.url), { type: 'module' })
      w.onmessage = ({ data }) => {
        const p = waiting.get(data.id)
        waiting.delete(data.id)
        if (!p) return
        // a browser whose workers can't draw does this work on the page instead
        if (data.error && /OffscreenCanvas|createImageBitmap|document|getContext/.test(data.error)) loadDem(p.urls, p.z, p.y).then(p.ok, p.no)
        else if (data.error) p.no(new Error(data.error))
        else p.ok(data.d)
      }
      w.onerror = () => { for (const [id, p] of waiting) if (p.w === w) { waiting.delete(id); loadDem(p.urls, p.z, p.y).then(p.ok, p.no) } workers = workers.filter((o) => o !== w) }
      return w
    })
  } catch { workers = [] }
  // The same store under several addresses, as a browser keeps at most six downloads open to each. None is the one the flat
  // map uses: right after it, its connections may still be busy or dead. The coarsest heights come with the site.
  const HOSTS = ['https://elevation-tiles-prod.s3.us-east-1.amazonaws.com/terrarium/', 'https://s3.us-east-1.amazonaws.com/elevation-tiles-prod/terrarium/', 'https://s3.dualstack.us-east-1.amazonaws.com/elevation-tiles-prod/terrarium/']
  const dem = (z, x, y, t) => {
    const first = (x + y) % 2, urls = [first, 1 - first, 2].map((k) => `${HOSTS[k]}${z}/${x}/${y}.png`)
    if (z <= 5) urls.unshift(...own(`${IMAGES}dem/${z}_${x}_${y}.png`).slice(0, 2))
    if (!workers.length) return loadDem(urls, z, y)
    return new Promise((ok, no) => {
      const id = nextId++, w = workers[id % workers.length]
      waiting.set(id, { ok, no, urls, z, y, w })
      t.stop = () => { t.stop = null; t.stopped = true; w.postMessage({ id, stop: true }) }
      w.postMessage({ id, urls, z, y })
    })
  }

  // ---- satellite pictures
  const imageKey = (z, x, y) => { // the most detailed picture there is of this square
    if (!have) return { key: `${z}/${x}_${y}`, z, x, y }
    for (; z >= 2; z--, x >>= 1, y >>= 1) if (have.has(`${z}/${x}_${y}`)) return { key: `${z}/${x}_${y}`, z, x, y }
    return null
  }
  const loadImage = (at) => {
    let im = images.get(at.key)
    if (!im) {
      im = { uses: 0 }
      im.ready = fetchFile(own(`${IMAGES}${at.key}.webp`)).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none' })).then((pic) => {
        if (stopped) { pic.close(); throw new Error('stopped') }
        const t = new THREE.Texture(pic)
        t.flipY = false
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = Math.min(small ? 2 : 8, renderer.capabilities.getMaxAnisotropy())
        t.needsUpdate = true
        return (im.t = t)
      }).catch((e) => { if (images.get(at.key) === im) images.delete(at.key); throw e })
      im.ready.catch(() => {})
      images.set(at.key, im)
    }
    return im
  }

  // ---- tiles
  const make = (z, x, y) => {
    const n = 2 ** z, size = C / n
    return { z, x, y, size, key: `${z}/${x}/${y}`, x0: (x / n - OX) * C, z0: (y / n - OY) * C, state: 'new', seen: 0, tries: 0, min: 0, max: 9 }
  }
  const get = (z, x, y) => {
    const key = `${z}/${x}/${y}`
    let t = tiles.get(key)
    if (!t) tiles.set(key, t = make(z, x, y))
    return t
  }

  const none = new THREE.DataTexture(new Uint8Array(4), 1, 1)
  none.needsUpdate = true
  const stale = (t) => t.painted !== lines.version || t.tinted !== lines.tintVersion
  const glow = (t) => { t.lit = lines.glowVersion; const g = lines.paintGlow(t.z, t.x, t.y); t.up = !!g?.up; lay(t.mesh.material.uniforms.uGlow, g?.px) }
  const paint = (t) => {
    const u = t.mesh.material.uniforms
    if (t.painted !== lines.version) { t.painted = lines.version; const l = lines.paint(t.z, t.x, t.y); lay(u.uLines, l?.px); lay(u.uMore, lines.paintMore(t.z, t.x, t.y)); t.edged = !!l?.outline }
    if (t.tinted !== lines.tintVersion) { t.tinted = lines.tintVersion; const a = lines.paintTint(t.z, t.x, t.y); lay(u.uTint, a?.fill); lay(u.uEdge, a?.edge) }
    if (t.lit !== lines.glowVersion) glow(t)
  }
  const lay = (u, px) => {
    if (u.value !== none) u.value.dispose()
    u.value = none
    if (!px) return
    const s = Math.sqrt(px.length / 4), tx = new THREE.DataTexture(px, s, s)
    tx.minFilter = THREE.LinearMipmapLinearFilter
    tx.magFilter = THREE.LinearFilter
    tx.generateMipmaps = true
    tx.anisotropy = small ? 2 : 4
    tx.needsUpdate = true
    u.value = tx
  }

  async function load(t) {
    t.state = 'loading'
    t.stopped = false
    t.tries++
    const at = imageKey(t.z, t.x, t.y)
    const im = loadImage(at)
    im.uses++
    t.im = im
    try {
      const [d, img] = await Promise.all([dem(t.z, t.x, t.y, t), im.ready])
      if (stopped) return
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', shape.pos)
      g.setAttribute('aH', new THREE.BufferAttribute(d.verts, 1))
      g.setIndex(shape.idx)
      const slope = new THREE.DataTexture(d.slope, 256, 256)
      slope.minFilter = THREE.LinearMipmapLinearFilter
      slope.magFilter = THREE.LinearFilter
      slope.generateMipmaps = true
      slope.anisotropy = small ? 1 : 4
      slope.needsUpdate = true
      const k = 2 ** (t.z - at.z)
      const m = new THREE.ShaderMaterial({ vertexShader: material.vertexShader, fragmentShader: material.fragmentShader, uniforms: {
        ...material.uniforms, // shared: one change reaches every tile
        uImg: { value: img }, uSlope: { value: slope }, uLines: { value: none }, uTint: { value: none }, uEdge: { value: none }, uGlow: { value: none }, uMore: { value: none }, uSize: { value: t.size }, uWy0: { value: t.y / 2 ** t.z },
        uImgAt: { value: new THREE.Vector3((t.x - at.x * k) / k, (t.y - at.y * k) / k, 1 / k) },
        uKm: { value: new THREE.Vector2(wrap(t.x0), wrap(t.z0)) },
      } })
      t.mesh = new THREE.Mesh(g, m)
      t.mesh.position.set(t.x0, 0, t.z0)
      t.mesh.frustumCulled = false // done here, with the tile's real heights
      t.mesh.visible = false
      t.mesh.matrixAutoUpdate = false
      t.mesh.updateMatrix()
      scene.add(t.mesh)
      // India's boundary where land stands in front of it: drawn faintly through the land
      const top = new THREE.BufferGeometry() // the same land without its skirt
      top.setAttribute('position', shape.pos)
      top.setAttribute('aH', g.attributes.aH)
      top.setIndex(shape.idx)
      top.setDrawRange(0, N * N * 6)
      t.ghost = new THREE.Mesh(top, new THREE.ShaderMaterial({ vertexShader: material.vertexShader, fragmentShader: GHOST_FRAG, uniforms: m.uniforms, transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, side: THREE.DoubleSide }))
      t.ghost.position.copy(t.mesh.position)
      t.ghost.frustumCulled = t.ghost.visible = t.ghost.matrixAutoUpdate = false
      t.ghost.updateMatrix()
      scene.add(t.ghost)
      // the top of a state that is lifted off the land
      t.cap = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: { CAP: 1 }, vertexShader: material.vertexShader, fragmentShader: material.fragmentShader, uniforms: m.uniforms }))
      t.cap.position.copy(t.mesh.position)
      t.cap.frustumCulled = t.cap.visible = t.cap.matrixAutoUpdate = false
      t.cap.updateMatrix()
      scene.add(t.cap)
      const s = Math.max(stretch(t.z0), stretch(t.z0 + t.size)) / 1000
      Object.assign(t, { half: d.half, min: d.min * s, max: d.max * s, sea: d.max < 0.5, state: 'ready' })
      paint(t)
      arrived++
      failures = 0
    } catch {
      if (stopped) return
      im.uses--
      t.im = null
      t.stop = null
      if (t.stopped) { t.state = 'new'; t.tries--; onChange(); return } // no longer needed: out of view
      t.state = t.tries < 3 || t.z === ZMIN ? 'new' : 'failed' // a tile that never comes leaves its parent on screen; the coarsest have none
      t.after = performance.now() + 1500 * Math.min(4, t.tries)
      if (++failures === 12) onError?.()
    }
    onChange()
  }

  const drop = (t) => {
    if (t.mesh) {
      scene.remove(t.mesh)
      t.mesh.geometry.deleteAttribute('position') // shared by every tile
      t.mesh.geometry.setIndex(null)
      t.mesh.geometry.dispose()
      const u = t.mesh.material.uniforms
      u.uSlope.value.dispose()
      for (const k of ['uLines', 'uTint', 'uEdge', 'uGlow', 'uMore']) if (u[k].value !== none) u[k].value.dispose()
      t.mesh.material.dispose()
      scene.remove(t.ghost, t.cap)
      t.cap.material.dispose()
      t.ghost.geometry.deleteAttribute('position')
      t.ghost.geometry.setIndex(null)
      t.ghost.geometry.dispose()
      t.ghost.material.dispose()
    }
    if (t.im) t.im.uses--
    tiles.delete(t.key)
  }

  const roots = []
  const n0 = 2 ** ZMIN
  for (let y = Math.floor(zToWy(BOX.z0) * n0); y <= Math.floor(zToWy(BOX.z1) * n0); y++) {
    for (let x = Math.floor(xToWx(BOX.x0) * n0); x <= Math.floor(xToWx(BOX.x1) * n0); x++) roots.push([x, y])
  }

  const frustum = new THREE.Frustum(), mat = new THREE.Matrix4(), box = new THREE.Box3()
  const inBox = (z, x, y) => {
    const s = C / 2 ** z, a = (x / 2 ** z - OX) * C, b = (y / 2 ** z - OY) * C
    return a < BOX.x1 && a + s > BOX.x0 && b < BOX.z1 && b + s > BOX.z0
  }

  // choose the tiles for this view; returns how many are still on their way
  let whole = false // are the coarsest tiles all here? Until then nothing is drawn, after that no part of the land can be missing
  function update(camera, height, ex, sharp, ahead) {
    if (!have) { // the coarsest squares all have a picture and need not wait for the list
      for (const [x, y] of roots) { const t = get(ZMIN, x, y); if (t.state === 'new' && !(t.after > performance.now())) load(t) }
      return 1
    }
    whole ||= roots.every(([x, y]) => get(ZMIN, x, y).state === 'ready')
    stamp++
    const scale = height / (2 * Math.tan((camera.fov * Math.PI) / 360)), want = []
    const limit = (small ? 290 : 310) / sharp
    const boxOf = (t, flat) => { // a tile that has not arrived is taken to be as high as the coarser ground there
      const g = flat ? ground(t.x0 + t.size / 2, t.z0 + t.size / 2) : 0
      box.min.set(t.x0, flat ? g * ex : Math.min(0, t.min * ex) - 0.1, t.z0)
      box.max.set(t.x0 + t.size, flat ? g * ex : t.max * ex + 0.1, t.z0 + t.size)
      return box
    }
    for (const t of tiles.values()) if (t.mesh) t.mesh.visible = t.ghost.visible = t.cap.visible = false
    // Walks down the tree and returns the tiles that draw this square, or null when it can't be drawn whole yet.
    // Every level is asked for at once, not one after another: that saves a trip to the server per level.
    const visit = (t, cam, first, deepest) => {
      t.seen = stamp
      const there = t.state === 'ready'
      const far = Math.max(boxOf(t, !there).distanceToPoint(cam), t.size * 0.02, 0.05)
      const flat = Math.min(1, Math.max(0.5, 1.35 * Math.sqrt(Math.max(0, cam.y - box.max.y) / far))) // seen at a low angle, a tile covers less of the screen
      const px = (t.size / far) * scale * flat
      const split = px > limit && t.z < deepest && !(t.sea && t.z >= 6)
      // the levels between the coarsest and the wanted ones are only stand-ins: every second one is enough
      if (t.state === 'new' && !(t.after > performance.now()) && (!split || t.z % 2 === 0)) want.push([(t.z === ZMIN ? 1e9 : first) + (split ? 1e4 : 0) + px, t])
      if (split) {
        const out = []
        let all = true
        for (let k = 0; k < 4; k++) {
          const x = t.x * 2 + (k & 1), y = t.y * 2 + (k >> 1)
          if (!inBox(t.z + 1, x, y)) continue
          const c = get(t.z + 1, x, y)
          if (c.state !== 'ready') { c.min = t.min; c.max = t.max }
          c.seen = stamp
          if (!frustum.intersectsBox(boxOf(c, false))) continue
          const got = visit(c, cam, first, deepest)
          if (got) out.push(...got)
          else all = false
        }
        if (all) return out
      }
      return there ? [t] : null
    }
    const walk = (cam, first, deepest) => {
      const out = []
      mat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      frustum.setFromProjectionMatrix(mat)
      for (const [x, y] of roots) {
        const t = get(ZMIN, x, y)
        t.seen = stamp
        if (!frustum.intersectsBox(boxOf(t, false))) { if (t.state === 'new' && !(t.after > performance.now())) want.push([1e8, t]); continue }
        out.push(...(visit(t, cam.position, first, deepest) || []))
      }
      return out
    }
    late = 0
    const began = performance.now()
    // on the way to a place, its own land is fetched first; what is only passed over stays coarse
    if (ahead) walk(ahead, 1e6, ZMAX)
    for (const t of walk(camera, 0, ahead ? 8 : ZMAX)) {
      t.mesh.visible = whole
      t.ghost.visible = whole && !!t.edged
      if (t.lit !== lines.glowVersion) glow(t) // everywhere at once
      t.cap.visible = whole && t.up
      if (stale(t)) { if (performance.now() - began < (ahead ? 3 : 6)) paint(t); else late++ }
    }

    let busy = 0
    for (const t of tiles.values()) if (t.state === 'loading') { if (t.seen < stamp && t.z > ZMIN) t.stop?.(); else busy++ }
    want.sort((a, b) => b[0] - a[0])
    for (const [, t] of want) { if (busy >= atOnce) break; if (t.state !== 'new') continue; busy++; load(t) }

    if (tiles.size > keep) {
      const old = [...tiles.values()].filter((t) => t.seen < stamp && t.z > ZMIN && t.state !== 'loading').sort((a, b) => a.seen - b.seen)
      for (const t of old.slice(0, tiles.size - keep)) drop(t)
      if (images.size > keep / 2) for (const [k, im] of images) if (im.uses <= 0 && im.t) { im.t.dispose(); im.t.image.close?.(); images.delete(k) }
    }
    return want.length + busy + late
  }

  // height of the ground, km on screen before the exaggeration; from the best tile that has arrived
  function ground(x, z) {
    const wx = xToWx(x), wy = zToWy(z)
    for (let l = ZMAX; l >= ZMIN; l--) {
      const n = 2 ** l, fx = wx * n, fy = wy * n, t = tiles.get(`${l}/${Math.floor(fx)}/${Math.floor(fy)}`)
      if (!t?.half) continue
      const u = Math.min(254.999, Math.max(0, (fx % 1) * 256 - 0.5)), v = Math.min(254.999, Math.max(0, (fy % 1) * 256 - 0.5))
      const i = u | 0, j = v | 0, a = u - i, b = v - j, h = t.half, k = j * 256 + i
      return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + 256] * (1 - a) + h[k + 257] * a) * b) / 2000 * stretch(z)
    }
    return 0
  }

  const index = (tries) => fetchFile(own(`${IMAGES}index.json`)).then((b) => b.text()).then(JSON.parse).then((j) => {
    have = new Set()
    for (const z in j) for (const y in j[z]) for (const [a, b] of j[z][y]) for (let x = a; x <= b; x++) have.add(`${z}/${x}_${y}`)
    onChange()
  }).catch(() => { if (stopped) return; if (tries) index(tries - 1); else onError?.() })
  index(2)

  return {
    update, ground,
    get late() { return late > 0 }, // some tiles still wait for their lines: draw again soon
    get arrived() { return arrived },
    get whole() { return whole },
    dispose() {
      stopped = true
      workers.forEach((w) => w.terminate())
      for (const t of [...tiles.values()]) drop(t)
      for (const im of images.values()) { im.t?.dispose(); im.t?.image.close?.() }
      none.dispose()
    },
  }
}
