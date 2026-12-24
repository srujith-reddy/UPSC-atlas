// What the steps about the date line need: a colour for each side, arrows on the globe, and a ship and a plane that cross the line.
// Values: gain (0–1, two arrows leave Greenwich and meet at 180°), sides (0–1, the two dates in two colours), hop (0–1, the two short arrows over the line),
// sail and fly (0–1, how far the ship or the plane has come).
const D = Math.PI / 180, R = 6
const EAST = 0xffa51f, WEST = 0x4fc3ff
const HOME = [21.3, 202.1], JAPAN = [35.4, 139.8] // Honolulu, Yokohama

// a map in which the side with the later date is white; longitude runs from 0 to 360
export function sideMap(THREE, line) {
  const c = Object.assign(document.createElement('canvas'), { width: 1440, height: 720 }), x = c.getContext('2d')
  x.fillRect(0, 0, 1440, 720); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 0)
  for (const [lat, lon] of line) x.lineTo(lon * 4, (90 - lat) * 4)
  x.lineTo(0, 720); x.fill()
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter
  return t
}

export function dateLine({ THREE, parent, at }) {
  const v3 = (a, b, h) => new THREE.Vector3(...at(a, b, R * h))
  const paint = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, toneMapped: false, side: THREE.DoubleSide, ...o })
  const put = (g, m, to = parent) => { const x = new THREE.Mesh(g, m); x.renderOrder = 6; to.add(x); return x }

  // a flat arrow that lies on the globe and grows from its tail: `spot(k)` gives the middle line for k from 0 to 1
  const arrow = (spot, wide, color, n = 90) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 6 + 9), index = []
    for (let i = 0; i < n; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    const tip = (n + 1) * 2; index.push(tip, tip + 1, tip + 2)
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(index)
    const m = put(g, paint(color, { depthWrite: false })); m.frustumCulled = false
    const side = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), way = (k) => side.crossVectors(a.copy(spot(k)).normalize(), b.copy(spot(Math.min(1, k + .004))).sub(spot(Math.max(0, k - .004)))).normalize()
    let was = -1, long = 0; for (let i = 0; i < 40; i++) long += spot(i / 40).distanceTo(spot((i + 1) / 40))
    const set = (i, p, w) => { pos[i * 3] = p.x + side.x * w; pos[i * 3 + 1] = p.y + side.y * w; pos[i * 3 + 2] = p.z + side.z * w }
    return (k, show = 1) => {
      m.visible = k > .01 && show > .01; m.material.opacity = show * .96
      if (!m.visible || Math.abs(k - was) < .0004) return
      was = k; const neck = Math.max(0, k - wide * 3.4 / long)
      for (let i = 0; i <= n; i++) { const q = neck * i / n, p = spot(q); way(q); set(i * 2, p, wide / 2); set(i * 2 + 1, p, -wide / 2) }
      const p = spot(neck); way(neck); set(tip, p, wide * 1.35); set(tip + 1, p, -wide * 1.35); set(tip + 2, spot(k), 0); g.attributes.position.needsUpdate = true
    }
  }
  const ring = (from, to, lat, h) => (k) => v3(lat, from + (to - from) * k, h)
  const toEast = arrow(ring(2, 177, 40, 1.04), .3, EAST), toWest = arrow(ring(-2, -177, 40, 1.04), .3, WEST)
  const hopWest = arrow(ring(214, 152, 49, 1.03), .42, EAST), hopEast = arrow(ring(160, 220, -45, 1.03), .42, WEST)

  // the way between Honolulu and Yokohama, along the shortest line; the plane also climbs and comes down
  const A = v3(...HOME, 1).normalize(), B = v3(...JAPAN, 1).normalize(), wide = A.angleTo(B)
  const way = (k, up) => A.clone().multiplyScalar(Math.sin((1 - k) * wide)).addScaledVector(B, Math.sin(k * wide)).divideScalar(Math.sin(wide)).multiplyScalar(R * (1.018 + up * Math.sin(Math.min(1, Math.max(0, k)) * Math.PI)))
  const sea = (k) => way(k, 0), air = (k) => way(1 - k, .07)
  const seaTrail = arrow(sea, .13, EAST), airTrail = arrow(air, .13, WEST)

  const flat = (points, h, color, to, y = 0) => { const s = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = put(g, paint(color, { transparent: false }), to); m.position.y = y; return m }
  const both = (half) => [...half, ...half.slice().reverse().map(([a, b]) => [-a, b])]
  // forward is +y of the shape, which becomes -z
  const ship = new THREE.Group(), plane = new THREE.Group(); parent.add(ship, plane)
  flat(both([[0, .78], [.1, .62], [.17, .4], [.18, -.62], [.13, -.72]]), .1, 0x17324f, ship); flat(both([[0, .7], [.08, .58], [.14, .38], [.15, -.58], [.1, -.67]]), .03, 0xd8493a, ship, .1)
  for (const [i, row] of [[0xffc23d, 0xf4f7fa, 0x3fb27f], [0xf4f7fa, 0x4fa3e8, 0xffc23d], [0x4fa3e8, 0xffc23d, 0xf4f7fa], [0x3fb27f, 0xf4f7fa, 0xe8743b]].entries()) row.forEach((c, j) => flat([[-.13 + j * .09, .34 - i * .19], [-.05 + j * .09, .34 - i * .19], [-.05 + j * .09, .18 - i * .19], [-.13 + j * .09, .18 - i * .19]], .1, c, ship, .13))
  flat(both([[.13, -.44], [.13, -.56]]), .22, 0xffffff, ship, .13); flat(both([[.05, -.58], [.05, -.65]]), .2, 0xd8493a, ship, .13)
  flat(both([[0, .8], [.05, .72], [.075, .5], [.075, .24], [.78, -.16], [.78, -.27], [.075, -.08], [.06, -.5], [.28, -.67], [.28, -.76], [.03, -.7]]), .05, 0xffffff, plane)
  flat(both([[.03, .68], [.045, .6], [.045, .55]]), .012, 0x17324f, plane, .05); flat(both([[.018, -.42], [.018, -.74]]), .12, 0x4fa3e8, plane, .05)
  for (const s of [-1, 1]) flat([[s * .3, .12], [s * .38, .1], [s * .38, -.06], [s * .3, -.02]], .06, 0xb9c8d6, plane, -.03)

  const up = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), M = new THREE.Matrix4()
  const drive = (body, spot, k, show, size) => {
    body.visible = show > .02; if (!body.visible) return
    const p = spot(k); up.copy(p).normalize(); f.copy(spot(Math.min(1, k + .01))).sub(spot(Math.max(0, k - .01))).normalize(); r.crossVectors(f, up).normalize(); f.crossVectors(up, r)
    body.quaternion.setFromRotationMatrix(M.makeBasis(r, up, f.negate())); body.position.copy(p).addScaledVector(up, .06); body.scale.setScalar(size * show)
  }
  const now = { sail: 0, fly: 0 }
  return {
    // where a label that travels along should be
    spot: (who) => (who === 'ship' ? sea(.03 + .95 * now.sail) : air(.03 + .95 * now.fly)).multiplyScalar(1.03).toArray(),
    frame(v) {
      now.sail = v.sail; now.fly = v.fly
      toEast(v.gain); toWest(v.gain); hopWest(Math.min(1, v.hop), Math.min(1, v.hop * 2)); hopEast(Math.min(1, v.hop), Math.min(1, v.hop * 2))
      seaTrail(.03 + .95 * v.sail - .02, v.ship); airTrail(.03 + .95 * v.fly - .02, v.plane)
      drive(ship, sea, .03 + .95 * v.sail, v.ship, .95); drive(plane, air, .03 + .95 * v.fly, v.plane, .95)
    },
  }
}
