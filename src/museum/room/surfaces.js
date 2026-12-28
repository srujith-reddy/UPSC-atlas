// Real scanned surfaces (colour, relief and shine), soft shadows, and printed text for cards, beams and doors.
import * as THREE from 'three'

const loader = new THREE.TextureLoader()
const maps = new Map()
export let whenLoaded = () => {}
export const onTexture = (f) => { whenLoaded = f }
function map(id, part, colour) {
  const key = `${id}-${part}`
  if (!maps.has(key)) {
    const t = loader.load(`/museum/tex/${key}.webp`, () => whenLoaded())
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
    if (colour) t.colorSpace = THREE.SRGBColorSpace
    maps.set(key, t)
  }
  return maps.get(key)
}
export function freeMaps() { for (const t of maps.values()) t.dispose(); maps.clear() }

// The light of the gallery. Every piece of wall knows its own lamp (position and aim are stored in its corners), so each pixel
// works out one lamp only. That keeps the real relief of the scan and still runs on a simple laptop.
export const lampLight = { uWarm: { value: new THREE.Color() }, uFocus: { value: 0 }, uFocusOld: { value: 0 }, uTurn: { value: 1 }, uTall: { value: 4.7 } }
const vert = `
  attribute vec4 lamp; attribute vec3 aim;
  varying vec2 vUv2; varying vec3 vP, vN; varying vec4 vLamp; varying vec3 vAim; varying float vDeep;
  #ifdef MIRROR
    uniform mat4 mMirror; varying vec4 vMirror;
  #endif
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv2 = uv; vLamp = lamp; vAim = aim;
    #ifdef MIRROR
      vMirror = mMirror * w;
    #endif
    vec4 v = viewMatrix * w; vDeep = -v.z; gl_Position = projectionMatrix * v;
  }`
const frag = `
  uniform vec3 uPaint, uWarm; uniform float uFocus, uFocusOld, uTurn, uRelief, uTall, uSky;
  uniform sampler2D tC, tN, tR;
  varying vec2 vUv2; varying vec3 vP, vN; varying vec4 vLamp; varying vec3 vAim; varying float vDeep;
  #ifdef MIRROR
    uniform sampler2D tMirror; uniform float kMirror; varying vec4 vMirror;
  #endif
  void main() {
    vec3 paint = uPaint, N = normalize(vN), V = normalize(cameraPosition - vP);
    float rough = 0.85;
    #ifdef COLOUR
      paint *= texture2D(tC, vUv2).rgb;
    #endif
    #ifdef RELIEF
      vec3 m = texture2D(tN, vUv2).xyz * 2.0 - 1.0; m.xy *= uRelief;
      vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vUv2), uy = dFdy(vUv2);
      vec3 T = dx * uy.y - dy * ux.y, B = dy * ux.x - dx * uy.x;
      float big = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)), turn = sign(ux.x * uy.y - ux.y * uy.x);
      N = normalize((T * m.x + B * m.y) * big * turn + N * m.z);
      rough = texture2D(tR, vUv2).g;
    #endif
    // soft light of the whole room, darker in the corners at the floor and the ceiling
    float corner = mix(0.45, 1.0, smoothstep(0.0, 0.9, vP.y)) * mix(0.5, 1.0, smoothstep(0.0, 1.1, uTall - vP.y));
    #ifdef FLAT
      corner = 1.0;
    #endif
    vec3 light = mix(vec3(0.5, 0.4, 0.32), vec3(1.0, 0.93, 0.85), N.y * 0.5 + 0.5) * uSky * corner;
    // this wall section's own lamp
    vec3 L = vLamp.xyz - vP; float d2 = dot(L, L); L *= inversesqrt(d2);
    float cone = smoothstep(0.83, 0.985, dot(-L, normalize(vAim - vLamp.xyz)));
    float on = max(step(abs(vLamp.z - uFocus), 0.01) * uTurn, step(abs(vLamp.z - uFocusOld), 0.01) * (1.0 - uTurn));
    float power = vLamp.w * mix(0.8, 1.25, on);
    float lit = cone * power * 13.0 / d2;
    vec3 away = vP - vAim;
    vec3 warm = uWarm * (lit * max(dot(N, L), 0.0) + vLamp.w * 0.34 * exp(-dot(away, away) * 0.22));
    float g = 1.0 - rough;
    float spec = pow(max(dot(N, normalize(L + V)), 0.0), mix(12.0, 90.0, g)) * g * 0.35 * lit;
    vec3 col = paint * (light + warm) + uWarm * spec;
    #ifdef MIRROR
      vec2 at = vMirror.xy / vMirror.w + N.xz * 0.012;
      float fres = mix(0.05, 0.62, pow(1.0 - max(dot(V, N), 0.0), 3.2));
      col += textureLod(tMirror, at, 1.0 + rough * 3.0).rgb * fres * kMirror;
    #endif
    col = mix(col, vec3(0.0040, 0.0033, 0.0027), smoothstep(14.0, 42.0, vDeep));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
// id: the scan, or null for a plain painted surface
export function surface(id, paint, { relief = 1, sky = 0.42, flat = false, mirror = null } = {}) {
  const defines = {}
  if (id) { defines.RELIEF = 1; if (id !== 'plastered_wall_04') defines.COLOUR = 1 }
  if (flat) defines.FLAT = 1
  if (mirror) defines.MIRROR = 1
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, defines,
    uniforms: { ...lampLight, ...mirror, uPaint: { value: new THREE.Color(paint) }, uRelief: { value: relief }, uSky: { value: sky },
      tC: { value: defines.COLOUR ? map(id, 'c', true) : null }, tN: { value: id ? map(id, 'n') : null }, tR: { value: id ? map(id, 'r') : null } },
  })
}
// store the lamp of a piece of wall in its geometry. Without a lamp it only gets the light of the room
export function lampOf(geo, lamp, aim) {
  const n = geo.attributes.position.count, a = new Float32Array(n * 4), b = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { if (lamp) { a.set([lamp.x, lamp.y, lamp.z, 1], i * 4); b.set([aim.x, aim.y, aim.z], i * 3) } else { a.set([0, 3, 999, 0], i * 4) } }
  geo.setAttribute('lamp', new THREE.BufferAttribute(a, 4)); geo.setAttribute('aim', new THREE.BufferAttribute(b, 3))
  return geo
}

// one texture tile covers `size` metres, whatever the size of the wall
export function tile(geo, w, h, size, from = 0) { // from: where this piece starts along the wall, so the pieces join
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w + from) / size, uv.getY(i) * h / size)
  return geo
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }

export function softShadow() { // the shadow a frame throws on the wall below it
  const [c, g] = canvas(256, 256)
  g.filter = 'blur(16px)'; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(44, 44, 168, 168)
  return new THREE.CanvasTexture(c)
}

const FONT = '"Plus Jakarta Sans", Inter, system-ui, sans-serif'
// lines: [{ text, size, weight, colour, gap, max }]
export function print(lines, { w = 1024, h = 256, back = null, align = 'center', pad = 60, top = 0 } = {}) {
  const [c, g] = canvas(w, h)
  if (back) { g.fillStyle = back; g.fillRect(0, 0, w, h) }
  g.textAlign = align
  const x = align === 'center' ? w / 2 : pad
  let y = top
  for (const l of lines) {
    g.font = `${l.weight || 600} ${l.size}px ${FONT}`
    let size = l.size
    if (l.max === 1) while (g.measureText(l.text).width > w - pad * 2 && size > 20) { size -= 2; g.font = `${l.weight || 600} ${size}px ${FONT}` }
    const rows = []
    let row = ''
    for (const word of String(l.text).split(' ')) {
      if (row && g.measureText(`${row} ${word}`).width > w - pad * 2) { rows.push(row); row = word } else row = row ? `${row} ${word}` : word
    }
    rows.push(row)
    g.fillStyle = l.colour || '#f3e3c2'
    y += l.gap || 0
    for (const t of rows.slice(0, l.max || 6)) { y += l.size * 1.28; if (y < h - 8) g.fillText(t, x, y) }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// The inside of a rock shelter: a wall that swells and sinks. It never comes further out than its own plane.
export function rockPlane(w, h, seed, depth, from = 0) {
  const geo = new THREE.PlaneGeometry(w, h, Math.round(w * 2.4), Math.round(h * 2.4)), p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + w / 2 + from, y = p.getY(i)
    const n = Math.sin(x * 0.9 + seed) * Math.cos(y * 1.3 + seed * 2) * 0.5 + Math.sin(x * 2.3 + y * 1.7 + seed) * 0.28 + Math.sin(x * 5.1 - y * 4.3 + seed * 3) * 0.14
    p.setZ(i, (n - 0.92) * depth)
  }
  geo.computeVertexNormals()
  return geo
}
