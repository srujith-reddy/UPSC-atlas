import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Rich } from './shared.jsx'

// Three simple 3D models built from primitives: an Agni-style three-stage missile that drops its stages,
// a fifth-generation stealth fighter, and an Arihant-style SSBN whose missile hatches open.
// Drag to turn, scroll or pinch to zoom.

const MODELS = {
  missile: {
    label: 'Missile (Agni-type)', action: 'Separate stages',
    text: 'A **three-stage solid-fuel ballistic missile**, like Agni-V. Each stage burns out and drops away so the missile does not carry dead weight, which is how it reaches 5,000+ km. The nose holds the re-entry vehicle; on a MIRV it holds several.',
    parts: ['Nose cone: re-entry vehicle and warhead', 'Stage 3: smallest motor, final push', 'Stage 2', 'Stage 1: biggest motor, lifts everything', 'Fins / nozzle: steering'],
  },
  jet: {
    label: 'Stealth fighter', action: 'Open weapon bay',
    text: 'A **fifth-generation** layout, like AMCA or the F-35: angled flat panels, wing and tail edges **parallel to each other**, **twin tails canted outwards**, intakes that hide the engine fans and **weapons carried inside a bay**. All of it keeps the radar echo small.',
    parts: ['Canted twin tails', 'Diamond-shaped wings with aligned edges', 'Internal weapons bay (opens to fire)', 'Faceted nose holding an AESA radar', 'Intakes that hide the engine face'],
  },
  sub: {
    label: 'SSBN (Arihant-type)', action: 'Open missile hatches',
    text: 'An **SSBN**: a nuclear reactor drives it, so it can stay under water for months, and the hump behind the sail holds **vertical launch tubes**. INS Arihant and Arighaat have four; **INS Aridhaman has eight**, for K-4 (3,500 km) or many more K-15 missiles.',
    parts: ['Sail (fin) with periscopes and masts', 'Missile compartment with vertical tubes', 'Pressure hull, reactor in the middle', 'Cross-shaped rudders and hydroplanes', 'Seven-blade propeller (quiet)'],
  },
}

function themeColors() {
  const light = document.documentElement.dataset.theme === 'light'
  return {
    light,
    body: light ? 0xb7c0cc : 0x9aa5b4,
    dark: light ? 0x505a68 : 0x2b3440,
    accent: 0x10b981,
    warn: 0xf97316,
    sub: light ? 0x4a5563 : 0x5a6676,
    floor: light ? 0xdfe5ec : 0x0e141b,
  }
}

function buildMissile(C) {
  const g = new THREE.Group()
  const mat = (c, rough = 0.5, metal = 0.35) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal })
  const white = mat(0xe8ecf1), band = mat(C.dark), olive = mat(0x5b6b4a)
  const stage = (r1, r2, h, m) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 40), m)
  const s1 = new THREE.Group(), s2 = new THREE.Group(), s3 = new THREE.Group(), nose = new THREE.Group()
  const a = stage(0.5, 0.5, 3, olive); a.position.y = 1.5; s1.add(a)
  const nozzle = stage(0.32, 0.42, 0.35, band); nozzle.position.y = -0.17; s1.add(nozzle)
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 0.45), band)
    const ang = i * Math.PI / 2
    fin.position.set(Math.cos(ang) * 0.68, 0.4, Math.sin(ang) * 0.68)
    fin.rotation.y = -ang
    s1.add(fin)
  }
  const b = stage(0.46, 0.5, 2.1, white); b.position.y = 1.05; s2.add(b)
  const ring2 = stage(0.47, 0.47, 0.12, band); ring2.position.y = 0.06; s2.add(ring2)
  s2.position.y = 3
  const c = stage(0.4, 0.46, 1.4, white); c.position.y = 0.7; s3.add(c)
  const ring3 = stage(0.41, 0.41, 0.1, band); ring3.position.y = 0.05; s3.add(ring3)
  s3.position.y = 5.1
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.4, 40), mat(0xcfd6de, 0.35, 0.5)); cone.position.y = 0.7; nose.add(cone)
  nose.position.y = 6.5
  g.add(s1, s2, s3, nose)
  // exhaust plume
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85 })
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.6, 24, 1, true), flameMat)
  flame.rotation.x = Math.PI; flame.position.y = -1.1; s1.add(flame)
  g.scale.setScalar(0.66)
  g.position.y = -3.1
  g.rotation.z = -0.35
  g.userData = { s1, s2, s3, nose, flame, base: { s1: 0, s2: 3, s3: 5.1, nose: 6.5 } }
  return g
}

function buildJet(C) {
  const g = new THREE.Group()
  const skin = new THREE.MeshStandardMaterial({ color: C.body, roughness: 0.55, metalness: 0.3, flatShading: true, side: THREE.DoubleSide })
  const dark = new THREE.MeshStandardMaterial({ color: C.dark, roughness: 0.6, metalness: 0.2, flatShading: true })
  const glass = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.15, metalness: 0.9, transparent: true, opacity: 0.85 })
  // fuselage: a faceted lathe (8 sides) laid along x
  const prof = [[0, -4.2], [0.22, -3.6], [0.55, -2.4], [0.78, -1], [0.85, 0.8], [0.8, 2.4], [0.6, 3.6], [0.5, 4]].map(([r, y]) => new THREE.Vector2(r, y))
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 8), skin)
  body.rotation.z = -Math.PI / 2; body.scale.set(1, 1, 0.62)
  g.add(body)
  // diamond wing
  const wing = new THREE.Shape()
  wing.moveTo(-1.6, 0); wing.lineTo(1.4, 0); wing.lineTo(2.4, 3.6); wing.lineTo(1.6, 3.8); wing.lineTo(-0.2, 0)
  const wingGeo = new THREE.ExtrudeGeometry(wing, { depth: 0.08, bevelEnabled: false })
  const wl = new THREE.Mesh(wingGeo, skin); wl.rotation.x = Math.PI / 2; wl.position.set(-0.2, 0, 0.55)
  const wr = wl.clone(); wr.scale.y = -1; wr.position.z = -0.55
  g.add(wl, wr)
  // horizontal tails
  const tail = new THREE.Shape()
  tail.moveTo(-0.2, 0); tail.lineTo(0.9, 0); tail.lineTo(1.4, 1.4); tail.lineTo(0.9, 1.5); tail.lineTo(-0.2, 0)
  const tl = new THREE.Mesh(new THREE.ExtrudeGeometry(tail, { depth: 0.06, bevelEnabled: false }), skin)
  tl.rotation.x = Math.PI / 2; tl.position.set(2.7, 0, 0.45)
  const tr = tl.clone(); tr.scale.y = -1; tr.position.z = -0.45
  g.add(tl, tr)
  // canted twin fins
  const fin = new THREE.Shape()
  fin.moveTo(0, 0); fin.lineTo(1.2, 0); fin.lineTo(1.6, 1.4); fin.lineTo(1.0, 1.4); fin.lineTo(0, 0)
  const finGeo = new THREE.ExtrudeGeometry(fin, { depth: 0.05, bevelEnabled: false })
  const f1 = new THREE.Mesh(finGeo, skin); f1.position.set(2.2, 0.3, 0.4); f1.rotation.x = -0.45
  const f2 = new THREE.Mesh(finGeo, skin); f2.position.set(2.2, 0.3, -0.45); f2.rotation.x = 0.45
  g.add(f1, f2)
  // canopy
  const can = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass)
  can.scale.set(2.2, 0.9, 0.9); can.position.set(-2.1, 0.42, 0); g.add(can)
  // intakes
  const intake = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.32), dark)
  const i1 = intake.clone(); i1.position.set(-0.9, 0.05, 0.62); i1.rotation.y = 0.12
  const i2 = intake.clone(); i2.position.set(-0.9, 0.05, -0.62); i2.rotation.y = -0.12
  g.add(i1, i2)
  // weapons bay doors + missile inside
  const doorGeo = new THREE.BoxGeometry(2, 0.04, 0.32)
  const d1 = new THREE.Mesh(doorGeo, dark), d2 = new THREE.Mesh(doorGeo, dark)
  const p1 = new THREE.Group(), p2 = new THREE.Group()
  p1.position.set(0.2, -0.5, 0.34); p2.position.set(0.2, -0.5, -0.34)
  d1.position.z = -0.16; d2.position.z = 0.16
  p1.add(d1); p2.add(d2); g.add(p1, p2)
  const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.7, 12), new THREE.MeshStandardMaterial({ color: 0xe8ecf1 }))
  missile.rotation.z = Math.PI / 2; missile.position.set(0.2, -0.32, 0); g.add(missile)
  // engine nozzles
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.4, 10), dark)
  noz.rotation.z = Math.PI / 2
  const n1 = noz.clone(); n1.position.set(4.1, 0, 0.22); const n2 = noz.clone(); n2.position.set(4.1, 0, -0.22)
  g.add(n1, n2)
  g.rotation.y = 0.6
  g.userData = { p1, p2, missile }
  return g
}

function buildSub(C) {
  const g = new THREE.Group()
  const hullMat = new THREE.MeshStandardMaterial({ color: C.sub, roughness: 0.7, metalness: 0.2 })
  const hatchMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b4, roughness: 0.5, metalness: 0.3 })
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1, 11, 12, 32), hullMat)
  hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 1)
  g.add(hull)
  // tapered stern
  const stern = new THREE.Mesh(new THREE.ConeGeometry(1, 3.2, 32), hullMat)
  stern.rotation.z = -Math.PI / 2; stern.position.x = 7.4; g.add(stern)
  // sail
  const sail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 0.45), hullMat)
  sail.position.set(-3.2, 1.55, 0); g.add(sail)
  const planes = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 2.6), hullMat); planes.position.set(-3.2, 1.6, 0); g.add(planes)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), hatchMat); mast.position.set(-3.5, 2.75, 0); g.add(mast)
  // missile hump with 8 hatches (2 rows of 4)
  const hump = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.6, 1.5), hullMat)
  hump.position.set(-0.2, 0.95, 0); g.add(hump)
  const hatches = []
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const pivot = new THREE.Group()
    pivot.position.set(-1.8 + i * 1.05, 1.26, j ? 0.32 : -0.32)
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 20), hatchMat)
    lid.position.z = j ? 0.27 : -0.27
    pivot.add(lid)
    pivot.userData.dir = j ? 1 : -1
    g.add(pivot); hatches.push(pivot)
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 20), new THREE.MeshBasicMaterial({ color: 0x050607 }))
    tube.position.set(pivot.position.x, 1.255, pivot.position.z + (j ? 0.27 : -0.27)); g.add(tube)
  }
  // cruciform rudders
  for (let k = 0; k < 4; k++) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1.3), hullMat)
    r.position.set(7.6, 0, 0); r.rotation.x = k * Math.PI / 2
    r.translateZ(0.85)
    g.add(r)
  }
  // propeller
  const prop = new THREE.Group(); prop.position.x = 9.05
  for (let k = 0; k < 7; k++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.22), new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 0.8, roughness: 0.3 }))
    blade.position.y = 0.45; const holder = new THREE.Group(); holder.rotation.x = (k / 7) * Math.PI * 2; holder.add(blade); prop.add(holder)
  }
  g.add(prop)
  g.scale.setScalar(0.62)
  g.rotation.y = -0.5
  g.userData = { hatches, prop }
  return g
}

export default function Model3D({ start = 'jet' }) {
  const mount = useRef(null)
  const api = useRef({})
  const [kind, setKind] = useState(start)
  const [on, setOn] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = mount.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFailed(true)
      return undefined
    }
    const C = themeColors()
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)
    camera.position.set(6.5, 4, 8)
    scene.add(new THREE.HemisphereLight(0xffffff, C.light ? 0x8899aa : 0x223344, C.light ? 1.6 : 1.2))
    const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.set(6, 10, 8); scene.add(sun)
    const rim = new THREE.DirectionalLight(0x88bbff, 0.6); rim.position.set(-8, 3, -6); scene.add(rim)
    const grid = new THREE.GridHelper(30, 30, C.light ? 0xc5ced8 : 0x1f2733, C.light ? 0xdde3ea : 0x161c26)
    grid.position.y = -4.2; scene.add(grid)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true; controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.autoRotateSpeed = 1.1; controls.minDistance = 6; controls.maxDistance = 26; controls.enablePan = false
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.zoom = Math.min(1, (w / h) / 1.9); camera.updateProjectionMatrix()
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(el)
    let model = null, action = 0, actionOn = false, raf, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const builders = { missile: buildMissile, jet: buildJet, sub: buildSub }
    api.current.show = (k) => {
      if (model) { scene.remove(model); model.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()) }) }
      model = builders[k](C); model.userData.kind = k; scene.add(model); action = 0; actionOn = false
      camera.position.set(...({ missile: [7, 3, 9.5], jet: [6.5, 4, 8], sub: [7, 4.5, 9] })[k]); controls.target.set(0, 0, 0)
    }
    api.current.toggle = () => { actionOn = !actionOn; return actionOn }
    api.current.show(start)
    const clock = new THREE.Clock()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const dt = Math.min(clock.getDelta(), 0.05)
      action += (actionOn ? 1 : -1) * dt * 0.7
      action = Math.max(0, Math.min(1, action))
      const u = model.userData, k = model.userData.kind
      if (k === 'missile') {
        const s = action
        u.s1.position.y = u.base.s1 - s * 1.6; u.s1.position.x = -s * 1.2; u.s1.rotation.z = s * 0.45
        u.s2.position.y = u.base.s2 + s * 0.5; u.s2.position.x = s * 0.9; u.s2.rotation.z = -s * 0.25
        u.s3.position.y = u.base.s3 + s * 1.3; u.nose.position.y = u.base.nose + s * 2.1
        u.flame.visible = s < 0.05
        u.flame.scale.y = 0.9 + Math.random() * 0.25
      } else if (k === 'jet') {
        u.p1.rotation.x = -action * 1.4; u.p2.rotation.x = action * 1.4
        u.missile.position.y = -0.32 - action * 0.55
      } else if (k === 'sub') {
        u.hatches.forEach((h) => { h.rotation.x = h.userData.dir * action * 1.7 })
        u.prop.rotation.x += dt * 2.5
      }
      controls.update()
      renderer.render(scene, camera)
    }
    loop()
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose()
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()) })
      renderer.dispose(); el.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pick = (k) => { setKind(k); setOn(false); api.current.show?.(k) }
  const m = MODELS[kind]
  return (
    <figure className="dfn-widget dfn-3d">
      <div className="dfn-widget__top">
        <figcaption>3D model · drag to turn</figcaption>
        <div className="dfn-tabs" role="tablist" aria-label="Model">
          {Object.entries(MODELS).map(([k, v]) => <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'is-on' : ''} onClick={() => pick(k)}>{v.label}</button>)}
        </div>
      </div>
      <div className="dfn-3d__stage">
        <div ref={mount} className="dfn-3d__canvas" />
        {failed && <p className="dfn-note dfn-3d__fail">3D needs WebGL, which this browser has turned off.</p>}
        <button type="button" className={`dfn-play dfn-3d__act${on ? ' is-on' : ''}`} onClick={() => setOn(api.current.toggle?.() ?? false)}>{on ? 'Reset' : m.action}</button>
        <ul className="dfn-3d__parts">{m.parts.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
      <p className="dfn-widget__foot"><Rich text={m.text} /></p>
    </figure>
  )
}
