import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Home hero 3D scene: a dotted globe (real land outlines, New Delhi marked), the Ashoka Chakra (24 spokes), a
// hardcover of the Constitution, a folded newspaper and a fountain pen. Studio lighting from a room environment;
// objects float, turn slowly and lean towards the pointer.

const DELHI = [28.61, 77.21]

export function mountHero3D(canvas, { light = false, onReady } = {}) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = light ? 1.0 : 1.08
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 14)
  const key = new THREE.DirectionalLight(0xffffff, light ? 1.4 : 1.7)
  key.position.set(-5, 7, 9)
  scene.add(key)
  const rim = new THREE.DirectionalLight(light ? 0x99f6e4 : 0x34d399, light ? 0.8 : 1.6)
  rim.position.set(7, -3, -6)
  scene.add(rim)
  scene.add(new THREE.AmbientLight(0xffffff, light ? 0.35 : 0.2))

  const root = new THREE.Group()
  scene.add(root)
  const textures = []

  const globe = makeGlobe(light)
  const chakra = makeChakra()
  const book = makeBook(textures)
  const paper = makeNewspaper(textures)
  const pen = makePen()
  // where each sits (fractions of the visible half-width / half-height), its depth for parallax and its own motion
  const items = [
    { obj: globe.group, at: [-0.08, 0.16], size: 1, depth: 0.6, bob: 0.08, speed: 0.5, phase: 0, rot: [0, 0, 0] },
    { obj: chakra.group, at: [0.6, 0.62], size: 1.05, depth: 1.3, bob: 0.12, speed: 0.7, phase: 1.2, rot: [0.1, -0.35, 0] },
    { obj: book, at: [-0.6, -0.58], size: 1, depth: 1.6, bob: 0.1, speed: 0.6, phase: 2.1, rot: [0.62, 0.55, -0.12] },
    { obj: paper, at: [0.62, -0.5], size: 0.92, depth: 1.1, bob: 0.11, speed: 0.55, phase: 3.3, rot: [-0.32, -0.42, 0.1] },
    { obj: pen, at: [0.06, -0.66], size: 1.3, depth: 2, bob: 0.14, speed: 0.8, phase: 4.4, rot: [0.25, -0.2, 0.42] },
  ]
  for (const it of items) { it.obj.rotation.set(...it.rot); root.add(it.obj) }

  let hw = 4.5, hh = 3.75
  const resize = () => {
    const r = canvas.getBoundingClientRect()
    if (!r.width || !r.height) return
    renderer.setSize(r.width, r.height, false)
    camera.aspect = r.width / r.height
    camera.updateProjectionMatrix()
    hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    hw = hh * camera.aspect
    const fit = Math.min(1, hw / 4.4)
    for (const it of items) it.obj.scale.setScalar(it.size * (0.7 + 0.3 * fit) * Math.min(1, hh / 3.6))
    if (still) render(0)
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
  }

  function render(t) {
    const time = t / 1000
    pointer.x += (pointer.tx - pointer.x) * 0.05
    pointer.y += (pointer.ty - pointer.y) * 0.05
    root.rotation.y = pointer.x * 0.12
    root.rotation.x = pointer.y * 0.08
    for (const it of items) {
      const o = it.obj
      o.position.set(
        it.at[0] * hw - pointer.x * it.depth * 0.18,
        it.at[1] * hh + Math.sin(time * it.speed + it.phase) * it.bob * 2 + pointer.y * it.depth * 0.14,
        0,
      )
      o.rotation.x = it.rot[0] + Math.sin(time * it.speed * 0.7 + it.phase) * 0.06 + pointer.y * 0.18
      o.rotation.y = it.rot[1] + Math.cos(time * it.speed * 0.6 + it.phase) * 0.1 + pointer.x * 0.3
      o.rotation.z = it.rot[2] + Math.sin(time * it.speed * 0.5 + it.phase) * 0.04
    }
    globe.spin.rotation.y = globe.start + time * 0.07
    globe.tick(time)
    chakra.wheel.rotation.z = -time * 0.35
    renderer.render(scene, camera)
  }

  let raf = 0, visible = true, first = true
  const loop = (t) => {
    if (visible && !document.hidden) {
      render(t)
      if (first) { first = false; onReady?.() }
    }
    raf = requestAnimationFrame(loop)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  io.observe(canvas)
  resize()
  if (still) { render(0); onReady?.() }
  else {
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(loop)
  }

  return {
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', onMove)
      scene.traverse((o) => {
        o.geometry?.dispose()
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
        mats.forEach((m) => m.dispose())
      })
      textures.forEach((t) => t.dispose())
      envTex.dispose(); pmrem.dispose(); renderer.dispose()
    },
  }
}

// ------------------------------------------------------------------ globe
function latLon(lat, lon, r, v = new THREE.Vector3()) {
  const phi = THREE.MathUtils.degToRad(90 - lat), theta = THREE.MathUtils.degToRad(lon + 180)
  return v.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

function fresnel(color, power, strength, side) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side,
    uniforms: { c: { value: new THREE.Color(color) }, p: { value: power }, k: { value: strength } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: side === THREE.BackSide
      ? `uniform vec3 c; uniform float p; uniform float k; varying vec3 vN; varying vec3 vV;
         void main() { float i = pow(clamp(-dot(vN, vV), 0.0, 1.0), p); gl_FragColor = vec4(c, i * k); }`
      : `uniform vec3 c; uniform float p; uniform float k; varying vec3 vN; varying vec3 vV;
         void main() { float i = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), p); gl_FragColor = vec4(c, i * k); }`,
  })
}

function makeGlobe(light) {
  const R = 1.55
  const group = new THREE.Group()
  const tilt = new THREE.Group()
  tilt.rotation.set(0.32, 0, 0.18)
  const spin = new THREE.Group()
  tilt.add(spin)
  group.add(tilt)

  spin.add(new THREE.Mesh(
    new THREE.SphereGeometry(R, 72, 48),
    new THREE.MeshPhysicalMaterial({ color: light ? 0x0c4a42 : 0x062420, roughness: 0.5, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.35 }),
  ))
  const edge = new THREE.Mesh(new THREE.SphereGeometry(R * 1.002, 72, 48), fresnel(0x5eead4, 4.2, light ? 0.4 : 0.6, THREE.FrontSide))
  tilt.add(edge)
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.22, 72, 48), fresnel(0x34d399, 3, light ? 0.28 : 0.45, THREE.BackSide))
  group.add(halo)

  // land as dots, loaded from a small precomputed file
  fetch('/art/globe-dots.json').then((r) => r.json()).then((pts) => {
    const n = pts.length / 2
    const dots = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.0145, 8),
      new THREE.MeshBasicMaterial({ color: light ? 0x99f6e4 : 0x6ee7b7, toneMapped: false, side: THREE.DoubleSide }),
      n,
    )
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), z = new THREE.Vector3(0, 0, 1)
    for (let i = 0; i < n; i++) {
      latLon(pts[i * 2], pts[i * 2 + 1], R * 1.004, p)
      q.setFromUnitVectors(z, p.clone().normalize())
      mtx.compose(p, q, one)
      dots.setMatrixAt(i, mtx)
    }
    spin.add(dots)
  }).catch(() => {})

  // New Delhi: a saffron point with a pulse
  const at = latLon(DELHI[0], DELHI[1], R * 1.01)
  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 12), new THREE.MeshBasicMaterial({ color: 0xfb923c, toneMapped: false }))
  marker.position.copy(at)
  spin.add(marker)
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.075, 40), new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }))
  pulse.position.copy(at)
  pulse.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), at.clone().normalize())
  spin.add(pulse)

  // an orbit with a small satellite
  const orbit = new THREE.Group()
  orbit.rotation.set(1.2, 0.25, -0.35)
  orbit.add(new THREE.Mesh(new THREE.TorusGeometry(R * 1.42, 0.005, 6, 160), new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: light ? 0.45 : 0.35, toneMapped: false })))
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x6ee7b7, emissiveIntensity: 1.2 }))
  orbit.add(sat)
  group.add(orbit)

  // start with India facing the viewer
  const start = -Math.atan2(at.x, at.z)
  return {
    group, spin, start,
    tick(t) {
      const k = (t * 0.6) % 1
      pulse.scale.setScalar(1 + k * 2.6)
      pulse.material.opacity = (1 - k) * 0.9
      const a = t * 0.35
      sat.position.set(Math.cos(a) * R * 1.42, Math.sin(a) * R * 1.42, 0)
    },
  }
}

// ------------------------------------------------------------------ Ashoka Chakra
function makeChakra() {
  const group = new THREE.Group()
  const wheel = new THREE.Group()
  group.add(wheel)
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x1f3fae, metalness: 0.6, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12 })

  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.055, 28, 120), navy))
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.012, 10, 120), navy))

  const shape = new THREE.Shape()
  shape.moveTo(0, 0.13); shape.lineTo(0.034, 0.42); shape.lineTo(0, 0.72); shape.lineTo(-0.034, 0.42); shape.closePath()
  const spokeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.007, bevelSegments: 2 })
  spokeGeo.translate(0, 0, -0.015)
  const knobGeo = new THREE.SphereGeometry(0.026, 14, 10)
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Mesh(spokeGeo, navy)
    s.rotation.z = (i * Math.PI) / 12
    wheel.add(s)
    const k = new THREE.Mesh(knobGeo, navy)
    const a = ((i + 0.5) * Math.PI) / 12
    k.position.set(Math.sin(a) * 0.86, Math.cos(a) * 0.86, 0)
    wheel.add(k)
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.08, 48), navy)
  hub.rotation.x = Math.PI / 2
  wheel.add(hub)
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.018, 12, 48), navy))
  return { group, wheel }
}

// ------------------------------------------------------------------ book
function canvasTexture(w, h, draw, textures) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  textures.push(t)
  return t
}

function makeBook(textures) {
  const group = new THREE.Group()
  const W = 1.5, D = 2.0, T = 0.34
  const cover = new THREE.MeshPhysicalMaterial({ color: 0x053d2f, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5 })
  const top = new THREE.Mesh(new RoundedBoxGeometry(W, 0.055, D, 3, 0.022), cover)
  top.position.y = T / 2
  const bottom = top.clone()
  bottom.position.y = -T / 2
  group.add(top, bottom)

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(T / 2 + 0.027, T / 2 + 0.027, D, 32, 1, true, Math.PI, Math.PI), cover)
  spine.rotation.x = Math.PI / 2
  spine.position.x = -W / 2
  spine.material = cover.clone()
  spine.material.side = THREE.DoubleSide
  group.add(spine)

  const edges = canvasTexture(64, 256, (g, w, h) => {
    g.fillStyle = '#f2ede1'; g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(120,110,90,${0.12 + Math.random() * 0.1})`; g.fillRect(0, y, w, 1) }
  }, textures)
  edges.wrapS = edges.wrapT = THREE.RepeatWrapping
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, T - 0.04, D - 0.07), new THREE.MeshStandardMaterial({ map: edges, roughness: 0.9 }))
  pages.position.x = 0.02
  group.add(pages)

  // gold-foil title and frame on the cover
  const foil = canvasTexture(512, 680, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    g.strokeStyle = '#e9c46a'; g.lineWidth = 6; g.strokeRect(34, 34, w - 68, h - 68)
    g.lineWidth = 2; g.strokeRect(50, 50, w - 100, h - 100)
    g.fillStyle = '#e9c46a'; g.textAlign = 'center'
    g.font = '600 40px Georgia, "Times New Roman", serif'
    g.fillText('THE', w / 2, 230)
    g.font = '700 58px Georgia, "Times New Roman", serif'
    g.fillText('CONSTITUTION', w / 2, 300)
    g.font = '600 40px Georgia, "Times New Roman", serif'
    g.fillText('OF INDIA', w / 2, 360)
    g.fillRect(w / 2 - 70, 410, 140, 3)
  }, textures)
  const title = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, D - 0.2), new THREE.MeshStandardMaterial({ map: foil, transparent: true, metalness: 0.85, roughness: 0.3 }))
  title.rotation.x = -Math.PI / 2
  title.rotation.z = Math.PI / 2
  title.position.set(0.03, T / 2 + 0.029, 0)
  group.add(title)

  // ribbon bookmark
  const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.5), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6, side: THREE.DoubleSide }))
  ribbon.position.set(0.25, -0.12, D / 2 + 0.005)
  ribbon.rotation.z = 0.08
  group.add(ribbon)
  return group
}

// ------------------------------------------------------------------ newspaper
function makeNewspaper(textures) {
  const group = new THREE.Group()
  const print = canvasTexture(1024, 720, (g, w, h) => {
    g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, w, h)
    const half = w / 2
    for (const x0 of [0, half]) {
      const L = x0 + 40, Rr = x0 + half - 40
      g.fillStyle = '#111'
      if (x0 === 0) {
        g.textAlign = 'center'; g.font = '700 54px Georgia, "Times New Roman", serif'
        g.fillText('The Daily Brief', x0 + half / 2, 92)
        g.fillRect(L, 112, Rr - L, 3); g.fillRect(L, 120, Rr - L, 1)
        g.font = '16px Georgia, serif'; g.fillStyle = '#555'; g.fillText('CURRENT AFFAIRS  ·  EDITORIAL  ·  ECONOMY', x0 + half / 2, 144)
        g.fillStyle = '#111'; g.textAlign = 'left'; g.font = '700 34px Georgia, serif'
        g.fillText('Parliament takes up', L, 196); g.fillText('key reform bills', L, 236)
        g.fillStyle = '#9aa3ad'; g.fillRect(L, 262, (Rr - L) * 0.55, 170)
        const gx = g.createLinearGradient(L, 262, L, 432); gx.addColorStop(0, 'rgba(255,255,255,.25)'); gx.addColorStop(1, 'rgba(0,0,0,.15)')
        g.fillStyle = gx; g.fillRect(L, 262, (Rr - L) * 0.55, 170)
        lines(g, L + (Rr - L) * 0.58, 268, Rr, 16, 11)
        lines(g, L, 452, x0 + half / 2 - 12, 22, 11)
        lines(g, x0 + half / 2 + 12, 452, Rr, 22, 11)
      } else {
        g.textAlign = 'left'; g.font = '700 30px Georgia, serif'
        g.fillText('Monsoon outlook', L, 80)
        g.fillRect(L, 96, Rr - L, 2)
        lines(g, L, 118, x0 + half / 2 - 12, 24, 11)
        lines(g, x0 + half / 2 + 12, 118, Rr, 10, 11)
        g.fillStyle = '#b6bdc4'; g.fillRect(x0 + half / 2 + 12, 236, Rr - x0 - half / 2 - 12, 120)
        lines(g, x0 + half / 2 + 12, 372, Rr, 13, 11)
        g.fillStyle = '#111'; g.font = '700 24px Georgia, serif'; g.fillText('Markets', L, 432)
        lines(g, L, 452, x0 + half / 2 - 12, 10, 11)
      }
    }
    g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(half - 2, 0, 4, h)
  }, textures)

  const geo = new THREE.PlaneGeometry(2.3, 1.62, 40, 8)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i)
    pos.setZ(i, Math.abs(x) * 0.3 + Math.sin((x + 1.15) * 1.4) * 0.03 + (y * y) * 0.02)
  }
  geo.computeVertexNormals()
  const sheet = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: print, roughness: 0.88, side: THREE.DoubleSide }))
  group.add(sheet)
  return group
}

function lines(g, x1, y, x2, count, gap) {
  g.fillStyle = '#8b939b'
  for (let i = 0; i < count; i++) {
    const end = i === count - 1 ? x1 + (x2 - x1) * 0.6 : x2
    g.fillRect(x1, y + i * gap, end - x1, 4)
  }
}

// ------------------------------------------------------------------ fountain pen
function makePen() {
  const group = new THREE.Group()
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x101a33, metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 })
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xe3b65a, metalness: 1, roughness: 0.22 })

  const along = (geo) => { geo.rotateZ(-Math.PI / 2); return geo }   // cylinders run along +x
  const barrel = new THREE.Mesh(along(new THREE.CylinderGeometry(0.078, 0.078, 1.3, 48)), lacquer)
  barrel.position.x = -0.2
  const end = new THREE.Mesh(new THREE.SphereGeometry(0.078, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lacquer)
  end.rotation.z = Math.PI / 2
  end.position.x = -0.85
  const ring1 = new THREE.Mesh(along(new THREE.CylinderGeometry(0.082, 0.082, 0.05, 48)), gold)
  ring1.position.x = 0.3
  const ring2 = new THREE.Mesh(along(new THREE.CylinderGeometry(0.081, 0.081, 0.025, 48)), gold)
  ring2.position.x = -0.72
  const grip = new THREE.Mesh(along(new THREE.CylinderGeometry(0.055, 0.078, 0.26, 48)), lacquer)
  grip.position.x = 0.58
  const nib = new THREE.Mesh(along(new THREE.ConeGeometry(0.056, 0.36, 48)), gold)
  nib.scale.z = 0.42
  nib.position.x = 0.89
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.006), new THREE.MeshBasicMaterial({ color: 0x3b2a0a }))
  slit.position.set(0.95, 0.024, 0)
  slit.rotation.z = -0.06
  const clip = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.025, 0.04, 2, 0.01), gold)
  clip.position.set(-0.42, 0.098, 0)
  const clipEnd = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 10), gold)
  clipEnd.position.set(-0.11, 0.096, 0)
  group.add(barrel, end, ring1, ring2, grip, nib, slit, clip, clipEnd)
  return group
}
