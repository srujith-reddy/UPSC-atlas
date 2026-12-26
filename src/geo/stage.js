import * as THREE from 'three'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'

// The 3D stage every geography world stands on: renderer, sky, sun, a camera that flies from step to step and that the
// student can turn and zoom, labels pinned to places in the scene, and a watch on speed that lowers the sharpness on slow devices.
// A world is made by build(kit) and returns { state: names of its moving values, frame(values, time, dt, camera), shadow(values) }.

const V = (a) => new THREE.Vector3(...a)
const COMMON = '/geo/common/'

export const NOISE_GLSL = /* glsl */`
uniform sampler2D uNoise; uniform float uTime;
vec3 heat(float t){ // cool crust → red → orange → yellow white
  t = clamp(t, 0., 1.);
  vec3 c = mix(vec3(.035,.008,.004), vec3(.52,.022,.002), smoothstep(.14,.44,t));
  c = mix(c, vec3(1.75,.23,.012), smoothstep(.40,.68,t)); return mix(c, vec3(4.,1.75,.28), smoothstep(.70,1.05,t));
}
float melt(vec2 p, vec2 v, float crust){ // two copies of the noise slide along v and take turns, so the flow never stretches
  float a = fract(uTime*.09), b = fract(uTime*.09+.5), k = abs(1.-2.*a);
  vec2 w = (texture2D(uNoise, p*.37+uTime*.004).rg-.5)*.16;
  vec3 n = mix(texture2D(uNoise, p+w-v*a).rgb, texture2D(uNoise, p+w-v*b+.31).rgb, k);
  vec3 m = texture2D(uNoise, p*2.6-w*2.-v*2.6*(k<.5?a:b)).rgb;
  float edge = 1.-smoothstep(.0,.34,n.g);
  return mix(.56+(n.r-.5)*1.05+(m.b-.5)*.35-(1.-smoothstep(.0,.2,n.g))*.0+smoothstep(.5,.0,n.g)*.16, .16+edge*.72+(n.r-.5)*.5+(m.r-.5)*.25, crust);
}`

export async function mountStage(canvas, build, { onProgress, onReady, onLabels, onTap, onPress, onEnd, layers = [], opening, movable = false } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 560
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  let sharp = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.5), rough = 0
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = .95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  // loading, with progress
  let asked = 0, done = 0
  const step = (p) => { asked++; return p.then((v) => { onProgress?.(++done / asked); return v }) }
  // a file that did not arrive is asked for again before we give up
  const patient = (get, left = 2) => get().catch((e) => { if (!left) throw e; return new Promise((r) => setTimeout(r, left > 1 ? 600 : 1800)).then(() => patient(get, left - 1)) })
  const texture = (src, { color = false, repeat = false } = {}) => step(patient(() => new Promise((ok, no) => new THREE.TextureLoader().load(src, (t) => {
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.anisotropy = Math.min(small ? 4 : 8, renderer.capabilities.getMaxAnisotropy())
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
    ok(t)
  }, undefined, no))))
  const binary = (src) => step(patient(() => fetch(src).then((r) => { if (!r.ok) throw new Error(src); return r.arrayBuffer() })))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.25, 400)
  const uniforms = { uTime: { value: 0 }, uNoise: { value: null }, uDark: { value: 0 } }
  const kit = { THREE, scene, camera, renderer, texture, binary, uniforms, small, calm, opening }

  const [noise, smoke, grain, hdr] = await Promise.all([
    texture(COMMON + 'noise.webp', { repeat: true }), texture(COMMON + 'smoke.webp'), texture(COMMON + 'detail.webp', { repeat: true }),
    step(patient(() => new RGBELoader().loadAsync(COMMON + 'sky.hdr'))),
  ])
  uniforms.uNoise.value = noise; uniforms.uGrain = { value: grain }
  kit.smoke = smoke
  hdr.mapping = THREE.EquirectangularReflectionMapping
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromEquirectangular(hdr)
  scene.environment = env.texture
  hdr.dispose(); pmrem.dispose()

  const sunDir = V([0.13, 0.5, 0.86]).normalize()
  const sun = new THREE.DirectionalLight(0xffe2b8, 4.4)
  sun.position.copy(sunDir).multiplyScalar(40)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -13, near: 5, far: 75 })
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3
  scene.add(sun)
  // a cool light from behind the viewer, so that the side away from the sun never goes black
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0)
  scene.add(fill, fill.target)
  kit.sun = sun; kit.sunDir = sunDir

  // the sky: deep blue above, bright near the horizon, high thin clouds; it turns to dark embers when we go underground
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { ...uniforms, uSun: { value: sunDir }, uPop: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`
      varying vec3 vD; uniform sampler2D uNoise; uniform float uTime, uDark, uPop; uniform vec3 uSun;
      vec2 fold(vec2 p){ return abs(fract(p*.5+.25)*2.-1.); } // the picture does not join at its edges, so it is mirrored there
      void main(){
        vec3 d = normalize(vD); float h = d.y;
        vec3 c = mix(vec3(.24,.52,.84), vec3(.026,.17,.55), smoothstep(-.12,.17,h)); c = mix(c, vec3(.004,.035,.22), smoothstep(.12,.6,h));
        c = mix(c, vec3(.045,.25,.62), smoothstep(-.12,-.45,h)); c = mix(c, vec3(.012,.10,.38), smoothstep(-.35,-.95,h));
        vec2 p = d.xz/(abs(h)+.16); float t = uTime*.0012;
        float a = texture2D(uNoise, fold(p*.055+t)).r*.62 + texture2D(uNoise, fold(p*.17-t)).r*.28 + texture2D(uNoise, fold(p*.45)).b*.14;
        float k = smoothstep(.53,.78,a)*smoothstep(.02,.2,abs(h)); float b = texture2D(uNoise, fold(p*.055+t+vec2(.012,.02))).r;
        c = mix(c, mix(vec3(.55,.70,.88), vec3(.98), smoothstep(.72,.42,b)), k*(h>0.?.72:.9));
        if (uPop > .5) { // a vivid sky all round; the scene brings its own clouds
          c = mix(vec3(.38,.62,.86), vec3(.045,.24,.66), smoothstep(-.02,.20,h)); c = mix(c, vec3(.006,.055,.32), smoothstep(.16,.65,h)); c = mix(c, vec3(.075,.28,.64), smoothstep(-.0,-.22,h)); c = mix(c, vec3(.012,.085,.32), smoothstep(-.20,-.62,h));
        }
        c += vec3(1.,.86,.62)*pow(max(dot(d,uSun),0.),40.)*.5;
        vec3 n = mix(vec3(.105,.045,.05), vec3(.014,.017,.036), smoothstep(-.5,.45,h)); n += vec3(.30,.07,.02)*pow(max(-h,0.),1.6)*.7;
        gl_FragColor = vec4(mix(c, n, uDark), 1.);
        #include <colorspace_fragment>
      }`,
  }))
  sky.renderOrder = -10
  scene.add(sky)
  kit.sky = sky; kit.fill = fill

  const world = await build(kit)

  // ---- moving between steps
  const now = {}, aim = {}
  let view = null, from = null, fly = 1
  const user = { turn: 0, tilt: 0, zoom: 1, zoomTo: 1, vTurn: 0, pan: new THREE.Vector3(), panTo: new THREE.Vector3() }
  const level = () => { Object.assign(user, { turn: 0, tilt: 0, zoom: 1, zoomTo: 1, vTurn: 0 }); user.pan.set(0, 0, 0); user.panTo.set(0, 0, 0) }
  const cam = { at: new THREE.Vector3(), turn: 0, tilt: 0.3, far: 40 }
  // from one scene to another: the last picture stays for a moment and melts into the new one
  const melt = (joined) => {
    const old = canvas.parentElement.querySelector('.geo-fade'), c = old || document.createElement('canvas'); c.className = 'geo-fade'; c.width = canvas.width; c.height = canvas.height
    renderer.render(scene, camera); c.getContext('2d').drawImage(canvas, 0, 0); c.style.transition = 'none'; c.style.opacity = 1; c.style.transform = c.style.filter = 'none'; if (!old) canvas.after(c)
    c.offsetWidth; c.style.transition = ''; setTimeout(() => { c.style.opacity = 0; if (!joined && !calm) { c.style.transform = 'scale(1.16)'; c.style.filter = 'blur(14px)' } }, 60)
  }
  const goTo = (s, jump) => {
    for (const k of world.state) { aim[k] = s[k] ?? 0; if (jump || !(k in now)) now[k] = aim[k] }
    const away = view && !jump && view.at.distanceTo(V(s.at)) > 150; if (away && movable) melt(s.joined) // before the world changes, so that the last picture is still the old one
    world.onStep?.(s, jump)
    if (s.track) now[s.track] = s.start ?? 0 // a step that shows something forming starts from nothing
    aim.dark = s.dark ?? 0; if (jump || !('dark' in now)) now.dark = aim.dark
    fly = 1
    if (view && !jump) { // fly from where the student has turned to, the short way round
      const t = cam.turn + user.turn, gap = (s.turn - t + Math.PI) % (2 * Math.PI)
      from = { at: cam.at.clone().add(user.pan), turn: s.turn - ((gap + 2 * Math.PI) % (2 * Math.PI) - Math.PI), tilt: cam.tilt + user.tilt, far: cam.far * user.zoom }
    } else from = null
    if (away && movable) from = s.joined ? null : { at: V(s.at), turn: 0, tilt: 0, far: 0 }
    if (from && away && !movable) from = { at: V(s.at), turn: s.turn - .3, tilt: s.tilt + .08, far: s.far * 1.3 } // another scene, far away: cut to it and glide in
    view = { at: V(s.at), turn: s.turn, tilt: s.tilt, far: s.far, tall: s.tall ?? 1, round: s.beside }
    fly = from ? 0 : 1
    level(); shown = s; part = -1; link = -1; pace = 0; halt = false; viewTo = s.chain ? aimAt(0) : null; for (const n in drift) drift[n] = 0; if (viewTo && (jump || from && away && movable)) Object.assign(view, { ...viewTo, at: viewTo.at.clone() }); if (from && away && movable) from = { at: view.at.clone(), turn: view.turn - .10, tilt: view.tilt + .03, far: view.far * 1.16 } // behind the fading picture the new scene is already gliding in
    marks = s.marks || []
    markAge = 0
    onLabels?.(marks)
  }
  const root = canvas.closest('.geo-stage') || canvas.parentElement
  let marks = [], markAge = 0, shown = null, part = -1, pace = 0, halt = false, link = -1, viewTo = null, sayX = null, sayY = 0
  // a chain of events, [when, name, sentence, place, camera]: the scene never stops; it slows down so that every sentence can be read before the next event
  // in a film the story leads the eye. When the student looks somewhere else, the story waits; a moment after the last touch the view glides back to what is being told, and the story goes on. While it is paused, and at its end, the view stays where the student put it
  let looked = -1e9, led = 1
  const away = () => Math.abs(user.turn) + Math.abs(user.tilt) + Math.abs(user.zoomTo - 1) + user.panTo.length() / (cam.far || 1) > .012, touch = () => { looked = performance.now(); led = 0; const n = Math.round(user.turn / 6.28319) * 6.28319; user.turn -= n }
  const told = () => shown?.chain && shown.track && now[shown.track] < aim[shown.track] - .0005
  const lead = (dt) => { if (!movable || !told() || halt || touches.size || performance.now() - looked < 2600) return; if (!away()) { if (led < 1) { user.turn = user.tilt = user.vTurn = 0; user.zoomTo = 1; user.panTo.set(0, 0, 0); led = 1 } return } led = Math.min(.99, led + dt / 1.1); const k = Math.exp(-dt * 3.2 * led * led); user.turn *= k; user.tilt *= k; user.zoomTo = 1 + (user.zoomTo - 1) * k; user.panTo.multiplyScalar(k) }
  const wait = (c) => 1.9 + c[2].replace(/\*/g, '').length * .052
  const drift = { x: 0, y: 0, z: 0, turn: 0, tilt: 0, far: 0 } // how fast the camera of a film moves now
  const aimAt = (i) => { if (shown.path) { const c = shown.path(now[shown.track]); return { ...c, at: V(c.at) } }  const c = shown.chain[i][4] || {}, o = { ...shown, ...c }; return { at: V(shown.at).add(V([c.x ?? 0, c.y ?? 0, c.z ?? 0])), turn: o.turn, tilt: o.tilt, far: o.far } }
  const beat = () => { let on = 0; shown.chain.forEach((c, i) => { if (now[shown.track] >= c[0] - 1e-6) on = i }); return on }
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2

  // ---- drag to turn; wheel, two fingers, a double click or the buttons to zoom, always towards the spot under the pointer
  const near = 0.13, touches = new Map(), ray = new THREE.Vector3(), spot = new THREE.Vector3()
  let pinch = 0, rolled = 0, closed = 0
  const reach = (x, y) => { // the first solid thing under a point of the canvas
    ray.set((x / W) * 2 - 1, 1 - (y / H) * 2, .5).unproject(camera).sub(camera.position).normalize()
    for (let t = 1; t < 90; t += .15) { spot.copy(camera.position).addScaledVector(ray, t); if (world.solid?.(spot.x, spot.y, spot.z, now)) return spot }
    return null
  }
  const zoom = (k, x, y) => {
    touch()
    const old = user.zoomTo, z = user.zoomTo = Math.min(1.35, Math.max(world.nearest?.() ?? near, old * k)), q = z / old
    if (z >= 1) { if (!movable || (k > 1 && old < 1)) user.panTo.set(0, 0, 0) }
    else if (q > 1) user.panTo.multiplyScalar(Math.max(0, (1 - z) / (1 - old)))
    else if (x != null && !world.eye?.() && reach(x, y)) user.panTo.add(cam.at).sub(spot).multiplyScalar(q).add(spot).sub(cam.at)
  }
  const inBox = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  // slide the whole scene: right button, Shift, two fingers, or the hand button. What is under the pointer stays under it
  let grab = false, slide = false, mid = null
  const side = new THREE.Vector3(), rise = new THREE.Vector3()
  const pan = (dx, dy) => {
    if (world.eye?.()) return
    touch()
    const k = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(focus) / H
    side.setFromMatrixColumn(camera.matrixWorld, 0); rise.setFromMatrixColumn(camera.matrixWorld, 1)
    user.panTo.addScaledVector(side, -dx * k).addScaledVector(rise, dy * k).clampLength(0, cam.far * .6); user.pan.copy(user.panTo)
  }
  const menu = (e) => { if (movable) e.preventDefault() }
  let press = null
  const down = (e) => { press = touches.size ? null : [e.clientX, e.clientY, performance.now()]; slide = movable && !world.eye?.() && (grab || e.button === 1 || e.button === 2 || e.shiftKey); mid = null; if (slide && e.button === 1) e.preventDefault(); touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 1) canvas.setPointerCapture(e.pointerId); pinch = 0 }
  const move = (e) => {
    const p = touches.get(e.pointerId); if (!p) return
    const dx = e.clientX - p[0], dy = e.clientY - p[1]
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1])
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      if (pinch) zoom(pinch / d, ...inBox({ clientX: m[0], clientY: m[1] }))
      if (mid && movable) pan(m[0] - mid[0], m[1] - mid[1])
      pinch = d; mid = m
    } else if (slide) pan(dx, dy)
    else { touch(); const k = .35 + .65 * Math.min(1, user.zoom), way = world.eye?.() ? -.55 : 1; user.vTurn = -dx * .0052 * k * way; user.turn += user.vTurn; user.tilt += dy * .004 * k * way }
  }
  const up = (e) => { if (onPress && press && e.type === 'pointerup' && e.button === 0 && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 6 && performance.now() - press[2] < 400) onPress(); if (world.tap && press && e.type === 'pointerup' && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 6 && performance.now() - press[2] < 500) { const s = reach(...inBox(e)), card = s && world.tap(s); if (card) onTap?.(card) } press = null; touches.delete(e.pointerId); pinch = 0; mid = null }
  const twice = (e) => zoom(.5, ...inBox(e))
  // the wheel goes into the scene and back out; once it is fully out, it scrolls the page as usual
  const wheel = (e) => {
    const t = performance.now(), d = e.deltaY * (e.deltaMode ? 30 : 1), top = canvas.getBoundingClientRect().top > -4
    const mine = e.ctrlKey || e.metaKey || (top && (d < 0 ? t - rolled > 250 : user.zoomTo < .995 || t - closed < 350))
    if (!mine) { rolled = t; return }
    e.preventDefault()
    if (d > 0) closed = t
    const k = Math.exp(Math.max(-120, Math.min(120, d)) * (e.ctrlKey ? .006 : .0022))
    zoom(!e.ctrlKey && d > 0 ? Math.min(k, 1 / user.zoomTo) : k, ...inBox(e))
  }
  const hold = (e) => { if (e.cancelable && (e.touches.length > 1 || user.zoomTo < .95)) e.preventDefault() } // keep the page still while zooming with fingers
  const ears = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['dblclick', twice], ['wheel', wheel], ['touchmove', hold], ['contextmenu', menu]]
  for (const [k, f] of ears) canvas.addEventListener(k, f, { passive: false })
  const letGo = (e) => { if (movable && touches.has(e.pointerId)) { press = null; up(e) } } // the finger or mouse was lifted over a button or outside the picture
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo)

  // ---- size: `shift` moves the scene aside to leave room for the words
  let W = 0, H = 0, shift = [0, 0]
  const size = () => {
    const r = canvas.parentElement.getBoundingClientRect()
    if (!r.width || !r.height) return
    W = r.width; H = r.height
    renderer.setPixelRatio(sharp); renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.setViewOffset(W, H, -shift[0] * W, -shift[1] * H, W, H)
    camera.updateProjectionMatrix()
  }
  const watch = new ResizeObserver(size)
  watch.observe(canvas.parentElement)

  const focus = new THREE.Vector3()
  let tall = 1
  // how much farther away the camera must stand so that the scene fits into the picture: a globe needs a square, a block is twice as wide as high
  const fit = (s) => (s.round ? Math.max(1, 1.12 * H / W) : Math.max(.96, 1.62 * H / W))
  kit.fit = fit; kit.focus = focus
  const place = (dt) => {
    if (fly < 1) fly = Math.min(1, fly + dt / 2.1)
    if (viewTo) { // the camera follows the story like something heavy: it starts softly and stops softly
      if (shown.path) viewTo = aimAt(0)
      const w = shown.path ? 7 : 1.75, pull = (o, n, to) => { const m = Math.exp(-w * dt), d = o[n] - to, v = (drift[n] + w * d) * dt; drift[n] = (drift[n] - w * v) * m; o[n] = to + (d + v) * m }
      for (const n of ['x', 'y', 'z']) pull(view.at, n, viewTo.at[n]); for (const n of ['turn', 'tilt', 'far']) pull(view, n, viewTo[n])
    }
    lead(dt)
    const wide = (world.fov?.() ?? 30) * (world.eye?.() ? cam.far : 1) * (world.eye?.() ? Math.max(.3, Math.min(1.15, user.zoom)) : 1); if (camera.fov !== wide) { camera.fov = wide; camera.updateProjectionMatrix() } // a landscape is seen through a wider lens
    const t = ease(fly), a = from || view
    cam.at.lerpVectors(a.at, view.at, t)
    cam.turn = a.turn + (view.turn - a.turn) * t; cam.tilt = a.tilt + (view.tilt - a.tilt) * t; cam.far = a.far + (view.far - a.far) * t
    if (!touches.size) { user.turn += user.vTurn; user.vTurn *= Math.exp(-dt * 5) }
    user.tilt = world.eye?.() ? Math.max(-1.1 - cam.tilt, Math.min(.9 - cam.tilt, user.tilt)) : Math.max((world.low?.() ?? -.02) - cam.tilt, Math.min(1.3 - cam.tilt, user.tilt))
    if (world.eye?.()) { const most = world.roam?.() ?? 1e3; if (Math.abs(user.turn) > most) { user.turn = Math.sign(user.turn) * most; user.vTurn = 0 } }
    const eye = world.eye?.() // we stand in the scene and look around, instead of going round it
    const quick = 1 - Math.exp(-dt * 9)
    user.zoom += (user.zoomTo - user.zoom) * quick; user.pan.lerp(user.panTo, quick); focus.copy(cam.at).add(user.pan)
    const sway = calm || viewTo ? 0 : Math.sin(uniforms.uTime.value * .13) * .035 * Math.min(1, user.zoom)
    const turn = cam.turn + user.turn + sway, tilt = cam.tilt + user.tilt
    tall += (view.tall - tall) * (first ? 1 : 1 - Math.exp(-dt * 2)) // on a phone some steps are seen from farther away
    const usable = (W * (1 - 2 * Math.abs(shift[0]))) / H
    let far = cam.far * user.zoom * (movable ? fit(view) : (shift[1] < -.1) ? 1.02 * tall * H / W : Math.max(.8, 1.78 / usable))
    ray.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt))
    if (eye) { camera.position.copy(cam.at); camera.lookAt(q.copy(cam.at).sub(ray)); return }
    for (let i = 0; i < 60; i++, far += .25) { camera.position.copy(focus).addScaledVector(ray, far); const c = camera.position; if (!world.solid?.(c.x, c.y - .35, c.z, now)) break } // never inside the rock
    camera.lookAt(focus)
    const back = Math.min(1, Math.max(0, .55 - (ray.x * sunDir.x + ray.z * sunDir.z)))
    if (!world.ownLight) fill.position.copy(ray).setY(ray.y + .5).multiplyScalar(30)
    if (!world.ownLight) fill.intensity = ((world.fill ?? .25) + 1.75 * back) * (1 - .6 * now.dark)
  }

  // ---- the loop; it rests when the stage is out of sight
  let raf = 0, last = 0, seen = true, slow = 0, frames = 0, first = true, settle = 0
  const p = new THREE.Vector3(), q = new THREE.Vector3()
  // is the place of a label really in view, or is there rock in front of it?
  const blocked = (at) => {
    p.set(...at); q.copy(camera.position).sub(p); const far = q.length(); q.divideScalar(far)
    for (let t = .3; t < Math.min(far, 34); t += .16) if (world.solid?.(p.x + q.x * t, p.y + q.y * t, p.z + q.z * t, now)) return true
    return false
  }
  // the words stand beside the picture; in the picture a ring marks the thing they speak of, with its name next to it
  let sayBox = null, tagAt = null, tagBad = 0, tagText = ''
  const find = (id) => root.querySelector(id)
  const subject = (i) => { const t = [shown.chain[i][3]].flat()[0]; return typeof t === 'string' ? marks.find((m) => m.text === t) : t }
  const say = (dt) => {
    const holder = find('.geo-say'); if (!holder && !layers.length && !onEnd) return
    const on = beat(), fresh = on !== link, c = shown.chain, to = c[on + 1]?.[0], m = subject(on), all = root.querySelectorAll('[data-link]'); if (all.length < c.length) return
    if (fresh) {
      link = on; viewTo = aimAt(on); tagAt = null
      all.forEach((el) => { const i = +el.dataset.link; el.classList.toggle('is-now', i === on); el.classList.toggle('is-past', i < on) })
      const li = find('.geo-plot .is-now'), words = li?.closest('.geo-words'); if (words && words.scrollHeight > words.clientHeight + 4 && getComputedStyle(words).overflowY !== 'visible') words.scrollTo({ top: Math.max(0, li.offsetTop - 70), behavior: on ? 'smooth' : 'instant' })
    }
    const p1 = (to ? Math.min(1, (now[shown.track] - c[on][0]) / (to - c[on][0])) : 1).toFixed(3); all.forEach((el) => { if (el.classList.contains('is-now')) el.style.setProperty('--p', p1) })
    const clock = find('.geo-clock'); if (clock && shown.clock) { const v = now[shown.track], k = clock.querySelector('input'); if (document.activeElement !== k || !halt) k.value = v; const t = shown.clock.say(v), b = clock.querySelector('b'); if (b.textContent !== t) b.textContent = t }
    const e = !told(); if (e !== ended) { ended = e; onEnd?.(e) } for (const f of drawn) f(dt, on, fresh); if (!holder) return
    const tag = holder.querySelector('.geo-tag'), text = m?.text ?? c[on][1]; if (tagText !== text || !tag.textContent) { tag.textContent = tagText = text; tag.classList.toggle('is-more', !!m?.more) }
    const at = m && (world.where?.(m) ?? m.at); sayBox = null
    let ok = !!at && markAge > .7 && fly > .8 && !blocked(at)
    if (ok) {
      p.set(...at).project(camera); const x = (p.x * .5 + .5) * W, y = (-p.y * .5 + .5) * H, w = tag.offsetWidth, h = tag.offsetHeight
      ok = p.z < 1 && x > 6 && x < W - 6 && y > 6 && y < H - 6
      const box = ([l, d]) => { const a = l ? x - 34 - w : x + 34, b = d ? y + 24 : y - 24 - h; return [a, b, a + w, b + h] }, free = ([a, b, e, d]) => a > 8 && e < W - (d > H - 230 || W < 700 ? 74 : 10) && b > 8 && d < H - 8
      const ways = [[0, 0], [1, 0], [0, 1], [1, 1]]; if (!tagAt) tagAt = ways.find((k) => free(box(k))) ?? ways[0]; else { tagBad = free(box(tagAt)) ? 0 : tagBad + dt; if (tagBad > .5) { tagAt = ways.find((k) => free(box(k))) ?? tagAt; tagBad = 0 } }
      const b = box(tagAt); const edge = (W < 700 ? b[1] < 235 : b[1] + h > H - 230) ? 64 : 6; b[0] = Math.max(6, Math.min(W - w - edge, b[0])); b[1] = Math.max(6, Math.min(H - h - 6, b[1])); sayBox = [b[0] - 6, b[1] - 6, b[0] + w + 6, b[1] + h + 6]
      const ax = tagAt[0] ? b[0] + w : b[0], ay = b[1] + h / 2, dx = x - ax, dy = y - ay, long = Math.hypot(dx, dy)
      tag.style.transform = `translate3d(${b[0].toFixed(1)}px, ${b[1].toFixed(1)}px, 0)`; holder.querySelector('.geo-say-ring').style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      holder.querySelector('.geo-say-line').style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0) rotate(${Math.atan2(dy, dx)}rad) scaleX(${Math.max(0, long - 9).toFixed(1)})`
    }
    holder.classList.toggle('is-tied', ok)
  }
  // what stands on the picture comes in layers that know nothing of each other (see cinema/). A layer gets these tools and is called in every picture: (dt, beat, fresh)
  let ended = null
  const drawn = layers.map((make) => make({
    find, size: () => [W, H], marks: () => marks, step: () => shown, touched: () => touches.size > 0,
    spot: (m) => { p.set(...(world.where?.(m) ?? m.at)).project(camera); const x = (p.x * .5 + .5) * W, y = (-p.y * .5 + .5) * H; return [x, y, p.z < 1 && x > 8 && x < W - 8 && y > 8 && y < H - 8] },
    speed: () => (fly > .85 ? Math.hypot(drift.x, drift.y, drift.z) / view.far + Math.abs(drift.turn) + Math.abs(drift.far) / view.far : 9),
  }))
  // beside the card only the names of the last two things stay, never the one the card speaks of
  const whisper = () => { const v = now[shown.track], me = subject(link); return new Set(marks.filter((m) => m !== me && (!m.when || (v >= m.when[0] && v < m.when[1]))).sort((a, b) => (b.when?.[0] ?? 0) - (a.when?.[0] ?? 0)).slice(0, W < 700 ? 1 : 2)) }
  const draw = (ms) => {
    raf = requestAnimationFrame(draw)
    const dt = Math.min(.05, (ms - last) / 1000 || .016), raw = ms - last
    last = ms
    if (!seen || !W || document.hidden) return
    uniforms.uTime.value += dt * (calm ? .35 : 1)
    for (const k in aim) {
      const rate = world.rates?.[k] ?? 1.7, d = aim[k] - now[k], even = k === shown?.track && world.even?.[k] // what this step shows forming moves at a steady pace; the rest just catches up
      if (even && shown.chain && fly > .55) {
        if (halt || movable && !calm && (touches.size || led < .6 && away())) { pace *= Math.exp(-dt * 5); now[k] = Math.min(aim[k], now[k] + pace * dt); continue }
        const i = beat(), next = shown.chain[i + 1] ?? (world.toEnd && d > .0005 ? [aim[k]] : null); if (!next) continue
        const v = (next[0] - shown.chain[i][0]) / Math.max(wait(shown.chain[i]), (next[0] - shown.chain[i][0]) / even); pace += (v - pace) * (1 - Math.exp(-dt * 2.5)); now[k] = Math.min(aim[k], now[k] + pace * (calm ? 1.5 : 1) * dt); continue
      }
      if (even && fly > .55 && Math.abs(d) > .0005) { now[k] += Math.sign(d) * Math.min(Math.abs(d), even * dt * (calm ? 3 : 1)); continue }
      if (even && Math.abs(d) > .0005) continue
      if (Math.abs(d) > .0005) { now[k] += d * (1 - Math.exp(-dt * rate)); if (k === 'open') settle = 3 } else now[k] = aim[k]
    }
    uniforms.uDark.value = now.dark
    if (!world.ownLight) sun.intensity = 4.4 * (1 - .62 * now.dark)
    if (!world.ownLight) scene.environmentIntensity = .34 * (1 - .66 * now.dark)
    place(dt)
    world.frame(now, uniforms.uTime.value, dt, camera)
    if (settle > 0 || first) { settle--; renderer.shadowMap.needsUpdate = true }
    renderer.render(scene, camera)
    markAge += dt
    if (shown?.chain) say(dt)
    if (shown?.stages) { const v = now[shown.track], k = shown.stages.findIndex((x) => v < x[0]), on = k < 0 ? shown.stages.length : k; if (on !== part) { part = on; canvas.parentElement.querySelectorAll('[data-part]').forEach((el, i) => { el.classList.toggle('is-now', i === on); el.classList.toggle('is-past', i < on) }) } }
    const phone = shift[1] < -.1, taken = sayBox ? [sayBox] : [], quiet = shown?.chain && whisper()
    marks.forEach((m, i) => {
      const el = canvas.parentElement.querySelector(`[data-mark="${i}"]`); if (!el) return
      const spot = world.where?.(m) ?? m.at, hidden = blocked(spot)
      p.set(...spot).project(camera); const lost = hidden || !!world.eye?.() && p.z > 1 // a place behind the student must not show up in front
      let x = (p.x * .5 + .5) * W, y = (-p.y * .5 + .5) * H
      if (shown.chain) { const k = m.px == null || markAge < .2 ? 1 : 1 - Math.exp(-dt * (touches.size ? 40 : 14)); x = m.px = (m.px ?? x) + (x - (m.px ?? x)) * k; y = m.py = (m.py ?? y) + (y - (m.py ?? y)) * k }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      const on = !(m.wide && (shift[1] < -.1)) && markAge > (from ? 1.5 : .5) + i * .16 && !lost && (!m.when || (now[shown.track] >= m.when[0] && now[shown.track] < m.when[1])) && x > 0 && x < W && y > 0 && y < H && (!quiet || quiet.has(m)); if (shown.chain) { m.calm = on === m.want ? (m.calm ?? 0) + dt : 0; m.want = on } if (!shown.chain || m.calm > .35 || !on && !quiet.has(m)) el.classList.toggle('is-on', on) // no flicker
      let left = !!((m.left && x > 32 + el.lastChild.offsetWidth) || x > W - (((shift[1] < -.1) ? y < 210 : y > H - 200) ? 66 : 34) - el.lastChild.offsetWidth), low = y < 60
      if (on && !m.cal) { // a label takes the first side where it covers no other label; it stays there while that side is free
        const w = el.lastChild.offsetWidth, h = el.lastChild.offsetHeight, side = (l, d) => { const a = l ? x - 28 - w : x + 28, b = d ? y + 12 : m.kind ? y - 10 - h : y - 42; return [a, b, a + w, b + h] }
        const free = ([a, b, c, d]) => a > 4 && c < W - 4 && b > 4 && d < H - 4 && taken.every((t) => c < t[0] || a > t[2] || d < t[1] || b > t[3]) && !((shift[1] < -.1) && c > W - 60 && b < 170)
        const over = ([a, b, c, d]) => taken.reduce((n, t) => n + Math.max(0, Math.min(c, t[2]) - Math.max(a, t[0])) * Math.max(0, Math.min(d, t[3]) - Math.max(b, t[1])), (Math.max(0, 4 - a) + Math.max(0, c - W + 4)) * 300)
        const ways = [[left, low], [left, !low], [!left, low], [!left, !low]]; if (m.way) ways.unshift(m.way); const kept = shown.chain && m.way && (m.bad = free(side(...m.way)) ? 0 : (m.bad ?? 0) + dt) < .7; const way = kept ? m.way : ways.find((k) => free(side(...k))) ?? ways.map((k) => [k, over(side(...k))]).sort((p, q) => p[1] - q[1])[0][0]; m.way = way; [left, low] = way; taken.push(side(left, low))
      }
      el.classList.toggle('is-left', left); el.classList.toggle('is-low', low)
    })
    if (first) { first = false; onReady?.() }
    // sharpness follows the speed of the device
    if (fly === 1 && raw < 400) { slow = slow * .94 + raw * .06; if (++frames > 70) { frames = 0; const least = world.crisp ? .85 : .7; if (!rough && slow > 38 && sharp > least) { sharp = Math.max(least, sharp * .82); size() } } }
    // zoomed in: the student looks at the details, so every point of the screen is drawn
    if (world.crisp) { const near = user.zoomTo < .72, full = Math.min(window.devicePixelRatio || 1, 1.5); if (near !== !!rough) { if (near) { rough = sharp; sharp = Math.max(sharp, full) } else { sharp = rough; rough = 0 } size() } }
  }
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
  eye.observe(canvas)

  return {
    goTo, now, zoom: (k) => zoom(k, W * (.5 + shift[0]), H * (.5 + shift[1])),
    replay: () => { if (shown?.track) { now[shown.track] = shown.start ?? 0; part = -1; pace = 0 } },
    seek: (v) => { if (shown?.track) { now[shown.track] = v; pace = 0 } }, halt: (on) => { halt = on },
    home: () => { if (!shown) return; if (!shown.chain) { goTo(shown); return } from = { at: cam.at.clone().add(user.pan), turn: cam.turn + user.turn, tilt: cam.tilt + user.tilt, far: cam.far * user.zoom }; fly = 0; level() }, // the story goes on, only the view comes back
    hand: (on) => { grab = on }, prepare: (s) => world.prepare?.(s), untap: () => world.untap?.(),
    turn: (a) => { user.vTurn = a },
    shift: (x, y) => { shift = [x, y]; size() },
    start: () => { size(); last = performance.now(); raf = requestAnimationFrame(draw) },
    info: () => ({ sharp, ms: slow, tris: renderer.info.render.triangles, calls: renderer.info.render.calls }),
    dispose: () => {
      cancelAnimationFrame(raf); watch.disconnect(); eye.disconnect()
      for (const [k, f] of ears) canvas.removeEventListener(k, f); removeEventListener('pointerup', letGo); removeEventListener('pointercancel', letGo)
      scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose() } })
      noise.dispose(); smoke.dispose(); grain.dispose(); env.dispose(); renderer.dispose()
    },
  }
}
