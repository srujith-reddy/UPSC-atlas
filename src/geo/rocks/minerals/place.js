import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js'
import { face, slice, soft } from '../kit.js'

// A clear day in the rocky hills. One granite boulder is cut open, so that the grains inside can be seen.
export async function buildPlace(kit, R) {
  const { THREE, scene, small, uniforms } = kit, { V } = R, group = new THREE.Group(); group.visible = false; scene.add(group)
  const [hills, granite, coat, bump, big, other, q1, q2, quartz, qn] = await Promise.all([kit.texture('/geo/rocks/hills.webp', { color: true }), R.pic('granite'), kit.texture('/geo/rocks/boulder.webp', { color: true }), kit.texture('/geo/rocks/boulder-n.webp'), R.shape('boulder'), R.shape('boulder2'), R.shape('quartz-a'), R.shape('quartz-c'), kit.texture('/geo/rocks/quartz.webp', { color: true }), kit.texture('/geo/rocks/quartz-n.webp')])
  for (const t of [coat, bump, quartz, qn]) { t.flipY = false; t.needsUpdate = true }
  const sky = new GroundedSkybox(hills, 5.2, 170, small ? 64 : 128); sky.position.y = 5.2; sky.material.toneMapped = false; sky.renderOrder = -10; group.add(sky)
  const SUN = V(.782, 1.03, .623).normalize()
  // shadows on the sand
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .62, color: 0x1a0d04 })); floor.position.y = .012; floor.receiveShadow = true; floor.renderOrder = -5; group.add(floor)
  const foot = (x, z, r, k = .55) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: k } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 vU; void main(){ gl_FragColor = vec4(.10,.05,.02, k*smoothstep(1.,.45,length(vU))); }' })); m.position.set(x, .02, z); m.scale.set(...r); m.renderOrder = -4; group.add(m) }

  // the boulder, truly cut in two: each half is closed by its own flat, polished face, so it is solid from every side
  const S = 3.4, CUT = .10, SINK = .66 / S - .455; big.rotateY(Math.PI / 2)
  const shell = new THREE.MeshStandardMaterial({ map: coat, normalMap: bump, normalScale: new THREE.Vector2(1.5, 1.5), roughness: .88, envMapIntensity: .8 }), polish = new THREE.MeshStandardMaterial({ map: granite, color: new THREE.Color(.92, .78, .82), roughness: .22, envMapIntensity: .8 }), above = slice(THREE, big, [0, -1, 0], -SINK + .004).geo
  const half = (side) => { const g = new THREE.Group(), { geo, edge } = slice(THREE, above, [0, 0, -side], -side * CUT); for (const [q, m] of [[geo, shell], [face(THREE, edge, CUT, -side), polish]]) { const o = new THREE.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o) } g.scale.setScalar(S); g.position.y = -SINK * S; group.add(g); return g }
  const back = half(-1), front = half(1); foot(0, 0, [4.1, 1, 2.6], .28)
  const plain = new THREE.MeshStandardMaterial({ map: coat, normalMap: bump, normalScale: new THREE.Vector2(1.3, 1.3), roughness: .92, envMapIntensity: .8 })
  for (const [x, z, s, a] of [[-9.5, -7, 3.1, .6], [9.2, -9, 3.9, 2.2], [15, -20, 4.6, 4], [-17, -19, 5, 1.2]]) { const m = new THREE.Mesh(other, plain); m.scale.setScalar(s); m.position.set(x, .27 * s, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; group.add(m); foot(x, z, [s * 1.05, 1, s * 1.05], .55) }
  const white = new THREE.MeshStandardMaterial({ map: quartz, normalMap: qn, roughness: .55, envMapIntensity: 1 })
  for (const [g, x, z, s, a] of [[q1, 4.6, 2.6, .62, .5], [q2, -4.4, 2.9, .50, 2], [q1, 5.7, 1.4, .34, 4], [q2, 2.6, 3.5, .26, 1]]) { const m = new THREE.Mesh(g, white); m.scale.setScalar(s); m.position.set(x, .5 * s, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; group.add(m); foot(x, z, [s * 1.1, 1, s * .8], .5) }
  return { box: group, sun: SUN, light: [3.9, 0xffe6c4, .62], shadow: true, low: .02,
    where: (m) => (m.cut ? [back.position.x + m.cut[0] * S, back.position.y + m.cut[1] * S, CUT * S + .02] : m.d),
    frame(t) { const go = soft(t, .20, .42); front.position.x = go * 8.2; front.position.z = soft(t, .165, .21) * .7 + go * 2.6; front.rotation.y = -go * .9 },
  }
}
