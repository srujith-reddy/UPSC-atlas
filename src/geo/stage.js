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

export async function mountStage(canvas, build, { onProgress, onReady, onLabels } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 560
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  let sharp = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.5)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = .95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false

  // loading, with progress
  let asked = 0, done = 0
  const step = (p) => { asked++; return p.then((v) => { onProgress?.(++done / asked); return v }) }
  const texture = (src, { color = false, repeat = false } = {}) => step(new Promise((ok, no) => new THREE.TextureLoader().load(src, (t) => {
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.anisotropy = Math.min(small ? 4 : 8, renderer.capabilities.getMaxAnisotropy())
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
    ok(t)
  }, undefined, no)))
  const binary = (src) => step(fetch(src).then((r) => { if (!r.ok) throw new Error(src); return r.arrayBuffer() }))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.25, 400)
  const uniforms = { uTime: { value: 0 }, uNoise: { value: null }, uDark: { value: 0 } }
  const kit = { THREE, scene, camera, renderer, texture, binary, uniforms, small, calm }

  const [noise, smoke, grain, hdr] = await Promise.all([
    texture(COMMON + 'noise.webp', { repeat: true }), texture(COMMON + 'smoke.webp'), texture(COMMON + 'detail.webp', { repeat: true }),
    step(new RGBELoader().loadAsync(COMMON + 'sky.hdr')),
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
    side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { ...uniforms, uSun: { value: sunDir } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`
      varying vec3 vD; uniform sampler2D uNoise; uniform float uTime, uDark; uniform vec3 uSun;
      vec2 fold(vec2 p){ return abs(fract(p*.5+.25)*2.-1.); } // the picture does not join at its edges, so it is mirrored there
      void main(){
        vec3 d = normalize(vD); float h = d.y;
        vec3 c = mix(vec3(.24,.52,.84), vec3(.026,.17,.55), smoothstep(-.12,.17,h)); c = mix(c, vec3(.004,.035,.22), smoothstep(.12,.6,h));
        c = mix(c, vec3(.045,.25,.62), smoothstep(-.12,-.45,h)); c = mix(c, vec3(.012,.10,.38), smoothstep(-.35,-.95,h));
        vec2 p = d.xz/(abs(h)+.16); float t = uTime*.0012;
        float a = texture2D(uNoise, fold(p*.055+t)).r*.62 + texture2D(uNoise, fold(p*.17-t)).r*.28 + texture2D(uNoise, fold(p*.45)).b*.14;
        float k = smoothstep(.53,.78,a)*smoothstep(.02,.2,abs(h)); float b = texture2D(uNoise, fold(p*.055+t+vec2(.012,.02))).r;
        c = mix(c, mix(vec3(.55,.70,.88), vec3(.98), smoothstep(.72,.42,b)), k*(h>0.?.72:.9));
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
  const goTo = (s, jump) => {
    for (const k of world.state) { aim[k] = s[k] ?? 0; if (jump || !(k in now)) now[k] = aim[k] }
    world.onStep?.(s, jump)
    if (s.track) now[s.track] = 0 // a step that shows something forming starts from nothing
    aim.dark = s.dark ?? 0; if (jump || !('dark' in now)) now.dark = aim.dark
    fly = 1
    if (view && !jump) { // fly from where the student has turned to, the short way round
      const t = cam.turn + user.turn, gap = (s.turn - t + Math.PI) % (2 * Math.PI)
      from = { at: cam.at.clone().add(user.pan), turn: s.turn - ((gap + 2 * Math.PI) % (2 * Math.PI) - Math.PI), tilt: cam.tilt + user.tilt, far: cam.far * user.zoom }
    } else from = null
    if (from && view && !jump && view.at.distanceTo(V(s.at)) > 150) from = { at: V(s.at), turn: s.turn - .3, tilt: s.tilt + .08, far: s.far * 1.3 } // another scene, far away: cut to it and glide in
    view = { at: V(s.at), turn: s.turn, tilt: s.tilt, far: s.far, tall: s.tall ?? 1 }
    fly = from ? 0 : 1
    level(); shown = s; part = -1
    marks = s.marks || []
    markAge = 0
    onLabels?.(marks)
  }
  let marks = [], markAge = 0, shown = null, part = -1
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
    const old = user.zoomTo, z = user.zoomTo = Math.min(1.35, Math.max(near, old * k)), q = z / old
    if (z >= 1) user.panTo.set(0, 0, 0)
    else if (q > 1) user.panTo.multiplyScalar(Math.max(0, (1 - z) / (1 - old)))
    else if (x != null && reach(x, y)) user.panTo.add(cam.at).sub(spot).multiplyScalar(q).add(spot).sub(cam.at)
  }
  const inBox = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const down = (e) => { touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 1) canvas.setPointerCapture(e.pointerId); pinch = 0 }
  const move = (e) => {
    const p = touches.get(e.pointerId); if (!p) return
    const dx = e.clientX - p[0], dy = e.clientY - p[1]
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (pinch) zoom(pinch / d, ...inBox({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }))
      pinch = d
    } else { const k = .35 + .65 * Math.min(1, user.zoom); user.vTurn = -dx * .0052 * k; user.turn += user.vTurn; user.tilt += dy * .004 * k }
  }
  const up = (e) => { touches.delete(e.pointerId); pinch = 0 }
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
  const ears = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['dblclick', twice], ['wheel', wheel], ['touchmove', hold]]
  for (const [k, f] of ears) canvas.addEventListener(k, f, { passive: false })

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
  const place = (dt) => {
    if (fly < 1) fly = Math.min(1, fly + dt / 2.1)
    const t = ease(fly), a = from || view
    cam.at.lerpVectors(a.at, view.at, t)
    cam.turn = a.turn + (view.turn - a.turn) * t; cam.tilt = a.tilt + (view.tilt - a.tilt) * t; cam.far = a.far + (view.far - a.far) * t
    if (!touches.size) { user.turn += user.vTurn; user.vTurn *= Math.exp(-dt * 5) }
    user.tilt = Math.max(-.02 - cam.tilt, Math.min(1.3 - cam.tilt, user.tilt))
    const quick = 1 - Math.exp(-dt * 9)
    user.zoom += (user.zoomTo - user.zoom) * quick; user.pan.lerp(user.panTo, quick); focus.copy(cam.at).add(user.pan)
    const sway = calm ? 0 : Math.sin(uniforms.uTime.value * .13) * .035 * Math.min(1, user.zoom)
    const turn = cam.turn + user.turn + sway, tilt = cam.tilt + user.tilt
    tall += (view.tall - tall) * (first ? 1 : 1 - Math.exp(-dt * 2)) // on a phone some steps are seen from farther away
    const usable = (W * (1 - 2 * Math.abs(shift[0]))) / H
    let far = cam.far * user.zoom * (shift[1] ? 1.02 * tall * H / W : Math.max(.8, 1.78 / usable))
    ray.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt))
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
  const draw = (ms) => {
    raf = requestAnimationFrame(draw)
    const dt = Math.min(.05, (ms - last) / 1000 || .016), raw = ms - last
    last = ms
    if (!seen || !W || document.hidden) return
    uniforms.uTime.value += dt * (calm ? .35 : 1)
    for (const k in aim) {
      const rate = world.rates?.[k] ?? 1.7, d = aim[k] - now[k], even = k === shown?.track && world.even?.[k] // what this step shows forming moves at a steady pace; the rest just catches up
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
    if (shown?.stages) { const v = now[shown.track], k = shown.stages.findIndex((x) => v < x[0]), on = k < 0 ? shown.stages.length : k; if (on !== part) { part = on; canvas.parentElement.querySelectorAll('[data-part]').forEach((el, i) => { el.classList.toggle('is-now', i === on); el.classList.toggle('is-past', i < on) }) } }
    const taken = []
    marks.forEach((m, i) => {
      const el = canvas.parentElement.querySelector(`[data-mark="${i}"]`); if (!el) return
      const spot = world.where?.(m) ?? m.at, lost = blocked(spot)
      p.set(...spot).project(camera)
      const x = (p.x * .5 + .5) * W, y = (-p.y * .5 + .5) * H
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      const on = !(m.wide && shift[1]) && markAge > (from ? 1.5 : .5) + i * .16 && !lost && (!m.when || (now[shown.track] >= m.when[0] && now[shown.track] < m.when[1])) && x > 0 && x < W && y > 0 && y < H; el.classList.toggle('is-on', on)
      let left = !!((m.left && x > 32 + el.lastChild.offsetWidth) || x > W - ((shift[1] ? y < 210 : y > H - 200) ? 66 : 34) - el.lastChild.offsetWidth), low = y < 60
      if (on && !m.cal) { // a label takes the first side where it covers no other label; it stays there while that side is free
        const w = el.lastChild.offsetWidth, h = el.lastChild.offsetHeight, side = (l, d) => { const a = l ? x - 28 - w : x + 28, b = d ? y + 12 : m.kind ? y - 10 - h : y - 42; return [a, b, a + w, b + h] }
        const free = ([a, b, c, d]) => a > 4 && c < W - 4 && b > 4 && d < H - 4 && taken.every((t) => c < t[0] || a > t[2] || d < t[1] || b > t[3]) && !(shift[1] && c > W - 60 && b < 170)
        const over = ([a, b, c, d]) => taken.reduce((n, t) => n + Math.max(0, Math.min(c, t[2]) - Math.max(a, t[0])) * Math.max(0, Math.min(d, t[3]) - Math.max(b, t[1])), (Math.max(0, 4 - a) + Math.max(0, c - W + 4)) * 300)
        const ways = [[left, low], [left, !low], [!left, low], [!left, !low]]; if (m.way) ways.unshift(m.way); const way = ways.find((k) => free(side(...k))) ?? ways.map((k) => [k, over(side(...k))]).sort((p, q) => p[1] - q[1])[0][0]; m.way = way; [left, low] = way; taken.push(side(left, low))
      }
      el.classList.toggle('is-left', left); el.classList.toggle('is-low', low)
    })
    if (first) { first = false; onReady?.() }
    // sharpness follows the speed of the device
    if (fly === 1 && raw < 400) { slow = slow * .94 + raw * .06; if (++frames > 70) { frames = 0; if (slow > 38 && sharp > .7) { sharp = Math.max(.7, sharp * .82); size() } } }
  }
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
  eye.observe(canvas)

  return {
    goTo, now, zoom: (k) => zoom(k, W * (.5 + shift[0]), H * (.5 + shift[1])),
    replay: () => { if (shown?.track) { now[shown.track] = 0; part = -1 } },
    home: () => { if (shown) goTo(shown) },
    turn: (a) => { user.vTurn = a },
    shift: (x, y) => { shift = [x, y]; size() },
    start: () => { size(); last = performance.now(); raf = requestAnimationFrame(draw) },
    info: () => ({ sharp, ms: slow, tris: renderer.info.render.triangles, calls: renderer.info.render.calls }),
    dispose: () => {
      cancelAnimationFrame(raf); watch.disconnect(); eye.disconnect()
      for (const [k, f] of ears) canvas.removeEventListener(k, f)
      scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose() } })
      noise.dispose(); smoke.dispose(); grain.dispose(); env.dispose(); renderer.dispose()
    },
  }
}
