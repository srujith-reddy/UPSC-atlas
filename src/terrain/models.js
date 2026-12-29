import * as THREE from 'three'

// What stands on the land where a place is: a forest for a park, a stupa for a World Heritage Site, Nanda Devi for a peak.
// Each is a detailed 3D model, rendered from 12 sides in soft daylight (scripts/terrain-models), so it turns with the
// view yet costs no more than a small picture. It keeps the same size on screen. Files are fetched when a layer first needs them.
const SIDES = 12
const KIND = {
  peaks: 'peaks', passes: 'passes', ranges: 'ranges', hills: 'hills', otherhills: 'hills', plateaus: 'mesa', plains: 'plain', deserts: 'dunes', coasts: 'coast', glaciers: 'ice', volcanoes: 'volcano', gorges: 'gorge',
  np: 'park', br: 'park', mangroves: 'mangrove', tr: 'tiger', species: 'tiger', er: 'elephant', 'pa-new': 'deer', ramsar: 'reeds', lakes: 'boat', dams: 'dam', hydro: 'dam', waterfalls: 'falls', confluences: 'confluence',
  nuclear: 'nuclear', thermal: 'thermal', solar: 'solar', wind: 'wind', 'oil-gas': 'derrick', spr: 'derrick', coalfields: 'coal', ores: 'iron', 'crit-min': 'crystal', 'minerals-other': 'crystal', soils: 'soil',
  'crops-food': 'wheat', 'crops-cash': 'cane', 'crops-plantation': 'palms', 'ports-major': 'crane', 'ports-minor': 'ship', whs: 'stupa', 'whs-parts': 'stupa', 'h-ashoka': 'pillar', 'h-mahajanapadas': 'fort', 'h-kingdoms': 'fort', 'h-factories': 'tallship',
  'dance-classical': 'ghungroo', 'dance-folk': 'dhol', theatre: 'puppet', paintings: 'easel', martial: 'shield',
}
// a World Heritage Site by what it is: a fort, a forest, a tomb or grand building, a stupa, or else a temple
const site = (n) => (/fort|Rajasthan|Maratha|Champaner|garh|Ranth|Gagron|Amber|Jaisalmer|Salher|Shivneri|Lohagad|Khanderi|Raigad|Rajgad|Pratapgad|durg|Panhala|Gingee|Jaipur City/i.test(n) && !/Kudremukh/.test(n) ? 'fort'
  : /national park|\bNP\b|sanctuary|western ghats|valley of flowers|Agasthya|Periyar|Anamalai|Nilgiri$|Talacau|Kudremukh|Sahyadri/i.test(n) ? 'park'
    : /Sanchi|Bodh Gaya|Sarnath|Nalanda|Moidam/i.test(n) ? 'stupa'
      : /Taj|Tomb|Fatehpur|Qutb|Mumbai|Goa|Terminus|Corbusier|Ahmadabad|Santiniketan|Jantar|Railway/i.test(n) ? 'tomb' : 'temple')
// a protected animal by its nearest model; one with no likeness stands as the forest it lives in
const animal = (n) => (/\btiger/i.test(n) ? 'tiger' : /elephant/i.test(n) ? 'elephant' : /deer|hangul|sangai|barasingha|tahr|buck|antelope|chiru|markhor|gazelle|chinkara|serow|goral|musk/i.test(n) ? 'deer' : /dolphin|gharial|crocodile|turtle|dugong|mugger|terrapin/i.test(n) ? 'reeds' : 'park')
const FLAT = new Set(['shield', 'easel', 'puppet', 'pin']) // these keep facing the viewer
const kindOf = (m) => (m.layer === 'ores' && /copper/i.test(`${m.name} ${m.props?.mineral || ''}`) ? 'copper' : /^whs/.test(m.layer) ? site(m.name) : m.layer === 'species' ? animal(m.name) : KIND[m.layer] || 'pin')
// where the foot of each model is in its picture, and how high its top stands (parts of the picture's height)
const FOOT = /* models */{ boat: [0.328, 0.787], cane: [0.267, 0.863], coal: [0.299, 0.831], coast: [0.243, 0.887], confluence: [0.343, 0.762], copper: [0.292, 0.838], crane: [0.167, 0.963], crystal: [0.142, 0.988], dam: [0.218, 0.912], deer: [0.142, 0.981], derrick: [0.142, 0.988], dhol: [0.199, 0.931], dunes: [0.346, 0.756], easel: [0.142, 0.988], elephant: [0.167, 0.969], falls: [0.199, 0.931], fort: [0.142, 0.988], ghungroo: [0.211, 0.919], gorge: [0.199, 0.931], hills: [0.305, 0.825], ice: [0.142, 0.988], iron: [0.292, 0.838], mangrove: [0.142, 0.988], mesa: [0.286, 0.844], nuclear: [0.142, 0.988], palms: [0.142, 0.988], park: [0.142, 0.988], passes: [0.299, 0.831], peaks: [0.155, 0.975], pillar: [0.142, 0.988], pin: [0.142, 0.988], plain: [0.356, 0.731], puppet: [0.142, 0.988], ranges: [0.199, 0.931], reeds: [0.193, 0.938], shield: [0.218, 0.912], ship: [0.312, 0.812], soil: [0.331, 0.756], solar: [0.335, 0.775], stupa: [0.205, 0.925], tallship: [0.142, 0.988], temple: [0.142, 0.988], thermal: [0.142, 0.988], tiger: [0.18, 0.95], tomb: [0.23, 0.894], volcano: [0.155, 0.975], wheat: [0.161, 0.944], wind: [0.142, 0.988] }
export const topOf = (m) => { const [foot, top] = FOOT[kindOf(m)] || [0.1, 0.9]; return Math.max(0.2, top - foot) }

const VERT = /* glsl */`
attribute vec4 aAt; attribute float aSide; // x, y, z; size in pixels. The side it shows, and 100 more when it steps back
uniform vec2 uView; uniform float uFoot; varying vec2 vUv; varying float vDim;
void main(){
  vDim = step(50., aSide);
  vUv = vec2((uv.x+mod(aSide, 100.))/${SIDES}., uv.y);
  vec4 p = projectionMatrix*viewMatrix*vec4(aAt.xyz, 1.);
  p.xy += (uv-vec2(.5, uFoot))*aAt.w*2./uView*p.w;
  gl_Position = p;
}`
const FRAG = /* glsl */`
uniform sampler2D uImg; varying vec2 vUv; varying float vDim;
void main(){
  vec4 c = texture2D(uImg, vUv);
  if (c.a < .06) discard;
  gl_FragColor = vec4(c.rgb/max(c.a, .001)*(1.-.55*vDim), c.a*(1.-.35*vDim));
  #include <colorspace_fragment>
}`

const DOT_VERT = /* glsl */`
attribute vec4 aAt, aColour; uniform vec2 uView; varying vec2 vUv; varying vec4 vC; varying float vPx;
void main(){ vUv = uv*2.-1.; vC = aColour; vPx = aAt.w; vec4 p = projectionMatrix*viewMatrix*vec4(aAt.xyz, 1.); p.xy += (uv-.5)*aAt.w*2./uView*p.w; gl_Position = p; }`
const DOT_FRAG = /* glsl */`
varying vec2 vUv; varying vec4 vC; varying float vPx;
void main(){
  float r = length(vUv)*vPx*.5, R = vPx*.5-1., a = 1.-smoothstep(R-.6, R+.6, r);
  if (a < .02) discard;
  gl_FragColor = vec4(mix(vC.rgb, vec3(.004,.008,.018), smoothstep(R-2.4, R-1.4, r)), a*vC.a);
  #include <colorspace_fragment>
}`

export function makeModels(most, onReady) {
  const scene = new THREE.Scene(), sets = new Map(), view = new THREE.Vector2(1, 1), at = new THREE.Vector3(), ahead = new THREE.Vector3()
  const square = new THREE.PlaneGeometry(1, 1)
  const setOf = (kind) => {
    if (sets.has(kind)) return sets.get(kind)
    const g = new THREE.InstancedBufferGeometry()
    g.index = square.index; g.attributes.position = square.attributes.position; g.attributes.uv = square.attributes.uv
    const place = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4), side = new THREE.InstancedBufferAttribute(new Float32Array(most), 1)
    place.setUsage(THREE.DynamicDrawUsage); side.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aAt', place); g.setAttribute('aSide', side); g.instanceCount = 0
    const img = new THREE.TextureLoader().load(`/data/terrain/models/${kind}.webp`, () => { mesh.visible = true; onReady?.() })
    img.colorSpace = THREE.SRGBColorSpace; img.premultiplyAlpha = true; img.anisotropy = 2
    const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, uniforms: { uImg: { value: img }, uView: { value: view }, uFoot: { value: (FOOT[kind] || [0.1])[0] } } }))
    mesh.frustumCulled = false; mesh.visible = false
    scene.add(mesh)
    const set = { mesh, g, place, side, list: [] }
    sets.set(kind, set)
    return set
  }
  // with a layer's icons off, a small dot in its colour still marks every place
  const dots = new THREE.InstancedBufferGeometry(), dotAt = new THREE.InstancedBufferAttribute(new Float32Array(most * 8), 4), dotColour = new THREE.InstancedBufferAttribute(new Float32Array(most * 8), 4), tint = new THREE.Color()
  dots.index = square.index; dots.attributes.position = square.attributes.position; dots.attributes.uv = square.attributes.uv
  dotAt.setUsage(THREE.DynamicDrawUsage); dotColour.setUsage(THREE.DynamicDrawUsage)
  dots.setAttribute('aAt', dotAt); dots.setAttribute('aColour', dotColour); dots.instanceCount = 0
  const dotMesh = new THREE.Mesh(dots, new THREE.ShaderMaterial({ vertexShader: DOT_VERT, fragmentShader: DOT_FRAG, transparent: true, uniforms: { uView: { value: view } } }))
  dotMesh.frustumCulled = false
  scene.add(dotMesh)
  return {
    // stands a model at every place in view; drawn over the land, since places behind a mountain are already left out
    draw(renderer, camera, list, chosen, px, width, height, rest, small) { // rest: places without room for their name, drawn smaller
      for (const s of sets.values()) s.list.length = 0
      view.set(width, height)
      camera.getWorldDirection(ahead)
      const put = (m, size) => {
        const deep = at.set(m.x, m.y, m.z).sub(camera.position).dot(ahead)
        if (deep <= 0) return
        const s = setOf(kindOf(m))
        if (s.list.length < most) s.list.push([deep, m, m.key === chosen ? size * 1.5 : size])
      }
      for (const m of rest) if (!m.bare) put(m, small)
      let n = 0
      for (const m of [...rest, ...list]) if (m.bare && !m.area && n < most * 2) {
        dotAt.setXYZW(n, m.x, m.y, m.z, m.key === chosen ? 20 : 13)
        tint.set(m.color); dotColour.setXYZW(n++, tint.r, tint.g, tint.b, m.out ? 0.35 : 1)
      }
      dots.instanceCount = n; dotMesh.visible = n > 0
      dotAt.needsUpdate = dotColour.needsUpdate = true
      for (const m of list) if (!m.area && !m.bare) put(m, px)
      const side = ((Math.round((camera.rotation.y / (Math.PI * 2)) * SIDES) % SIDES) + SIDES) % SIDES
      for (const [kind, s] of sets) {
        s.list.sort((a, b) => b[0] - a[0]) // the nearest last, on top
        s.list.forEach(([, m, size], i) => { s.place.setXYZW(i, m.x, m.y, m.z, size); s.side.setX(i, (FLAT.has(kind) ? 0 : side) + (m.out ? 100 : 0)) })
        s.g.instanceCount = s.list.length
        s.place.needsUpdate = s.side.needsUpdate = true
      }
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(scene, camera)
      renderer.autoClear = true
    },
    dispose() { for (const s of sets.values()) { s.g.dispose(); s.mesh.material.uniforms.uImg.value.dispose(); s.mesh.material.dispose() } dots.dispose(); dotMesh.material.dispose(); square.dispose() },
  }
}
