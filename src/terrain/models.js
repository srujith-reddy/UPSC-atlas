import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Small models that stand on the land where a place is, one shape for each kind: a flag on a peak, a wall for a dam, trees
// for a park. Each is about one unit tall, faces +z, and stands on a disc in its kind's colour. They keep the same size on screen.

const part = (g, colour, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const p = g.index ? g.toNonIndexed() : g, c = new THREE.Color(colour), n = p.attributes.position.count, a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) c.toArray(a, i * 3)
  p.deleteAttribute('uv')
  p.setAttribute('color', new THREE.BufferAttribute(a, 3))
  p.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z))
  p.computeVertexNormals() // flat faces
  return p
}
const box = (c, w, h, d, x, y, z, ...r) => part(new THREE.BoxGeometry(w, h, d), c, x, y, z, ...r)
const rod = (c, top, base, h, x, y, z, n = 8, ...r) => part(new THREE.CylinderGeometry(top, base, h, n), c, x, y, z, ...r)
const ball = (c, r, x, y, z, detail = 1) => part(new THREE.IcosahedronGeometry(r, detail), c, x, y, z)
const gem = (c, r, h, x, y, z, ...t) => { const g = new THREE.OctahedronGeometry(r); g.scale(1, h, 1); return part(g, c, x, y, z, ...t) }

const STONE = '#d8d2c4', DARK = '#3b4452', WOOD = '#7a5230', WATER = '#2f9bff', WHITE = '#f8fafc'
const tree = (x, z, s, c) => [rod(WOOD, 0.035 * s, 0.05 * s, 0.25 * s, x, 0.12 * s, z, 6), rod(c, 0.02, 0.24 * s, 0.42 * s, x, 0.42 * s, z, 7), rod(c, 0, 0.17 * s, 0.38 * s, x, 0.72 * s, z, 7)]
const beast = (c, big) => {
  const h = big ? 0.36 : 0.26, y = big ? 0.5 : 0.42, l = big ? 0.56 : 0.6
  return [box(c, l, h, big ? 0.32 : 0.22, 0, y, 0), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => box(c, big ? 0.12 : 0.08, 0.34, 0.1, a * l * 0.38, 0.17, b * 0.09)),
    ball(c, big ? 0.19 : 0.15, l * 0.5 + 0.08, y + (big ? 0.12 : 0.16), 0)]
}

const MODELS = {
  peaks: (c) => [rod('#e8edf3', 0.018, 0.024, 1, 0, 0.5, 0, 6), box('#ef4444', 0.46, 0.27, 0.025, 0.24, 0.84, 0), rod('#8b95a5', 0.02, 0.2, 0.2, 0, 0.1, 0, 6)],
  passes: () => [box(STONE, 0.15, 0.74, 0.17, -0.27, 0.37, 0), box(STONE, 0.15, 0.74, 0.17, 0.27, 0.37, 0), box('#f472b6', 0.86, 0.13, 0.22, 0, 0.8, 0), box(STONE, 0.6, 0.08, 0.17, 0, 0.62, 0)],
  park: () => [...tree(-0.17, 0.02, 0.95, '#1fa463'), ...tree(0.2, 0.08, 0.72, '#37c77f'), ...tree(0.06, -0.2, 0.62, '#15803d')],
  tiger: () => [...beast('#f58a1f'), ...[-0.2, -0.05, 0.1].map((x) => box('#22140a', 0.045, 0.27, 0.23, x, 0.425, 0)), rod('#f58a1f', 0.02, 0.03, 0.34, -0.38, 0.6, 0, 6, 0, 0, 0.5), ball(WHITE, 0.07, 0.5, 0.53, 0)],
  elephant: () => [...beast('#8f9aa8', true), box('#7b8694', 0.03, 0.26, 0.5, 0.24, 0.62, 0), rod('#8f9aa8', 0.05, 0.035, 0.42, 0.53, 0.38, 0, 6), rod(WHITE, 0.01, 0.025, 0.2, 0.5, 0.42, 0.11, 5, 0, 0, 0.9), rod(WHITE, 0.01, 0.025, 0.2, 0.5, 0.42, -0.11, 5, 0, 0, 0.9)],
  dam: () => [box(WATER, 0.86, 0.42, 0.24, 0, 0.21, -0.16), ...[-2, -1, 0, 1, 2].map((i) => box(i % 2 ? '#e7ebf0' : '#cfd6df', 0.18, 0.62, 0.16, i * 0.175, 0.31, 0.04, -0.12)), box('#94a3b8', 0.92, 0.07, 0.14, 0, 0.64, 0), box(WATER, 0.12, 0.44, 0.03, 0, 0.23, 0.17, -0.12)],
  falls: () => [box('#6b5a48', 0.72, 0.8, 0.3, 0, 0.4, -0.12), box('#4c9a4f', 0.76, 0.07, 0.34, 0, 0.83, -0.12), box('#bfe6ff', 0.26, 0.86, 0.06, 0, 0.44, 0.06), rod(WATER, 0.3, 0.34, 0.06, 0, 0.05, 0.12, 10)],
  gorge: () => [box('#b5683c', 0.3, 0.78, 0.4, -0.27, 0.39, 0, 0, 0, 0.1), box('#c98052', 0.3, 0.78, 0.4, 0.27, 0.39, 0, 0, 0, -0.1), box(WATER, 0.2, 0.06, 0.6, 0, 0.05, 0)],
  volcano: () => [rod('#5b4a44', 0.14, 0.44, 0.62, 0, 0.31, 0, 9), rod('#ff5a1f', 0.12, 0.15, 0.08, 0, 0.64, 0, 9), ball('#cbd5e1', 0.11, 0.04, 0.8, 0, 0), ball('#e2e8f0', 0.08, 0.14, 0.94, 0, 0)],
  ice: () => [gem('#d8f3ff', 0.17, 2.6, 0, 0.44, 0), gem('#8fd6fb', 0.12, 2.3, -0.22, 0.27, 0.06, 0, 0, 0.35), gem('#b5e6ff', 0.12, 2.2, 0.22, 0.26, 0.04, 0, 0, -0.35)],
  boat: () => [box(WOOD, 0.6, 0.13, 0.22, 0, 0.12, 0), rod('#e8edf3', 0.015, 0.02, 0.8, 0, 0.5, 0, 5), part(new THREE.ConeGeometry(0.3, 0.62, 3), WHITE, 0.1, 0.55, 0, 0, Math.PI / 2, 0)],
  reeds: () => [rod(WATER, 0.36, 0.38, 0.06, 0, 0.06, 0, 12), ...[[-0.14, 0.7], [0, 0.95], [0.13, 0.62], [0.2, 0.8]].flatMap(([x, h]) => [rod('#5fb04a', 0.014, 0.02, h, x, h / 2, 0, 5), rod('#8a4f24', 0.04, 0.04, 0.2, x, h - 0.08, 0, 6)])],
  bird: () => [rod('#f59e0b', 0.015, 0.015, 0.4, -0.04, 0.2, 0, 5), rod('#f59e0b', 0.015, 0.015, 0.4, 0.06, 0.2, 0, 5), gem(WHITE, 0.16, 0.8, 0, 0.5, 0, 0, 0, -0.9), rod(WHITE, 0.03, 0.045, 0.34, 0.14, 0.72, 0, 6, 0, 0, -0.2), ball(WHITE, 0.07, 0.18, 0.9, 0), rod('#f59e0b', 0.004, 0.03, 0.2, 0.31, 0.89, 0, 5, 0, 0, -1.6)],
  nuclear: () => [rod('#eef2f7', 0.17, 0.27, 0.7, -0.16, 0.35, 0, 12), rod('#cbd5e1', 0.19, 0.17, 0.1, -0.16, 0.75, 0, 12), rod('#dbe2ea', 0.2, 0.2, 0.3, 0.26, 0.15, 0.06, 12), part(new THREE.SphereGeometry(0.2, 12, 6, 0, 6.3, 0, 1.6), '#facc15', 0.26, 0.3, 0.06)],
  thermal: () => [box('#8b95a5', 0.44, 0.34, 0.34, -0.14, 0.17, 0), rod('#e5e7eb', 0.06, 0.08, 0.8, 0.22, 0.4, 0, 8), rod('#ef4444', 0.063, 0.065, 0.1, 0.22, 0.7, 0, 8), ball('#64748b', 0.1, 0.27, 0.9, 0, 0)],
  solar: () => [rod(DARK, 0.03, 0.03, 0.4, 0, 0.2, 0, 6), box('#e2e8f0', 0.9, 0.6, 0.03, 0, 0.5, 0, -0.75), ...[-1, 0, 1].map((i) => box('#1d4ed8', 0.26, 0.54, 0.045, i * 0.285, 0.503, 0.002, -0.75))],
  wind: () => [rod(WHITE, 0.022, 0.04, 0.7, 0, 0.35, 0, 7), ball('#94a3b8', 0.05, 0, 0.7, 0.03), ...[0, 1, 2].map((i) => { const a = 0.3 + (i * Math.PI * 2) / 3; return box(WHITE, 0.055, 0.36, 0.02, -Math.sin(a) * 0.2, 0.7 + Math.cos(a) * 0.2, 0.05, 0, 0, a) })],
  crane: (c) => [box('#f97316', 0.07, 0.8, 0.07, -0.1, 0.4, -0.12), box('#f97316', 0.07, 0.8, 0.07, -0.1, 0.4, 0.12), box('#f97316', 0.85, 0.07, 0.1, 0.1, 0.82, 0), rod(DARK, 0.01, 0.01, 0.34, 0.4, 0.63, 0, 4), box('#2563eb', 0.24, 0.14, 0.16, 0.4, 0.42, 0), box('#16a34a', 0.24, 0.14, 0.16, 0.22, 0.09, 0)],
  ship: () => [box('#1e3a5f', 0.8, 0.18, 0.26, 0, 0.13, 0), box('#ef4444', 0.8, 0.05, 0.27, 0, 0.05, 0), box(WHITE, 0.2, 0.24, 0.2, -0.24, 0.34, 0), box('#f59e0b', 0.18, 0.13, 0.2, 0.02, 0.28, 0), box('#22c55e', 0.18, 0.13, 0.2, 0.23, 0.28, 0), rod(DARK, 0.03, 0.03, 0.2, -0.24, 0.55, 0, 6)],
  temple: () => [box(STONE, 0.86, 0.1, 0.6, 0, 0.05, 0), ...[-0.32, -0.11, 0.11, 0.32].map((x) => rod('#efe7d3', 0.04, 0.045, 0.34, x, 0.27, 0.18, 7)), box('#cdb98f', 0.72, 0.34, 0.26, 0, 0.27, -0.06), box(STONE, 0.82, 0.07, 0.54, 0, 0.47, 0), rod('#d9b872', 0.05, 0.27, 0.36, 0, 0.68, 0, 8), rod('#fbbf24', 0.005, 0.04, 0.16, 0, 0.93, 0, 6)],
  pillar: () => [rod(STONE, 0.09, 0.12, 0.72, 0, 0.36, 0, 10), rod('#e9dcbc', 0.15, 0.09, 0.1, 0, 0.76, 0, 10), ball('#d9a441', 0.12, 0, 0.9, 0)],
  fort: (c) => [box('#b7855a', 0.7, 0.32, 0.4, 0, 0.16, 0), ...[-0.32, 0.32].map((x) => rod('#c99a6c', 0.12, 0.14, 0.5, x, 0.25, 0.1, 8)), rod('#e8edf3', 0.014, 0.014, 0.66, 0, 0.62, 0, 5), box(c, 0.28, 0.17, 0.02, 0.15, 0.85, 0)],
  crystal: (c) => [gem(c, 0.2, 2.1, 0, 0.44, 0), gem(c, 0.13, 1.9, -0.23, 0.26, 0.08, 0, 0, 0.4), gem(c, 0.13, 1.7, 0.23, 0.24, 0.06, 0, 0, -0.4)],
  coal: () => [gem('#1f2530', 0.28, 0.9, -0.12, 0.2, 0), gem('#39424f', 0.24, 1, 0.18, 0.2, 0.06), gem('#2a313d', 0.22, 1.1, 0.02, 0.42, -0.02)],
  derrick: () => [...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod('#f1f5f9', 0.02, 0.03, 0.9, a * 0.12, 0.44, b * 0.12, 5, -b * 0.24, 0, a * 0.24))), ...[0.22, 0.48].map((y) => box('#ef4444', 0.42 - y * 0.45, 0.04, 0.42 - y * 0.45, 0, y, 0)), ball('#0f172a', 0.09, 0, 0.92, 0)],
  crop: (c) => [rod('#4d9a3a', 0.02, 0.03, 0.75, 0, 0.37, 0, 6), ...[[-1, 0.25], [1, 0.38], [-1, 0.52]].map(([s, y]) => gem('#6cc04a', 0.07, 2.3, s * 0.14, y, 0, 0, 0, -s * 1)), gem(c, 0.13, 1.6, 0, 0.82, 0)],
  pin: (c) => [rod(c, 0.1, 0.01, 0.5, 0, 0.25, 0, 8), ball(c, 0.24, 0, 0.66, 0), ball(WHITE, 0.1, 0, 0.7, 0.18)],
}
const KIND = {
  peaks: 'peaks', passes: 'passes', np: 'park', br: 'park', mangroves: 'park', tr: 'tiger', species: 'tiger', er: 'elephant', 'pa-new': 'bird', ramsar: 'reeds', lakes: 'boat', dams: 'dam', hydro: 'dam', waterfalls: 'falls', gorges: 'gorge',
  volcanoes: 'volcano', glaciers: 'ice', nuclear: 'nuclear', thermal: 'thermal', solar: 'solar', wind: 'wind', 'ports-major': 'crane', 'ports-minor': 'ship', 'h-factories': 'ship', whs: 'temple', 'whs-parts': 'temple', 'h-ashoka': 'pillar', 'h-mahajanapadas': 'fort',
  'crit-min': 'crystal', ores: 'crystal', 'minerals-other': 'crystal', coalfields: 'coal', 'oil-gas': 'derrick', spr: 'derrick', 'crops-food': 'crop', 'crops-cash': 'crop', 'crops-plantation': 'crop',
}

export function makeModels(most) {
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff3df', 2.6)
  scene.add(new THREE.HemisphereLight('#eaf3ff', '#7d7466', 1.7), sun, sun.target)
  const material = new THREE.MeshLambertMaterial({ vertexColors: true }), sets = new Map()
  const at = new THREE.Vector3(), turn = new THREE.Quaternion(), lean = new THREE.Quaternion(), size = new THREE.Vector3(), m4 = new THREE.Matrix4()
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3()
  const setOf = (m) => {
    const key = `${m.layer} ${m.color}`
    if (!sets.has(key)) {
      const parts = [rod('#0b1220', 0.46, 0.46, 0.03, 0, 0, 0, 20), rod(m.color, 0.41, 0.41, 0.05, 0, 0.015, 0, 20), ...MODELS[KIND[m.layer] || 'pin'](m.color)]
      const mesh = new THREE.InstancedMesh(mergeGeometries(parts), material, most)
      mesh.frustumCulled = false
      parts.forEach((p) => p.dispose())
      scene.add(mesh)
      sets.set(key, mesh)
    }
    return sets.get(key)
  }
  return {
    // stands a model at every named place; drawn over the land, since names behind a mountain are already left out
    draw(renderer, camera, list, chosen, px, height, rest, small) { // rest: places without room for their name, drawn smaller
      for (const s of sets.values()) s.count = 0
      const { x: pitch, y: yaw } = camera.rotation, tall = (2 * Math.tan((camera.fov * Math.PI) / 360)) / height
      const ahead = camera.getWorldDirection(new THREE.Vector3())
      right.copy(X).applyAxisAngle(Y, yaw)
      turn.setFromAxisAngle(Y, yaw - 0.45)
      // seen from above it leans back, so that its shape can still be read
      lean.setFromAxisAngle(right, -Math.max(0, -pitch - 0.45)).multiply(turn)
      sun.position.copy(X).multiplyScalar(-1.1).addScaledVector(Y, 1.5).add(new THREE.Vector3(0, 0, 1.2)).applyAxisAngle(Y, yaw)
      const put = (m, tallPx) => {
        const deep = at.set(m.x, m.y, m.z).sub(camera.position).dot(ahead)
        if (deep <= 0) return
        const s = setOf(m)
        if (s.count >= most) return
        size.setScalar(deep * tall * tallPx * (m.key === chosen ? 1.5 : 1))
        s.setMatrixAt(s.count++, m4.compose(at.set(m.x, m.y, m.z), lean, size))
        s.instanceMatrix.needsUpdate = true
      }
      for (const m of rest) put(m, small)
      for (const m of list) if (!m.area) put(m, px)
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(scene, camera)
      renderer.autoClear = true
    },
    dispose() { for (const s of sets.values()) { s.geometry.dispose(); s.dispose() } material.dispose() },
  }
}
