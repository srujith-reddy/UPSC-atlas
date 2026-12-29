import * as THREE from 'three'
import { BOX, stretch, toX, toZ, wxToLon, wyToLat, xToWx, zToWy } from './geo.js'
import { LAND_FRAG, LAND_VERT, SKY_FRAG, SKY_VERT } from './shaders.js'
import { makeLines, REACH } from './lines.js'
import { makeTiles } from './tiles.js'
import { makeModels, topOf } from './models.js'
import { makeRaise } from './raise.js'

// The 3D terrain: a camera that moves freely over the land, and names pinned to places.
// Moving: drag slides the land under the pointer; the right button (or Ctrl) turns the view round the spot under it;
// the wheel goes towards the pointer; two fingers zoom, turn and tilt; keys and the on-screen stick fly.
const UP = new THREE.Vector3(0, 1, 0)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const turnBy = (a, b) => ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI // the short way round
const DOWN = -Math.PI / 2 + 0.02
const TOP = 5000 // km
const LAND = { x0: toX(66.5), x1: toX(98), z0: toZ(37.5), z1: toZ(6) } // the middle of the view stays over this

export function mountTerrain({ canvas, layer, icon, onLoading, onView, onPick, onDouble, onLost }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 560
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  // while the view moves the picture may be a little softer, to stay smooth; at rest it is drawn at full sharpness
  const full = Math.min(window.devicePixelRatio || 1, 2)
  let quick = Math.min(full, small ? 1.25 : 1.1), sharp = full, movedAt = 0
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 9000)
  camera.rotation.order = 'YXZ'

  const sun = new THREE.Vector3(-0.66, 0.5, -0.46).normalize() // from the north-west: the way maps are lit. The shadows in the satellite tiles are cast by the same sun
  const tex = (src) => { const t = new THREE.TextureLoader().load(src, () => { dirty = true }); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t }
  const grain = tex('/geo/common/noise.webp')
  const indiaPic = document.createElement('canvas')
  indiaPic.width = indiaPic.height = 1024
  const india = new THREE.CanvasTexture(indiaPic)
  india.flipY = false
  const air = { uSun: { value: sun }, uEx: { value: 1.5 }, uAlt: { value: 1000 }, uPix: { value: 0.001 } }
  const material = new THREE.ShaderMaterial({
    vertexShader: LAND_VERT, fragmentShader: LAND_FRAG,
    uniforms: { ...air, uEx2: air.uEx, uBoost: { value: 1 }, uFocus: { value: 1 }, uGrain: { value: grain }, uIndia: { value: india },
      uBox: { value: new THREE.Vector4(BOX.x0, BOX.z0, BOX.x1, BOX.z1) }, uShow: { value: new THREE.Vector3(1, 1, 0) }, uShowMore: { value: new THREE.Vector3() }, uKeep: { value: REACH / (small ? 192 : 256) }, uPick: { value: 0 }, uRaise: { value: 0 }, uLift: { value: 0 }, uPickColour: { value: new THREE.Color('#fff') }, uRim: { value: small ? 1.5 : 2 } },
  })
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: air, side: THREE.BackSide, depthWrite: false }))
  sky.frustumCulled = false
  sky.renderOrder = 10
  scene.add(sky)

  let dirty = true, W = 1, H = 1, low = 0, lowTo = 0, inset = 0, // low: px covered at the bottom by a sheet, on a phone. inset: px covered on the left by the panel, less those covered on the right by a card
    stopped = false, pending = 1
  const lines = makeLines(small)
  const tiles = makeTiles({ scene, material, lines, small, renderer, onChange: () => { dirty = true }, onError: () => onLoading?.({ failed: true }) })

  const raise = makeRaise(scene, { uEx: air.uEx, uLift: material.uniforms.uLift }, sun, (x, z) => tiles.ground(x, z))
  let raised = 0, raisedName = null, settled = -1, settledAt = 0 // raised: 1 while a state is lifted off the land
  // so much higher is it drawn; less as the eye comes near
  const liftNow = () => { const s = material.uniforms.uRaise.value; return s * s * (3 - 2 * s) * Math.min(Math.max(0.05, camera.position.y - floor(camera.position.x, camera.position.z)) * 0.034, raise.span * 0.09) }
  // ---- the eye
  const eye = { x: toX(79.5), y: 2600, z: toZ(4), yaw: 0, pitch: -1.05 }
  let ex = 1.5, tallness = 1.5 // heights drawn this many times larger
  // Seen from far off even the Himalayas are thin next to the width of India, so heights are stretched more the higher
  // the eye is (never when true to scale is chosen). The same numbers shape the shadows in scripts/build-terrain-imagery.py
  const stretchAt = (up, k = tallness) => { if (k === 1) return 1; const s = clamp((Math.log10(Math.max(1, up)) - 1.95) / 1.5, 0, 1); return k * (1 + (k > 2 ? 1.8 : 3.6) * s * s * (3 - 2 * s)) }
  const floor = (x, z) => tiles.ground(x, z) * ex
  const look = (yaw, pitch, out = new THREE.Vector3()) => out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
  const spy = new THREE.Vector3()
  const ahead = camera.clone() // where a flight will end, so that the land there can be fetched on the way
  const aheadOf = (f) => {
    const d = look(f.b.yaw, f.b.pitch), y = floor(f.b.x, f.b.z)
    ahead.position.set(f.b.x - d.x * f.b.far, y - d.y * f.b.far, f.b.z - d.z * f.b.far)
    ahead.rotation.set(f.b.pitch, f.b.yaw, 0)
    ahead.updateMatrixWorld()
    ahead.projectionMatrix.copy(camera.projectionMatrix)
    return ahead
  }
  // the land never leaves the view: near the ground one may look up at the mountains, from high up only down at the map
  const skyward = (up) => 0.2 - 0.65 * THREE.MathUtils.smoothstep(Math.log10(Math.max(1, up)), 0, 2.8)
  const place = (flying) => {
    eye.x = clamp(eye.x, BOX.x0, BOX.x1)
    eye.z = clamp(eye.z, BOX.z0, BOX.z1 + 900)
    ex = air.uEx.value = stretchAt(eye.y)
    const g = floor(eye.x, eye.z)
    eye.y = clamp(eye.y, g + 0.18 * Math.max(1, ex * 0.6), TOP)
    eye.pitch = clamp(eye.pitch, DOWN, flying ? 1 : skyward(eye.y - g))
    if (!flying) {
      const d = look(eye.yaw, eye.pitch, spy), t = (eye.y - g) * Math.min(6, 1 / Math.max(0.01, -d.y)), x = eye.x + d.x * t, z = eye.z + d.z * t
      const m = Math.min(600, (eye.y - g) * 0.45) // the higher, the closer the middle of the view stays to India
      eye.x += clamp(x, LAND.x0 + m, LAND.x1 - m) - x; eye.z += clamp(z, LAND.z0 + m, LAND.z1 - m) - z
      eye.y = Math.max(eye.y, floor(eye.x, eye.z) + 0.18 * Math.max(1, ex * 0.6))
    }
    camera.position.set(eye.x, eye.y, eye.z)
    camera.rotation.set(eye.pitch, eye.yaw, 0)
    const up = eye.y - g
    camera.near = clamp(up * 0.08, 0.02, 40)
    camera.far = Math.max(900, Math.min(9000, 700 + eye.y * 6))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    air.uAlt.value = eye.y
    material.uniforms.uFocus.value = 0.3 + 0.7 * THREE.MathUtils.smoothstep(eye.y, 120, 900) // from low down, neighbouring land looks natural
    material.uniforms.uBoost.value = Math.max(1, ((1 + 3.4 * THREE.MathUtils.smoothstep(Math.log10(Math.max(1, up)), 1.8, 3.3)) * tallness) / ex)
    air.uPix.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / H
    movedAt = performance.now()
    dirty = true
  }

  // the point of the ground under a point of the screen, or null for the sky
  const ray = new THREE.Vector3()
  const aim = (px, py) => ray.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(camera).sub(camera.position).normalize()
  function hit(px, py, lifted) {
    aim(px, py)
    const lift = lifted ? material.uniforms.uLift.value : 0, floor = (x, z) => tiles.ground(x, z) * ex + (lift && raise.inside(x, z) ? lift : 0)
    const o = camera.position, top = 9 * 1.25 * ex + lift
    let t = 0
    if (o.y > top) { if (ray.y > -0.001) return null; t = (o.y - top) / -ray.y }
    let last = t
    for (let i = 0; i < 260; i++) {
      const x = o.x + ray.x * t, y = o.y + ray.y * t, z = o.z + ray.z * t, gap = y - floor(x, z)
      if (gap <= 0) {
        let a = last, b = t
        for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (o.y + ray.y * m - floor(o.x + ray.x * m, o.z + ray.z * m) > 0) a = m; else b = m }
        return new THREE.Vector3(o.x + ray.x * b, o.y + ray.y * b, o.z + ray.z * b)
      }
      if (y > top + 1 && ray.y >= 0) return null
      last = t
      t += Math.max(gap * 0.45, 0.05, t * 0.004)
      if (t > 7000) return null
    }
    return null
  }
  const centre = () => hit(W / 2 + inset / 2, H / 2 - low / 2) || (() => { // looking at the sky: a spot ahead on the ground
    const d = look(eye.yaw, 0), r = Math.max(5, (eye.y - floor(eye.x, eye.z)) * 4), x = eye.x + d.x * r, z = eye.z + d.z * r
    return new THREE.Vector3(x, floor(x, z), z)
  })()

  // turn round a point, which stays where it is on the screen
  function orbit(p, dYaw, dPitch) {
    const pitch = clamp(eye.pitch + dPitch, DOWN, Math.min(-0.03, skyward(eye.y - floor(eye.x, eye.z))))
    if (eye.pitch > -0.03) { eye.yaw += dYaw; eye.pitch += dPitch; return place() }
    const v = new THREE.Vector3(eye.x, eye.y, eye.z).sub(p)
    const side = new THREE.Vector3(Math.cos(eye.yaw), 0, -Math.sin(eye.yaw))
    v.applyAxisAngle(side, pitch - eye.pitch).applyAxisAngle(UP, dYaw)
    eye.pitch = pitch
    eye.yaw += dYaw
    eye.x = p.x + v.x; eye.y = Math.max(p.y + v.y, floor(p.x + v.x, p.z + v.z)); eye.z = p.z + v.z
    place()
  }
  const reach = (p, k) => { // nearer to or farther from a point
    const d = Math.hypot(eye.x - p.x, eye.y - p.y, eye.z - p.z)
    k = clamp(k, (0.35 * Math.max(1, ex * 0.6)) / d, Math.max(1, (TOP - p.y) / Math.max(1, eye.y - p.y)))
    eye.x = p.x + (eye.x - p.x) * k; eye.y = p.y + (eye.y - p.y) * k; eye.z = p.z + (eye.z - p.z) * k
    place()
  }

  // ---- fingers, mouse, keys
  let mode = 'move', grab = null, glide = null, zoomLeft = 0, zoomAt = null, press = null, two = null, flight = null
  const touches = new Map(), keys = new Set(), stick = { x: 0, y: 0 }
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const halt = () => { flight = null; glide = null; zoomLeft = 0 }
  const startOne = (id, x, y, turn) => {
    const p = hit(x, y)
    grab = { id, x, y, p, kind: turn ? 'orbit' : mode === 'look' || !p ? 'look' : 'move', pivot: turn ? centre() : null, t: performance.now(), v: new THREE.Vector2() }
  }
  const pair = () => { const [a, b] = [...touches.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, a: Math.atan2(b[1] - a[1], b[0] - a[0]) } }
  const down = (e) => {
    if (e.target !== canvas) return
    canvas.setPointerCapture?.(e.pointerId)
    halt()
    const [x, y] = at(e)
    touches.set(e.pointerId, [x, y])
    if (touches.size === 1) {
      press = [x, y, performance.now()]
      startOne(e.pointerId, x, y, e.button === 2 || e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey)
    } else if (touches.size === 2) { grab = null; press = null; two = pair(); two.p = hit(two.x, two.y) || centre() }
  }
  const drag = (e) => {
    if (!touches.has(e.pointerId)) return
    const [x, y] = at(e)
    touches.set(e.pointerId, [x, y])
    if (press && Math.hypot(x - press[0], y - press[1]) > 6) press = null
    if (two && touches.size === 2) {
      const n = pair()
      reach(two.p, two.d / n.d)
      orbit(two.p, turnBy(two.a, n.a), clamp((two.y - n.y) * 0.0045, -0.1, 0.1))
      two = { ...n, p: two.p }
      return
    }
    if (!grab || grab.id !== e.pointerId) return
    const dx = x - grab.x, dy = y - grab.y
    if (grab.kind === 'orbit') orbit(grab.pivot, -dx * 0.005, -dy * 0.004)
    else if (grab.kind === 'look') { eye.yaw += dx * 0.0032; eye.pitch += dy * 0.0032; place() }
    else {
      // slide the land so that the grabbed point follows the pointer; far points move no faster than ten times the near ones
      aim(x, y)
      const o = camera.position, far = o.distanceTo(grab.p), t = ray.y < -0.02 ? Math.min((grab.p.y - o.y) / ray.y, far * 3) : far * 3
      const mx = clamp(grab.p.x - (o.x + ray.x * t), -far, far), mz = clamp(grab.p.z - (o.z + ray.z * t), -far, far)
      const over = Math.max(0.2, eye.y - floor(eye.x, eye.z))
      eye.x += mx; eye.z += mz
      const under = floor(eye.x, eye.z)
      if (over < 12) eye.y = Math.max(eye.y, under + Math.min(over, 0.6)) // low over the ground: rise with it
      place()
      const now = performance.now(), dt = Math.max(8, now - grab.t) / 1000
      grab.v.lerp(new THREE.Vector2(mx / dt, mz / dt), 0.4)
      grab.t = now
    }
    grab.x = x; grab.y = y
  }
  let touchy = false, tapped = null, single = 0
  const up = (e) => {
    if (!touches.delete(e.pointerId)) return
    touchy = e.pointerType === 'touch'
    if (press && performance.now() - press[2] < 400) {
      const now = performance.now(), twice = tapped && now - tapped[2] < 380 && Math.hypot(press[0] - tapped[0], press[1] - tapped[1]) < (touchy ? 28 : 8)
      tapped = twice ? null : [press[0], press[1], now]
      clearTimeout(single)
      if (twice) double(press[0], press[1])
      else if (touchy) { const [x, y] = press; single = setTimeout(() => { if (!stopped) pick(x, y) }, 260) } // a second tap may follow
      else pick(press[0], press[1])
    }
    else if (grab?.kind === 'move' && performance.now() - grab.t < 60 && !calm) glide = grab.v.clone()
    press = null; grab = null; two = null
    if (touches.size === 1) { const [id, [x, y]] = [...touches][0]; startOne(id, x, y) }
  }
  const wheel = (e) => {
    e.preventDefault()
    flight = null; glide = null
    const [x, y] = at(e), step = clamp(e.deltaY * (e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? 300 : 1) * (e.ctrlKey ? 5 : 1), -240, 240) * 0.0016
    if (!zoomAt || Math.hypot(x - zoomAt.sx, y - zoomAt.sy) > 4 || Math.abs(zoomLeft) < 0.01) zoomAt = Object.assign(hit(x, y) || centre(), { sx: x, sy: y })
    zoomLeft = clamp(zoomLeft + step, -1.4, 1.4)
    dirty = true
  }
  // twice on a state lifts it; anywhere else, or on the lifted one, it goes nearer
  const double = (x, y) => { const p = hit(x, y, true); if (p && !onDouble?.(spot(p))) goTo({ x: p.x, z: p.z, far: Math.max(3, camera.position.distanceTo(p) * 0.4), yaw: eye.yaw, pitch: Math.min(eye.pitch, -0.35) }) }
  const menu = (e) => e.preventDefault()
  const FLY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyE: 'u', PageUp: 'u', KeyQ: 'd', PageDown: 'd', KeyR: 'pu', KeyF: 'pd' }
  const typing = (t) => t?.closest?.('input, textarea, select, [contenteditable], [role="dialog"]')
  const kd = (e) => {
    if (e.defaultPrevented || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code.startsWith('Shift')) keys.add('fast')
    const k = FLY[e.code]
    if (!k) return
    e.preventDefault()
    keys.add(k); halt(); dirty = true
  }
  const ku = (e) => { if (e.code.startsWith('Shift')) keys.delete('fast'); keys.delete(FLY[e.code]) }
  const blur = () => { keys.clear(); Object.assign(stick, { x: 0, y: 0 }) }

  const push = [0, 0, 0, 0, 0, 0, 0, 0]
  let pivot = null
  function fly(dt) {
    const k = (n) => (keys.has(n) ? 1 : 0)
    const want = [k('f') - k('b') + stick.y, k('r') - k('l') + stick.x, k('u') - k('d'), k('tl') - k('tr'), k('pu') - k('pd'), k('ol') - k('or'), k('ou') - k('od'), k('zo') - k('zi')]
    let any = false
    for (let i = 0; i < 8; i++) { // starts and stops gently
      push[i] += (want[i] - push[i]) * (1 - Math.exp(-dt * 12))
      if (!want[i] && Math.abs(push[i]) < 0.015) push[i] = 0
      if (push[i]) any = true
    }
    if (!any) { pivot = null; return }
    const [f, s, u, t, p, turn, tilt, zoom] = push
    if (turn || tilt || zoom) { // the buttons turn, tilt and zoom about the middle of the view
      pivot ||= centre()
      if (zoom) reach(pivot, Math.exp(zoom * dt * 1.5))
      if (turn || tilt) orbit(pivot, turn * dt * 1.1, tilt * dt * 0.75)
    } else pivot = null
    if (!f && !s && !u && !t && !p) return
    const over = Math.max(0.3, eye.y - floor(eye.x, eye.z)), v = clamp(over * 0.9, 0.5, 900) * (k('fast') ? 3 : 1) * dt
    const g0 = floor(eye.x, eye.z)
    eye.x += (-Math.sin(eye.yaw) * f + Math.cos(eye.yaw) * s) * v
    eye.z += (-Math.cos(eye.yaw) * f - Math.sin(eye.yaw) * s) * v
    if (over < 6) eye.y += Math.max(0, floor(eye.x, eye.z) - g0) // follow rising ground
    eye.y += u * v
    eye.yaw += t * dt * 0.9
    eye.pitch += p * dt * 0.7
    place()
  }

  // ---- fly to a place: rise, cross, come down
  // Flying to a place: from which side, and how steeply, it can be seen past the mountains around it. Tries the asked view
  // first, then turns and looks down more, a little at a time.
  const clear = (x, z, far, yaw, pitch) => {
    const d = look(yaw, pitch), g = tiles.ground(x, z)
    let k = tallness // how tall the land will be drawn from there
    for (let i = 0; i < 4; i++) k = stretchAt(g * k - d.y * far)
    const y0 = (g + 0.05) * k
    for (let i = 1; i <= 48; i++) {
      const r = far * (i / 48) ** 2.2
      if (y0 - d.y * r < (tiles.ground(x - d.x * r, z - d.z * r) + (i === 48 ? 0.25 : Math.min(0.12, r * 0.02))) * k) return false
    }
    return true
  }
  const SIDES = [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.2, -2.2, Math.PI], VIEWS = [0, 0.2, 0.4, 0.65, 0.95].flatMap((p) => SIDES.map((y) => [y, p, Math.abs(y) * 0.3 + p])).sort((a, b) => a[2] - b[2])
  function seek(f) {
    if (clear(f.b.x, f.b.z, f.b.far, f.want.yaw, f.want.pitch)) return
    for (const [y, p] of VIEWS) {
      const yaw = f.ask.yaw + y, pitch = Math.max(-1.4, f.ask.pitch - p)
      if (clear(f.b.x, f.b.z, f.b.far, yaw, pitch)) { f.want = { yaw, pitch }; return }
    }
    f.want = { yaw: f.ask.yaw, pitch: -1.4 }
  }
  function goTo(to, { jump = false, onDone, see = false } = {}) {
    halt()
    keys.clear()
    const x = to.x ?? toX(to.lon), z = to.z ?? toZ(to.lat)
    const c = centre(), far0 = camera.position.distanceTo(c)
    const gap = Math.hypot(x - c.x, z - c.z)
    let yawTo = to.yaw ?? 0, farTo = to.far
    if (see && gap < farTo * 0.12 && Math.abs(Math.log(far0 / farTo)) < 0.15) { farTo *= 0.5; yawTo = eye.yaw + 0.7 } // already there: closer, from another side
    const ask = { yaw: yawTo, pitch: to.pitch ?? -0.5 }, d0 = look(eye.yaw, eye.pitch)
    const bump = Math.max(0, Math.log(Math.max(1, (gap * 0.75) / Math.max(far0, farTo))))
    flight = { a: { x: c.x, z: c.z, far: far0, yaw: eye.yaw, pitch: eye.pitch }, b: { x, z, far: farTo, ...ask }, ask, want: { ...ask }, see, sought: 0,
      off: { x: eye.x - c.x + d0.x * far0, y: eye.y - c.y + d0.y * far0, z: eye.z - c.z + d0.z * far0 }, // when looking at the sky, the eye is not where the ground point says
      y0: c.y, bump, t: 0, d: jump || calm ? 0.001 : clamp(1.4 + gap / 700 + Math.abs(Math.log(far0 / farTo)) * 0.35, 1.4, 5), onDone }
    if (see) seek(flight)
    Object.assign(flight.b, flight.want)
    dirty = true
  }
  function flyOn(dt) {
    const f = flight
    f.t = clamp(f.t + dt / f.d, 0, 1)
    if (f.see) { // the ground there becomes known on the way
      if ((f.sought += dt) > 0.5) { f.sought = 0; seek(f) }
      const k = 1 - Math.exp(-dt * 4)
      f.b.yaw += turnBy(f.b.yaw, f.want.yaw) * k; f.b.pitch += (f.want.pitch - f.b.pitch) * k
    }
    const settled = Math.abs(turnBy(f.b.yaw, f.want.yaw)) + Math.abs(f.b.pitch - f.want.pitch) < 0.01
    const e = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2
    const x = f.a.x + (f.b.x - f.a.x) * e, z = f.a.z + (f.b.z - f.a.z) * e, far = Math.exp(Math.log(f.a.far) + (Math.log(f.b.far) - Math.log(f.a.far)) * e + f.bump * Math.sin(Math.PI * e))
    eye.yaw = f.a.yaw + turnBy(f.a.yaw, f.b.yaw) * e
    eye.pitch = f.a.pitch + (f.b.pitch - f.a.pitch) * e
    const d = look(eye.yaw, eye.pitch), o = 1 - e
    // the ground is drawn lower as the eye comes down, so its height is taken for where the eye will be
    const land = tiles.ground(x, z)
    for (let i = 0; i < 4; i++) ex = stretchAt(land * ex - d.y * far)
    const y = f.y0 + (land * ex - f.y0) * Math.min(1, e * 1.5)
    eye.x = x - d.x * far + f.off.x * o; eye.y = y - d.y * far + f.off.y * o; eye.z = z - d.z * far + f.off.z * o
    place(true)
    // the ground there may still be arriving: hold the view until it has settled
    if (f.t >= 1 && pending === 0 && settled && f.see && !f.sure) { seek(f); f.sure = true; dirty = true; return } // one last look, now that the ground is all there
    if (pending) f.sure = false
    if (f.t >= 1 && ((pending === 0 && settled && (!f.see || f.sure)) || (f.hold = (f.hold || 0) + dt) > 6)) { flight = null; f.onDone?.() }
  }

  // ---- names
  let marks = [], shown = [], rest = [], turn = 0, chosen = null, lastNames = 0
  const pool = [], most = small ? 36 : 110
  let TALL = 58 // px, the size of a model's picture; smaller from high up
  const tall = (m) => m.bare ? (m.area ? 0 : 8) : TALL * topOf(m) * (m.key === chosen ? 1.5 : 1)
  const models = makeModels(400, () => { dirty = true })
  const v3 = new THREE.Vector3()
  // which places are on the lifted state; the others step back
  const sideMarks = () => { for (const m of marks) { m.up = !!raised && (m.state ? m.props.name === raisedName : raise.inside(m.x, m.z)); m.out = !!raised && !m.up } }
  const heightOf = (m) => floor(m.x, m.z) + 0.02 * ex + (m.up ? material.uniforms.uLift.value : 0)
  function setMarks(list) {
    marks = list.map((m) => ({ ...m, x: toX(m.lon), z: toZ(m.lat) }))
    sideMarks()
    lastNames = 0
    dirty = true
  }
  const hidden = (m) => { // is a mountain in the way?
    const o = camera.position, dx = m.x - o.x, dy = m.y - o.y, dz = m.z - o.z, len = Math.hypot(dx, dy, dz)
    if (o.y > 60 * ex) return false
    for (let i = 1; i < 26; i++) { const t = (i / 26) ** 0.8 * 0.985; if (o.y + dy * t + 0.05 * ex + len * 0.0006 < floor(o.x + dx * t, o.z + dz * t)) return true }
    return false
  }
  function chooseNames() {
    const cand = []
    let looks = 0 // how many places may be checked for land in front of them this time
    for (const m of marks) {
      const d = Math.hypot(m.x - eye.x, eye.y, m.z - eye.z)
      // every place of a layer that is on is there at every distance; from low down, those beyond the haze are left out
      if (d > (m.state || m.layer === 'rivers' ? m.reach : Math.max(m.reach, 700 + eye.y * 14)) && m.key !== chosen) continue
      m.y = heightOf(m)
      v3.set(m.x, m.y, m.z).project(camera)
      if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) continue
      m.sx = (v3.x * 0.5 + 0.5) * W; m.sy = (0.5 - v3.y * 0.5) * H
      cand.push([m.key === chosen ? -1e9 : m.rank * 1000 + d, m])
    }
    cand.sort((a, b) => a[0] - b[0])
    // names keep clear of the buttons that lie over the map
    const o = canvas.getBoundingClientRect(), out = []
    const taken = [...layer.closest('.t3').querySelectorAll('.t3-pad, .t3-rail > div, .t3-ctl, .t3-opts, .t3-read, .t3-tips, .t3-fly, .mx, .info, .state-side:not(.is-aside), .mode-switch, .atlas__panel:not(.is-collapsed)')].map((n) => n.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top])
    for (const [, m] of cand) {
      if (out.length >= most) break
      if (m.mute && m.key !== chosen) continue
      const w = m.name.length * (m.area ? 7.8 : 6.4) + (m.area ? (m.icon ? 26 : 10) : 34 + (m.sub ? m.sub.length * 6 : 0)), h = m.area ? 18 : 28 + tall(m), x0 = m.sx - w / 2, y0 = m.sy - (m.area ? h / 2 : h)
      if (m.key !== chosen && !m.line && (x0 < 2 || x0 + w > W - 2)) continue // no name is cut off at the edge
      if (m.key !== chosen && taken.some((b) => x0 < b[2] && x0 + w > b[0] && y0 < b[3] && y0 + h > b[1])) continue
      if (m.key !== chosen && hidden(m)) continue
      taken.push([x0 - 3, y0 - 2, x0 + w + 3, y0 + h + 2])
      out.push(m)
    }
    const now = new Set(out)
    rest = []
    if (turn >= cand.length) turn = 0
    cand.forEach(([, m], i) => {
      if (now.has(m) || (m.bare && m.area) || m.state || m.line || m.key === chosen) return
      if (eye.y > 60 * ex) m.behind = false
      else if (m.behind === undefined || (i >= turn && looks < 60)) { m.behind = hidden(m); looks++; if (i >= turn) turn = i + 1 }
      if (!m.behind) rest.push(m)
    })
    if (looks >= 60) later()
    for (const m of shown) if (!now.has(m)) { m.el.className = 't3-mark'; m.el.style.display = 'none'; pool.push(m.el); m.el = null }
    for (const m of out) if (!m.el) {
      const el = m.el = pool.pop() || layer.appendChild(document.createElement('div'))
      el.className = `t3-mark is-${m.layer}${m.area ? ' is-area' : ''}${m.state ? ' is-state' : ''}`
      el.style.display = ''
      el.style.setProperty('--c', m.color)
      const pic = m.icon && icon?.(m.icon)
      el.replaceChildren(...(pic ? [pic] : []), m.name)
      if (m.sub) el.appendChild(Object.assign(document.createElement('small'), { textContent: m.sub }))
    }
    for (const m of out) { m.el.classList.toggle('is-on', m.key === chosen); m.el.classList.toggle('is-out', !!m.out) }
    shown = out
  }
  function placeNames() {
    for (const m of shown) {
      v3.set(m.x, m.y, m.z).project(camera)
      m.sx = (v3.x * 0.5 + 0.5) * W; m.sy = (0.5 - v3.y * 0.5) * H
      let along = ''
      if (m.rot != null && v3.z < 1) { // a river's name lies along the river
        const r = (m.rot * Math.PI) / 180, l = Math.hypot(m.x - eye.x, m.y - eye.y, m.z - eye.z) * 0.02
        v3.set(m.x + Math.cos(r) * l, m.y, m.z + Math.sin(r) * l).project(camera)
        let a = Math.atan2((0.5 - v3.y * 0.5) * H - m.sy, (v3.x * 0.5 + 0.5) * W - m.sx)
        if (a > Math.PI / 2) a -= Math.PI; else if (a < -Math.PI / 2) a += Math.PI
        along = ` rotate(${a.toFixed(3)}rad)`
      }
      m.el.style.transform = v3.z > 1 ? 'translate(-999px,-999px)' : `translate(${m.sx.toFixed(1)}px,${m.sy.toFixed(1)}px) translate(-50%,${m.area ? '-50%' : `calc(-100% - ${tall(m).toFixed(1)}px)`})${along}`
    }
  }
  const spot = (p) => ({ lon: wxToLon(xToWx(p.x)), lat: wyToLat(zToWy(p.z)), far: camera.position.distanceTo(p), km: (camera.position.distanceTo(p) * air.uPix.value * (small || touchy ? 22 : 11)) / stretch(p.z) })
  let picked = 0 // 1 while something is picked; the light fades in and out
  function pick(x, y) {
    let best = null, near = 1e9
    for (const m of shown) {
      if (m.state) continue
      // the name's own plate, or the small model under it
      const box = (cx, cy, w, h) => Math.hypot(Math.max(0, Math.abs(x - cx) - w), Math.max(0, Math.abs(y - cy) - h))
      const d = m.area ? box(m.sx, m.sy, m.name.length * 3.6 + (m.icon ? 12 : 2), 8) : Math.min(box(m.sx, m.sy - 13 - tall(m), m.name.length * 3.4 + 14, 12), box(m.sx, m.sy - tall(m) / 2, TALL * 0.32, tall(m) / 2))
      const far = d + Math.abs(x - m.sx) * 0.01
      if (d < (m.area ? (small || touchy ? 6 : 2) : 7) && far < near) { near = far; best = m }
    }
    if (!best || near > 3) { // a small marker without its name
      near = Math.min(near, small || touchy ? 20 : 13)
      for (const m of rest) {
        v3.set(m.x, m.y, m.z).project(camera)
        if (v3.z > 1) continue
        const d = Math.hypot((v3.x * 0.5 + 0.5) * W - x, (0.5 - v3.y * 0.5) * H - (m.bare ? 0 : 9) - y)
        if (d < near) { near = d; best = m }
      }
    }
    const p = best ? null : hit(x, y, true) // not on a name: the ground there, and how far off a finger may be
    onPick?.(best, p && spot(p))
  }

  // ---- frames
  const size = () => {
    const r = canvas.parentElement.getBoundingClientRect()
    W = Math.max(1, r.width); H = Math.max(1, r.height)
    sharp = full
    renderer.setPixelRatio(sharp)
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.fov = W < H ? 58 : 48
    if (inset || low) camera.setViewOffset(W, H, -inset / 2, low / 2, W, H) // the middle of the view is the middle of what is left free
    else camera.clearViewOffset()
    place()
  }
  let last = performance.now(), slow = 0, told = 0, frames = 0
  function frame(now) {
    if (stopped) return
    requestAnimationFrame(frame)
    const real = Math.max(0, now - last) / 1000, // the first frame can carry a time from before the start
      dt = Math.min(0.1, real)
    last = now
    if (document.hidden) return
    if (low !== lowTo) { // the land moves up as a sheet opens
      low = calm || Math.abs(lowTo - low) < 1 ? lowTo : low + (lowTo - low) * (1 - Math.exp(-dt * 11))
      if (inset || low) camera.setViewOffset(W, H, -inset / 2, low / 2, W, H)
      else camera.clearViewOffset()
      place()
    }
    if (flight) flyOn(dt)
    else {
      fly(dt)
      if (glide) {
        eye.x += glide.x * dt; eye.z += glide.y * dt
        glide.multiplyScalar(Math.exp(-dt * 4.5))
        if (glide.length() < 0.01 * Math.max(0.2, eye.y)) glide = null
        place()
      }
      if (Math.abs(zoomLeft) > 0.002 && zoomAt) { const k = zoomLeft * (1 - Math.exp(-dt * 11)); zoomLeft -= k; reach(zoomAt, Math.exp(k)) }
    }
    const u = material.uniforms.uPick
    if (u.value !== picked) {
      u.value = calm ? picked : clamp(u.value + Math.sign(picked - u.value) * dt * 3.5, 0, 1)
      dirty = true
      if (!u.value) lines.setGlow(null)
    }
    const r = material.uniforms.uRaise
    if (r.value !== raised) {
      r.value = calm ? raised : clamp(r.value + Math.sign(raised - r.value) * dt * 2.6, 0, 1)
      dirty = true
      if (!r.value) { raise.set(null); lines.setRaise(null) }
    }
    if (r.value) {
      const l = liftNow()
      if (l !== material.uniforms.uLift.value) { material.uniforms.uLift.value = l; dirty = true }
      if (settled !== tiles.arrived && now - settledAt > 300) { settled = tiles.arrived; settledAt = now; raise.settle(); dirty = true }
    }
    if (!dirty && !pending && sharp === full) { if (said !== `${pending} ${tiles.whole}`) tell(); return } // the last word, that all has arrived, is never left unsaid
    if (dirty || now - told > 250) pending = tiles.update(camera, H, ex, 1, flight && flight.t < 0.9 ? aheadOf(flight) : null)
    const moving = now - movedAt < 260, ratio = moving ? quick : full
    if (ratio !== sharp) { sharp = ratio; renderer.setPixelRatio(sharp); dirty = true }
    if (dirty) {
      dirty = tiles.late
      TALL = (small ? 50 : 64) * (1 - (small ? 0.24 : 0.14) * THREE.MathUtils.smoothstep(eye.y, 350, 2200))
      if (now - lastNames > 140) { chooseNames(); lastNames = now } else later()
      renderer.render(scene, camera)
      for (const m of shown) m.y = heightOf(m)
      if (tiles.whole) models.draw(renderer, camera, shown, chosen, TALL, W, H, rest, TALL * (0.68 - 0.22 * THREE.MathUtils.smoothstep(rest.length, 60, 260))) // smaller where many crowd the view
      placeNames()
      // a slow device moves with a softer picture rather than a jerky one
      if (moving && ++frames > 20) slow = slow * 0.95 + (real > 0.0215 && real < 0.4 ? 0.05 : 0)
      if (slow > 0.6 && quick > 0.7) { quick = Math.max(0.7, quick * 0.85); slow = 0; frames = 0 }
    }
    if (now - told > 120) { told = now; tell() }
  }
  let laterId = 0
  const later = () => { clearTimeout(laterId); laterId = setTimeout(() => { dirty = true }, 150) }
  let said = ''
  function tell() {
    said = `${pending} ${tiles.whole}`
    const c = centre(), wx = xToWx(c.x), wy = zToWy(c.z), g = tiles.ground(eye.x, eye.z)
    onLoading?.({ pending, whole: tiles.whole })
    onView?.({ lat: wyToLat(wy), lon: wxToLon(wx), ground: Math.round((c.y / ex / stretch(c.z)) * 1000), above: (eye.y - g * ex) / stretch(eye.z), yaw: eye.yaw, pitch: eye.pitch, flying: !!flight })
  }

  const lost = (e) => { e.preventDefault(); onLost?.() }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', drag)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('wheel', wheel, { passive: false })
  canvas.addEventListener('contextmenu', menu)
  canvas.addEventListener('webglcontextlost', lost)
  window.addEventListener('keydown', kd)
  window.addEventListener('keyup', ku)
  window.addEventListener('blur', blur)
  const ro = new ResizeObserver(size)
  ro.observe(canvas.parentElement)
  size()
  requestAnimationFrame(frame)

  return {
    goTo, setMarks, small,
    stick(x, y) { stick.x = x; stick.y = y; if (x || y) { halt(); dirty = true } },
    // a button held down: f b l r move, ol or turn, ou od tilt, zi zo zoom
    nudge() { dirty = true; later() },
    hold(k, on) { if (on) { halt(); keys.add(k) } else keys.delete(k); dirty = true },
    tints(list) { lines.setTints(list); dirty = true },
    north() { const c = centre(), a = eye.yaw; if (calm) return orbit(c, turnBy(a, 0), 0); goTo({ x: c.x, z: c.z, far: camera.position.distanceTo(c), yaw: 0, pitch: Math.min(-0.05, eye.pitch) }) },
    setMode(m) { mode = m },
    setInset(px) { if (px !== inset) { inset = px; size() } },
    setLow(px) { lowTo = clamp(px, 0, H * 0.56); dirty = true },
    // between a slanting view and one from straight above
    tilt() { const c = centre(); goTo({ x: c.x, z: c.z, far: camera.position.distanceTo(c), yaw: eye.yaw, pitch: eye.pitch < -1.25 ? -0.7 : -1.5 }) },
    setHeights(k) { // keep the same clearance above the ground
      const g = tiles.ground(eye.x, eye.z)
      const was = ex
      tallness = k
      eye.y += g * (stretchAt(eye.y) - was)
      lastNames = 0
      place()
    },
    // makes one thing glow: its shape or its line, if it has one, and its colour; null lets go
    glow(features, colour) {
      picked = features ? 1 : 0
      if (features) { lines.setGlow(features); material.uniforms.uPickColour.value.set(colour) }
      dirty = true
    },
    // lifts a state off the land and dims the rest; null lets it down
    raise(features, name) {
      raised = features ? 1 : 0
      raisedName = name
      if (features) { material.uniforms.uRaise.value = calm ? 1 : 0; raise.set(features); lines.setRaise(features); settled = -1 }
      sideMarks()
      lastNames = 0
      dirty = true
    },
    onRaised(at) { return !!raised && raise.inside(toX(at.lon), toZ(at.lat)) },
    choose(key) { chosen = key; layer.classList.toggle('has-pick', !!key); lastNames = 0; dirty = true },
    show({ outline, states, rivers, waterways, 'ref-tropic': tropic, 'ref-meridian': meridian }) { material.uniforms.uShowMore.value.set(waterways ? 1 : 0, tropic ? 1 : 0, meridian ? 1 : 0); material.uniforms.uShow.value.set(outline ? 1 : 0, states ? 1 : 0, rivers ? 1 : 0); dirty = true },
    lines(name, fc) {
      lines.set(name, fc)
      if (name === 'outline') { // the shape of India, as a soft picture: the land around it is drawn quieter
        const ctx = indiaPic.getContext('2d'), n = indiaPic.width
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, n, n)
        ctx.fillStyle = '#f00'; ctx.beginPath()
        for (const f of fc.features) for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const r of p) {
          r.forEach(([lo, la], i) => { const x = ((toX(lo) - BOX.x0) / (BOX.x1 - BOX.x0)) * n, y = ((toZ(la) - BOX.z0) / (BOX.z1 - BOX.z0)) * n; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) })
          ctx.closePath()
        }
        ctx.fill('evenodd')
        ctx.globalCompositeOperation = 'lighter' // green: a wide soft glow, for the shallow sea round the coast
        ctx.fillStyle = ctx.shadowColor = '#0f0'; ctx.shadowBlur = 46; ctx.fill('evenodd')
        ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over'
        india.needsUpdate = true
      }
      dirty = true
    },
    // for tests: is a place on the screen, and not behind the land?
    probe(lon, lat) {
      const m = { x: toX(lon), z: toZ(lat) }
      m.y = floor(m.x, m.z) + 0.02 * ex + (raised && raise.inside(m.x, m.z) ? material.uniforms.uLift.value : 0)
      v3.set(m.x, m.y, m.z).project(camera)
      return { sx: (v3.x * 0.5 + 0.5), sy: 0.5 - v3.y * 0.5, front: v3.z < 1, hidden: hidden(m), far: Math.hypot(m.x - eye.x, m.y - eye.y, m.z - eye.z), flying: !!flight, pending }
    },
    get eye() { return { ...eye, ex, pending, arrived: tiles.arrived, sharp, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, names: shown.map((m) => m.name), rest: rest.map((m) => [m.name, m.lon, m.lat]), textures: renderer.info.memory.textures } },
    dispose() {
      stopped = true
      clearTimeout(laterId)
      ro.disconnect()
      for (const [n, f] of [['pointerdown', down], ['pointermove', drag], ['pointerup', up], ['pointercancel', up], ['wheel', wheel], ['contextmenu', menu], ['webglcontextlost', lost]]) canvas.removeEventListener(n, f)
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur)
      raise.dispose()
      tiles.dispose()
      grain.dispose(); india.dispose(); material.dispose(); sky.geometry.dispose(); sky.material.dispose()
      models.dispose()
      renderer.dispose()
      layer.replaceChildren()
    },
  }
}
