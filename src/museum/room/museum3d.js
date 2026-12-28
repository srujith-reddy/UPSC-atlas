// The museum in 3D. One hall is built at a time: scanned walls, a polished floor that reflects, track lamps that light each
// frame the way a gallery does, and a slow camera that walks from one exhibit to the next. All sizes are in metres.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { surface, tile, lampOf, lampLight, softShadow, print, rockPlane, onTexture, freeMaps } from './surfaces.js'
import { lookOf } from './looks.js'
import { SIZES } from '../sizes.js'

const W = 8.4, H = 4.7, EYE = 1.62, MID = 1.86
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10)

export function mountMuseum(canvas, { onFrame, onArrive, onPick }) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const full = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75)
  let ratio = Math.min(full, 1.5), using = full // ratio: while walking. Standing still, every picture is drawn at full sharpness
  const sharp = (v) => { if (v !== using) { using = v; renderer.setPixelRatio(v) } }
  renderer.setPixelRatio(full)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#0d0b09')
  scene.fog = new THREE.Fog('#0d0b09', 14, 42)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.05)
  scene.environment = env.texture
  scene.environmentIntensity = 0.3
  scene.add(new THREE.HemisphereLight('#fff1de', '#8a7058', 0.9)) // for frames, rails and lamps; the walls have their own light
  const key = new THREE.DirectionalLight('#ffe3bd', 1.1); key.position.set(0, 5, 2); scene.add(key)
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)

  // floor reflection: the hall is drawn once more from below, smaller, and blurred by the roughness of the stone
  const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
  const mcam = new THREE.PerspectiveCamera()
  const mu = { tMirror: { value: mirror.texture }, mMirror: { value: new THREE.Matrix4() }, kMirror: { value: 1 } }
  const shadow = softShadow()
  const photoLoader = new THREE.ImageBitmapLoader()
  photoLoader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })
  let hall = null // { group, stops, frames, floor, trash }
  let free = { x: 0, y: 0, w: 1, h: 1 } // the part of the screen that is not under a panel, as fractions
  let close = false
  let size = { w: 1, h: 1 }
  let at = 0, dirty = true, raf = 0, last = 0, gone = false
  const cam = { p: new THREE.Vector3(0, EYE, 4), yaw: 0, pitch: 0, fov: 45, fx: 0.5, fy: 0.5 }
  const look = { yaw: 0, pitch: 0, ty: 0, tp: 0 }
  let move = null
  const wake = () => { dirty = true; if (!raf && !gone && !document.hidden) raf = requestAnimationFrame(frame) }
  onTexture(wake)

  // ---- building -------------------------------------------------------------------------------------------------
  const keep = (h, ...x) => { h.trash.push(...x); return x[0] }
  function mesh(h, geo, mat, x = 0, y = 0, z = 0, parent = h.group) {
    keep(h, geo); if (!h.trash.includes(mat)) keep(h, mat)
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m)
    return m
  }
  function start(lookId) {
    const h = { group: new THREE.Group(), stops: [], frames: [], trash: [], look: lookOf(lookId), alive: true }
    h.metal = keep(h, new THREE.MeshStandardMaterial({ color: '#191817', roughness: 0.42, metalness: 0.7 }))
    h.steel = keep(h, new THREE.MeshStandardMaterial({ color: '#8d8a85', roughness: 0.32, metalness: 1, envMapIntensity: 5 }))
    h.frame = keep(h, new THREE.MeshStandardMaterial({ color: h.look.frame[0], roughness: h.look.frame[1], metalness: h.look.frame[2], envMapIntensity: h.look.frame[2] ? 4 : 1 }))
    h.bulb = keep(h, new THREE.MeshBasicMaterial({ color: new THREE.Color(h.look.warm).multiplyScalar(2.2) }))
    h.mat = keep(h, surface(null, '#d9cfbf', { flat: true }))
    return h
  }

  // the walls are built in pieces, one for each lamp on that side
  function shell(h, len, z0, lamps, width = W, height = H) {
    const { look: k } = h
    lampLight.uTall.value = height
    const wallM = keep(h, surface(k.wall, k.paint, { relief: k.rock ? 1.5 : 1 }))
    const mid = z0 - len / 2, size = k.rock ? 2.8 : k.wall === 'plastered_wall_04' ? 2.4 : k.wall === 'marble_01' ? 3.2 : 2.2
    for (const s of [-1, 1]) {
      const mine = lamps.filter((l) => l.side === s).sort((a, b) => b.z - a.z)
      let from = z0
      for (let i = 0; i < Math.max(1, mine.length); i++) {
        const to = i < mine.length - 1 ? (mine[i].z + mine[i + 1].z) / 2 : z0 - len, w = from - to
        const geo = k.rock ? rockPlane(w, height, s * 3 + 5, 0.42, s < 0 ? -from : to) : new THREE.PlaneGeometry(w, height)
        const m = mesh(h, lampOf(tile(geo, w, height, size, s < 0 ? -from : to), mine[i]?.lamp, mine[i]?.target), wallM, s * width / 2, height / 2, (from + to) / 2); m.rotation.y = -s * Math.PI / 2
        from = to
      }
      if (!k.rock) mesh(h, new THREE.BoxGeometry(0.03, 0.13, len), h.metal, s * (width / 2 - 0.015), 0.065, mid)
    }
    const ceilM = keep(h, k.rock ? surface(k.wall, '#b9a490', { flat: true, sky: 0.3 }) : surface(null, '#857d74', { flat: true, sky: 0.3 }))
    const ceil = mesh(h, lampOf(k.rock ? tile(rockPlane(width, len, 9, 0.5), width, len, size) : new THREE.PlaneGeometry(width, len)), ceilM, 0, height, mid); ceil.rotation.x = Math.PI / 2
    if (!k.rock) for (let z = z0 - 1.2; z > z0 - len; z -= 2.4) mesh(h, h.beamGeo ||= lampOf(new THREE.BoxGeometry(width, 0.16, 0.14)), h.beamM ||= keep(h, surface(null, '#5d5349', { flat: true, sky: 0.3 })), 0, height - 0.08, z)
    const fl = keep(h, surface(k.floor, k.floor === 'herringbone_parquet' ? '#b99a7c' : k.floor === 'clay_floor_001' ? '#c8b09a' : '#d6cfc5', { mirror: mu, flat: true, sky: 0.4 }))
    h.floor = mesh(h, lampOf(tile(new THREE.PlaneGeometry(width, len), width, len, k.floor.startsWith('granite') ? 2.4 : 2)), fl, 0, 0, mid); h.floor.rotation.x = -Math.PI / 2
    h.shine = k.floor === 'clay_floor_001' ? 0.28 : k.floor === 'herringbone_parquet' ? 0.75 : 1
    return { wallM, size }
  }

  function doorway(h, z, back, name, sub, wallM, size, width = W, height = H) { // a wall across the hall with an opening
    const dw = 2.5, dh = 3.05, side = (width - dw) / 2
    const face = back ? Math.PI : 0, lamp = back ? null : new THREE.Vector3(0, height - 0.3, z + 1.9), aim = new THREE.Vector3(0, 2.6, z)
    for (const s of [-1, 1]) { const m = mesh(h, lampOf(tile(new THREE.PlaneGeometry(side, height), side, height, size), lamp, aim), wallM, s * (dw + side) / 2, height / 2, z); m.rotation.y = face }
    const top = mesh(h, lampOf(tile(new THREE.PlaneGeometry(dw, height - dh), dw, height - dh, size), lamp, aim), wallM, 0, (height + dh) / 2, z); top.rotation.y = face
    for (const s of [-1, 1]) mesh(h, new THREE.BoxGeometry(0.12, dh + 0.12, 0.34), h.frame, s * (dw / 2 + 0.06), (dh + 0.12) / 2, z)
    mesh(h, new THREE.BoxGeometry(dw, 0.12, 0.34), h.frame, 0, dh + 0.06, z)
    const t = keep(h, print([{ text: name, size: 84, weight: 700, colour: '#f6ead2', max: 1 }, ...(sub ? [{ text: sub, size: 44, weight: 500, colour: '#d9c7a4', max: 1, gap: 6 }] : [])], { w: 1400, h: 230, top: 12 }))
    const sign = mesh(h, new THREE.PlaneGeometry(4.2, 0.69), keep(h, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), 0, dh + 0.62, z + (back ? -0.2 : 0.2)); sign.rotation.y = face
    return { dw, dh }
  }

  function lampHead(h, x, z, target) { // a black can on the ceiling track, turned to its picture
    const g = new THREE.Group(); g.position.set(x, H - 0.36, z); h.group.add(g)
    const can = mesh(h, h.canGeo ||= new THREE.CylinderGeometry(0.055, 0.065, 0.2, 18), h.metal, 0, 0, 0, g); can.rotation.x = Math.PI / 2
    const b = mesh(h, h.bulbGeo ||= new THREE.CircleGeometry(0.046, 18), h.bulb, 0, 0, 0.101, g); b.rotation.y = 0
    mesh(h, h.stemGeo ||= new THREE.CylinderGeometry(0.01, 0.01, 0.26, 6), h.metal, x, H - 0.2, z)
    g.lookAt(target)
  }

  const lampAt = (side, z) => ({ target: new THREE.Vector3(side * W / 2, MID, z), lamp: new THREE.Vector3(side * (W / 2 - 1.75), H - 0.36, z) })
  function exhibitFrame(h, x, i, side, z) {
    const g = new THREE.Group(); g.position.set(side * (W / 2 - (h.look.rock ? 0.12 : 0.03)), MID, z); g.rotation.y = -side * Math.PI / 2; h.group.add(g)
    const [pw, ph] = (x.photo && SIZES[x.photo]) || [1100, 1000]
    const area = x.photo ? 2.75 : 2.3, r = pw / ph
    let w = Math.sqrt(area * r), ht = w / r
    const f = Math.min(1, 2.5 / w, 1.95 / ht); w *= f; ht *= f
    const m = x.photo ? 0.1 : 0, bar = 0.055, ow = w + m * 2, oh = ht + m * 2
    if (!h.look.rock) { const s = mesh(h, new THREE.PlaneGeometry((ow + bar * 2) * 1.5, (oh + bar * 2) * 1.5), h.shadowM ||= keep(h, new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, toneMapped: false })), 0, -0.07, 0.012, g); s.renderOrder = 2 }
    else for (const s of [-1, 1]) mesh(h, new THREE.CylinderGeometry(0.018, 0.018, MID - oh / 2, 10), h.metal, s * ow * 0.36, -oh / 2 - (MID - oh / 2) / 2, 0.02, g)
    for (const s of [-1, 1]) {
      mesh(h, new RoundedBoxGeometry(bar, oh + bar * 2, 0.07, 2, 0.012), h.frame, s * (ow + bar) / 2, 0, 0.035, g)
      mesh(h, new RoundedBoxGeometry(ow, bar, 0.07, 2, 0.012), h.frame, 0, s * (oh + bar) / 2, 0.035, g)
    }
    let map
    if (!x.photo) {
      map = keep(h, print([{ text: x.title, size: 74, weight: 700, colour: '#2b2119', max: 2 }, ...x.facts.slice(0, 5).map(([a, b], n) => ({ text: `${a}: ${b}`, size: 40, weight: 500, colour: '#4a3b2e', max: 2, gap: n ? 16 : 40 }))], { w: 1100, h: 1000, back: '#efe6d4', align: 'left', pad: 84, top: 60 }))
    }
    const pic = keep(h, new THREE.MeshBasicMaterial({ color: '#3b342c', map: map || null, toneMapped: false }))
    const p = mesh(h, new THREE.PlaneGeometry(w, ht), pic, 0, 0, 0.022, g); p.userData.stop = i + 1
    // the small printed card a museum puts beside the work
    if (x.photo) {
      const card = keep(h, print([{ text: x.title, size: 46, weight: 700, colour: '#221b15', max: 2 }, ...x.facts.slice(0, 2).map(([a, b], n) => ({ text: `${a}: ${b}`, size: 29, weight: 500, colour: '#4b4037', max: 2, gap: n ? 6 : 14 }))], { w: 640, h: 330, back: '#f1ebdf', align: 'left', pad: 34, top: 16 }))
      mesh(h, new THREE.BoxGeometry(0.48, 0.2475, 0.012), h.frame, ow / 2 + bar + 0.36, -oh / 2 + 0.12, 0.012, g)
      mesh(h, new THREE.PlaneGeometry(0.48, 0.2475), keep(h, new THREE.MeshBasicMaterial({ map: card, color: '#c9bda9', toneMapped: false })), ow / 2 + bar + 0.36, -oh / 2 + 0.12, 0.0195, g)
    }
    const { lamp, target } = lampAt(side, z)
    lampHead(h, lamp.x, lamp.z, target)
    if (m) mesh(h, lampOf(new THREE.PlaneGeometry(ow, oh), lamp, target), h.mat, 0, 0, 0.016, g)
    h.frames.push({ g, w, h: ht, ow: ow + bar * 2, oh: oh + bar * 2, pic, photo: x.photo, z, side, lamp, target, asked: !!map, shown: map ? 1 : 0 })
    // the visitor stands a little before the work, across the hall, so its side wall gives depth
    const pos = new THREE.Vector3(-side * 1.25, EYE, z + 1.05)
    h.stops.push({ pos, to: target.clone(), w: ow + bar * 2, h: oh + bar * 2, labels: !!x.points })
  }

  function buildHall(spec) {
    const h = start(spec.id), n = spec.exhibits.length
    h.id = spec.id
    const z0 = 4.6, zs = [-1.6]
    // a new room needs a pillar, so the works on both sides of it stand further apart
    for (let i = 1; i < n; i++) zs[i] = zs[i - 1] - (spec.exhibits[i].room !== spec.exhibits[i - 1].room ? 3.6 : 2.17)
    const len = z0 - zs[n - 1] + 6.4, end = z0 - len
    const { wallM, size } = shell(h, len, z0, zs.map((z, i) => { const side = i % 2 ? 1 : -1; return { side, z, ...lampAt(side, z) } }))
    h.stops.push({ pos: new THREE.Vector3(0, EYE + 0.05, z0 - 0.6), to: new THREE.Vector3(0, 1.85, -8), w: 6.4, h: 3.2, fov: 58 })
    for (let i = 0; i < n; i++) exhibitFrame(h, spec.exhibits[i], i, i % 2 ? 1 : -1, zs[i])
    for (const s of [-1, 1]) mesh(h, new THREE.BoxGeometry(0.04, 0.03, len), h.metal, s * (W / 2 - 1.75), H - 0.07, z0 - len / 2)
    // low barrier rail in front of the works
    const posts = Math.ceil(len / 1.9), geo = keep(h, new THREE.CylinderGeometry(0.014, 0.017, 0.46, 10)), inst = new THREE.InstancedMesh(geo, h.steel, posts * 2), o = new THREE.Object3D()
    for (let i = 0; i < posts * 2; i++) { o.position.set((i % 2 ? 1 : -1) * (W / 2 - 0.85), 0.23, z0 - 0.7 - Math.floor(i / 2) * 1.9); o.updateMatrix(); inst.setMatrixAt(i, o.matrix) }
    h.group.add(inst); keep(h, inst)
    for (const s of [-1, 1]) { const w = mesh(h, new THREE.CylinderGeometry(0.006, 0.006, len - 0.8, 6), h.steel, s * (W / 2 - 0.85), 0.44, z0 - len / 2); w.rotation.x = Math.PI / 2 }
    // a beam with its name wherever a new room of the hall begins
    let room = null
    spec.exhibits.forEach((x, i) => {
      const changed = x.room && x.room !== room
      room = x.room
      if (!changed || !i) return
      const z = zs[i] + 1.8
      {
        mesh(h, lampOf(new THREE.BoxGeometry(W, 0.42, 0.3)), wallM, 0, H - 0.21, z)
        for (const s of [-1, 1]) mesh(h, lampOf(new THREE.BoxGeometry(0.2, H, 0.3)), wallM, s * (W / 2 - 0.1), H / 2, z)
      }
      const t = keep(h, print([{ text: x.room, size: 72, weight: 700, max: 1 }], { w: 1024, h: 120, top: 0 }))
      mesh(h, new THREE.PlaneGeometry(2.9, 0.34), keep(h, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), 0, H - 0.21, z + 0.16)
    })
    doorway(h, end, false, spec.next?.name || 'Entrance hall', '', wallM, size)
    // through the door: the first work of the next hall
    const view = keep(h, new THREE.MeshBasicMaterial({ color: '#0d0b09', toneMapped: false })), door = mesh(h, new THREE.PlaneGeometry(2.5, 3.05), view, 0, 1.525, end - 0.12); door.userData.stop = n + 2
    if (spec.next?.photo) h.frames.push({ w: 0, pic: view, photo: spec.next.photo, z: end, crop: 2.5 / 3.05, always: true })
    doorway(h, z0, true, spec.name, '', wallM, size)
    h.stops.push({ pos: new THREE.Vector3(0, EYE, end + 6.2), to: new THREE.Vector3(0, 2.05, end), w: 4.4, h: 3.9 })
    return h
  }

  function buildLobby(spec) { // the entrance hall: two lit doors, the first two halls of the walk
    const h = start('lobby'), width = 11, height = 5.6, len = 13, z0 = 8
    h.id = 'lobby'
    const { wallM, size } = shell(h, len, z0, [-1, 1].flatMap((side) => [-2, -5.2, -8.4].map((d) => { const z = z0 + d; return { side, z, target: new THREE.Vector3(side * 5.5, 1.9, z), lamp: new THREE.Vector3(side * 3.6, height - 0.3, z) } })), width, height), back = z0 - len
    for (const s of [-1, 1]) mesh(h, lampOf(tile(new THREE.PlaneGeometry(width / 2, height), width / 2, height, size, s < 0 ? 0 : width / 2), new THREE.Vector3(s * 2.15, height - 0.3, back + 2.2), new THREE.Vector3(s * 2.15, 2.7, back)), wallM, s * width / 4, height / 2, back)
    const t = keep(h, print([{ text: 'Art & Culture Museum', size: 96, weight: 700, max: 1 }], { w: 1400, h: 150, top: 4 }))
    mesh(h, new THREE.PlaneGeometry(5.4, 0.58), keep(h, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), 0, 4.55, back + 0.03)
    spec.doors.forEach((d, i) => {
      const x = i ? 2.15 : -2.15, dw = 2.7, dh = 3.1, g = new THREE.Group(); g.position.set(x, 0, back); h.group.add(g)
      for (const s of [-1, 1]) mesh(h, new RoundedBoxGeometry(0.16, dh + 0.16, 0.36, 2, 0.02), h.frame, s * (dw / 2 + 0.08), (dh + 0.16) / 2, 0.1, g)
      mesh(h, new RoundedBoxGeometry(dw + 0.32, 0.16, 0.36, 2, 0.02), h.frame, 0, dh + 0.08, 0.1, g)
      const pic = keep(h, new THREE.MeshBasicMaterial({ color: '#2a241e', toneMapped: false }))
      const p = mesh(h, new THREE.PlaneGeometry(dw, dh), pic, 0, dh / 2, 0.02, g); p.userData.stop = i + 1
      const name = keep(h, print([{ text: d.name, size: 84, weight: 700, max: 1 }], { w: 1024, h: 130 }))
      mesh(h, new THREE.PlaneGeometry(2.7, 0.343), keep(h, new THREE.MeshBasicMaterial({ map: name, transparent: true, toneMapped: false })), 0, dh + 0.42, 0.05, g)
      h.frames.push({ g, w: dw, h: dh, pic, photo: d.photo, z: back, side: 0, crop: dw / dh, always: true })
      h.stops.push({ pos: new THREE.Vector3(x, EYE, back + 0.9), to: new THREE.Vector3(x, 1.6, back), w: 1, h: 1, fov: 45 })
    })
    for (const s of [-1, 1]) for (const z of [back + 3, back + 7]) { // round stone columns
      const lamp = new THREE.Vector3(s * 2.9, height - 0.2, z + 1.4), aim = new THREE.Vector3(s * 4.35, 1.9, z)
      mesh(h, lampOf(tile(new THREE.CylinderGeometry(0.3, 0.33, height - 0.5, 40), 2, height, size), lamp, aim), wallM, s * 4.35, height / 2, z)
      for (const y of [0.13, height - 0.13]) mesh(h, lampOf(new RoundedBoxGeometry(0.86, 0.26, 0.86, 2, 0.03), lamp, aim), wallM, s * 4.35, y, z)
    }
    h.stops.unshift({ pos: new THREE.Vector3(0, EYE + 0.15, back + 9.4), to: new THREE.Vector3(0, 2.35, back), w: 7, h: 4.9 })
    return h
  }

  function askPhoto(h, f) {
    f.asked = true
    photoLoader.load(`/museum/${f.photo}.webp`, (bmp) => {
      if (!h.alive) { bmp.close(); return }
      const t = keep(h, new THREE.Texture(bmp))
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; t.needsUpdate = true
      if (f.crop) { const r = bmp.width / bmp.height; if (r > f.crop) { t.repeat.x = f.crop / r; t.offset.x = (1 - t.repeat.x) / 2 } else { t.repeat.y = r / f.crop; t.offset.y = 1 - t.repeat.y } }
      f.pic.map = t; f.pic.needsUpdate = true; f.born = performance.now(); wake()
    }, undefined, () => { f.shown = 1 })
  }

  function drop(h) {
    if (!h) return
    h.alive = false; scene.remove(h.group)
    for (const x of new Set(h.trash)) { if (x.isTexture && x.image?.close) x.image.close(); x.dispose?.() }
  }

  // ---- camera ----------------------------------------------------------------------------------------------------
  function poseOf(i) {
    const s = hall.stops[i], d = s.to.clone().sub(s.pos), dist = d.length()
    const pad = close ? 1.05 : 1.16, room = s.labels && !close && size.w > 900 ? 1.9 : 0
    const needW = s.w * pad + room, needH = s.h * pad
    const wide = size.w / size.h // the view must be wide enough for the work inside the free part of the screen
    const tv = Math.max(needH / free.h, needW / free.w / wide) / 2 / dist
    return { p: s.pos.clone(), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y / dist), fov: s.fov ? Math.max(s.fov, wide < 0.8 ? 72 : 0) : clamp(THREE.MathUtils.radToDeg(Math.atan(tv)) * 2, 18, 84), fx: free.x + free.w / 2, fy: free.y + free.h / 2 }
  }
  function moveTo(i, quick) {
    const to = poseOf(i), from = { p: cam.p.clone(), yaw: cam.yaw + look.yaw, pitch: cam.pitch + look.pitch, fov: cam.fov, fx: cam.fx, fy: cam.fy }
    look.yaw = look.pitch = look.ty = look.tp = 0
    while (to.yaw - from.yaw > Math.PI) to.yaw -= Math.PI * 2
    while (to.yaw - from.yaw < -Math.PI) to.yaw += Math.PI * 2
    const dist = from.p.distanceTo(to.p)
    at = i
    move = { from, to, t: 0, long: dist > 6, time: quick || still ? 0.001 : clamp(1.5 + dist * 0.28, 1.1, 5) }
    if (dist < 0.05 && Math.abs(to.yaw - from.yaw) < 0.01 && !quick && !still) move.time = 0.8
    wake()
  }
  function stepMove(dt) {
    move.t = Math.min(1, move.t + dt / move.time)
    const { from: a, to: b, t } = move, e = ease(t)
    cam.p.lerpVectors(a.p, b.p, e)
    if (move.long) { // walk down the middle, looking ahead, and turn to the work at the end
      cam.p.x = lerp(cam.p.x, 0, Math.sin(e * Math.PI) * 0.8)
      const out = smooth(t, 0, 0.32), inn = smooth(t, 0.66, 1)
      cam.yaw = lerp(lerp(a.yaw, 0, out), b.yaw, inn)
    } else cam.yaw = lerp(a.yaw, b.yaw, e)
    cam.pitch = lerp(a.pitch, b.pitch, e)
    const far = move.long ? Math.sin(e * Math.PI) : Math.sin(e * Math.PI) * 0.35
    cam.fov = lerp(lerp(a.fov, b.fov, e), 58, far * 0.8); cam.fx = lerp(a.fx, b.fx, e); cam.fy = lerp(a.fy, b.fy, e)
    if (t >= 1) { move = null; onArrive?.(at) }
  }

  // ---- drawing ---------------------------------------------------------------------------------------------------
  function light(now, dt) {
    let busy = false
    const f0 = hall.frames[at - 1], z = f0 && !f0.always ? f0.z : 0.001
    if (Math.abs(lampLight.uFocus.value - z) > 0.001) { lampLight.uFocusOld.value = lampLight.uFocus.value; lampLight.uFocus.value = z; lampLight.uTurn.value = 0 }
    if (lampLight.uTurn.value < 1) { lampLight.uTurn.value = Math.min(1, lampLight.uTurn.value + dt / 1.2); busy = true }
    for (const f of hall.frames) {
      if (!f.pic) continue
      const d = Math.abs(f.z - cam.p.z), focus = f === f0 ? 1 : 0
      f.lit = lerp(f.lit ?? focus, focus, 1 - Math.exp(-dt * 4)); if (Math.abs(f.lit - focus) > 0.01) busy = true
      if (!f.asked && d < 15) askPhoto(hall, f)
      if (f.born) { f.shown = Math.min(1, (now - f.born) / 500); if (f.shown < 1) busy = true }
      const v = f.shown ? lerp(0.62, 0.98, f.always ? 0.8 : f.lit || 0) * lerp(0.25, 1, f.shown) : 0.05
      f.pic.color.setScalar(v)
    }
    return busy
  }
  function place() {
    camera.position.copy(cam.p)
    camera.rotation.set(cam.pitch + look.pitch, cam.yaw + look.yaw, 0, 'YXZ')
    camera.fov = cam.fov; camera.aspect = size.w / size.h
    camera.setViewOffset(size.w, size.h, (0.5 - cam.fx) * size.w, (0.5 - cam.fy) * size.h, size.w, size.h)
    camera.updateProjectionMatrix(); camera.updateMatrixWorld()
  }
  const flip = new THREE.Matrix4().makeScale(1, -1, 1), bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  function reflect() { // look from under the floor: the same view turned over in y, drawn the right way round by a second turn
    const dir = new THREE.Vector3(); camera.getWorldDirection(dir)
    mcam.position.set(camera.position.x, -camera.position.y, camera.position.z)
    mcam.up.set(0, 1, 0); mcam.lookAt(mcam.position.x + dir.x, mcam.position.y - dir.y, mcam.position.z + dir.z); mcam.updateMatrixWorld()
    mcam.projectionMatrix.copy(camera.projectionMatrix)
    // the view window is shifted for the panel; upside down it must shift the other way
    mcam.projectionMatrix.elements[9] *= -1; mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert()
    mu.mMirror.value.copy(bias).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse)
    mu.kMirror.value = hall.shine
    hall.floor.visible = false
    renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, mcam); renderer.setRenderTarget(null)
    hall.floor.visible = true
  }
  let odd = false, pace = 0.02, count = 0
  const v = new THREE.Vector3()
  function project(i, x, y) { // a point of photo i on the screen, in pixels
    const f = hall?.frames[i]
    if (!f?.g || !f.w) return null
    v.set((x - 0.5) * f.w, (0.5 - y) * f.h, 0.03); f.g.localToWorld(v); v.project(camera)
    return [(v.x + 1) / 2 * size.w, (1 - v.y) / 2 * size.h]
  }
  function frame(now) {
    raf = 0
    if (!hall || gone) return
    const gap = last ? (now - last) / 1000 : 0.016, slept = gap > 0.5, dt = slept ? gap : Math.min(0.12, gap); last = now // slept: the browser paused a hidden page
    let busy = dirty; dirty = false
    if (move) { stepMove(dt); busy = true }
    const ly = look.ty - look.yaw, lp = look.tp - look.pitch
    if (Math.abs(ly) + Math.abs(lp) > 0.0004) { const k = 1 - Math.exp(-dt * 7); look.yaw += ly * k; look.pitch += lp * k; busy = true }
    place()
    const more = light(now, dt)
    const calm = !move && Math.abs(look.ty - look.yaw) + Math.abs(look.tp - look.pitch) < 0.0004
    sharp(calm ? full : ratio)
    if (calm || (odd = !odd)) reflect()
    renderer.render(scene, camera)
    onFrame?.({ moving: !!move, at, project })
    // a slow machine gets fewer pixels, never a slower walk
    if (move && !slept && dt > 0.002) { pace = lerp(pace, dt, 0.12); if (++count > 14 && pace > 0.036 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.82); count = 0; pace = 0.02 } }
    if (busy || more) raf = requestAnimationFrame(frame); else last = 0
  }

  // ---- hand and window -------------------------------------------------------------------------------------------
  const resize = () => {
    const r = canvas.parentElement.getBoundingClientRect()
    if (!r.width || !r.height) return
    size = { w: r.width, h: r.height }
    renderer.setSize(r.width, r.height, false)
    mirror.setSize(Math.round(r.width * 0.42), Math.round(r.height * 0.42))
    if (hall) { if (move) move.to = poseOf(at); else { Object.assign(cam, poseOf(at)) } }
    wake()
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement)
  let drag = null
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2()
  const hit = (e) => {
    const r = canvas.getBoundingClientRect()
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2)
    ray.setFromCamera(mouse, camera)
    return hall ? ray.intersectObjects(hall.group.children, true).find((x) => x.object.userData.stop)?.object.userData.stop : null
  }
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, yaw: look.ty, pitch: look.tp, far: false }; canvas.setPointerCapture(e.pointerId) }
  const go = (e) => {
    if (!drag) { if (e.pointerType === 'mouse') canvas.style.cursor = hit(e) ? 'pointer' : 'grab'; return }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (Math.hypot(dx, dy) > 6) drag.far = true
    if (!drag.far || move) return
    look.ty = clamp(drag.yaw + dx * 0.0032, -1.5, 1.5); look.tp = clamp(drag.pitch + dy * 0.0024, -0.5, 0.5); wake()
  }
  const up = (e) => { const d = drag; drag = null; if (d && !d.far) { const s = hit(e); if (s) onPick?.(s) } }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', go); canvas.addEventListener('pointerup', up)
  const seen = () => { if (!document.hidden) { last = 0; wake() } }
  document.addEventListener('visibilitychange', seen)

  return {
    show(spec, i = 0, walkIn = true) {
      drop(hall); move = null
      hall = spec.lobby ? buildLobby(spec) : buildHall(spec)
      scene.add(hall.group); lampLight.uWarm.value.set(hall.look.warm).lerp(new THREE.Color('#ffffff'), 0.42); at = i; close = false
      Object.assign(cam, poseOf(i)); look.yaw = look.pitch = look.ty = look.tp = 0
      if (walkIn && !still && i === 0) { const p = poseOf(0); cam.p.z += spec.lobby ? 1.4 : 0.35; cam.fov += 6; moveTo(0); move.to = p; move.time = 2.4 } else onArrive?.(i)
      wake()
    },
    go: (i) => { close = false; moveTo(i) },
    look: (on) => { close = on; moveTo(at) },
    setFree(r) { free = r; if (hall) { if (move) move.to = poseOf(at); else moveTo(at) } },
    stats: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tex: renderer.info.memory.textures, ratio }),
    dispose() {
      gone = true; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', seen)
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', go); canvas.removeEventListener('pointerup', up)
      drop(hall); freeMaps(); shadow.dispose(); mirror.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose()
    },
  }
}
