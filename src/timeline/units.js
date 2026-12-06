// Low-poly characters for the invasion theatre, built from three.js primitives.
// Every unit is a Group facing +Z, standing on y = 0, about 1 unit tall (cavalry and elephants are larger).
// Moving parts are tagged in userData so the stage can animate them: legs (swing), weapon (thrust).
import * as THREE from 'three'

const mats = new Map()
function mat(color, opts = {}) {
  const key = `${color}|${opts.emissive || ''}|${opts.metal || 0}`
  if (!mats.has(key)) {
    mats.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.8, metalness: opts.metal || 0,
      emissive: opts.emissive || '#000000', emissiveIntensity: opts.emissive ? 0.6 : 0 }))
  }
  return mats.get(key)
}
const SKIN = '#c58c5c'
const STEEL = '#9aa3ad'
const WOOD = '#6b4a2b'
const DARK = '#2b2f36'

const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
const cyl = (r1, r2, h, m, seg = 6) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m)
const ball = (r, m, seg = 7) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), m)
const cone = (r, h, m, seg = 6) => new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m)

// a leg hangs from a pivot at the hip, so rotating the pivot swings it
function leg(len, r, m, x, hipY, z = 0) {
  const pivot = new THREE.Group()
  pivot.position.set(x, hipY, z)
  const l = box(r, len, r, m)
  l.position.y = -len / 2
  pivot.add(l)
  return pivot
}

function soldierBody(color, { helmet = 'cone', withLegs = true } = {}) {
  const g = new THREE.Group()
  const cloth = mat(color)
  const legs = []
  if (withLegs) {
    for (const [i, x] of [[0, -0.09], [1, 0.09]]) {
      const p = leg(0.42, 0.12, mat(DARK), x, 0.44)
      p.userData.phase = i * Math.PI
      legs.push(p); g.add(p)
    }
  }
  const torso = box(0.34, 0.42, 0.22, cloth); torso.position.y = 0.65; g.add(torso)
  const belt = box(0.36, 0.06, 0.24, mat(WOOD)); belt.position.y = 0.46; g.add(belt)
  const head = ball(0.12, mat(SKIN)); head.position.y = 0.98; g.add(head)
  if (helmet === 'cone') { const h = cone(0.14, 0.2, mat(STEEL, { metal: 0.4 })); h.position.y = 1.12; g.add(h) }
  if (helmet === 'turban') { const h = ball(0.14, mat('#f5f0e1')); h.scale.set(1, 0.7, 1); h.position.y = 1.07; g.add(h) }
  if (helmet === 'crest') {
    const h = ball(0.135, mat('#c9a227', { metal: 0.5 })); h.scale.set(1, 0.85, 1); h.position.y = 1.03; g.add(h)
    const c = box(0.04, 0.12, 0.26, mat('#b91c1c')); c.position.set(0, 1.18, 0); g.add(c)
  }
  if (helmet === 'fur') { const h = cyl(0.15, 0.13, 0.16, mat('#5b3a1e')); h.position.y = 1.1; g.add(h) }
  const armL = box(0.09, 0.36, 0.09, cloth); armL.position.set(-0.22, 0.66, 0); g.add(armL)
  const armR = new THREE.Group(); armR.position.set(0.22, 0.84, 0)
  const ar = box(0.09, 0.36, 0.09, cloth); ar.position.y = -0.16; armR.add(ar)
  g.add(armR)
  g.userData.legs = legs
  g.userData.arm = armR
  return g
}

function spear(len = 1.4) {
  const s = new THREE.Group()
  const shaft = cyl(0.02, 0.02, len, mat(WOOD), 5); shaft.position.y = len / 2 - 0.35; s.add(shaft)
  const tip = cone(0.045, 0.14, mat(STEEL, { metal: 0.6 }), 5); tip.position.y = len - 0.28; s.add(tip)
  return s
}

export function makeInfantry(color, opts = {}) {
  const g = soldierBody(color, opts)
  const sp = spear(opts.long ? 1.8 : 1.4)
  sp.position.set(0, -0.3, 0.05)
  g.userData.arm.add(sp)
  g.userData.weapon = g.userData.arm
  const shield = cyl(0.2, 0.2, 0.04, mat(opts.shield || color), 10)
  shield.rotation.z = Math.PI / 2; shield.rotation.y = Math.PI / 2
  shield.position.set(-0.27, 0.68, 0.06)
  g.add(shield)
  return g
}

export function makeArcher(color, opts = {}) {
  const g = soldierBody(color, { ...opts, helmet: opts.helmet || 'fur' })
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 4, 10, Math.PI), mat(WOOD))
  bow.rotation.z = Math.PI / 2
  bow.position.set(-0.3, 0.72, 0.15)
  g.add(bow)
  const quiver = cyl(0.05, 0.05, 0.36, mat('#7c2d12')); quiver.position.set(0.1, 0.78, -0.16); quiver.rotation.x = 0.3; g.add(quiver)
  g.userData.weapon = g.userData.arm
  return g
}

function horse(coat = '#7a5230') {
  const h = new THREE.Group()
  const m = mat(coat)
  const body = box(0.36, 0.36, 0.95, m); body.position.y = 0.78; h.add(body)
  const neck = box(0.2, 0.42, 0.22, m); neck.position.set(0, 1.02, 0.48); neck.rotation.x = -0.55; h.add(neck)
  const head = box(0.17, 0.18, 0.36, m); head.position.set(0, 1.2, 0.68); head.rotation.x = 0.35; h.add(head)
  const mane = box(0.05, 0.3, 0.18, mat('#1f1a17')); mane.position.set(0, 1.12, 0.42); mane.rotation.x = -0.55; h.add(mane)
  const tail = box(0.06, 0.4, 0.06, mat('#1f1a17')); tail.position.set(0, 0.7, -0.52); tail.rotation.x = 0.4; h.add(tail)
  const legs = []
  ;[[-0.12, 0.36, 0], [0.12, 0.36, Math.PI], [-0.12, -0.36, Math.PI], [0.12, -0.36, 0]].forEach(([x, z, ph]) => {
    const p = leg(0.6, 0.09, m, x, 0.62, z); p.userData.phase = ph; legs.push(p); h.add(p)
  })
  h.userData.legs = legs
  return h
}

export function makeCavalry(color, opts = {}) {
  const g = new THREE.Group()
  const hs = horse(opts.coat)
  g.add(hs)
  const saddle = box(0.4, 0.06, 0.4, mat(color)); saddle.position.y = 0.98; g.add(saddle)
  const rider = soldierBody(color, { ...opts, withLegs: false })
  rider.position.set(0, 0.55, -0.02)
  g.add(rider)
  if (opts.bow) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 4, 10, Math.PI), mat(WOOD))
    bow.rotation.z = Math.PI / 2; bow.position.set(-0.3, 1.25, 0.15); g.add(bow)
  } else {
    const sp = spear(opts.long ? 1.9 : 1.6); sp.position.set(0, -0.3, 0.05); rider.userData.arm.add(sp)
  }
  g.userData.legs = hs.userData.legs
  g.userData.weapon = rider.userData.arm
  g.userData.big = 1.3
  return g
}

export function makeLeader(color, opts = {}) {
  const g = makeCavalry(color, { ...opts, coat: opts.coat || '#e7e5e4', helmet: opts.helmet || 'crest' })
  const cape = box(0.4, 0.5, 0.04, mat(opts.cape || '#7f1d1d')); cape.position.set(0, 1.35, -0.18); cape.rotation.x = 0.25; g.add(cape)
  // banner
  const pole = cyl(0.02, 0.02, 2.2, mat(WOOD), 5); pole.position.set(-0.3, 1.9, -0.2); g.add(pole)
  const flag = box(0.03, 0.42, 0.62, mat(opts.flag || color)); flag.position.set(-0.3, 2.75, -0.52); g.add(flag)
  g.userData.flag = flag
  return g
}

export function makeElephant(color, opts = {}) {
  const g = new THREE.Group()
  const hide = mat(opts.hide || '#6b6f76')
  const body = ball(0.75, hide, 9); body.scale.set(0.8, 0.75, 1.05); body.position.y = 1.35; g.add(body)
  const head = ball(0.45, hide, 8); head.position.set(0, 1.55, 0.82); g.add(head)
  // trunk: a curved tube
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.45, 1.15), new THREE.Vector3(0, 1.0, 1.35), new THREE.Vector3(0, 0.45, 1.3), new THREE.Vector3(0, 0.3, 1.45)])
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.1, 6), hide); g.add(trunk)
  g.userData.trunk = trunk
  for (const s of [-1, 1]) {
    const ear = box(0.06, 0.6, 0.5, hide); ear.position.set(0.42 * s, 1.6, 0.68); ear.rotation.y = 0.5 * s; g.add(ear)
    const tusk = cone(0.05, 0.45, mat('#f5f1e6'), 5); tusk.position.set(0.16 * s, 1.15, 1.25); tusk.rotation.x = 1.9; g.add(tusk)
  }
  const legs = []
  ;[[-0.32, 0.45, 0], [0.32, 0.45, Math.PI], [-0.32, -0.45, Math.PI], [0.32, -0.45, 0]].forEach(([x, z, ph]) => {
    const p = new THREE.Group(); p.position.set(x, 1.0, z)
    const l = cyl(0.17, 0.19, 1.0, hide, 7); l.position.y = -0.5; p.add(l)
    p.userData.phase = ph; legs.push(p); g.add(p)
  })
  // howdah with a rider
  const cloth = box(1.05, 0.08, 1.2, mat(color)); cloth.position.y = 1.98; g.add(cloth)
  const howdah = box(0.7, 0.4, 0.7, mat(opts.howdah || '#b45309')); howdah.position.y = 2.2; g.add(howdah)
  const rider = soldierBody(color, { withLegs: false, helmet: 'turban' }); rider.position.set(0, 1.85, 0); g.add(rider)
  const sp = spear(1.5); sp.position.set(0, -0.3, 0.05); rider.userData.arm.add(sp)
  g.userData.legs = legs
  g.userData.weapon = rider.userData.arm
  g.userData.big = 2.2
  g.scale.setScalar(0.85)
  return g
}

export function makeCannon(color) {
  const g = new THREE.Group()
  const iron = mat('#3f4247', { metal: 0.7 })
  const barrel = cyl(0.12, 0.16, 1.1, iron, 10); barrel.rotation.x = Math.PI / 2 - 0.18; barrel.position.set(0, 0.55, 0.2); g.add(barrel)
  const carriage = box(0.4, 0.18, 0.9, mat(WOOD)); carriage.position.set(0, 0.35, -0.05); g.add(carriage)
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 5, 10), mat(WOOD)); w.position.set(0.26 * s, 0.3, 0); w.rotation.y = Math.PI / 2; g.add(w)
  }
  const gunner = makeInfantry(color, { helmet: 'turban' }); gunner.position.set(0.55, 0, -0.5); g.add(gunner)
  g.userData.legs = gunner.userData.legs
  g.userData.weapon = gunner.userData.arm
  g.userData.muzzle = new THREE.Vector3(0, 0.66, 0.8)
  g.userData.cannon = true
  return g
}

export function makeUnit(type, color, opts) {
  switch (type) {
    case 'cav': return makeCavalry(color, opts)
    case 'horsearcher': return makeCavalry(color, { ...opts, bow: true, helmet: opts?.helmet || 'fur' })
    case 'archer': return makeArcher(color, opts)
    case 'eleph': return makeElephant(color, opts)
    case 'cannon': return makeCannon(color, opts)
    case 'leader': return makeLeader(color, opts)
    case 'pike': return makeInfantry(color, { ...opts, long: true })
    default: return makeInfantry(color, opts)
  }
}
