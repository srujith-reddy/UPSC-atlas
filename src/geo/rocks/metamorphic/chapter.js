import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { END } from '../earth.js'
import { buildBlock } from '../block.js'
import { cubeKit } from '../cubes.js'
import { mix, rnd, rockKit, soft } from '../kit.js'
import { runChapter } from '../runner.js'

export const X = { deep: 0, regrow: 1000, contact: 2000, fold: 3000, fault: 4000, flakes: 5000, grades: 5400, pairs: 5800, brick: 6800 }
const soilTop = (tall) => `if (top) { c = grass(q,b); float n9 = fbm(q*.33+p.y*.2)-.5, hi = smoothstep(${tall},${tall}+1.6,p.y+n0*2.+n9*1.4), st = smoothstep(.88,.70,N.y); vec3 ro = scan(q+p.y*.6,.17,2.,b2)*vec3(.98,.76,.58)*(.72+.8*(n9+.5)*.7); float k = max(hi,st*.8); c = mix(c,ro,k); b = mix(b,b2*1.4,k); float sn = smoothstep(${tall}+3.7,${tall}+3.95,p.y+n0*1.6+n9*1.9-(1.-N.y)*1.5); c = mix(c,vec3(.40,.47,.60)*(.85+.4*(n9+.5)),sn); }`

// ---- a bed of limestone lies deep: the weight above presses it, the Earth below heats it
const deep = (kit, R, C) => buildBlock(kit, R, X.deep, {
  vars: { uHeat: 0, uNew: 0 }, LOW: -9, land: 'return 2.2+.35*sin(q.x*.3+1.)*cos(q.y*.35)+.14*sin(q.x*.9+q.y*.6);',
  paint: `float n0 = fbm(q*.09)-.5; ${soilTop('9.')} else { c = beds(q,p.y,b); float y = p.y+.35*sin(q.x*.3)+n0*.4, bed = smoothstep(-.03,.03,y+6.6)*smoothstep(.03,-.03,y+4.3); vec3 li = scan(q,.2,1.,b2)*vec3(1.15,1.02,.80)*(.8+.2*sin(y*9.)); vec3 g = cell(q*4.4); vec3 ma = vec3(.43,.40,.36)*(.76+.30*g.z)*(.66+.34*smoothstep(0.,.10,g.y)); ma = mix(ma,vec3(.16,.19,.24),smoothstep(.035,.0,abs(fbm(q*.16)-.5))*.7); float on = smoothstep(g.z*.7,g.z*.7+.3,uNew); c = mix(c,mix(li,ma,on),bed); b = mix(b,mix(b2,vec2(0.),on),bed); c *= 1.-.5*bed*smoothstep(.10,.0,min(abs(y+6.6),abs(y+4.3)));
      float w = smoothstep(-2.5,-9.,p.y); glow += vec3(1.,.17,.015)*w*w*uHeat*(.30+.45*c.r)*(.8+.4*texture2D(uNoise,q*.06+vec2(0.,-uTime*.012)).r); soil(q,over,c,b); }`,
  async make({ u, forest, put, group, FRONT }) {
    const wood = await forest(200); wood.set((i) => { const x = mix(-13.5, 13.5, rnd(i)), z = mix(-7.6, 5.6, rnd(i, 1)); return [x, 2.2 + .35 * Math.sin(x * .3 + 1) * Math.cos(z * .35), z, .15 + .15 * rnd(i, 2)] })
    const bars = [.6, -1.6, -3.8, -6.0].map((y) => C.bar(group, [-13.2, y, FRONT + .15], .42, [.80, .13, .008], 0, .3))
    return (t, time) => { u.uHeat.value = soft(t, .34, .56); u.uNew.value = soft(t, .62, .92); bars.forEach((f, i) => f([.5, 1.5, 2.7, 4.2][i] * soft(t, .34 + i * .03, .46 + i * .03))); const a = soft(t, .12, .18) * (1 - soft(t, .56, .64)), h = soft(t, .38, .44) * (1 - soft(t, .60, .68)), k = (time * .3) % 1; for (let i = 0; i < 3; i++) { const x = -3 + i * 4.6; put(i, [x, -1.0 - k, FRONT + .3], [x, -2.9 - k, FRONT + .3], a * Math.sin(k * 3.14) * 1.1, .5); put(3 + i, [x, -8.6 + k * .8, FRONT + .3], [x, -7.1 + k * .8, FRONT + .3], h * Math.sin(k * 3.14) * 1.1, .5, [1, .62, .25]) } }
  },
})

// ---- hot magma pushes in: the rock next to it changes most
const contact = (kit, R) => buildBlock(kit, R, X.contact, {
  vars: { uUp: 0, uBake: 0, uCold: 0 }, LOW: -9, land: 'return 2.6+.35*sin(q.x*.3+1.)*cos(q.y*.35)+.14*sin(q.x*.9+q.y*.6)+.7*uUp*exp(-pow(length(q-vec2(0.,6.))/6.,2.));',
  paint: `float n0 = fbm(q*.09)-.5; ${soilTop('9.')} else { float y = p.y-.6*uUp*exp(-pow(p.x/6.,2.)); vec3 li = scan(q,.2,1.,b)*vec3(1.05,.95,.74)*(.80+.2*sin(y*7.)); vec3 sh = vec3(dot(scan(q,.3,8.,b2),vec3(.35,.45,.2)))*vec3(.50,.47,.50)+.010; float fy = fract(y*.42+n0*.12), wh = smoothstep(.02,.05,fy)*smoothstep(.62,.59,fy); c = mix(sh,li,wh); b = mix(b2,b,wh); c *= 1.-.5*smoothstep(.03,.0,min(abs(fy-.6),min(fy,1.-fy)));
      if (abs(p.x)<9. && p.z>5.9 || front) { float w = (texture2D(uNoise,q*.030).r-.5)*1.6+n0*.18; vec2 e = (p.xy-vec2(0.,mix(-15.,-6.2,uUp)))/vec2(4.6,4.4); float r = (length(e)-1.)*4.2+w; float reach = 3.3*uBake, near = smoothstep(reach,reach*.15,r)*step(.01,uBake);
        vec3 g = cell(q*mix(6.5,2.6,smoothstep(2.2,.2,r))); vec3 ma = vec3(.42,.39,.34)*(.74+.32*g.z)*(.78+.22*smoothstep(0.,.10,g.y)), hs = vec3(.13,.10,.12)*(.6+.8*g.z); vec3 ne = mix(hs,ma,wh); c = mix(c,ne,near); b *= 1.-near*.8; glow += vec3(1.,.20,.02)*exp(-max(r,0.)*mix(1.6,.62,uBake))*(1.-uCold)*(.20+.55*c)*step(.02,uUp); glow += vec3(1.,.5,.1)*.55*smoothstep(.09,.0,abs(r-reach))*uBake*(1.-uCold)*step(0.,r);
        float in_ = smoothstep(px,-px,r); float ag = uCold*1.4-.4*cell(q*3.4).z, so = smoothstep(0.,.2,ag); c = mix(c,granite(q)*so,in_); b *= 1.-in_; glow = mix(glow,fire(q,vec2(.02,.06),1.)*(1.-so),in_); }
      soil(q,over,c,b); }`,
  async make({ u, forest, put, FRONT }) {
    const wood = await forest(200); wood.set((i) => { const x = mix(-13.5, 13.5, rnd(i)), z = mix(-7.6, 5.6, rnd(i, 1)); return [x, 2.6 + .35 * Math.sin(x * .3 + 1) * Math.cos(z * .35), z, .15 + .15 * rnd(i, 2)] })
    return (t, time) => { u.uUp.value = soft(t, .06, .32); u.uBake.value = soft(t, .36, .66); u.uCold.value = soft(t, .84, 1); const a = soft(t, .36, .42) * (1 - soft(t, .72, .80)); for (let i = 0; i < 5; i++) { const k = (time * .28 + i * .2) % 1, an = .45 + i * .56, c = Math.cos(an), s = Math.sin(an); put(i, [c * (4.7 + k), -6.2 + s * (4.6 + k), FRONT + .3], [c * (6.4 + k), -6.2 + s * (6.3 + k), FRONT + .3], a * Math.sin(k * 3.14) * 1.1, .42, [1, .66, .28]) } }
  },
})

// ---- two sides press a wide land: it folds, rises, and its rocks change over a large area
const fold = (kit, R) => buildBlock(kit, R, X.fold, {
  vars: { uSq: 0, uNew: 0 }, LOW: -9, more: 'float wave(float x, float z){ return 1.15*sin(x*1.02+.6+.2*sin(z*.4))+.45*sin(x*2.1+1.); }',
  land: 'float e = exp(-pow(q.x/7.2,2.)); float r = abs(sin(q.x*.95+.5*sin(q.y*.6)+.4))*(.7+.5*sin(q.y*.8+q.x*.4)); return .4+.2*sin(q.x*.4+q.y*.3)+uSq*e*(3.1+2.5*r+.35*sin(q.x*3.1+q.y*2.3));',
  paint: `float n0 = fbm(q*.09)-.5; ${soilTop('2.6')} else { float e = exp(-pow(p.x/7.6,2.)), y = p.y-uSq*e*(wave(p.x,p.z)*1.35+1.6*smoothstep(-9.,2.,p.y)); vec2 w = vec2(q.x*(1.+.35*uSq*e), y); float by = y*.62+n0*.25, i = floor(by), f = fract(by); float k = mod(i,4.); c = k<.5 ? scan(w,.2,1.,b)*vec3(1.45,1.02,.52) : k<1.5 ? scan(w,.18,3.,b)*vec3(1.6,.95,.66) : k<2.5 ? scan(w,.18,2.,b)*vec3(1.30,1.28,1.20) : scan(w,.22,5.,b)*vec3(.95,.90,1.02); c *= .66*(1.-.55*smoothstep(.07,.0,min(f,1.-f)));
      float core = uNew*smoothstep(1.05,.75,length(vec2(p.x/9.4,(p.y+6.4)/6.4))+n0*.35); float bnd = sin(y*6.+n0*9.+sin(p.x*.8))*.5+.5; vec3 g = cell(vec2(w.x*2.2,y*6.)); vec3 gn = mix(vec3(.060,.055,.065),vec3(.36,.29,.25),smoothstep(.25,.75,bnd+(g.z-.5)*.5))*(.70+.5*g.z); c = mix(c,gn,core); b *= 1.-.7*core; glow += vec3(1.,.17,.015)*pow(smoothstep(-3.,-9.,p.y),2.)*uSq*(.16+.35*c.r); soil(q,over,c,b); }`,
  async make({ u, forest, put, FRONT }) {
    const wood = await forest(170)
    return (t, time) => { const s = u.uSq.value = soft(t, .14, .56); u.uNew.value = soft(t, .58, .86); wood.set((i) => { const x = mix(-13.5, 13.5, rnd(i)), z = mix(-7.6, 5.6, rnd(i, 1)), e = Math.exp(-((x / 7.2) ** 2)); if (Math.abs(x) < 7.4 && rnd(i, 4) > 1 - s * 1.2) return null; return [x, .4 + .2 * Math.sin(x * .4 + z * .3) + s * e * 3.4, z, (.15 + .13 * rnd(i, 2)) * (Math.abs(x) < 7 ? 1 - s : 1)] }); const a = soft(t, .10, .16) * (1 - soft(t, .58, .66)), k = (time * .34) % 1; [-1.4, -4.6].forEach((y, i) => { put(i * 2, [-13.4 + k * 1.2, y, FRONT + .35], [-10.6 + k * 1.2, y, FRONT + .35], a * Math.sin(k * 3.14) * 1.2, .62); put(i * 2 + 1, [13.4 - k * 1.2, y, FRONT + .35], [10.6 - k * 1.2, y, FRONT + .35], a * Math.sin(k * 3.14) * 1.2, .62) }) }
  },
})

// ---- two blocks slide past each other: the rock between them is crushed
const fault = (kit, R) => buildBlock(kit, R, X.fault, {
  vars: { uSlip: 0, uCrush: 0 }, LOW: -8, more: 'float line(float x, float y, float z){ return x-1.2-(y)*.42-.25*sin(z*.7); }',
  land: 'float s = step(0.,line(q.x,1.2,q.y)); return 1.1+.3*sin(q.x*.35+1.)*cos(q.y*.35)+.12*sin(q.x*.9+q.y*.6)+mix(1.,-1.,s)*1.35*uSlip;',
  paint: `float n0 = fbm(q*.09)-.5; ${soilTop('9.')} if (top) { float d = abs(line(p.x,p.y,p.z)); vec3 ro = scan(q,.2,4.,b2)*vec3(1.4,1.2,1.1); c = mix(c,ro,smoothstep(1.4,.3,d+n0)*uSlip); } else { float l = line(p.x,p.y,p.z), s = sign(l), y = p.y+s*1.35*uSlip; c = beds(q-vec2(0.,-s*1.35*uSlip),y,b); float w = mix(.03,.75,uCrush), d = abs(l)+n0*.5*uCrush; float in_ = smoothstep(w+.05,w-.05,d)*step(.01,uSlip); vec2 cq = vec2(l*2.2+n0*4.,p.y*1.5+3.*(texture2D(uNoise,q*.12).g-.5)); vec3 g = cell(cq*mix(1.2,2.4,uCrush)); vec3 br = mix(vec3(.24,.17,.12),vec3(.085,.07,.065),g.z)*(.45+.55*smoothstep(.02,.14,g.y))*(.6+.8*fbm(q*.5)); c = mix(c,br,in_); b *= 1.-in_*.6; glow += vec3(1.,.30,.04)*in_*(1.-uCrush)*uSlip*.10; soil(q,over,c,b); }`,
  async make({ u, forest, put, FRONT }) {
    const wood = await forest(180), line = (x, y, z) => x - 1.2 - y * .42 - .25 * Math.sin(z * .7)
    return (t, time) => { const s = u.uSlip.value = soft(t, .12, .56); u.uCrush.value = soft(t, .40, .80); wood.set((i) => { const x = mix(-13.5, 13.5, rnd(i)), z = mix(-7.6, 5.6, rnd(i, 1)), l = line(x, 1.2, z); return Math.abs(l) < .9 ? null : [x, 1.1 + .3 * Math.sin(x * .35 + 1) * Math.cos(z * .35) + (l > 0 ? -1 : 1) * 1.35 * s, z, .15 + .15 * rnd(i, 2)] }); const a = soft(t, .08, .14) * (1 - soft(t, .58, .66)), k = (time * .3) % 1; put(0, [-2.6 - .42 + k * .3, -3.6 + k, FRONT + .35], [-2.6 + .42 + k * .3, -1.4 + k, FRONT + .35], a * Math.sin(k * 3.14) * 1.2, .62); put(1, [4.6 + .42 - k * .3, -.8 - k, FRONT + .35], [4.6 - .42 - k * .3, -3.0 - k, FRONT + .35], a * Math.sin(k * 3.14) * 1.2, .62) }
  },
})

export async function buildChapter(kit) {
  const { THREE, small } = kit, R = rockKit(kit), C = await cubeKit(kit, R)
  const MAKE = {
    deep: () => deep(kit, R, C), contact: () => contact(kit, R), fold: () => fold(kit, R), fault: () => fault(kit, R),
    regrow: async () => C.scene(X.regrow, null, (g, { add, put }) => { const a = add('marble', [0, 1.72, 0], 1.65, { turn: .42, k: 0, m: 0 }); return (t, time) => { a.stone.uK.value = soft(t, .34, .84); a.stone.uM.value = soft(t, .14, .28) * (1 - soft(t, .82, .96)) * 3; const o = soft(t, .12, .18) * (1 - soft(t, .33, .38)), k = (time * .3) % 1; for (let i = 0; i < 2; i++) { put(i, [(i - .5) * 1.7, 5.3 - k * .7, .4], [(i - .5) * 1.7, 4.0 - k * .7, .4], o * Math.sin(k * 3.14) * 1.2, .34); put(2 + i, [(i ? 1 : -1) * (4.6 - k * .7), 1.7, .6], [(i ? 1 : -1) * (3.2 - k * .7), 1.7, .6], o * Math.sin(k * 3.14) * 1.2, .34, [1, .58, .22]) } } }),
    // soft clay in a fire becomes a hard brick, but it never melts
    brick: async () => C.scene(X.brick, null, (g, { stone, put, out }) => {
      const box = new RoundedBoxGeometry(2, 2, 2, 10, .16), P = box.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .016 * Math.sin(x * 4.1 + z * 3.3 + 1) * Math.sin(y * 5.2 + z * 2.1); P.setXYZ(i, x * k, y, z * k) } box.computeVertexNormals()
      const b = stone('brick', { k: 0, m: 0, geo: box }); b.scale.set(1.75, .62, .95); b.position.set(0, 1.42, 0); b.rotation.y = .34; g.add(b)
      const rest = [[-1.45, .3], [1.45, -.2], [-.2, -1.1]].map(([x, z], i) => { const m = stone('granite', { seed: 1 + i * .5 }); m.scale.set(.62, .42, .55); m.position.set(x, .39, z); g.add(m); return m }); void rest
      // real flames: thin tongues that rise, lean and end
      const n = 46, fg = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1, 1, 12).translate(0, .5, 0); fg.index = pl.index; fg.attributes.position = pl.attributes.position; fg.attributes.uv = pl.attributes.uv; fg.setAttribute('s', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => rnd(i, 61)), 4)); fg.instanceCount = n
      const fl = new THREE.Mesh(fg, out.mat({ uOn: { value: 0 } }, 'attribute vec4 s; uniform float uTime, uOn; varying vec2 vU; varying float vS, vK; void main(){ vU = uv; vS = s.w*9.; float k = fract(s.z+uTime*(.55+.35*s.w)); vK = k; vec3 p = vec3((s.x-.5)*3.7,.10,(s.y-.5)*1.9+.35); float h = uOn*(.7+1.25*s.w)*(.55+.6*k)*(1.-.5*abs(s.x-.5)*2.); vec4 a = modelViewMatrix*vec4(p,1.); a.x += position.x*.62*uOn+sin(uTime*5.+s.w*30.+uv.y*3.)*.12*uv.y; a.y += position.y*h; gl_Position = projectionMatrix*a; }', `varying vec2 vU; varying float vS, vK; void main(){ float n = texture2D(uNoise,vec2(vU.x*.28+vS,vU.y*.24-uTime*.55+vS)).r, w = abs(vU.x-.5)*2.+(n-.5)*1.1*vU.y; float a = smoothstep(1.-vU.y*.85,.25-vU.y*.4,w)*smoothstep(1.,.45,vU.y+(n-.5)*.7)*smoothstep(0.,.10,vU.y)*sin(vK*3.14); vec3 c = mix(vec3(1.5,.16,.006),vec3(2.4,.95,.12),smoothstep(.55,.0,w+vU.y*.75)); gl_FragColor = vec4(c*a,a*.35);${END}}`, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); fl.frustumCulled = false; fl.renderOrder = 6; g.add(fl)
      return (t, time) => { const on = soft(t, .20, .28) * (1 - soft(t, .74, .84)), hot = soft(t, .28, .56) * (1 - soft(t, .76, .94)); fl.material.uniforms.uOn.value = on; fl.visible = on > .01; b.stone.uK.value = soft(t, .34, .66); b.stone.uM.value = hot * (1 + .06 * Math.sin(time * 6)); void put }
    }),
    // flat grains turn until they all lie across the push
    flakes: async () => C.scene(X.flakes, null, (g, { add, put, stone }) => {
      const N = small ? 420 : 900, geo = new THREE.CylinderGeometry(.27, .25, .040, 7), m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .62, metalness: 0, envMapIntensity: .9 }), N), q0 = Array.from({ length: N }, (_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(i) * 6.28, rnd(i, 1) * 6.28, rnd(i, 2) * 6.28))), flat = Array.from({ length: N }, (_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd(i, 3) - .5) * .16, rnd(i, 1) * 6.28, (rnd(i, 4) - .5) * .16))), q = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), col = new THREE.Color(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); void stone
      for (let i = 0; i < N; i++) { const u = rnd(i, 8), w = .7 + .6 * rnd(i, 10); m.setColorAt(i, u < .5 ? col.setRGB(.150 * w, .105 * w, .075 * w) : u < .8 ? col.setRGB(.235 * w, .175 * w, .120 * w) : col.setRGB(.085 * w, .075 * w, .072 * w)) }
      const s = add('slate', [3.9, 1.26, 0], 1.32, { turn: -.35 }); void s
      // the grains fill one round piece of mud rock, so that you look right into it
      const at = Array.from({ length: N }, (_, i) => { const a = rnd(i, 5) * 6.283, y = rnd(i, 6), r = Math.sqrt(rnd(i, 7)) * (1.72 - .55 * Math.abs(y - .42)); return [Math.cos(a) * r, y, Math.sin(a) * r * .9] })
      return (t, time) => { const k = soft(t, .20, .66), h = mix(2.75, 1.75, k), w = mix(1, 1.12, k); for (let i = 0; i < N; i++) { q.slerpQuaternions(q0[i], flat[i], soft(k, .05 + .3 * rnd(i, 9), .6 + .4 * rnd(i, 9))); const [x, y, z] = at[i]; P.set(-1.9 + x * w, .14 + y * h, z * w); m.setMatrixAt(i, M.compose(P, q, one)) } m.instanceMatrix.needsUpdate = true; const o = soft(t, .16, .22) * (1 - soft(t, .64, .70)), e = (time * .35) % 1; for (let i = 0; i < 3; i++) put(i, [-1.9 + (i - 1) * 1.15, h + 2.3 - e * .8, .5], [-1.9 + (i - 1) * 1.15, h + 1.0 - e * .8, .5], o * Math.sin(e * 3.14) * 1.2, .36) }
    }),
    // one mud rock, hotter and hotter: the bars show heat and pressure
    grades: async () => C.scene(X.grades, null, (g, { add, bar }) => { const N = ['shale', 'slate', 'phyllite', 'schist', 'gneiss']; N.forEach((n, i) => add(n, [(i - 2) * 2.9 - .3, .90, 0], .95, { turn: .32 - i * .13 })); const B = N.map((_, i) => bar(g, [(i - 2) * 2.9 + 1.02, .02, .9], .36, [[.10, .16, .30], [.42, .20, .05], [.62, .20, .03], [.74, .13, .015], [.80, .055, .01]][i], 1, .36)); return (t) => B.forEach((b, i) => b((.25 + i * .5) * soft(t, .02 + i * .17, .14 + i * .17))) }),
    // the parent stands behind, the changed rock in front of it
    pairs: async () => C.scene(X.pairs, null, (g, { add, put }) => { const P = [['limestone', 'marble'], ['sandstone', 'quartzite'], ['shale', 'slate'], ['granite', 'gneiss']]; P.forEach(([a, b], i) => { const x = (i - 1.5) * 3.1; add(a, [x * 1.16, .88, -4.8], .92, { turn: .3 - i * .12 }); add(b, [x, .88, 1.6], .92, { turn: .3 - i * .12 }) }); return (t, time) => P.forEach((_, i) => { const x = (i - 1.5) * 3.1, s = .02 + i * .20, k = (time * .4) % 1; put(i, [x * 1.12, .35, -3.4], [x * 1.04, .35, .3], soft(t, s + .03, s + .10) * (1 + .06 * Math.sin(k * 6.28)), .42, [1, .62, .24]) }) }),
  }
  return runChapter(kit, { X, kindOf: (s) => s.scene, MAKE })
}
