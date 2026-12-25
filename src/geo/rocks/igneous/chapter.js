import { buildBlock } from '../block.js'
import { cubeKit } from '../cubes.js'
import { mix, rnd, rockKit, soft } from '../kit.js'
import { runChapter } from '../runner.js'

export const X = { fire: 0, speed: 1000, glass: 1400, twice: 1800, tone: 2200, trap: 3200, names: 4200, melt: 5200 }

// ---- a volcano cut in half: magma rises, one part stays below, one part comes out
const CONE = (x, z) => { const d = Math.hypot(x - 5, (z - 6) * .9); return 1.6 + .35 * Math.sin(x * .3 + 1) * Math.cos(z * .3) + 5.4 * Math.exp(-((d / 4.1) ** 1.35)) - 1.5 * Math.exp(-((d / .75) ** 2)) }
const fire = (kit, R) => buildBlock(kit, R, X.fire, {
  vars: { uRise: 0, uPour: 0, uCoolA: 0, uCoolB: 0 },
  land: 'float d = length(vec2(q.x-5.,(q.y-6.)*.9)); return 1.6+.35*sin(q.x*.3+1.)*cos(q.y*.3)+5.4*exp(-pow(d/4.1,1.35))-1.5*exp(-pow(d/.75,2.))+.22*uPour*smoothstep(0.,.4,uPour*5.6-d)*smoothstep(.3,1.,d);',
  paint: `float d = length(vec2(p.x-5.,(p.z-6.)*.9)), n0 = fbm(q*.09)-.5; vec3 lava = fire(q, vec2(.03,-.12), 1.);
    if (top) { c = grass(q,b); float ash = smoothstep(5.8,2.6,d+n0*3.); c = mix(c, scan(q,.16,0.,b2)*vec3(1.9,1.5,1.35), ash); b = mix(b,b2,ash);
      float a = atan(p.z-6.,p.x-5.), way = sin(a*5.+1.)*.5+.5+n0*1.3, on = smoothstep(.40,.60,way)*smoothstep(uPour*7.+.1,uPour*7.-.6,d); on = max(on, step(d,.8)*smoothstep(.0,.15,uPour)); float cold = clamp(uCoolA*1.7-.7*fbm(q*.2),0.,1.); vec3 cr = scan(q,.22,0.,b2)*vec3(1.2,1.1,1.1); c = mix(c,cr,on); b = mix(b,b2*1.4,on); glow = on*lava*(1.-cold)*.95; }
    else { c = beds(q,p.y,b); float cone = smoothstep(.06,-.06,1.55-p.y+n0*.4)*smoothstep(5.6,5.2,d); vec3 co = scan(q,.18,0.,b2)*vec3(2.0,1.45,1.25)*(.8+.4*step(.5,fract((p.y+abs(p.x-5.)*.72)*1.25))); c = mix(c,co*.8,cone); b = mix(b,b2,cone); if (p.y<1.9) soil(q,over,c,b);
      if (front) { float be = px*.8;
        // the chamber, and a second room on the left whose magma never comes out
        vec2 e = (p.xy-vec2(1.6,-4.7))/vec2(5.6,2.5), e2 = (p.xy-vec2(-8.6,-3.6))/vec2(3.4,2.9); float w = (texture2D(uNoise,q*.030).r-.5)*1.6+n0*.18, r = min((length(e)-1.)*2.8,(length(e2)-1.)*2.7)+w;
        float up = mix(-9.5,1.,smoothstep(0.,.45,uRise)); r = max(r, (p.y-up)*.9+w);
        float pipe = abs(p.x-(mix(2.6,5.,smoothstep(-3.2,1.2,p.y))+.25*sin(p.y*1.3)))-(.30+.10*sin(p.y*2.))-w*.18; pipe = max(pipe, -3.4-p.y); pipe = max(pipe, p.y-mix(-4.,8.,smoothstep(.40,.95,uRise))); pipe = max(pipe, over);
        vec3 id = cell(q*3.4); vec3 gr = p.x<-3.8 ? granite(q) : gabbro(q); float age = uCoolB*1.35-.35*id.z, sol = smoothstep(0.,.18,age);
        glow += vec3(1.,.20,.025)*exp(-max(r,0.)*1.2)*(1.-uCoolB)*.5*(.4+c); float in_ = smoothstep(be,-be,r); c = mix(c, gr*sol, in_); b = mix(b, vec2(0.), in_); glow = mix(glow, fire(q,vec2(.03,.05),1.)*(1.-sol)+vec3(1.,.15,.012)*.10*sol*(1.-uCoolB), in_); c *= 1.-.5*smoothstep(.12,0.,abs(r))*sol;
        float pi = smoothstep(be,-be,pipe)*(1.-in_); vec3 ba = scan(q,.3,0.,b2)*vec3(1.3); float ps = smoothstep(.25,.9,uCoolA); c = mix(c,ba,pi); glow = mix(glow, fire(q,vec2(0.,-.22),1.05)*(1.-ps), pi); glow += vec3(1.,.20,.025)*exp(-max(pipe,0.)*3.4)*(1.-ps)*.35*(1.-in_)*step(over,0.)*step(pipe,2.); } }`,
  async make({ forest, put, u, FRONT }) {
    const wood = await forest(260), at = []; for (let i = 0; i < 2200 && at.length < 260; i++) { const x = mix(-13.5, 13.5, rnd(i)), z = mix(-7.5, 5.5, rnd(i, 1)); if (Math.hypot(x - 5, (z - 6) * .9) < 5.6 || Math.sin(x * .9 + 1) * Math.cos(z * 1.1) < -.1) continue; at.push([x, CONE(x, z), z, .15 + .15 * rnd(i, 2)]) } wood.set((i) => at[i])
    return (t, time, dt, S) => {
      u.uRise.value = soft(t, .04, .52); u.uPour.value = soft(t, .50, .74); u.uCoolA.value = soft(t, .76, .92); u.uCoolB.value = soft(t, .78, 1)
      const e = soft(t, .47, .54) * (1 - .75 * soft(t, .78, .92)); for (let i = 0; i < 26; i++) { const k = (rnd(i, 6) + time * .07) % 1; S.push({ x: 5 + (rnd(i, 7) - .5) * .8 + k * k * 4, y: 6 + k * 7, z: 5.3 - k * 1.5 + (rnd(i, 8) - .5), size: 1 + 4.2 * k, kind: rnd(i, 9), spin: i + k, alpha: .5 * e * Math.min(1, k * 5) * (1 - k), glow: .7 * e * (1 - k) ** 5 }) }
      const a = soft(t, .10, .16) * (1 - soft(t, .40, .46)), k = (time * .30) % 1; put(0, [1.6, -7.2 + k, FRONT + .3], [1.6, -5.6 + k, FRONT + .3], a * Math.sin(k * 3.14) * 1.2, .5); put(1, [-8.6, -7.0 + k, FRONT + .3], [-8.6, -5.4 + k, FRONT + .3], a * Math.sin(k * 3.14) * 1.2, .5)
    }
  },
})

// ---- the Deccan: long cracks open, flow lies on flow, then rivers cut steps and the top turns into black soil
const DEC = 'float s = 0.; for (int i=0;i<5;i++) { float f = clamp(uFlow-float(i),0.,1.), k = float(i), far = abs(q.x-(mod(k,2.)<.5?-5.:4.)-.8*sin(q.y*.4+k)); s += .98*smoothstep(0.,2.6,f*21.-far+.7*sin(q.y*.7+k*2.)+.5*sin(q.x*.9+k)); }'
const trap = (kit, R) => buildBlock(kit, R, X.trap, {
  LOW: -7, vars: { uFlow: 0, uHot: 0, uCut: 0, uSoil: 0 }, sun: [-.45, .62, .62],
  more: `float pile(vec2 q){ ${DEC} return s; } float cutTo(vec2 q){ float x = q.x-(.6+1.7*sin(q.y*.32+.6)), x2 = q.x+11.5-1.2*sin(q.y*.4); float v = 5.4-min(abs(x)*1.05, abs(x2)*1.2+.3)+.5*sin(q.y*1.7+q.x*.8)*.6; float s = clamp(v,0.,4.6); float i = floor(s), f = s-i; return (i+smoothstep(.55,.92,f)); }`,
  land: 'float h = pile(q), k = cutTo(q)*uCut; return -1.4+.12*sin(q.x*.5+q.y*.3)*(1.-min(uFlow,1.))+max(h-k*.98, min(h,.12));',
  paint: `float y = p.y+1.4, fl = floor(y/.98), fy = fract(y/.98), n0 = fbm(q*.10)-.5; vec3 hot = fire(q, vec2(.08,.01), 1.); vec3 ba = scan(q,.20,0.,b2);
    if (top) { c = grass(q,b); float cov = smoothstep(.05,.25,y); vec3 skin = ba*vec3(1.45,1.25,1.2)*(.8+.5*fbm(q*.2)); c = mix(c,skin,cov); b = mix(b,b2*1.5,cov); float cr = smoothstep(.34,.10,texture2D(uNoise,q*.13+uTime*.002).g+.25*(texture2D(uNoise,q*.33).r-.5)); glow = cov*uHot*(hot*(.35+.65*cr)); 
      float steep = 1.-smoothstep(.55,.92,N.y); c = mix(c, ba*vec3(2.0,1.55,1.35)*(.75+.35*fy), steep*uCut); float flat_ = (1.-steep)*uCut*smoothstep(.0,.2,y); vec3 gr = grass(q,b2)*vec3(.95,.95,.8); c = mix(c,gr,flat_*(1.-uSoil*.86)*.9); vec3 so = scan(q,.24,5.,b2)*vec3(.085,.075,.078); float furrow = .72+.42*smoothstep(-.4,.6,sin((p.x*.8+p.z*.6)*7.)); c = mix(c, so*furrow*1.3, flat_*uSoil*smoothstep(3.4,3.9,y)); b = mix(b,b2*.6,flat_*uSoil); }
    else { if (y>0.) { float off = floor(y/.98); vec2 cq = vec2(q.x*2.1+off*.37+.12*sin(y*9.),off); float col = abs(fract(cq.x)-.5)*2.; c = ba*vec3(1.9,1.55,1.42)*(.78+.34*h2(vec2(floor(cq.x),off)).x); c *= 1.-.55*smoothstep(.90,.99,col)*smoothstep(.12,.3,fy); float cap = smoothstep(.80,.92,fy); c = mix(c, scan(q,.3,5.,b)*vec3(1.35,.50,.32), cap*.8); b = mix(b2,b,cap); c *= 1.-.6*smoothstep(.05,.0,min(fy,1.-fy)); float topf = step(uFlow-1.02,fl); glow = hot*uHot*topf*.95; if (uSoil>0.) { float bs = smoothstep(-.42,-.34,over)*step(3.4,y)*uSoil; c = mix(c,vec3(.022,.017,.016),bs); } }
      else { c = beds(q,p.y-1.2,b); float w = (texture2D(uNoise,q*.3).r-.5)*.3; for (int i=0;i<2;i++) { float at = i==0?-5.:4.; if (!front) at = 99.; float d = abs(p.x-at-.35*sin(p.y*1.1+at))-.20-w*.4, on = smoothstep(.02,-.02,d); vec3 f = fire(q,vec2(0.,-.24),1.05); c = mix(c,ba,on); glow = mix(glow,f*uHot,on)+vec3(1.,.2,.025)*exp(-max(d,0.)*3.)*uHot*.3*(1.-on); } } }`,
  async make({ u, forest }) {
    const wood = await forest(90)
    return (t, time, dt, S) => {
      const f = soft(t, .06, .30) * 1.05 + soft(t, .28, .52) * 4; u.uFlow.value = Math.min(5, f); u.uHot.value = soft(t, .03, .09) * (1 - soft(t, .50, .60)); u.uCut.value = soft(t, .60, .80); u.uSoil.value = soft(t, .84, .97)
      for (let i = 0; i < 26; i++) { const k = (rnd(i, 6) + time * .06) % 1, a = i % 2; S.push({ x: (a ? 4 : -5) + (rnd(i, 7) - .5) * 2 + k, y: -1.2 + u.uFlow.value + k * 4.5, z: mix(-7, 5, rnd(i, 8)), size: .8 + 2.4 * k, kind: rnd(i, 9), spin: i + k, alpha: .34 * u.uHot.value * Math.min(1, k * 5) * (1 - k), glow: .9 * (1 - k) ** 4 }) }
      const g = soft(t, .80, .90); wood.set((i) => { const x = mix(-13, 13, rnd(i, 2)), z = mix(-7.5, 5.5, rnd(i, 3)); const v = 5.4 - Math.min(Math.abs(x - (.6 + 1.7 * Math.sin(z * .32 + .6))) * 1.05, Math.abs(x + 11.5 - 1.2 * Math.sin(z * .4)) * 1.2 + .3) + .5 * Math.sin(z * 1.7 + x * .8) * .6; return v > -.5 || rnd(i, 5) > .30 ? null : [x, 3.5, z, g * (.16 + .12 * rnd(i, 4))] })
    }
  },
})

export async function buildChapter(kit) {
  const R = rockKit(kit), C = await cubeKit(kit, R)
  const MAKE = {
    fire: () => fire(kit, R), trap: () => trap(kit, R),
    // the first idea of all: ice melts and freezes, and rock can do the same when it is hot enough
    melt: async () => C.scene(X.melt, null, (g, { add, stone, put, out }) => {
      const { THREE } = kit, ice = stone('ice', { seed: 2.1 }); ice.scale.setScalar(1.15); ice.position.set(-3, 1.11, 0); g.add(ice); const rock = add('granite', [3, 1.11, 0], 1.15, { turn: -.3 })
      const VS = 'varying vec3 vP; varying vec2 vU; void main(){ vU = uv*2.-1.; vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz-vec3(' + X.melt.toFixed(1) + ',0.,0.); gl_Position = projectionMatrix*viewMatrix*w; }', pool = (x, hot) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), out.mat({ uOn: { value: 0 }, uHot: { value: 1 } }, VS, `uniform float uOn, uHot; varying vec3 vP; varying vec2 vU; void main(){ ${out.CAM} float r = length(vU), a = atan(vU.y,vU.x), e = .80+.13*sin(a*3.+1.)+.05*sin(a*7.); float k = smoothstep(e,e-.05,r)*uOn; if (k<.01) discard; vec3 v = normalize(cam-vP); vec2 w = (texture2D(uNoise,vP.xz*.35+uTime*.02).rg-.5)*.25*(1.-smoothstep(e-.16,e,r))+vU*smoothstep(e-.14,e,r)*1.1; vec3 n = normalize(vec3(w.x,1.,w.y)); float f = .04+.96*pow(1.-max(dot(n,v),0.),5.); ${hot ? 'float s = texture2D(uNoise,vP.xz*.045+uTime*.004).r*.7+texture2D(uNoise,vP.xz*.10-uTime*.006).g*.3; float t = uHot*(1.05-.55*r*r+(s-.5)*1.1); vec3 c = light(vec3(.10,.085,.08)*(.7+.6*s),n,1.)*(1.-uHot); vec3 e3 = mix(vec3(.030,.006,.004),vec3(.62,.030,.003),smoothstep(.10,.45,t)); e3 = mix(e3,vec3(1.75,.25,.012),smoothstep(.45,.85,t)); c += mix(e3,vec3(3.0,1.0,.10),smoothstep(.95,1.35,t))*smoothstep(0.,.3,t);' : 'vec3 c = mix(vec3(.10,.085,.05),heaven(reflect(-v,n)),clamp(f*1.3+.10,0.,1.))+pow(max(dot(n,normalize(v+uSun)),0.),200.)*3.;'} gl_FragColor = vec4(c,k*${hot ? '1.' : '.82'});\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.position.set(x, .10, 0); m.scale.set(2.25, 1, 1.9); m.renderOrder = 3; g.add(m); return m }, w = pool(-3, false), l = pool(3, true)
      return (t, time) => { const a = soft(t, .14, .34) * (1 - soft(t, .40, .50)), b = soft(t, .52, .76) * (1 - soft(t, .80, .92)); const sink = (m, k) => { const w = 1.15 * (1 + .10 * Math.sin(Math.min(1, k * 2) * 3.14)) * (1 - .62 * k * k), h = 1.15 * Math.max(.001, 1 - 1.02 * k); m.scale.set(w, h, w); m.position.y = .965 * h; m.visible = k < .97 }
        sink(ice, a); w.material.uniforms.uOn.value = soft(a, .08, .5); w.scale.set(1 + 1.35 * a, 1, .8 + 1.2 * a); sink(rock, b); rock.stone.uK.value = 1 - soft(t, .52, .62) * (1 - soft(t, .84, .97)); l.material.uniforms.uOn.value = soft(b, .08, .5); l.scale.set(1 + 1.5 * b, 1, .8 + 1.3 * b); l.material.uniforms.uHot.value = 1 - soft(t, .78, .89)
        const h1 = soft(t, .12, .17) * (1 - soft(t, .32, .36)), h2 = soft(t, .50, .55) * (1 - soft(t, .74, .79)), k = (time * .45) % 1; [[-3, h1], [3, h2]].forEach(([x, h], j) => { for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; put(j * 2 + i, [x + s * (3.0 - k * .5), .9, .8], [x + s * (1.9 - k * .5), .9, .8], h * Math.sin(k * 3.14) * 1.2, .34, [1, .55, .2]) } }) }
    }),
    // two pieces from the same magma: one in the cold air, one deep below
    speed: async () => C.scene(X.speed, null, (g, { add, put }) => {
      const a = add('basalt', [-2.6, 1.25, 0], 1.2, { turn: .35 }), b = add('gabbro', [2.6, 1.25, 0], 1.2, { turn: -.30 })
      return (t, time) => { a.stone.uK.value = soft(t, .12, .30); b.stone.uK.value = soft(t, .30, .92); const o = soft(t, .10, .14) * (1 - soft(t, .28, .34)), k = (time * .5) % 1; [[-3.9, 1.9, -.5, .25], [-1.4, 2.0, .5, .25], [-2.6, 2.7, 0, .7]].forEach(([p, q, c, d], i) => put(i, [p + c * k, q + d * k, .8], [p + c * (k + 1.5), q + d * (k + 1.5), .8], o * Math.sin(k * 3.14) * 1.2, .24, [1, .66, .3])) }
    }),
    glass: async () => C.scene(X.glass, null, (g, { add, A }) => {
      const a = add('obsidian', [-2.6, 1.25, 0], 1.2, { turn: .35, k: 0 }), b = add('pumice', [2.6, 1.25, 0], 1.2, { turn: -.30, k: 0 })
      return (t, time) => { a.stone.uK.value = soft(t, .10, .22); b.stone.uK.value = soft(t, .42, .72); const o = soft(t, .40, .48) * (1 - soft(t, .68, .76)); for (let i = 0; i < 46; i++) { const k = (rnd(i) + time * (.25 + .2 * rnd(i, 1))) % 1; A.ball([2.6 + (rnd(i, 2) - .5) * 2.2, 2.4 + k * 2.2, (rnd(i, 3) - .5) * 2.2], (.05 + .09 * rnd(i, 4)) * o * Math.sin(k * 3.14), [.85, .78, .70], .15 * (1 - k)) } }
    }),
    twice: async () => C.scene(X.twice, null, (g, { add }) => { const a = add('porphyry', [0, 1.72, 0], 1.65, { turn: .5, k: 0, m: 0 }); return (t) => { a.stone.uK.value = soft(t, .10, .46); a.stone.uM.value = soft(t, .62, .86) } }),
    // light and dark: what they are made of, shown as bars
    tone: async () => C.scene(X.tone, null, (g, { add, bar }) => {
      const a = add('granite', [-3.6, 1.25, 0], 1.2, { turn: .35 }), b = add('basalt', [3.6, 1.25, 0], 1.2, { turn: -.30 }), W = [.62, .60, .56], D = [.015, .28, .20]
      const B = [bar(g, [-1.55, .02, .5], .52, W), bar(g, [-.85, .02, .5], .52, D), bar(g, [.85, .02, .5], .52, W), bar(g, [1.55, .02, .5], .52, D)], H = [3.5, .20, 2.45, .95]
      return (t) => { B[0](H[0] * soft(t, .16, .30)); B[2](H[2] * soft(t, .20, .34)); B[1](H[1] * soft(t, .42, .50)); B[3](H[3] * soft(t, .42, .56)) }
    }),
    names: async () => C.scene(X.names, null, (g, { add }) => { const N = ['granite', 'gabbro', 'pegmatite', 'basalt', 'rhyolite', 'tuff', 'breccia'], M = N.map((n, i) => add(n, [(i - 3) * 2.35 + (i > 2 ? .5 : -.5), .82, i % 2 ? .35 : -.1], .80, { turn: .3 - i * .08 })); M.forEach((m) => { m.position.y = .77 }); return () => {} }),
  }
  return runChapter(kit, { X, kindOf: (s) => s.scene, MAKE })
}
