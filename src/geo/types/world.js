import { CRYSTALS, GRAIN, puffMaker, random, smoothstep as sm, trees } from '../scenery.js'
import { NOISE_GLSL } from '../stage.js'
import { S, fbm, make } from './shapes.js'

// Six kinds of volcano on one block of land. Changing the kind makes the land itself change shape.
// Values: grow (the mountain is built, coat by coat), flow (lava spreads), erupt, cut (z of the slice), hot (magma below).

const BOT = -8.6, ORDER = ['shield', 'composite', 'cinder', 'dome', 'caldera', 'fissure']
const LOOK = { // rock on top: tile, tint; grass up to this height; snow above; fire: [height, spread, amount, length of the crack, bursts]; plume: [height, width, darkness, amount]; sticky 0 runny – 1 sticky; ch: chamber [half width, half height, y]
  shield: { tile: 5, tint: [.36, .31, .32], grass: 1.15, snow: 9, fire: [.55, .75, .7, 0, 0], plume: [1.6, .7, .05, .25], sticky: 0, ch: [3.4, 1.1, -5.6], pipe: .24 },
  composite: { tile: 5, tint: [.62, .52, .46], grass: 1.2, snow: 5.2, fire: [1, .8, .8, 0, 0], plume: [7, 1.2, .8, 1], sticky: .45, ch: [2.6, 1.3, -5.7], pipe: .2 },
  cinder: { tile: 6, tint: [.62, .50, .46], grass: .22, snow: 9, fire: [1.15, 1.5, 1.15, 0, 1], plume: [2.4, .7, .35, .45], sticky: .5, ch: [1.2, .7, -6.6], pipe: .15 },
  dome: { tile: 5, tint: [.95, .86, .80], grass: .3, snow: 9, fire: [0, 0, 0, 0, 0], plume: [3, .8, .12, .55], sticky: 1, ch: [2.2, 1.2, -5.9], pipe: .34 },
  caldera: { tile: 5, tint: [.66, .57, .50], grass: 1.25, snow: 9, fire: [1.5, 1.6, 1, 0, 0], plume: [10, 2.8, .9, 1], sticky: .8, ch: [5, 1.5, -5.9], pipe: .3 },
  fissure: { tile: 4, tint: [.30, .29, .31], grass: 1.2, snow: 9, fire: [.6, .35, 1, 10.5, 0], plume: [1.5, 1, .1, .3], sticky: 0, ch: [3.6, .8, -7.3], pipe: .17 },
}
const HEAD = /* glsl */`
uniform highp sampler2DArray uRock; uniform sampler2D uLand, uLava; uniform float uCut, uGrow, uFlow, uHot, uTall, uSticky, uGrass, uSnow, uTile, uPipe, uFall, uErupt; uniform int uKind; uniform vec3 uTint, uCh; varying vec3 vAt; varying float vTop;
${CRYSTALS}
vec4 tile(vec2 q, float k){ return texture(uRock, vec3(q, k)); }
vec2 onLand(vec3 p){ return (p.xz+${S}.)/${2 * S}.; }`

// the inside of the ground, for a point on a cut face
const INSIDE = (q) => /* glsl */`
  if (vAt.z > uCut+.001) discard;
  vec2 q = ${q}; float close = smoothstep(26.,5.,vViewPosition.z), n1 = texture2D(uNoise,q*.21).r-.5, n2 = texture2D(uNoise,q*.07+vAt.z*.02).r-.5; vec4 ld = texture2D(uLand, onLand(vAt)); float r = length(vAt.xz);
  vec3 col = vec3(0.), glowing = vec3(0.); float sd = 9.;
  float s = vAt.y+n2*.9+n1*.12; { float k = s>-1.1?1.:s>-1.9?2.:s>-3.1?3.:s>-4.5?4.:s>-6.4?5.:6.; float e = min(min(min(abs(s+1.1),abs(s+1.9)),min(abs(s+3.1),abs(s+4.5))),abs(s+6.4)); float bed = k<1.5?11.:k<2.5?8.:k<3.5?15.:4.; col = tile(vec2(q.x,s)*vec2(.3,.34),k).rgb*(.84+.24*sin(s*bed+n1*1.5))*(.42+.58*smoothstep(0.,.07,e)); }
  float base = -.12+n2*.3; bool mount = vAt.y > base;
  float ring = 0., ly = vAt.y; if (uKind==4) { ring = smoothstep(4.85,4.65,r)*uFall; ly += ring*(4.9-.45*r); }
  float d = ld.b-ly; // depth below the skin of the finished mountain
  if (mount || (uKind==4 && ring>.5 && d < ld.b+.3)) {
    vec3 lava = tile(vec2(q.x,d)*vec2(.34,.5),4.).rgb*vec3(.34,.36,.42), ash = tile(vec2(q.x,d)*vec2(.4,.6),2.).rgb*vec3(.72,.60,.50); float w = d+n1*.22;
    if (uKind==0) { float b = fract(w*3.4), id = floor(w*3.4); col = lava*(.75+.75*hash(vec2(id,2.)))*(.45+.55*smoothstep(0.,.16,b)); col = mix(col, vec3(.17,.055,.03), smoothstep(.86,1.,b)*.8); } // hundreds of thin lava sheets
    else if (uKind==1 || uKind==4) { float b = w*1.55+.25*sin(w*2.7), id = floor(b), f = fract(b); col = mod(id,2.)<.5 ? lava*1.25 : ash*(.8+.3*sin(w*46.)); col *= .5+.5*smoothstep(0.,.1,min(f,1.-f)); } // lava, ash, lava, ash
    else if (uKind==2) { float slope = r<1.2 ? vAt.y-(r)*1.1 : d; float b = fract(slope*2.6+n1*.4); vec3 c = crystals(q, .13); col = mix(vec3(.21,.07,.04), vec3(.055,.045,.045), step(.45,c.x))*(.55+.9*c.y)*(.4+.6*smoothstep(0.,.2,c.z))*(.75+.4*b); } // loose cinders
    else if (uKind==3) { if (r<3.4) { float o = length(vec3(vAt.x,vAt.y*1.12,vAt.z)); float b = o*2.6+n1*.9; col = tile(q*.5,5.).rgb*vec3(2.3,2.05,1.95)*(.7+.42*sin(b*6.28)); glowing += col*vec3(3.6,.45,.04)*smoothstep(2.7,.6,o)*uHot; } else col = ash*.8; } // one lump, swelling from inside
    else { float b = w*2.35, id = floor(b), f = fract(b); vec3 c = crystals(vec2(q.x*2.4+id*3.7, id*9.), 1.); float x = q.x*4.2+hash(vec2(id,4.))*7.+n1*.5; float j = abs(fract(x)-.5); col = lava*(1.+.5*hash(vec2(id,8.)))*(.5+.5*smoothstep(.5,.43,j)*smoothstep(.0,.14,f)); col = mix(col, vec3(.19,.06,.03), smoothstep(.84,.97,f)*.85); } // sheets with standing columns
    if (uKind==4) col *= 1.-.7*smoothstep(.12,.02,abs(r-4.75))*uFall;
  }
  if (close > .05) col *= mix(vec3(1.), .35+1.3*texture2D(uGrain,q*.9).bbb, close*.75);
  glowing += col*vec3(1.4,.2,.03)*smoothstep(-6.8,-9.,vAt.y+n1);
  // chamber and pipe
  vec3 c0 = vec3(vAt.x, vAt.y-uCh.z, vAt.z*.9); float ch = (length(c0/vec3(uCh.x,uCh.y,uCh.x))-1.)*min(uCh.x,uCh.y)+n1*.35; float up = vTop-vAt.y;
  float wob = .1*sin(vAt.y*1.3); float pp = uKind==5 ? abs(vAt.x+2.+.35*sin(vAt.z*.8)-wob)-uPipe : length(vec2(vAt.x-wob,vAt.z))-uPipe*(1.+.8*smoothstep(-3.6,uCh.z,vAt.y)); pp = max(pp, uCh.z-vAt.y);
  if (uKind==1) { float t = vAt.y; pp = min(pp, max(abs(vAt.x-(.1+2.9*smoothstep(-3.,1.1,t)))-.07+abs(vAt.z)*.3, max(t-1.5,-3.-t))); }
  float gone = uKind==4 ? uFall : 0.; // the chamber of a caldera empties and the roof drops into it
  if (gone > 0.) { float lvl = uCh.z+uCh.y*(1.-1.7*gone)+n1*.4; if (ch < 0. && vAt.y > lvl) { vec3 c = crystals(q+2., .55); col = tile(q*.6+c.xy,4.).rgb*(.35+.9*c.y)*(.25+.75*smoothstep(0.,.14,c.z)); glowing += col*vec3(3.,.4,.03)*smoothstep(1.2,0.,vAt.y-lvl); ch = max(ch, lvl-vAt.y) ; ch = 9.; } if (r<4.6) pp = mix(pp, 9., step(.12,gone)); }
  sd = min(ch, pp); float body = smoothstep(.03,-.03,sd), bake = exp(-max(sd,0.)/.4); col *= 1.-.4*bake; glowing += col*vec3(5.,.7,.06)*bake*bake*uHot*(1.-body);
  vec3 mag = heat(melt(q*.34, vec2(.03, pp<ch?.7:.12), .3)+.12-.35*smoothstep(-.3,0.,sd)); col = mix(col, vec3(.03), body); glowing = mix(glowing, mag*uHot, body);
  float dep = vTop-vAt.y, so = smoothstep(.2,.08,dep+n1*.2)*step(vTop,uGrass)*(1.-body); col = mix(col, tile(q*.6,7.).rgb*.7, so);`

// the skin of the land, with lava on it
const SKIN = /* glsl */`
  if (vAt.z > uCut+.001) discard;
  vec2 q = vAt.xz; float close = smoothstep(30.,6.,vViewPosition.z), n1 = texture2D(uNoise,q*.21).r-.5; vec3 fl = normalize(cross(dFdx(vAt),dFdy(vAt))); fl *= sign(fl.y); float steep = 1.-fl.y; vec3 w3 = pow(abs(fl),vec3(3.)); w3 /= w3.x+w3.y+w3.z;
  vec3 rk = tile(vAt.zy*.42,uTile).rgb*w3.x+tile(q*.42,uTile).rgb*w3.y+tile(vAt.xy*.42,uTile).rgb*w3.z; float g3 = texture2D(uGrain,vAt.zy*.9).r*w3.x+texture2D(uGrain,q*.9).r*w3.y+texture2D(uGrain,vAt.xy*.9).r*w3.z;
  vec3 col = rk*uTint*(.5+1.*g3)*(.7+.6*texture2D(uNoise,q*.11).b), glowing = vec3(0.); float r = length(q);
  if (uKind==2) { vec3 c = crystals(q, .1); col = mix(col, mix(vec3(.24,.075,.04),vec3(.05,.04,.04),smoothstep(.2,.7,c.x+n1))*(.6+.7*c.y), smoothstep(5.2,4.6,r)); col = mix(col, vec3(.33,.09,.04), smoothstep(1.7,.9,r)*.6); }
  if (uKind==3 && r<3.5) { vec3 c = crystals(q+n1*.4+vAt.y*.4, .42); col *= (.55+.8*c.y)*(.3+.7*smoothstep(0.,.13,c.z)); glowing += heat(.85-c.z*5.)*smoothstep(.16,0.,c.z)*uHot*smoothstep(3.3,.8,r+n1*2.)*.8; }
  if (uKind==0) { float a = atan(q.y,q.x), st = texture2D(uNoise,vec2(a*1.9,r*.045)).r+.5*texture2D(uNoise,vec2(a*5.,r*.09)).g; col *= mix(.55,1.5,smoothstep(.55,.95,st)); } // old flows, side by side
  if (uKind==1 || uKind==4) { float bd = sin((vAt.y+n1*.35)*9.); col *= 1.+.22*bd*steep*2.; }
  if (uKind==5) { float bd = smoothstep(.2,.5,steep); vec3 c = crystals(vec2(q.x+q.y,vAt.y*.15)*2.2, .5); col *= mix(1., .45+.7*smoothstep(0.,.2,c.z), bd); }
  float gr = smoothstep(uGrass+.35,uGrass-.35,vAt.y+n1*.9)*smoothstep(.46,.24,steep+n1*.12)*(uKind==4 ? smoothstep(4.6,5.,r) : 1.); vec3 lawn = tile(q*.33,7.).rgb*(.55+.9*texture2D(uNoise,q*.05).r); lawn *= mix(vec3(1.),vec3(.45,.75,.5),smoothstep(.5,.62,texture2D(uNoise,q*.09).g)); col = mix(col, lawn*mix(1.,.3+1.4*texture2D(uGrain,q*.9).g,close), gr);
  float sn = smoothstep(uSnow-.3,uSnow+.5,vAt.y+n1*1.6)*smoothstep(.72,.4,steep)*(1.-uErupt); col = mix(col, vec3(.72,.77,.84), sn);
  // lava: time it came, how much of it is here, which way it runs
  vec4 lv = texture2D(uLava, onLand(vAt)); float age = uFlow-lv.r, here = smoothstep(.12,.42,lv.g+(texture2D(uNoise,q*1.3).r-.5)*.3)*smoothstep(-.004,.012,age)*step(.004,uFlow); vec2 dir = lv.ba;
  if (here > .003) {
    float young = max(exp(-max(age,0.)*(2.2+uSticky*2.)), uErupt*(1.-.75*lv.r)*mix(.95,.45,uSticky)*(1.-.5*smoothstep(.72,1.,uFlow)*(1.-uSticky))), mid = smoothstep(.35,.95,lv.g); vec2 side = vec2(-dir.y,dir.x); vec2 lq = vec2(dot(q,dir),dot(q,side));
    // runny: a bright river under a thin skin that breaks and wrinkles into ropes
    float rope = .5+.5*sin(dot(q,dir)*34.+6.*texture2D(uNoise,q*.7).r+8.*mid); float riv = melt(q*.75, dir*1.5, .22+.45*(1.-young)); float run = riv+.34*mid*young-.30*(1.-mid)-.30*(1.-young);
    vec3 rc = vec3(.030,.027,.030)*(.6+.8*rope*close+.4*g3);
    // sticky: a slow heap of dark blocks. Only the gaps between them, and the front, glow
    vec3 bl = crystals(q-dir*uTime*.012, .34); vec3 b2 = crystals(q-dir*uTime*.012+4., .13); float gap = smoothstep(.17,.0,bl.z)*.75+smoothstep(.12,.0,b2.z)*.25; float nose = smoothstep(.09,.0,age);
    float stick = gap*(.35+.75*young)+nose*.42+.12*(texture2D(uNoise,q*.6-dir*uTime*.004).r-.5)-.08; vec3 sc = mix(vec3(.075,.066,.066),uTint*.16,.4)*(.45+1.1*bl.y)*(.35+.65*smoothstep(0.,.2,bl.z));
    col = mix(col, mix(rc,sc,uSticky), here); glowing = mix(glowing, mix(heat(run), heat(stick*1.05), smoothstep(.25,.75,uSticky)), here);
  }
  glowing += col*vec3(3.4,.5,.05)*(1.-here)*smoothstep(.0,.3,lv.g)*smoothstep(0.,.05,age)*exp(-max(age,0.)*3.)*(1.-uSticky*.6)*step(.004,uFlow);
  float pit = uKind==0 ? smoothstep(1.2,.95,r+n1*.2) : uKind==1 ? smoothstep(.42,.2,r) : uKind==2 ? smoothstep(.5,.2,r) : uKind==5 ? smoothstep(.2,.06,abs(q.x+2.+.35*sin(q.y*.8))) : 0.; glowing = mix(glowing, heat(melt(q*.8,vec2(.12,.07),.3)+.08), pit*max(uErupt,uHot*.7)*step(.98,uGrow));
  float grain = g3;`

export async function buildTypes({ THREE, scene, renderer, sun, texture, uniforms, smoke, small, calm }) {
  const atlas = await texture('/geo/bodies/rock.webp')
  const ctx = Object.assign(document.createElement('canvas'), { width: 512, height: 4096 }).getContext('2d', { willReadFrequently: true }); ctx.drawImage(atlas.image, 0, 0); atlas.dispose()
  const rock = new THREE.DataArrayTexture(new Uint8Array(ctx.getImageData(0, 0, 512, 4096).data.buffer), 512, 512, 8)
  Object.assign(rock, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true })
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 15, bottom: -14 }); sun.shadow.camera.updateProjectionMatrix()

  const N = small ? 145 : 241, M = N * N, made = {}, get = (k) => made[k] ??= make(k, N)
  const land4 = new Float32Array(M * 4), lava4 = new Float32Array(M * 4)
  const map = (a) => { const t = new THREE.DataTexture(a, N, N, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = renderer.extensions.has('OES_texture_float_linear') ? THREE.LinearFilter : THREE.NearestFilter; return t }
  const landMap = map(land4), lavaMap = map(lava4)
  const val = (v) => ({ value: v })
  const u = { uRock: val(rock), uLand: val(landMap), uLava: val(lavaMap), uCut: val(S), uGrow: val(1), uFlow: val(0), uHot: val(0), uTall: val(1), uSticky: val(0), uGrass: val(1), uSnow: val(9), uTile: val(5), uPipe: val(.2), uFall: val(0), uErupt: val(0), uKind: val(1), uTint: val(new THREE.Vector3(1, 1, 1)), uCh: val(new THREE.Vector3(2, 1, -5)) }
  const paint = (body, key) => {
    const m = new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float top; varying vec3 vAt; varying float vTop;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vTop = top;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE_GLSL}\n${GRAIN}\n${HEAD}`)
        .replace('#include <map_fragment>', body + '\n diffuseColor.rgb = col; vec2 gu = q*1.15; float g0 = texture2D(uGrain,gu).r; vec2 slope = vec2(texture2D(uGrain,gu+dFdx(gu)).r-g0, texture2D(uGrain,gu+dFdy(gu)).r-g0);')
        .replace('#include <normal_fragment_maps>', 'normal = bumpy(normal, -vViewPosition, slope, .045+.03*close);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += glowing;')
    }
    m.customProgramCacheKey = () => 'types' + key
    return m
  }

  // ---- land
  const pos = new Float32Array(M * 3), nor = new Float32Array(M * 3), ix = [], y = new Float32Array(M), xs = Float32Array.from({ length: N }, (_, i) => -S + 2 * S * i / (N - 1))
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; pos[k * 3] = xs[i]; pos[k * 3 + 2] = xs[j]; if (i < N - 1 && j < N - 1) ix.push(k, k + N, k + 1, k + 1, k + N, k + N + 1) }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('top', new THREE.BufferAttribute(new Float32Array(M), 1)); geo.setIndex(ix)
  const ground = new THREE.Mesh(geo, paint(SKIN, 'skin')); ground.receiveShadow = ground.castShadow = true; ground.frustumCulled = false; scene.add(ground)
  const high = (x, z) => { const a = Math.min(N - 1.001, Math.max(0, (x + S) / (2 * S) * (N - 1))), b = Math.min(N - 1.001, Math.max(0, (z + S) / (2 * S) * (N - 1))), i = Math.floor(a), j = Math.floor(b), k = j * N + i, s = a - i, t = b - j; return (y[k] * (1 - s) + y[k + 1] * s) * (1 - t) + (y[k + N] * (1 - s) + y[k + N + 1] * s) * t }
  let cut = S
  const face = (put, normal, q) => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(N * 6), t = new Float32Array(N * 2), m = new Float32Array(N * 6), id = []
    for (let i = 0; i < N; i++) { m.set([...normal, ...normal], i * 6); if (i) id.push(...(normal[0] - normal[2] > 0 ? [i * 2, i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1] : [i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1])) } // turned the right way round, or the light falls on the wrong side
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); g.setAttribute('top', new THREE.BufferAttribute(t, 1)); g.setIndex(id)
    const mesh = new THREE.Mesh(g, paint(INSIDE(q), q)); mesh.receiveShadow = mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh)
    return () => { for (let i = 0; i < N; i++) { const [x, z] = put(i), h = high(x, z); p.set([x, BOT, z, x, h, z], i * 6); t[i * 2] = t[i * 2 + 1] = h } g.attributes.position.needsUpdate = g.attributes.top.needsUpdate = true }
  }
  const faces = [face((i) => [xs[i], cut], [0, 0, 1], 'vAt.xy'), face((i) => [xs[i], -S], [0, 0, -1], 'vAt.xy+3.'), face((j) => [S, Math.min(cut, xs[j])], [1, 0, 0], 'vAt.zy'), face((j) => [-S, Math.min(cut, xs[j])], [-1, 0, 0], 'vAt.zy+5.')]

  // ---- the lake that fills a caldera
  const lakeMat = new THREE.MeshPhysicalMaterial({ color: 0x0a6fa8, roughness: .08, transparent: true, opacity: 0, clearcoat: 1 })
  lakeMat.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform sampler2D uNoise; uniform float uTime, uCut;').replace('#include <color_fragment>', 'if (vAt.z > uCut) discard;').replace('#include <normal_fragment_maps>', 'vec3 wa = texture2D(uNoise,vAt.xz*.34+uTime*.011).rgb, wb = texture2D(uNoise,vAt.xz*.8-uTime*.017).rgb; normal = normalize(normal+mat3(viewMatrix)*vec3((wa.r-.5)*.3+(wb.b-.5)*.2,0.,(wa.b-.5)*.3+(wb.r-.5)*.2));') }
  const lake = new THREE.Mesh(new THREE.CircleGeometry(5, 64).rotateX(-Math.PI / 2), lakeMat); lake.renderOrder = 2; scene.add(lake)

  // ---- woods, burnt where the lava comes
  const [tree, leaf] = trees(uniforms), rnd = random(17), wood = [], want = small ? 1600 : 5200
  for (let k = 0; k < 90000 && wood.length < want; k++) { const x = (rnd() * 2 - 1) * 11.8, z = (rnd() * 2 - 1) * 11.8; if (fbm(x * .42 + 3, z * .42 + 8, 4) + rnd() * .16 > .6) wood.push([x, z, .05 + rnd() * .055, rnd() * 6.3, .85 + rnd() * .4]) }
  const crowns = new THREE.InstancedMesh(tree, leaf, wood.length), col = new THREE.Color(), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v0 = new THREE.Vector3(), v1 = new THREE.Vector3()
  wood.forEach((_, i) => crowns.setColorAt(i, col.setHSL(.2 + rnd() * .09, .42 + rnd() * .2, .04 + rnd() * .05))); crowns.castShadow = crowns.receiveShadow = true; crowns.frustumCulled = false; scene.add(crowns)

  // ---- clouds, plume, fire
  const puffs = puffMaker({ scene, uniforms, smoke }), below = puffs(small ? 60 : 120, -5), plume = puffs(small ? 80 : 150, 6), cl = []
  for (let i = 0; i < (small ? 14 : 24); i++) cl.push({ t: i * 2.399, r: 19 + rnd() * 24, y: -14.5 - rnd() * 3, size: 12 + rnd() * 12, kind: rnd(), spin: (rnd() - .5) * .9, alpha: .95 })
  for (const [t, r, h, k] of [[3.7, 28, -3, 1.7], [4.6, 32, -1, 2], [2.7, 28, -6, 1.5], [5.4, 28, -5, 1.6], [.1, 27, -8, 1.3]]) for (let i = 0; i < (small ? 7 : 18); i++) { const o = rnd() + rnd() - 1, a = Math.max(0, 1 - Math.abs(o) * 1.5) * rnd(); cl.push({ t: t + o * .18 * k, r: r + (rnd() - .5) * 3, y: h + a * 4.2 * k, size: (2.7 + rnd() * 2.7) * k * (1.15 - a * .35), kind: rnd(), spin: (rnd() - .5) * .8, alpha: .97 }) }
  const Q = small ? 80 : 150, pf = Array.from({ length: Q }, (_, i) => ({ born: i / Q, a: rnd() * 6.3, r: Math.sqrt(rnd()), kind: rnd(), spin: rnd() * 6.3, w: rnd(), l: rnd() * 2 - 1 }))
  const F = small ? 260 : 700, fr = new Float32Array(F * 4); for (let i = 0; i < F * 4; i++) fr[i] = rnd()
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(F * 3), 3)); fg.setAttribute('r', new THREE.BufferAttribute(fr, 4))
  const fu = { uFire: val(new THREE.Vector4()), uLine: val(0), uMouth: val(0), uBurst: val(0) }
  const fire = new THREE.Points(fg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...uniforms, ...u, ...fu },
    vertexShader: `attribute vec4 r; uniform float uTime, uErupt, uLine, uMouth, uBurst, uCut; uniform vec4 uFire; varying float vT; varying float vOut; void main(){ float life = 1.3+r.z*1.3; float born = mix(r.x, floor(r.x*3.)/3.+r.x*.09, uBurst), n = uTime/life*mix(1.,.62,uBurst)+born, t = fract(n)*life; float a = r.y*6.283, s = pow(r.w,1.4)*uFire.y; float zz = uLine*(r.z*2.-1.); vec3 at = uLine>0. ? vec3(-2.-.35*sin(zz*.8),0.,zz) : vec3(0.);
      vec3 p = at+vec3(cos(a)*s*t, uMouth+(3.+r.z*3.)*uFire.x*t-3.6*t*t, sin(a)*s*t); vT = t/life; vOut = step(uCut,p.z); vec4 q = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*q; gl_PointSize = mix(${small ? '105.' : '125.'}, 210., uBurst*r.w)*(1.-vT*.6)*uFire.z*uErupt/-q.z*(projectionMatrix[1][1]/3.7)*${small ? '1.3' : '1.5'}; }`,
    fragmentShader: 'varying float vT, vOut; void main(){ if (vOut > .5) discard; float d = length(gl_PointCoord-.5)*2.; float k = smoothstep(1.,.0,d); vec3 c = mix(vec3(3.2,1.6,.4), vec3(1.5,.14,.01), vT); gl_FragColor = vec4(c*k*k, k); }',
  })); fire.frustumCulled = false; fire.renderOrder = 7; scene.add(fire)
  const glow = new THREE.PointLight(0xff6a1e, 0, 16, 1.6), hearth = new THREE.PointLight(0xff5512, 0, 12, 1.7); hearth.position.set(0, -5, 2.4); scene.add(glow, hearth)

  // ---- one kind turns into another
  let kind = null, from = null, t01 = 1, was = ''
  const even = { grow: .1, flow: .08 }
  const dress = (k) => { const L = LOOK[k]; u.uKind.value = ORDER.indexOf(k); u.uTint.value.set(...L.tint); u.uTile.value = L.tile; u.uGrass.value = L.grass; u.uSnow.value = L.snow; u.uSticky.value = L.sticky; u.uPipe.value = L.pipe; u.uCh.value.set(...L.ch); u.uTall.value = get(k).top; even.flow = get(k).speed
    const g = get(k); for (let i = 0; i < M; i++) { lava4[i * 4] = g.arrive[i]; lava4[i * 4 + 1] = g.cover[i]; lava4[i * 4 + 2] = g.dirX[i]; lava4[i * 4 + 3] = g.dirZ[i] } lavaMap.needsUpdate = true }
  let late = 0 // trees and shadows follow the land, but not in every single frame: that is slow
  const shape = (v) => {
    const g = get(kind), fall = kind === 'caldera' ? sm(.34, .72, v.grow) : 0, key = [kind, t01.toFixed(3), v.grow.toFixed(3), v.flow.toFixed(3), v.cut.toFixed(3)].join(); u.uFall.value = fall
    if (key === was) { if (late) { late = 0; dressUp(v) } return } was = key; cut = v.cut; const e = sm(0, 1, t01), down = kind === 'caldera' ? 0 : (1 - v.grow) * (g.top + .3)
    for (let k = 0; k < M; k++) {
      const full = kind === 'caldera' ? g.layer[k] * (1 - fall) + g.H[k] * fall : g.H[k], ground = .1 * land0[k]; let h = down > 0 ? Math.max(Math.min(full, ground), full - down) : full
      const a = v.flow - g.arrive[k]; if (a > 0 && v.flow > .004) h += g.thick[k] * Math.min(1, a * 14)
      if (from) h = from[k] * (1 - e) + h * e
      y[k] = pos[k * 3 + 1] = h; land4[k * 4] = full; land4[k * 4 + 2] = g.layer[k]
    }
    landMap.needsUpdate = true; const d = 4 * S / (N - 1)
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, a = (y[k - (i ? 1 : 0)] - y[k + (i < N - 1 ? 1 : 0)]) / d, c = (y[k - (j ? N : 0)] - y[k + (j < N - 1 ? N : 0)]) / d, l = Math.hypot(a, 1, c); nor[k * 3] = a / l; nor[k * 3 + 1] = 1 / l; nor[k * 3 + 2] = c / l }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; faces.forEach((f) => f())
    if ((late = (late + 1) % 5) === 1) dressUp(v)
  }
  const dressUp = (v) => {
    const L = LOOK[kind], g = get(kind)
    wood.forEach(([x, z, s, t, hh], i) => { const h = high(x, z), k = Math.round((z + S) / (2 * S) * (N - 1)) * N + Math.round((x + S) / (2 * S) * (N - 1)), sx = high(x + .15, z) - h, sz = high(x, z + .15) - h, no = z > cut - .08 || h > L.grass || Math.hypot(sx, sz) > .11 || (kind === 'caldera' && Math.hypot(x, z) < 4.9 && h < .6) || (g.cover[k] > .1 && g.arrive[k] < v.flow + .015 && v.flow > .004), q = no ? 0 : s; crowns.setMatrixAt(i, m4.compose(v0.set(x, h - .015, z), qt.setFromAxisAngle(up, t), v1.set(q, q * hh, q))) })
    crowns.instanceMatrix.needsUpdate = true; renderer.shadowMap.needsUpdate = true
  }
  const land0 = Float32Array.from({ length: M }, (_, k) => fbm(xs[k % N] * .7, xs[Math.floor(k / N)] * .7, 3) - .5)
  const white = new THREE.Color(.95, .95, .97), ash = new THREE.Color(.23, .205, .2)
  return {
    state: ['grow', 'flow', 'erupt', 'cut', 'hot'], rates: { cut: 1.6, erupt: 1.2, hot: 1.4, dark: 1.6 }, even, fill: .6,
    onStep(s, jump) { if (s.kind === kind) return; from = kind && !jump ? Float32Array.from(y) : null; kind = s.kind; t01 = from ? 0 : 1; dress(kind); was = '' },
    solid: (x, h, z, v) => x > -S && x < S && z > -S && z < v.cut && h > BOT && h < 8 && h < high(x, z),
    frame(v, time, dt, camera) {
      if (t01 < 1) t01 = Math.min(1, t01 + dt / 1.7)
      u.uCut.value = v.cut; u.uGrow.value = v.grow; u.uFlow.value = v.flow; u.uHot.value = v.hot; u.uErupt.value = v.erupt
      shape(v)
      const L = LOOK[kind], line = L.fire[3], calmNow = kind === 'caldera' ? sm(.75, .5, v.grow) : 1, e = v.erupt * calmNow, mouth = line ? high(-2, 0) : high(.01, -.01)
      fire.visible = e > .03 && L.fire[2] > 0; fu.uFire.value.set(L.fire[0], L.fire[1], L.fire[2] * calmNow, 0); fu.uLine.value = line; fu.uBurst.value = L.fire[4]; fu.uMouth.value = mouth
      const flick = 1 + (calm ? 0 : .12 * Math.sin(time * 9.1) * Math.sin(time * 5.3)); glow.position.set(line ? -2 : 0, mouth + .9, .4); glow.intensity = e * (kind === 'dome' ? 9 : 42) * flick; hearth.intensity = v.hot * (v.cut < 6 ? 26 : 0) * (1 - u.uFall.value * .7) * flick
      const fillUp = kind === 'caldera' ? sm(.76, 1, v.grow) * (t01 < 1 ? 0 : 1) : 0; lake.visible = fillUp > .01; lake.position.y = -.85 + 1.35 * fillUp; lakeMat.opacity = .95 * Math.min(1, fillUp * 3)
      below.set(cl.map((c) => Object.assign(c, { x: Math.cos(c.t + time * .003) * c.r, z: Math.sin(c.t + time * .003) * c.r })), camera)
      const [tall, wide, dark, much] = L.plume, list = []; plume.m.material.uniforms.uTint.value.copy(white).lerp(ash, dark)
      const amount = Math.max(e, .22 * v.hot * (kind === 'fissure' ? 0 : calmNow)) * much
      if (amount > .02) for (const s of pf) {
        if (s.w > .12 + amount) continue
        const t = (s.born + time * (.045 + .03 * dark)) % 1, spread = .25 + t * (.6 + wide * .9) + wide * 1.7 * sm(.5, 1, t) * dark, sw = s.a + t * 2.2
        s.x = (line ? -2 : 0) + Math.cos(sw) * s.r * spread - t * t * 1.5; s.z = Math.sin(sw) * s.r * spread - t * .5 + s.l * line * .8; if (s.z > v.cut + 1.2) continue
        s.y = mouth + .1 + tall * (.35 + .65 * e) * t ** .72 + (s.w - .5) * .5; s.size = (.6 + t * 1.8) * (.6 + wide * .55) * (.8 + s.kind * .45); s.alpha = Math.min(1, t * 9) * sm(1, .6, t) * (dark > .5 ? .96 : .5) * Math.min(1, amount * 3); s.glow = Math.exp(-t * 11) * e * (kind === 'dome' ? .15 : 1.1); list.push(s)
      }
      plume.set(list, camera)
    },
  }
}
