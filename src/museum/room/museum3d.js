// The museum in 3D. One hall is built at a time: scanned walls, a polished floor that reflects, track lamps that light each
// frame the way a gallery does, and a slow camera that walks from one exhibit to the next. All sizes are in metres.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { FACE, PLACES, WIDE, CAP } from './letters.js'
import { surface, tile, lampOf, lampLight, softShadow, print, rockPlane, onTexture, freeMaps } from './surfaces.js'
import { lookOf } from './looks.js'
import { SIZES } from '../sizes.js'

const W = 8.4, H = 4.7, EYE = 1.62, MID = 1.86
const UNDER = 0.8 // walls go on below the floor, so the blurred reflection at their foot finds wall and not darkness
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10)

export function mountMuseum(canvas, { onFrame, onArrive, onPick, onRoam, onDoor, onStep, onZoom }) {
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
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 130)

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
  // zooming into a picture: k times larger, x and y are how far the middle of the view has slid over it, in pixels; t.. are where it is going
  const zoom = { k: 1, x: 0, y: 0, tk: 1, tx: 0, ty: 0 }, MOST = 6
  // walking freely: keys or a press on the floor move the visitor, dragging turns the head
  let roam = false, target = null, ahead = 0, turn = 0, atDoor = false
  const held = {}, vel = new THREE.Vector3(), want = new THREE.Vector3()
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
    const { look: k } = h, over = k.rock ? 1 : 0.04 // walls, floor and ceiling run on behind each other, or the swelling rock leaves black gaps at the edges
    lampLight.uTall.value = height
    const wallM = keep(h, surface(k.wall, k.paint, { relief: k.rock ? 1.5 : 1 }))
    const mid = z0 - len / 2, tall = height + over + UNDER, size = k.rock ? 2.8 : k.wall === 'plastered_wall_04' ? 2.4 : k.wall === 'marble_01' ? 3.2 : 2.2
    for (const s of [-1, 1]) {
      const mine = lamps.filter((l) => l.side === s).sort((a, b) => b.z - a.z)
      let from = z0
      for (let i = 0; i < Math.max(1, mine.length); i++) {
        const to = i < mine.length - 1 ? (mine[i].z + mine[i + 1].z) / 2 : z0 - len, w = from - to
        const geo = k.rock ? rockPlane(w, tall, s * 3 + 5, 0.42, s < 0 ? -from : to) : new THREE.PlaneGeometry(w, tall)
        const m = mesh(h, lampOf(tile(geo, w, tall, size, s < 0 ? -from : to), mine[i]?.lamp, mine[i]?.target), wallM, s * width / 2, tall / 2 - UNDER, (from + to) / 2); m.rotation.y = -s * Math.PI / 2
        from = to
      }
      if (!k.rock) mesh(h, new THREE.BoxGeometry(0.03, 0.13 + UNDER, len), h.metal, s * (width / 2 - 0.015), (0.13 - UNDER) / 2, mid)
    }
    const wide = width + over * 2, long = len + over * 2
    const ceilM = keep(h, k.rock ? surface(k.wall, '#b9a490', { flat: true, sky: 0.3 }) : surface(null, '#857d74', { flat: true, sky: 0.3 }))
    const ceil = mesh(h, lampOf(k.rock ? tile(rockPlane(wide, long, 9, 0.5), wide, long, size) : new THREE.PlaneGeometry(wide, long)), ceilM, 0, height, mid); ceil.rotation.x = Math.PI / 2
    if (!k.rock) for (let z = z0 - 1.2; z > z0 - len; z -= 2.4) mesh(h, h.beamGeo ||= lampOf(new THREE.BoxGeometry(width, 0.16, 0.14)), h.beamM ||= keep(h, surface(null, '#5d5349', { flat: true, sky: 0.3 })), 0, height - 0.08, z)
    const fl = keep(h, surface(k.floor, k.floor === 'herringbone_parquet' ? '#b99a7c' : k.floor === 'clay_floor_001' ? '#c8b09a' : '#d6cfc5', { mirror: mu, flat: true, sky: 0.4 }))
    h.floor = mesh(h, lampOf(tile(new THREE.PlaneGeometry(wide, long), wide, long, k.floor.startsWith('granite') ? 2.4 : 2)), fl, 0, 0, mid); h.floor.rotation.x = -Math.PI / 2
    h.shine = k.floor === 'clay_floor_001' ? 0.28 : k.floor === 'herringbone_parquet' ? 0.75 : 1
    return { wallM, size }
  }

  function doorway(h, z, back, name, sub, wallM, size, width = W, height = H) { // a wall across the hall with an opening
    const dw = 2.5, dh = 3.05, over = h.look.rock ? 1 : 0.04, side = (width - dw) / 2 + over, tall = height + over
    const face = back ? Math.PI : 0, lamp = new THREE.Vector3(0, height - 0.3, z + (back ? -1.9 : 1.9)), aim = new THREE.Vector3(0, 2.6, z)
    for (const s of [-1, 1]) { const m = mesh(h, lampOf(tile(new THREE.PlaneGeometry(side, tall + UNDER), side, tall + UNDER, size), lamp, aim), wallM, s * (dw + side) / 2, (tall - UNDER) / 2, z); m.rotation.y = face }
    const top = mesh(h, lampOf(tile(new THREE.PlaneGeometry(dw, tall - dh), dw, tall - dh, size), lamp, aim), wallM, 0, (tall + dh) / 2, z); top.rotation.y = face
    for (const s of [-1, 1]) mesh(h, new THREE.BoxGeometry(0.12, dh + 0.12, 0.34), h.frame, s * (dw / 2 + 0.06), (dh + 0.12) / 2, z)
    mesh(h, new THREE.BoxGeometry(dw, 0.12, 0.34), h.frame, 0, dh + 0.06, z)
    mesh(h, new THREE.BoxGeometry(dw + 0.24, UNDER + 0.02, 0.34), h.frame, 0, 0.01 - UNDER / 2, z) // the sill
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
        const over = h.look.rock ? 1 : 0
        mesh(h, lampOf(new THREE.BoxGeometry(W + over * 2, 0.42 + over, 0.3)), wallM, 0, H - 0.21 + over / 2, z)
        for (const s of [-1, 1]) mesh(h, lampOf(new THREE.BoxGeometry(0.2 + over, H, 0.3)), wallM, s * (W / 2 - 0.1 + over / 2), H / 2, z)
      }
      const t = keep(h, print([{ text: x.room, size: 72, weight: 700, max: 1 }], { w: 1024, h: 120, top: 0 }))
      mesh(h, new THREE.PlaneGeometry(2.9, 0.34), keep(h, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), 0, H - 0.21, z + 0.16)
    })
    doorway(h, end, false, spec.next?.name || 'Entrance hall', '', wallM, size)
    // through the door: the first work of the next hall, or the lit stone of the entrance
    const stone = (z, way) => lampOf(tile(new THREE.PlaneGeometry(2.5, 3.05), 2.5, 3.05, 2.6), new THREE.Vector3(0, 2.95, z + way * 1.7), new THREE.Vector3(0, 1.4, z))
    const view = spec.next?.photo ? keep(h, new THREE.MeshBasicMaterial({ color: '#0d0b09', toneMapped: false })) : keep(h, surface('marble_01', '#d8cbb6')), door = mesh(h, spec.next?.photo ? new THREE.PlaneGeometry(2.5, 3.05) : stone(end - 0.12, 1), view, 0, 1.525, end - 0.12); door.userData.stop = n + 2
    if (spec.next?.photo) h.frames.push({ w: 0, pic: view, photo: spec.next.photo, z: end, crop: 2.5 / 3.05, always: true })
    doorway(h, z0, true, spec.prev?.name || 'Entrance hall', '', wallM, size)
    const behind = spec.prev?.photo ? keep(h, new THREE.MeshBasicMaterial({ color: '#0d0b09', toneMapped: false })) : keep(h, surface('marble_01', '#d8cbb6')), gate = mesh(h, spec.prev?.photo ? new THREE.PlaneGeometry(2.5, 3.05) : stone(z0 + 0.12, -1), behind, 0, 1.525, z0 + 0.12); gate.rotation.y = Math.PI; gate.userData.stop = -1
    if (spec.prev?.photo) h.frames.push({ w: 0, pic: behind, photo: spec.prev.photo, z: z0, crop: 2.5 / 3.05, always: true })
    h.walk = { x: W / 2 - 1.15, far: end + 0.6, near: z0 - 0.6, door: 1.15, back: true }
    h.stops.push({ pos: new THREE.Vector3(0, EYE, end + 6.2), to: new THREE.Vector3(0, 2.05, end), w: 4.4, h: 3.9 })
    return h
  }

  // the gate of the museum: two stone piers carry an arch of wedge-shaped blocks, and the name stands out of its face
  function stoneGate(h, z) {
    const half = 3.3, foot = 3.3, crown = 4.9, band = 0.68, deep = 0.3, rise = crown - foot
    const R = (half * half + rise * rise) / (2 * rise), cy = crown - R, open = Math.asin(half / R), out = R + band / 2, inn = R - band / 2
    const lean = Math.sin(open) * R, low = cy + Math.cos(open) * inn - 0.02, seat = low + 0.18 // the arch sits flat on the caps of the piers
    const endOut = Math.acos((seat - cy) / out), endIn = Math.acos((seat - cy) / inn)
    const lit = (geo, x, y, side) => { // light from the upper left, the sides of a stone stay in shade
      const n = geo.attributes.normal, p = geo.attributes.position
      lampOf(geo, new THREE.Vector3(x * 0.96 - 0.5, y + 1.1, z + 2.1), new THREE.Vector3(x, y, z + deep))
      for (let i = 0; i < p.count; i++) if (n.getZ(i) < 0.35) geo.attributes.lamp.setW(i, side)
      return geo
    }
    const scan = (geo, size) => { const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const e = Math.abs(n.getZ(i)) > 0.6 ? 0 : p.getZ(i); uv.setXY(i, (p.getX(i) + e) / size, (p.getY(i) + e) / size) } return geo }
    const bevel = (t, size, depth) => ({ depth, bevelEnabled: true, bevelThickness: t, bevelSize: size, bevelOffset: -size, bevelSegments: 3, curveSegments: 10 })
    const c = document.createElement('canvas'), g = c.getContext('2d'), px = 90, cw = 9, ch = 5.9; c.width = cw * px; c.height = ch * px
    g.filter = 'blur(8px)'; g.fillStyle = 'rgba(0,0,0,.85)'
    const blocks = [], count = 17
    for (let i = 0; i < count; i++) {
      const a0 = -open + (i / count) * open * 2, a1 = -open + ((i + 1) / count) * open * 2, pts = []
      const o0 = i ? a0 : -endOut, i0 = i ? a0 : -endIn, o1 = i < count - 1 ? a1 : endOut, i1 = i < count - 1 ? a1 : endIn
      for (let k = 0; k <= 4; k++) { const t = lerp(o0, o1, k / 4); pts.push(new THREE.Vector2(Math.sin(t) * out, cy + Math.cos(t) * out)) }
      for (let k = 4; k >= 0; k--) { const t = lerp(i0, i1, k / 4); pts.push(new THREE.Vector2(Math.sin(t) * inn, cy + Math.cos(t) * inn)) }
      const m = (a0 + a1) / 2, geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), bevel(0.014, 0.012, deep - 0.014 - (i % 2 ? 0.012 : 0)))
      blocks.push(lit(scan(geo, 2.6), Math.sin(m) * R, cy + Math.cos(m) * R, 0.35))
      g.beginPath(); pts.forEach((v, k) => g[k ? 'lineTo' : 'moveTo']((v.x + cw / 2) * px, (ch - v.y) * px)); g.fill()
    }
    // the piers: a foot, four courses and a cap the arch rests on
    for (const s of [-1, 1]) {
      const x = s * lean, box = (w, y0, y1, d) => { const geo = new RoundedBoxGeometry(w, y1 - y0, d, 2, 0.016).toNonIndexed(); geo.translate(x, (y0 + y1) / 2, d / 2); blocks.push(lit(scan(geo, 2.6), x, Math.max(1.5, (y0 + y1) / 2), 0.35)) }
      box(0.98, 0, 0.3, 0.42); const step = (low - 0.24 - 0.3) / 4
      for (let i = 0; i < 4; i++) box(0.74, 0.3 + step * i, 0.3 + step * (i + 1), i % 2 ? 0.3 : 0.285)
      box(1, low - 0.24, low + 0.2, 0.4)
      g.fillRect((x - 0.4 + cw / 2) * px, (ch - low - 0.2) * px, 0.8 * px, (low + 0.2) * px)
    }
    const under = mesh(h, new THREE.PlaneGeometry(cw, ch), keep(h, new THREE.MeshBasicMaterial({ map: keep(h, new THREE.CanvasTexture(c)), transparent: true, depthWrite: false, toneMapped: false })), 0.05, ch / 2 - 0.1, z + 0.012); under.renderOrder = 2
    for (const x of blocks) { x.clearGroups(); x.deleteAttribute('uv1') }
    mesh(h, mergeGeometries(blocks), keep(h, surface('rock_face_03', '#a08c78', { flat: true, relief: 0.6, sky: 0.42 })), 0, 0, z)
    // the letters grow out of the stone: their backs are inside the arch
    const font = new FontLoader().parse(FACE), em = (R * open * 2 - 0.62) / WIDE * 1000, base = R - CAP / 2000 * em, letters = []
    for (const [chr, at0] of PLACES) {
      const adv = FACE.glyphs[chr].ha / 1000 * em, turnBy = (at0 / 1000 * em + adv / 2 - WIDE / 2000 * em) / R
      const geo = new THREE.ExtrudeGeometry(font.generateShapes(chr, em), { ...bevel(0.022, 0.014, 0.1), bevelOffset: -0.004 }), p = geo.attributes.position
      geo.translate(-adv / 2, base, 0); geo.rotateZ(-turnBy); geo.translate(0, cy, deep - 0.05)
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); p.setXY(i, X + Math.sin(X * 47 + Y * 31) * 0.003, Y + Math.sin(X * 29 - Y * 61) * 0.003) }
      geo.computeVertexNormals(); geo.clearGroups()
      letters.push(lit(scan(geo, 2.4), Math.sin(turnBy) * R, cy + Math.cos(turnBy) * R, 0.12))
    }
    mesh(h, mergeGeometries(letters), keep(h, surface('rock_face_03', '#fff4e4', { flat: true, relief: 0.6, sky: 0.55 })), 0, 0, z)
    for (const x of [...blocks, ...letters]) x.dispose()
  }

  function buildLobby(spec) { // the entrance hall: one lit door, the first hall of the walk
    const h = start('lobby'), width = 11, height = 5.6, len = 13, z0 = 8
    h.id = 'lobby'
    const { wallM, size } = shell(h, len, z0, [-1, 1].flatMap((side) => [-2, -5.2, -8.4].map((d) => { const z = z0 + d; return { side, z, target: new THREE.Vector3(side * 5.5, 1.9, z), lamp: new THREE.Vector3(side * 3.6, height - 0.3, z) } })), width, height), back = z0 - len
    for (const s of [-1, 1]) mesh(h, lampOf(tile(new THREE.PlaneGeometry(width / 2, height + UNDER), width / 2, height + UNDER, size, s < 0 ? 0 : width / 2), new THREE.Vector3(s * 1.9, height - 0.3, back + 2.2), new THREE.Vector3(s * 1.9, 2.7, back)), wallM, s * width / 4, (height - UNDER) / 2, back)
    for (const s of [-1, 1]) { const m = mesh(h, lampOf(tile(new THREE.PlaneGeometry(width / 2, height + UNDER), width / 2, height + UNDER, size), new THREE.Vector3(s * 2.4, height - 0.3, z0 - 2.2), new THREE.Vector3(s * 2.4, 2.4, z0)), wallM, s * width / 4, (height - UNDER) / 2, z0); m.rotation.y = Math.PI }
    h.walk = { x: 3.5, far: back + 0.9, near: z0 - 0.9, door: 1.4, back: false }
    stoneGate(h, back)
    spec.doors.forEach((d, i) => {
      const x = 0, dw = 3, dh = 3.2, g = new THREE.Group(); g.position.set(x, 0, back); h.group.add(g)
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
    // up close the labels stand beside the frame, so their width in pixels is kept free
    const beside = s.labels && close && size.w >= 900 ? Math.max(0.4, 1 - 430 / (free.w * size.w)) : 1
    const needW = (s.w * pad + room) / beside, needH = s.h * pad
    const wide = size.w / size.h // the view must be wide enough for the work inside the free part of the screen
    const tv = Math.max(needH / free.h, needW / free.w / wide) / 2 / dist
    return { p: s.pos.clone(), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y / dist), fov: s.fov ? Math.max(s.fov, wide < 0.8 ? 72 : 0) : clamp(THREE.MathUtils.radToDeg(Math.atan(tv)) * 2, 18, 84), fx: free.x + free.w / 2, fy: free.y + free.h / 2 }
  }
  function moveTo(i, quick) {
    const spin = cam.yaw + look.yaw
    roam = false; target = null; ring.visible = false; release(); unzoom()
    const to = poseOf(i), from = { p: cam.p.clone(), yaw: Math.atan2(Math.sin(spin), Math.cos(spin)), pitch: cam.pitch + look.pitch, fov: cam.fov, fx: cam.fx, fy: cam.fy }
    look.yaw = look.pitch = look.ty = look.tp = 0
    while (to.yaw - from.yaw > Math.PI) to.yaw -= Math.PI * 2
    while (to.yaw - from.yaw < -Math.PI) to.yaw += Math.PI * 2
    const dist = from.p.distanceTo(to.p)
    at = i
    move = { from, to, t: 0, long: dist > 6, time: quick || still ? 0.001 : clamp(1.5 + dist * 0.28, 1.1, 5) }
    if (dist < 0.05 && Math.abs(to.yaw - from.yaw) < 0.01 && !quick && !still) move.time = 0.8
    wake()
  }
  const release = () => { for (const k in held) held[k] = false }

  // ---- zoom --------------------------------------------------------------------------------------------------------
  const onWork = () => !roam && !move && !!hall?.frames[at - 1]?.g && !hall.frames[at - 1].always
  function unzoom() { if (zoom.tk === 1) return; zoom.tk = 1; zoom.tx = zoom.ty = 0; onZoom?.(1); wake() }
  function limit() { // the middle of the view stays on the picture
    let hx = size.w / 2, hy = size.h / 2
    if (onWork()) { const s = hall.stops[at], half = size.h / 2 / (s.to.distanceTo(s.pos) * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))); hx = s.w / 2 * half; hy = s.h / 2 * half }
    const f = 1 - 1 / zoom.tk
    zoom.tx = clamp(zoom.tx, -hx * f, hx * f); zoom.ty = clamp(zoom.ty, -hy * f, hy * f)
  }
  function zoomBy(f, px = cam.fx * size.w, py = cam.fy * size.h) { // what is under (px, py) stays there
    let k = clamp(zoom.tk * f, 1, MOST); if (k < 1.03) k = 1
    if (k === zoom.tk) return
    const a = 1 / zoom.tk - 1 / k
    zoom.tx += (px - cam.fx * size.w) * a; zoom.ty += (py - cam.fy * size.h) * a; zoom.tk = k
    if (k === 1) zoom.tx = zoom.ty = 0; else { if (!roam) look.ty = look.tp = 0; target = null; ring.visible = false }
    limit(); onZoom?.(k); wake()
  }
  const slide = (dx, dy) => { zoom.tx -= dx / zoom.tk; zoom.ty -= dy / zoom.tk; limit(); wake() }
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

  // ---- walking freely ---------------------------------------------------------------------------------------------
  const ringGeo = new THREE.RingGeometry(0.2, 0.25, 40), ringMat = new THREE.MeshBasicMaterial({ color: '#34d399', transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 3; scene.add(ring)
  function setRoam() {
    if (roam || !hall) return
    cam.yaw += look.yaw; cam.pitch += look.pitch; look.yaw = look.pitch = look.ty = look.tp = 0
    release(); unzoom()
    roam = true; close = false; move = null; target = null; atDoor = false; ahead = 0; vel.set(0, 0, 0)
    onRoam?.(true); wake()
  }
  const inside = (v3) => { const k = hall.walk; v3.x = clamp(v3.x, -k.x, k.x); v3.z = clamp(v3.z, k.far, k.near); return v3 }
  function walkTo(x, z) { unzoom(); target = inside(new THREE.Vector3(x, EYE, z)); ring.position.set(target.x, 0.012, target.z); ring.visible = true; wake() }
  function stepWalk(dt) {
    const k = hall.walk, t = Math.min(dt, 0.25), spin = (held.left ? 1 : 0) - (held.right ? 1 : 0)
    turn = lerp(turn, spin * 1.5, 1 - Math.exp(-t * 9)); look.ty += turn * t; look.yaw += turn * t
    const yaw = cam.yaw + look.yaw, f = (held.go ? 1 : 0) - (held.back ? 1 : 0), s = (held.sideR ? 1 : 0) - (held.sideL ? 1 : 0), top = held.fast ? 4.6 : 2.7
    want.set(0, 0, 0)
    if (f || s) { target = null; ring.visible = false; want.set(-Math.sin(yaw) * f + Math.cos(yaw) * s, 0, -Math.cos(yaw) * f - Math.sin(yaw) * s).normalize().multiplyScalar(top) }
    else if (target) { want.subVectors(target, cam.p).setY(0); const d = want.length(); if (d < 0.05) { target = null; ring.visible = false; want.set(0, 0, 0) } else want.multiplyScalar(Math.min(3.4, d * 2.6) / d) }
    vel.lerp(want, 1 - Math.exp(-t * 7))
    const vz = vel.z
    cam.p.addScaledVector(vel, t); const px = cam.p.x, pz = cam.p.z; inside(cam.p)
    if (px !== cam.p.x) vel.x = 0
    if (pz !== cam.p.z) vel.z = 0
    if (!atDoor && Math.abs(cam.p.x) < k.door) { // through the doorway into the next room
      if (cam.p.z <= k.far + 0.03 && vz < -0.12) { atDoor = true; onDoor?.(1) } else if (k.back && cam.p.z >= k.near - 0.03 && vz > 0.12) { atDoor = true; onDoor?.(-1) }
    }
    cam.p.y = lerp(cam.p.y, EYE, 1 - Math.exp(-t * 5))
    const q = 1 - Math.exp(-t * 4), fov = size.w < size.h ? 76 : 60
    cam.fov = lerp(cam.fov, fov, q); cam.fx = lerp(cam.fx, 0.5, q); cam.fy = lerp(cam.fy, 0.5, q)
    // the work the visitor stands before
    let best = 0, score = 0.72
    hall.frames.forEach((fr, i) => {
      if (!fr.g || !fr.side) return
      const dx = fr.side * W / 2 - cam.p.x, dz = fr.z - cam.p.z, d = Math.hypot(dx, dz)
      if (d > 6.4) return
      const facing = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d
      if (facing > score) { score = facing; best = i + 1 }
    })
    ahead = best
    return vel.lengthSq() > 0.0004 || !!target || f || s || spin || Math.abs(turn) > 0.004 || Math.abs(cam.fov - fov) > 0.05 || Math.abs(cam.fx - 0.5) > 0.001 || Math.abs(cam.fy - 0.5) > 0.001
  }

  // ---- drawing ---------------------------------------------------------------------------------------------------
  function light(now, dt) {
    let busy = false
    const f0 = hall.frames[(roam ? ahead : at) - 1], z = f0 && !f0.always ? f0.z : 0.001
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
    const k = zoom.k, slip = (f, full, mid) => ((0.5 - f) * full + f * full * (1 - 1 / k) + mid) * k
    camera.setViewOffset(size.w * k, size.h * k, slip(cam.fx, size.w, zoom.x), slip(cam.fy, size.h, zoom.y), size.w, size.h)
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
    v.set((x - 0.5) * f.w, (0.5 - y) * f.h, 0.03); f.g.localToWorld(v)
    if (v.clone().applyMatrix4(camera.matrixWorldInverse).z > -0.2) return null // behind the visitor
    v.project(camera)
    return [(v.x + 1) / 2 * size.w, (1 - v.y) / 2 * size.h]
  }
  function frame(now) {
    raf = 0
    if (!hall || gone) return
    const gap = last ? (now - last) / 1000 : 0.016, slept = gap > 0.5, dt = slept ? gap : Math.min(0.12, gap); last = now // slept: the browser paused a hidden page
    let busy = dirty; dirty = false
    if (move) { stepMove(dt); busy = true }
    const walking = roam && !!stepWalk(dt); if (walking) busy = true
    const ly = look.ty - look.yaw, lp = look.tp - look.pitch
    if (Math.abs(ly) + Math.abs(lp) > 0.0004) { const k = 1 - Math.exp(-dt * 7); look.yaw += ly * k; look.pitch += lp * k; busy = true }
    const zooming = Math.abs(zoom.tk / zoom.k - 1) > 0.0015 || Math.abs(zoom.tx - zoom.x) + Math.abs(zoom.ty - zoom.y) > 0.2
    if (zooming) { const k = still ? 1 : 1 - Math.exp(-dt * 12); zoom.k = lerp(zoom.k, zoom.tk, k); zoom.x = lerp(zoom.x, zoom.tx, k); zoom.y = lerp(zoom.y, zoom.ty, k); busy = true } else { zoom.k = zoom.tk; zoom.x = zoom.tx; zoom.y = zoom.ty }
    place()
    const more = light(now, dt)
    const calm = !move && !walking && !zooming && Math.abs(look.ty - look.yaw) + Math.abs(look.tp - look.pitch) < 0.0004
    sharp(calm ? full : ratio)
    if (calm || (odd = !odd)) reflect()
    renderer.render(scene, camera)
    onFrame?.({ moving: !!move || zoom.k > 1.02, at, project, roam, ahead, walking: vel.lengthSq() > 0.2 })
    // a slow machine gets fewer pixels, never a slower walk
    if ((move || walking) && !slept && dt > 0.002) { pace = lerp(pace, dt, 0.12); if (++count > 14 && pace > 0.036 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.82); count = 0; pace = 0.02 } }
    if (busy || more) raf = requestAnimationFrame(frame); else last = 0
  }

  // ---- hand and window -------------------------------------------------------------------------------------------
  const resize = () => {
    const r = canvas.parentElement.getBoundingClientRect()
    if (!r.width || !r.height) return
    size = { w: r.width, h: r.height }
    renderer.setSize(r.width, r.height, false)
    mirror.setSize(Math.round(r.width * 0.42), Math.round(r.height * 0.42))
    if (hall && !roam) { if (move) move.to = poseOf(at); else { Object.assign(cam, poseOf(at)) } }
    if (zoom.tk > 1) limit()
    wake()
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement)
  let drag = null
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2()
  const hit = (e) => {
    const r = canvas.getBoundingClientRect()
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2)
    ray.setFromCamera(mouse, camera)
    if (!hall) return null
    const all = ray.intersectObjects(hall.group.children, true).filter((x) => !x.object.isInstancedMesh), pic = all.find((x) => x.object.userData.stop), floor = all.find((x) => x.object === hall.floor)
    if (pic && (!floor || pic.distance < floor.distance)) return { stop: pic.object.userData.stop }
    return floor && floor.distance < 22 ? { floor: floor.point } : null
  }
  const spot = (x, y) => { const r = canvas.getBoundingClientRect(); return [x - r.left, y - r.top] }
  const fingers = new Map(); let pinch = null
  const hold0 = (p, far) => { drag = { x: p.x, y: p.y, lx: p.x, ly: p.y, yaw: look.ty, pitch: look.tp, far } }
  const span = () => { const [a, b] = [...fingers.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
  const down = (e) => {
    canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.size === 2) { drag = null; pinch = span() } else if (fingers.size === 1) hold0({ x: e.clientX, y: e.clientY }, false)
  }
  const lift = (e) => { // true while other fingers stay down, or after a pinch
    const two = !!pinch; fingers.delete(e.pointerId)
    if (two && fingers.size < 2) { pinch = null; const p = [...fingers.values()][0]; if (p) hold0(p, true); else drag = null }
    return two
  }
  const drop0 = (e) => { lift(e); if (!fingers.size) drag = null }
  const go = (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch) {
      if (fingers.size < 2 || move) return
      const s = span(); if (roam || onWork()) { zoomBy(s.d / pinch.d, ...spot(s.x, s.y)); if (zoom.tk > 1) slide(s.x - pinch.x, s.y - pinch.y) }
      pinch = s; return
    }
    if (!drag) { if (e.pointerType === 'mouse') canvas.style.cursor = hit(e) ? 'pointer' : 'grab'; return }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (Math.hypot(dx, dy) > 6) drag.far = true
    if (!drag.far || move) return
    if (zoom.tk > 1) { slide(e.clientX - drag.lx, e.clientY - drag.ly); drag.lx = e.clientX; drag.ly = e.clientY; drag.yaw = look.ty - dx * (roam ? 0.0042 : 0.0032); drag.pitch = look.tp - dy * (roam ? 0.003 : 0.0024); return } // a large picture slides under the hand
    if (roam) { look.ty = drag.yaw + dx * 0.0042; look.tp = clamp(drag.pitch + dy * 0.003, -0.75 - cam.pitch, 0.75 - cam.pitch) }
    else { look.ty = clamp(drag.yaw + dx * 0.0032, -1.5, 1.5); look.tp = clamp(drag.pitch + dy * 0.0024, -0.5, 0.5) }
    wake()
  }
  const up = (e) => { if (lift(e)) return; const d = drag; drag = null; if (d && !d.far) { const s = hit(e)
    if (!roam && !move && s?.stop === at && onWork() && (close || zoom.tk > 1)) { if (zoom.tk > 1) unzoom(); else zoomBy(2.5, ...spot(e.clientX, e.clientY)); return } // the picture in full view: a press makes it larger, the next one puts it back
    if (zoom.tk > 1) return unzoom()
    if (s?.stop) onPick?.(s.stop); else if (s?.floor) { setRoam(); walkTo(s.floor.x, s.floor.z) } } }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', go); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', drop0)
  // the wheel (or two fingers on a touchpad) makes the picture larger. Only in a free walk does it walk
  let rolled = 0, rolling = ''
  const roll = (e) => {
    e.preventDefault()
    if (!hall || move) return
    const d = clamp(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 300 : 1), -140, 140), fresh = e.timeStamp - rolled > 260; rolled = e.timeStamp
    if (fresh) rolling = ''
    const f = ahead && hall.frames[ahead - 1], by = f && Math.hypot(f.side * W / 2 - cam.p.x, f.z - cam.p.z) < 4.2
    if (zoom.tk > 1 || e.ctrlKey || onWork() || (roam && by && d < 0 && rolling !== 'walk')) { rolling = 'zoom'; if (roam || onWork()) zoomBy(Math.exp(-d * (e.ctrlKey ? 0.011 : 0.0024)), ...spot(e.clientX, e.clientY)); return }
    if (rolling === 'zoom') return // the same turn that made the picture small again does not walk on
    if (roam) { rolling = 'walk'; nudge(clamp(d * 0.012, -1.6, 1.6)) } else if (fresh && d > 0) onStep?.()
  }
  const noPage = (e) => e.preventDefault() // iPhone: two fingers must not enlarge the whole page
  canvas.style.touchAction = 'none'; canvas.addEventListener('wheel', roll, { passive: false }); canvas.addEventListener('gesturestart', noPage)
  function nudge(d) { // never far ahead of the feet, or one long swipe would walk down the whole hall
    const yaw = cam.yaw + look.yaw, to = (target || cam.p).clone(); to.x -= Math.sin(yaw) * d; to.z -= Math.cos(yaw) * d
    const way = to.sub(cam.p).setY(0).clampLength(0, 2.2); walkTo(cam.p.x + way.x, cam.p.z + way.z); ring.visible = false
  }
  const seen = () => { if (document.hidden) release(); else { last = 0; wake() } }
  document.addEventListener('visibilitychange', seen)

  return {
    show(spec, i = 0, walkIn = true, free = null) { // free: the visitor walked in through a doorway, 1 from the front, -1 from the far end
      drop(hall); move = null; roam = false; target = null; ring.visible = false; vel.set(0, 0, 0); release(); unzoom(); zoom.k = 1; zoom.x = zoom.y = 0
      hall = spec.lobby ? buildLobby(spec) : buildHall(spec)
      scene.add(hall.group); lampLight.uWarm.value.set(hall.look.warm).lerp(new THREE.Color('#ffffff'), 0.42); at = i; close = false
      Object.assign(cam, poseOf(i)); look.yaw = look.pitch = look.ty = look.tp = 0
      if (free) {
        const k = hall.walk
        cam.p.set(0, EYE, free > 0 ? k.near - 0.9 : k.far + 0.9); cam.yaw = free > 0 ? 0 : Math.PI; cam.pitch = 0; cam.fov = size.w < size.h ? 76 : 60; cam.fx = cam.fy = 0.5
        setRoam()
      } else if (walkIn && !still && i === 0) { const p = poseOf(0); cam.p.z += spec.lobby ? 1.4 : 0.35; cam.fov += 6; moveTo(0); move.to = p; move.time = 2.4 } else onArrive?.(i)
      wake()
    },
    go: (i) => { close = false; moveTo(i) },
    roam: setRoam,
    hold(name, on) { if (!!held[name] === on) return; held[name] = on; if (on && name !== 'fast') unzoom(); wake() },
    release() { release(); wake() },
    zoom: (f) => { if (f) { if (onWork()) zoomBy(f) } else unzoom() },
    nearest() { let b = 0, m = 1e9; hall?.frames.forEach((f, i) => { if (!f.side) return; const d = Math.abs(f.z - cam.p.z); if (d < m) { m = d; b = i + 1 } }); return ahead || b },
    where: () => ({ x: cam.p.x, z: cam.p.z, yaw: cam.yaw + look.yaw, walk: hall?.walk, roam, ahead, zoom: zoom.k, slid: [zoom.x, zoom.y], speed: vel.length(), moving: !!move }),
    scene, stand(x, z, yaw, pitch) { setRoam(); cam.p.set(x, EYE, z); cam.yaw = yaw; cam.pitch = pitch; look.yaw = look.pitch = look.ty = look.tp = 0; wake() }, // for checks
    look: (on) => { close = on; moveTo(at) },
    setFree(r) {
      const same = ['x', 'y', 'w', 'h'].every((k) => Math.abs(r[k] - free[k]) < 0.002); free = r
      if (same || !hall || roam) return // a phone's own bars sliding away must not move the visitor
      if (move) move.to = poseOf(at); else if (zoom.tk > 1) { Object.assign(cam, poseOf(at)); limit(); wake() } else moveTo(at)
    },
    stats: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tex: renderer.info.memory.textures, ratio }),
    dispose() {
      gone = true; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', seen)
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', go); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', drop0); canvas.removeEventListener('wheel', roll); canvas.removeEventListener('gesturestart', noPage); ringGeo.dispose(); ringMat.dispose()
      drop(hall); freeMaps(); shadow.dispose(); mirror.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose()
    },
  }
}
