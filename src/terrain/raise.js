import * as THREE from 'three'
import { toX, toZ } from './geo.js'

// A state lifted off the land: the tiles draw its top once more, higher up, and this draws the cut sides below it.
const VERT = /* glsl */`
attribute float aTop, aLight; uniform float uEx, uLift; varying float vT, vL;
void main(){ vT = aTop; vL = aLight; gl_Position = projectionMatrix*viewMatrix*vec4(position.x, position.y*uEx+(aTop-.02)*uLift, position.z, 1.); }`
const FRAG = /* glsl */`
varying float vT, vL;
void main(){
  vec3 c = mix(vec3(.030,.019,.012), vec3(.215,.128,.070), smoothstep(-.1, 1., vT)); // earth, darker towards the ground
  c *= (.86+.14*sin(vT*21.))*vL;
  c = mix(c, vec3(.80,.90,1.), smoothstep(.93, .97, vT)*.8);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`
const STEP = 2.5 // km between two posts of the wall

export function makeRaise(scene, uniforms, sun, ground) {
  let rings = [], box = null, mesh = null, heights = null
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide })
  const clear = () => { if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh = null } }
  const inside = (x, z) => {
    if (!box || x < box[0] || x > box[2] || z < box[1] || z > box[3]) return false
    let into = false
    for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) into = !into
    return into
  }
  return {
    inside,
    get span() { return box ? Math.max(box[2] - box[0], box[3] - box[1]) : 0 },
    set(features) {
      clear()
      rings = []; box = null
      if (!features?.length) return
      for (const f of features) for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const l of p) {
        const r = []
        l.forEach(([lon, lat], i) => {
          const x = toX(lon), z = toZ(lat)
          if (i) { const a = r[r.length - 2], b = r[r.length - 1], n = Math.ceil(Math.hypot(x - a, z - b) / STEP); for (let k = 1; k < n; k++) r.push(a + ((x - a) * k) / n, b + ((z - b) * k) / n) }
          r.push(x, z)
        })
        rings.push(r)
      }
      box = [1e9, 1e9, -1e9, -1e9]
      for (const r of rings) for (let i = 0; i < r.length; i += 2) { box[0] = Math.min(box[0], r[i]); box[1] = Math.min(box[1], r[i + 1]); box[2] = Math.max(box[2], r[i]); box[3] = Math.max(box[3], r[i + 1]) }
      const n = rings.reduce((s, r) => s + r.length / 2, 0), pos = new Float32Array(n * 6), top = new Float32Array(n * 2), light = new Float32Array(n * 2), idx = []
      let k = 0
      for (const r of rings) for (let i = 0; i < r.length; i += 2, k++) {
        const j = Math.min(i + 2, r.length - 2), h = j - 2, dx = r[j] - r[h], dz = r[j + 1] - r[h + 1], len = Math.hypot(dx, dz) || 1
        pos[k * 6] = pos[k * 6 + 3] = r[i]; pos[k * 6 + 2] = pos[k * 6 + 5] = r[i + 1]
        top[k * 2 + 1] = 1
        light[k * 2] = light[k * 2 + 1] = 0.85 + 0.45 * Math.abs((dz * sun.x - dx * sun.z) / len)
        if (i) idx.push(k * 2 - 2, k * 2, k * 2 - 1, k * 2 - 1, k * 2, k * 2 + 1)
      }
      const g = new THREE.BufferGeometry()
      heights = new THREE.BufferAttribute(pos, 3)
      g.setAttribute('position', heights)
      g.setAttribute('aTop', new THREE.BufferAttribute(top, 1))
      g.setAttribute('aLight', new THREE.BufferAttribute(light, 1))
      g.setIndex(idx)
      mesh = new THREE.Mesh(g, material)
      mesh.frustumCulled = false
      scene.add(mesh)
      this.settle()
    },
    settle() { // onto the ground, as finer land arrives
      if (!mesh) return
      const p = heights.array
      for (let i = 0; i < p.length; i += 6) p[i + 1] = p[i + 4] = ground(p[i], p[i + 2])
      heights.needsUpdate = true
    },
    dispose() { clear(); material.dispose() },
  }
}
