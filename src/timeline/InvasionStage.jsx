import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { makeUnit } from './units.js'
import { fmtYear } from './scale.js'

// ---------------------------------------------------------------- base geography (painted onto the ground)
const geo = {}
const getGeo = (p) => (geo[p] ||= fetch(p).then((r) => r.json()).catch(() => ({ features: [] })))

// Himalaya / Hindu Kush / Sulaiman arcs: drawn as low-poly peaks when they fall inside the scene
const RIDGES = [
  [[62, 34.5], [65, 35], [68, 35.3], [70.5, 36.2], [73, 36]],
  [[73.5, 35.3], [75, 34.6], [77, 33.6], [78.5, 32], [79.5, 31], [81, 30], [83, 29], [85, 28.4], [87, 27.9], [89, 27.8], [91, 27.9], [93, 28.2], [95, 28.6]],
  [[69.5, 33.5], [69.8, 32], [70, 30.5], [69.5, 29.2], [68.5, 28.2]],
  [[66.5, 30.5], [67, 32], [67.5, 33.5]],
]

function project(bbox, W, H) {
  const [x0, y0, x1, y1] = bbox
  return ([lon, lat]) => new THREE.Vector3(((lon - x0) / (x1 - x0) - 0.5) * W, 0, (0.5 - (lat - y0) / (y1 - y0)) * H)
}

async function groundTexture(bbox, cw, ch) {
  const [countries, rivers, wrivers] = await Promise.all([getGeo('/data/world/countries.geojson'), getGeo('/data/india/rivers.geojson'), getGeo('/data/world/rivers.geojson')])
  const c = document.createElement('canvas')
  c.width = cw; c.height = ch
  const x = c.getContext('2d')
  const [x0, y0, x1, y1] = bbox
  const P = ([lon, lat]) => [((lon - x0) / (x1 - x0)) * cw, (1 - (lat - y0) / (y1 - y0)) * ch]
  x.fillStyle = '#0b2238'; x.fillRect(0, 0, cw, ch)
  const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])
  for (const f of countries.features || []) {
    for (const p of polys(f.geometry)) {
      x.beginPath()
      for (const ring of p) ring.forEach((pt, i) => { const [a, b] = P(pt); i ? x.lineTo(a, b) : x.moveTo(a, b) })
      x.fillStyle = f.properties.code === 'IND' ? '#5b6b3a' : '#6b6340'
      x.fill('evenodd')
      x.strokeStyle = 'rgba(30,25,15,0.35)'; x.lineWidth = 2; x.stroke()
    }
  }
  // soft terrain noise so the ground is not flat colour
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,230' : '20,30,10'},${Math.random() * 0.05})`
    const r = 6 + Math.random() * 30
    x.beginPath(); x.arc(Math.random() * cw, Math.random() * ch, r, 0, Math.PI * 2); x.fill()
  }
  const lines = (g) => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [])
  x.strokeStyle = '#3f8fd8'; x.lineCap = 'round'; x.lineJoin = 'round'
  for (const [fc, min] of [[rivers, 350], [wrivers, 0]]) {
    for (const f of fc.features || []) {
      if ((f.properties.lk ?? 1000) < min) continue
      if (fc === wrivers && (f.properties.scalerank ?? 9) > 6) continue
      x.lineWidth = fc === wrivers ? 3 : (f.properties.lk || 0) > 1000 ? 4 : 2.5
      for (const l of lines(f.geometry)) { x.beginPath(); l.forEach((pt, i) => { const [a, b] = P(pt); i ? x.lineTo(a, b) : x.moveTo(a, b) }); x.stroke() }
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function labelSprite(text, sub) {
  const c = document.createElement('canvas')
  const x = c.getContext('2d')
  x.font = '600 34px Inter, sans-serif'
  const w = Math.max(x.measureText(text).width, sub ? (x.font = '400 24px Inter, sans-serif', x.measureText(sub).width) : 0) + 40
  c.width = w; c.height = sub ? 92 : 60
  x.fillStyle = 'rgba(5,7,10,0.72)'
  x.beginPath(); x.roundRect(0, 0, c.width, c.height, 14); x.fill()
  x.fillStyle = '#fff'; x.font = '600 34px Inter, sans-serif'; x.textBaseline = 'top'; x.fillText(text, 20, 12)
  if (sub) { x.fillStyle = '#fca5a5'; x.font = '400 24px Inter, sans-serif'; x.fillText(sub, 20, 54) }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }))
  s.scale.set(c.width / 60, c.height / 60, 1)
  s.renderOrder = 10
  return s
}

// ---------------------------------------------------------------- route & schedule
function buildPath(pts) {
  const seg = []
  let L = 0
  for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); seg.push(d); L += d }
  const at = (s) => {
    s = Math.min(Math.max(s, 0), L)
    let acc = 0
    for (let i = 0; i < seg.length; i++) {
      if (acc + seg[i] >= s || i === seg.length - 1) {
        const k = seg[i] ? (s - acc) / seg[i] : 0
        const p = pts[i].clone().lerp(pts[i + 1], Math.min(k, 1))
        const dir = pts[i + 1].clone().sub(pts[i]).normalize()
        return { p, dir }
      }
      acc += seg[i]
    }
    return { p: pts[pts.length - 1].clone(), dir: new THREE.Vector3(0, 0, -1) }
  }
  // nearest point on the route at or after `from` (stops are matched in order, so a route may revisit a place)
  const nearest = (q, from = 0) => {
    let best = from, bd = Infinity, acc = 0
    for (let i = 0; i < seg.length; i++) {
      const a = pts[i], b = pts[i + 1]
      if (acc + seg[i] < from) { acc += seg[i]; continue }
      const ab = b.clone().sub(a), tmin = seg[i] ? Math.max(0, (from - acc) / seg[i]) : 0
      const t = Math.min(Math.max(q.clone().sub(a).dot(ab) / (ab.lengthSq() || 1), tmin), 1)
      const d = a.clone().addScaledVector(ab, t).distanceTo(q)
      if (d < bd - 1e-6) { bd = d; best = acc + t * seg[i] }
      acc += seg[i]
    }
    return best
  }
  return { L, at, nearest }
}

// formation slots behind the army's centre, in ranks of `cols`
function slots(n, cols, gap) {
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols), c = i % cols
    return new THREE.Vector3((c - (cols - 1) / 2) * gap, 0, -r * gap * 1.05)
  })
}

const SPEED = 9 // world units per second while marching

export default function InvasionStage({ spec }) {
  const host = useRef(null)
  const bar = useRef(null)
  const api = useRef({})
  const [cap, setCap] = useState(null)
  const [playing, setPlaying] = useState(true)
  const [loading, setLoading] = useState(true)
  const [big, setBig] = useState(false)

  useEffect(() => {
    if (!spec) return
    let disposed = false
    setLoading(true)
    const el = host.current
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#0a1220')
    scene.fog = new THREE.Fog('#0a1220', 60, 140)
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.maxPolarAngle = 1.32
    controls.minDistance = 6
    controls.maxDistance = 90
    scene.add(new THREE.HemisphereLight('#dbeafe', '#3b2f1e', 1.1))
    const sun = new THREE.DirectionalLight('#fff4dc', 1.6)
    sun.position.set(-30, 45, 20)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 })
    scene.add(sun, sun.target)

    // world frame: bbox of the route with padding, ~70 units across
    const lons = spec.route.map((p) => p[0]), lats = spec.route.map((p) => p[1])
    const pad = Math.max(2.5, (Math.max(...lons) - Math.min(...lons)) * 0.18)
    let bbox = [Math.min(...lons) - pad, Math.min(...lats) - pad, Math.max(...lons) + pad, Math.max(...lats) + pad]
    const spanX = bbox[2] - bbox[0], spanY = (bbox[3] - bbox[1]) * 1.15 // rough Mercator-free aspect at these latitudes
    const W = 70, H = Math.max(30, (70 * spanY) / spanX)
    const P = project(bbox, W, H)

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }))
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)
    const edge = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 1.2, H + 0.6), new THREE.MeshStandardMaterial({ color: '#1b1610', roughness: 1 }))
    edge.position.y = -0.61
    scene.add(edge)
    groundTexture(bbox, 2048, Math.round((2048 * H) / W)).then((t) => {
      if (disposed) { t.dispose(); return }
      ground.material.map = t; ground.material.needsUpdate = true; setLoading(false)
    })

    // mountain ridges
    const peakMat = new THREE.MeshStandardMaterial({ color: '#7c7468', flatShading: true, roughness: 1 })
    const snowMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', flatShading: true, roughness: 0.9 })
    for (const ridge of RIDGES) {
      for (let i = 1; i < ridge.length; i++) {
        for (let k = 0; k < 3; k++) {
          const t = (k + Math.random()) / 3
          const lon = ridge[i - 1][0] + (ridge[i][0] - ridge[i - 1][0]) * t, lat = ridge[i - 1][1] + (ridge[i][1] - ridge[i - 1][1]) * t
          if (lon < bbox[0] + 0.3 || lon > bbox[2] - 0.3 || lat < bbox[1] + 0.3 || lat > bbox[3] - 0.3) continue
          const h = 2.4 + Math.random() * 2.6
          const m = new THREE.Mesh(new THREE.ConeGeometry(1.4 + Math.random(), h, 5), peakMat)
          const p = P([lon + (Math.random() - 0.5) * 0.6, lat + (Math.random() - 0.5) * 0.6])
          m.position.set(p.x, h / 2 - 0.05, p.z); m.rotation.y = Math.random() * 3; m.castShadow = true
          scene.add(m)
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, h * 0.3, 5), snowMat)
          cap.position.set(p.x, h - h * 0.15 - 0.05, p.z); cap.rotation.y = m.rotation.y
          scene.add(cap)
        }
      }
    }

    // route line
    const routePts = spec.route.map((p) => P(p).setY(0.06))
    const path = buildPath(routePts)
    const lineGeo = new THREE.BufferGeometry().setFromPoints(routePts)
    const line = new THREE.Line(lineGeo, new THREE.LineDashedMaterial({ color: spec.invader.color, dashSize: 0.8, gapSize: 0.5 }))
    line.computeLineDistances()
    scene.add(line)

    // armies
    const makeArmy = (side, comp) => {
      const g = new THREE.Group()
      const units = []
      const list = comp.flatMap(([type, n]) => Array.from({ length: n }, () => type))
      const sl = slots(list.length, side.cols || 5, side.gap || 1.5)
      list.forEach((type, i) => {
        const u = makeUnit(type, side.color, side.opts || {})
        u.traverse((m) => { if (m.isMesh) m.castShadow = true })
        u.position.copy(sl[i]).add(new THREE.Vector3((Math.random() - 0.5) * 0.25, 0, (Math.random() - 0.5) * 0.25))
        u.userData.home = u.position.clone()
        u.userData.seed = Math.random() * 10
        g.add(u)
        units.push(u)
      })
      scene.add(g)
      return { g, units }
    }
    const inv = makeArmy(spec.invader, spec.invader.units)

    // stops: a label at each, a defending army at battles
    let prevD = 0
    const stops = spec.stops.map((s) => {
      const pos = P(s.at)
      const d = (prevD = path.nearest(pos, prevD + 0.01))
      const lbl = labelSprite(s.name, s.year !== undefined ? fmtYear(s.year) : undefined)
      lbl.position.copy(pos).setY(s.battle ? 5.2 : 3.6)
      scene.add(lbl)
      let def = null
      if (s.battle) {
        def = makeArmy(s.battle, s.battle.units)
        const { dir } = path.at(d)
        def.g.position.copy(path.at(d + 4.5).p)
        def.g.rotation.y = Math.atan2(-dir.x, -dir.z)
        def.g.visible = false
      }
      return { ...s, d, def }
    })

    // schedule: march to each stop, then hold there (longer for battles)
    const plan = []
    let t = 1.2, last = 0
    plan.push({ kind: 'intro', t0: 0, t1: t, d0: 0, d1: 0 })
    stops.forEach((s, i) => {
      const dur = Math.max(0.6, Math.abs(s.d - last) / SPEED)
      plan.push({ kind: 'march', t0: t, t1: t + dur, d0: last, d1: s.d, i })
      t += dur
      const hold = s.battle ? 5 : 2.8
      plan.push({ kind: s.battle ? 'battle' : 'hold', t0: t, t1: t + hold, d0: s.d, d1: s.d, i })
      t += hold
      last = s.d
    })
    const T = t + 1.5
    plan.push({ kind: 'end', t0: t, t1: T, d0: last, d1: last })

    // dust and battle sparks
    const dustGeo = new THREE.BufferGeometry()
    const NDUST = 160
    dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NDUST * 3), 3))
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#d6c7a1', size: 0.35, transparent: true, opacity: 0.45, depthWrite: false }))
    scene.add(dust)
    const dustLife = new Float32Array(NDUST)
    const smoke = []

    let time = 0, lastCap = -1, camTarget = new THREE.Vector3(), userMoved = false, snap = false
    controls.addEventListener('start', () => { userMoved = true })
    const start = path.at(0)
    camera.position.copy(start.p).add(new THREE.Vector3(0, 14, 16))
    controls.target.copy(start.p)

    const state = { playing: true, speed: 1 }
    api.current = {
      toggle: () => { state.playing = !state.playing; setPlaying(state.playing) },
      restart: () => { time = 0; snap = true; state.playing = true; setPlaying(true); stops.forEach((s) => s.def && resetArmy(s.def)); resetArmy(inv) },
      seek: (f) => { time = f * T; snap = true; userMoved = false; stops.forEach((s) => s.def && resetArmy(s.def)); resetArmy(inv) },
      follow: () => { userMoved = false },
    }
    function resetArmy(a) { a.units.forEach((u) => { u.rotation.set(0, 0, 0); u.position.copy(u.userData.home); u.userData.fallen = false; u.visible = true }) }

    const clock = new THREE.Clock()
    let raf
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      if (state.playing) time = Math.min(time + dt * state.speed, T)
      if (time >= T && state.playing) { state.playing = false; setPlaying(false) }
      const ph = plan.find((p) => time >= p.t0 && time < p.t1) || plan[plan.length - 1]
      const k = ph.t1 > ph.t0 ? (time - ph.t0) / (ph.t1 - ph.t0) : 1
      const d = ph.d0 + (ph.d1 - ph.d0) * (ph.kind === 'march' ? k : 1)
      const { p, dir } = path.at(d)
      if (snap) inv.g.position.copy(p); else inv.g.position.lerp(p, 0.35)
      const heading = Math.atan2(dir.x, dir.z) + (ph.d1 < ph.d0 ? Math.PI : 0)
      inv.g.rotation.y += ((((heading - inv.g.rotation.y) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * 0.12
      const marching = ph.kind === 'march' && state.playing
      const fighting = ph.kind === 'battle'
      const now = clock.elapsedTime
      const animate = (u, moving, fight) => {
        if (u.userData.fallen) return
        for (const l of u.userData.legs || []) l.rotation.x = moving ? Math.sin(now * 9 + u.userData.seed + l.userData.phase) * 0.55 : 0
        if (u.userData.weapon) u.userData.weapon.rotation.x = fight ? -1.2 + Math.sin(now * 12 + u.userData.seed) * 0.9 : moving ? -0.2 : 0
        u.position.y = moving ? Math.abs(Math.sin(now * 9 + u.userData.seed)) * 0.06 : 0
        if (fight) u.position.z = u.userData.home.z + Math.sin(now * 6 + u.userData.seed) * 0.25 + 0.6
        else u.position.z += (u.userData.home.z - u.position.z) * 0.1
        if (u.userData.flag) u.userData.flag.rotation.y = Math.sin(now * 3) * 0.25
        if (u.userData.trunk) u.userData.trunk.rotation.x = Math.sin(now * 2 + u.userData.seed) * 0.12
      }
      inv.units.forEach((u) => animate(u, marching, fighting && ph.i !== undefined))

      // defenders: appear as the army nears, fight, then fall (or the invaders fall when they lose)
      stops.forEach((s, i) => {
        if (!s.def) return
        const near = d > s.d - 14 && (ph.i === undefined || ph.i <= i + (s.battle.result === 'won' ? 0 : 1))
        s.def.g.visible = near || (ph.i === i)
        const here = ph.i === i && ph.kind === 'battle'
        const after = ph.i !== undefined && (ph.i > i || (ph.i === i && ph.kind === 'battle' && k > 0.7))
        const losers = s.battle.result === 'won' ? s.def.units : s.battle.result === 'lost' ? inv.units.filter((_, j) => j % 3 === 0) : []
        s.def.units.forEach((u) => animate(u, false, here && k < 0.75))
        if (after && ph.i === i) {
          losers.forEach((u, j) => {
            if (u.userData.fallen || j % 4 === 3) return
            u.userData.fallen = true
            u.rotation.x = -Math.PI / 2 + 0.2
            u.position.y = 0.2
          })
        }
        if (s.battle.result === 'won' && ph.i !== undefined && ph.i > i) s.def.g.visible = false
        // cannon smoke and sparks
        if (here && Math.random() < 0.35) {
          const src = [...inv.units, ...s.def.units].filter((u) => !u.userData.fallen)
          const u = src[Math.floor(Math.random() * src.length)]
          if (u) {
            const w = new THREE.Vector3(); u.getWorldPosition(w)
            const puff = new THREE.Mesh(new THREE.SphereGeometry(u.userData.cannon ? 0.6 : 0.18, 6, 5),
              new THREE.MeshBasicMaterial({ color: u.userData.cannon ? '#e5e7eb' : '#fbbf24', transparent: true, opacity: 0.9 }))
            puff.position.copy(w).add(new THREE.Vector3(0, u.userData.cannon ? 0.8 : 1.1, 0))
            puff.userData.life = 1
            scene.add(puff); smoke.push(puff)
          }
        }
      })
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i]
        s.userData.life -= dt * 0.9
        s.position.y += dt * 0.9
        s.scale.multiplyScalar(1 + dt * 1.2)
        s.material.opacity = Math.max(0, s.userData.life * 0.8)
        if (s.userData.life <= 0) { scene.remove(s); s.geometry.dispose(); s.material.dispose(); smoke.splice(i, 1) }
      }
      // dust behind the marching army
      const pos = dustGeo.attributes.position
      for (let i = 0; i < NDUST; i++) {
        dustLife[i] -= dt
        if (dustLife[i] <= 0 && marching && Math.random() < 0.25) {
          const u = inv.units[Math.floor(Math.random() * inv.units.length)]
          const w = new THREE.Vector3(); u.getWorldPosition(w)
          pos.setXYZ(i, w.x + (Math.random() - 0.5), 0.15, w.z + (Math.random() - 0.5)); dustLife[i] = 1.2
        } else if (dustLife[i] > 0) pos.setY(i, pos.getY(i) + dt * 0.5)
        else pos.setY(i, -5)
      }
      pos.needsUpdate = true

      // camera follows the army unless the user has taken over
      camTarget.copy(inv.g.position)
      if (!userMoved) {
        controls.target.lerp(camTarget, 0.06)
        const want = camTarget.clone().add(new THREE.Vector3(-dir.x * 12, fighting ? 9 : 12, -dir.z * 12 + 6))
        if (snap) { controls.target.copy(camTarget); camera.position.copy(want) } else camera.position.lerp(want, 0.03)
      }
      snap = false
      sun.position.copy(controls.target).add(new THREE.Vector3(-25, 40, 18)); sun.target.position.copy(controls.target)
      controls.update()
      renderer.render(scene, camera)

      // caption = latest stop reached
      const ci = ph.kind === 'intro' ? -1 : ph.kind === 'march' ? (ph.i ?? 0) - 1 : ph.i ?? stops.length - 1
      if (ci !== lastCap) { lastCap = ci; setCap(ci < 0 ? null : { ...stops[ci], def: undefined, idx: ci }) }
      if (bar.current) bar.current.style.width = `${(time / T) * 100}%`
    }
    loop()

    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h); camera.aspect = w / Math.max(h, 1); camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(fit); ro.observe(el); fit()
    setCap(null); setPlaying(true)

    return () => {
      disposed = true
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        if (o.material && !Array.isArray(o.material)) { o.material.map?.dispose(); if (o.isSprite || o.isPoints || o.isLine || o === ground) o.material.dispose() }
      })
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [spec])

  if (!spec) return null
  const seek = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    api.current.seek?.(Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1))
  }
  return (
    <div className={`stage ${big ? 'stage--big' : ''}`}>
      <div ref={host} className="stage__gl" />
      {loading && <div className="stage__loading">Raising the armies…</div>}
      <div className="stage__title">
        <span className="stage__eyebrow">Invasion theatre · {fmtYear(spec.year)}</span>
        <strong>{spec.name}</strong>
      </div>
      <div className="stage__cap">
        {cap ? (
          <>
            <span className="stage__capyear">{cap.year !== undefined ? fmtYear(cap.year) : ''}{cap.battle && cap.battle.label !== cap.name ? ` · ${cap.battle.label}` : ''}</span>
            <b>{cap.name}</b>
            <p>{cap.text}</p>
          </>
        ) : <p>{spec.intro}</p>}
      </div>
      <div className="stage__ctl">
        <button onClick={() => api.current.toggle?.()} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <button onClick={() => api.current.restart?.()} aria-label="Restart">↺</button>
        <div className="stage__track" onClick={seek}><div ref={bar} className="stage__fill" /></div>
        <button onClick={() => api.current.follow?.()} title="Follow the army again">◎</button>
        <button onClick={() => setBig((b) => !b)} title={big ? 'Shrink' : 'Expand'}>{big ? '✕' : '⤢'}</button>
      </div>
      <div className="stage__legend">
        <span><i style={{ background: spec.invader.color }} />{spec.invader.name}</span>
        {[...new Map(spec.stops.filter((s) => s.battle).map((s) => [s.battle.name, s.battle])).values()].map((b) => (
          <span key={b.name}><i style={{ background: b.color }} />{b.name}</span>
        ))}
      </div>
    </div>
  )
}
