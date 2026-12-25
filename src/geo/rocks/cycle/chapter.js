import { bed } from '../sedimentary/bed.js'
import { breaking } from '../sedimentary/breaking.js'
import { grains } from '../sedimentary/grains.js'
import { layers } from '../sedimentary/layers.js'
import { buildBlock } from '../block.js'
import { cubeKit } from '../cubes.js'
import { mix, rnd, rockKit, soft } from '../kit.js'
import { runChapter } from '../runner.js'

export const X = { round: 0, ways: 1000, breaking: 8200, bed: 9200, layers: 10200, grains: 11200 }
// the way of the rock: over the land from the volcano to the sea, then below the ground back to the fire
const WAY = [[-9.6, 6.0], [-6.2, 3.6], [-1.5, 2.6], [3.6, 1.7], [8.2, .2], [10.6, -2.3], [7.8, -4.6], [2.6, -6.0], [-2.8, -7.4], [-7.6, -7.6], [-10.2, -4.4], [-10.0, .4]]
export const along = (k) => { const n = WAY.length, f = ((k % 1) + 1) % 1 * n, i = Math.floor(f), u = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((o) => WAY[(i + o + n) % n]); return [0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)) }
const base = (x, z) => { const d = Math.hypot(x + 9.6, (z - 6) * .9); return .7 + 1.5 * (1 - soft(x, -6, 5.4)) + .15 * Math.sin(x * .8 + z * .5) + 4.2 * Math.exp(-((d / 3.6) ** 1.35)) - 1.3 * Math.exp(-((d / .7) ** 2)) + 1.3 * Math.exp(-(((x + 2) / 2.6) ** 2)) * (.7 + .3 * Math.sin(z * .9)) - 3.4 * soft(x, 4.4, 8.6) }
const round = (kit, R) => buildBlock(kit, R, X.round, {
  L: -15, RT: 15, LOW: -10, vars: { uFire: 1, uSed: 0, uMet: 0, uMelt: 0, uPour: 1, uCool: 1, uSolid: 1 },
  land: 'float d = length(vec2(q.x+9.6,(q.y-6.)*.9)); return .7+1.5*(1.-smoothstep(-6.,5.4,q.x))+.15*sin(q.x*.8+q.y*.5)+4.2*exp(-pow(d/3.6,1.35))-1.3*exp(-pow(d/.7,2.))+1.3*exp(-pow((q.x+2.)/2.6,2.))*(.7+.3*sin(q.y*.9))-3.4*smoothstep(4.4,8.6,q.x);', sea: 'return .12+.025*sin(q.x*1.6+uTime*1.1)+.02*sin(q.y*2.1-uTime*.9);',
  paint: `float n0 = fbm(q*.09)-.5, d = length(vec2(p.x+9.6,(p.z-6.)*.9));
    if (top) { c = grass(q,b); float ash = smoothstep(4.6,2.4,d+n0*3.), hi = smoothstep(2.9,3.7,p.y+n0*1.5)*step(-6.,p.x); vec3 ro = scan(q,.16,0.,b2)*vec3(1.9,1.5,1.35); c = mix(c,ro,ash); b = mix(b,b2,ash); c = mix(c,scan(q,.17,2.,b2)*vec3(1.5,1.4,1.28),hi); float a = atan(p.z-6.,p.x+9.6), on = smoothstep(.40,.60,sin(a*5.+3.3)*.5+.5+n0*1.3)*smoothstep(uPour*4.9+.1,uPour*4.9-.5,d); float pit = step(d,.72); on = max(on*smoothstep(0.,.1,uPour),pit); float cold = clamp(uCool*1.8-.8*fbm(q*.24),0.,1.)*(1.-pit); vec3 cr = scan(q,.22,0.,b2)*vec3(1.15,1.05,1.05); c = mix(c,cr,on); b = mix(b,b2*1.5,on); glow = on*fire(q,vec2(.03,-.12),1.05)*(1.-cold); glow += on*vec3(.9,.10,.006)*(1.-cold)*cold*1.2;
      float bz = 1.4+1.8*sin(p.x*.42+.9), rv = smoothstep(.62,.48,abs(p.z-bz))*smoothstep(-5.4,-4.4,p.x)*(1.-smoothstep(4.6,5.6,p.x)); float w = texture2D(uNoise,vec2(p.x*.16-uTime*.10,(p.z-bz)*.35)).r; c = mix(c, mix(vec3(.03,.17,.30),vec3(.55,.74,.86),smoothstep(.52,.78,w)), rv); b *= 1.-rv; c = mix(c, scan(q,.18,1.,b2)*vec3(1.35,1.10,.74), smoothstep(4.4,5.2,p.x+n0*2.)*(1.-rv)); }
    else { c = beds(q,p.y+.4,b)*.80; float cone = smoothstep(1.7,1.9,p.y+n0*.4)*smoothstep(4.7,4.3,d); vec3 co = scan(q,.18,0.,b2)*vec3(1.7,1.3,1.1)*(.8+.4*step(.5,fract((p.y+abs(p.x+9.6)*.7)*1.25))); c = mix(c,co,cone); if (p.x>-5.5 && p.x<5.2 || p.x<-13.) soil(q,over,c,b);
      if (front) {
        // the belt: made in the sea, pulled down, changed, melted
        float cy = mix(-7.9,-2.9,smoothstep(-9.,11.,p.x)*.55+.45*smoothstep(2.,12.5,p.x)), h = mix(1.35,1.15,smoothstep(-8.,10.,p.x)), s = (p.y-cy)/h+n0*.35; float belt = smoothstep(1.04,.98,abs(s))*step(-8.6,p.x); vec2 mv = vec2(q.x+uTime*.10,s*1.4);
        float ly = s*3.+.1*sin(mv.x*1.3), li = floor(ly); vec3 sed = (mod(li,3.)<.5 ? scan(vec2(mv.x,s),.24,1.,b2)*vec3(1.45,1.02,.50) : mod(li,3.)<1.5 ? scan(vec2(mv.x,s),.5,4.,b2)*vec3(1.4,1.2,1.1) : scan(vec2(mv.x,s),.24,5.,b2)*vec3(.62,.62,.74))*(1.-.45*smoothstep(.10,0.,min(fract(ly),1.-fract(ly))));
        float wy = s*2.2+.42*sin(mv.x*1.5)+.18*sin(mv.x*3.1+1.), bd = sin(wy*6.)*.5+.5; vec3 g = cell(vec2(mv.x*2.4,wy*4.)); vec3 met = mix(vec3(.055,.05,.065),vec3(.38,.30,.26),smoothstep(.25,.75,bd+(g.z-.5)*.5))*(.70+.5*g.z);
        float toM = smoothstep(4.6,2.2,p.x+n0*2.), toF = smoothstep(-3.6,-5.8,p.x+n0*2.); vec3 grey = vec3(dot(c,vec3(.33)))*.9; vec3 be = mix(mix(grey,sed,uSed),mix(sed*uSed+grey*(1.-uSed),met,uMet),toM); c = mix(c,be,belt); b *= 1.-belt*.6; float f = belt*toF*uMelt; glow += belt*vec3(1.,.17,.015)*smoothstep(3.,-6.,p.x)*uMet*.16; c *= 1.-f; glow = mix(glow,fire(q,vec2(-.10,.02),.92),f);
        // the chamber under the volcano and its pipe
        vec2 e = (p.xy-vec2(-10.2,-6.4))/vec2(3.2,2.1); float r = (length(e)-1.)*2.4+(texture2D(uNoise,q*.030).r-.5)*1.5+n0*.25; float pipe = abs(p.x+9.7+.25*sin(p.y*1.2))-.32-(texture2D(uNoise,vec2(.3,q.y*.04)).r-.5)*.35; pipe = max(max(pipe,-5.2-p.y),over); float in_ = max(smoothstep(px,-px,r),smoothstep(px,-px,pipe)); c *= 1.-in_; glow = mix(glow,fire(q,vec2(0.,-.16),1.)*mix(.55,1.,uFire),in_); glow += vec3(1.,.2,.025)*exp(-max(min(r,pipe),0.)*2.)*.35*(1.-in_)*step(over,0.);
        // rock that cooled below and never came out
        vec2 e2 = (p.xy-vec2(-4.6,-2.9))/vec2(2.5,1.6); float r2 = (length(e2)-1.)*2.+(texture2D(uNoise,q*.034+.3).r-.5)*1.5+n0*.2, i2 = smoothstep(px,-px,r2), ag = uSolid*1.4-.4*cell(q*3.2).z, so = smoothstep(0.,.18,ag); c = mix(c,granite(q)*so,i2); b *= 1.-i2; glow = mix(glow+vec3(1.,.2,.025)*exp(-max(r2,0.)*1.6)*(1.-uSolid)*.35,fire(q,vec2(.03,.05),1.05)*(1.-so)+vec3(1.,.13,.010)*.12*so*(1.-uSolid),i2); c *= 1.-.5*smoothstep(.1,0.,abs(r2))*so; } }`,
  async make({ u, forest, put, atoms, FRONT }) {
    const wood = await forest(150), at = []; for (let i = 0; i < 1500 && at.length < 150; i++) { const x = mix(-14.5, 4.6, rnd(i)), z = mix(-7.6, 5.7, rnd(i, 1)); if (Math.hypot(x + 9.6, (z - 6) * .9) < 4.4 || Math.abs(z - (1.4 + 1.8 * Math.sin(x * .42 + .9))) < 1.1 && x > -6 || base(x, z) > 3.2) continue; at.push([x, base(x, z), z, .14 + .13 * rnd(i, 2)]) } wood.set((i) => at[i])
    // which part of the way each step shows
    const PART = [[.80, .96], [.10, .47], [.47, .70], [.68, .96], [0, 1]]
    return (t, time, dt, S) => {
      const p = Math.min(4, Math.floor(t)), k = Math.min(1, t - p); u.uSed.value = p < 1 ? 0 : p > 1 ? 1 : soft(k, .40, .75); u.uMet.value = p < 2 ? 0 : p > 2 ? 1 : soft(k, .20, .70); u.uMelt.value = p < 3 ? 0 : p > 3 ? 1 : soft(k, .15, .50); u.uFire.value = 1; u.uPour.value = p < 1 ? mix(.02, 1, soft(k, .22, .52)) : 1; u.uCool.value = p < 1 ? soft(k, .54, .80) : p === 3 ? 1 - soft(k, .70, .82) : 1; u.uSolid.value = p < 1 ? soft(k, .58, .95) : 1; if (p === 3 && k > .6) u.uPour.value = mix(.02, 1, soft(k, .70, .96))
      for (let i = 0; i < 22; i++) { const q = (rnd(i, 6) + time * .07) % 1; S.push({ x: -9.6 + (rnd(i, 7) - .5) * .7 + q * q * 3.5, y: 6 + q * 6, z: 5.2 - q, size: .9 + 3.6 * q, kind: rnd(i, 9), spin: i + q, alpha: .42 * Math.min(1, q * 5) * (1 - q), glow: .6 * (1 - q) ** 5 }) }
      // white arrows travel along the way
      const [a, b] = PART[p], n = p === 4 ? 9 : 4, on = soft(k, .10, .20); for (let i = 0; i < 10; i++) { if (i >= n) { put(i, [0, 0, 0], [0, 0, 0], 0); continue } const q = (time * (p === 4 ? .035 : .10) + i / n) % 1, w = a + (b - a) * q, [x, y] = along(w), [x1, y1] = along(w + .035); put(i, [x, y, FRONT + .5], [x1, y1, FRONT + .5], on * (p === 4 ? 1.1 : Math.sin(q * 3.14) * 1.2), .5) }
      // sand and mud that sink into the sea
      if (p >= 1) for (let i = 0; i < 120; i++) { const q = (rnd(i) + time * .08) % 1, x1 = mix(6.6, 13.8, rnd(i, 1)), fl = base(x1, 5.7), y = mix(-.05, fl + .05, q); atoms.ball([mix(5.4, x1, Math.min(1, q * 1.6)), Math.max(y, base(mix(5.4, x1, Math.min(1, q * 1.6)), 5.7) + .05), 5.85 - .4 * rnd(i, 2)], .05, i % 2 ? [.92, .60, .22] : [.36, .30, .30]) }
    }
  },
})
export async function buildChapter(kit) {
  const R = rockKit(kit), C = await cubeKit(kit, R), P = { granite: [0, -3.4], sandstone: [4.7, 1.5], gneiss: [-4.7, 1.5] }
  const MAKE = {
    round: () => round(kit, R), breaking: () => breaking(kit, R, X.breaking), bed: () => bed(kit, R, X.bed), layers: () => layers(kit, R, X.layers), grains: () => grains(kit, R, X.grains),
    // three stones on the ground and the ways between them
    ways: async () => C.scene(X.ways, null, (g, { add, put }) => { Object.entries(P).forEach(([n, [x, z]], i) => add(n, [x, 1.25, z], 1.3, { turn: .35 - i * .3 }))
      // each arrow: from, to, sideways, when, colour. Blue: breaks and settles. Orange: heat and pressure. Red: melts and cools
      const BL = [.45, .78, 1], OR = [1, .62, .20], RD = [1, .24, .12], G = P.granite, S = P.sandstone, N = P.gneiss, A = [[G, S, .42, .14, BL], [S, N, .42, .34, OR], [N, G, .42, .54, RD], [G, N, .42, .34, OR], [N, S, .42, .14, BL], [S, G, .42, .54, RD]]
      return (t) => A.forEach(([a, b, o, w, c], i) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), e = [d[0] / l, d[1] / l], n = [-e[1] * o, e[0] * o], k = soft(t, w, w + .10), s = 1.75, f = mix(s + .3, l - s, k); put(i, [a[0] + e[0] * s + n[0], .7, a[1] + e[1] * s + n[1]], [a[0] + e[0] * f + n[0], .7, a[1] + e[1] * f + n[1]], k * 1.1, .44, c) }) }),
  }
  return runChapter(kit, { X, kindOf: (s) => s.scene, MAKE })
}
