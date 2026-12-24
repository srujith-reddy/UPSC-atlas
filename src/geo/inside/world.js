import { NOISE_GLSL } from '../stage.js'
import { random } from '../scenery.js'
import { buildRecorder } from './recorder.js'
import { buildTown } from './town.js'
import RAYS from './rays.json'

// Four scenes that stand far apart. 4: a seismograph (at x = 1200). 1: the Earth (at 0), cut open. 2: a slice of the crust and what lies below it (at x = 600). 3: a block of ground that an earthquake shakes (at x = -600).
// Values, Earth: open (degrees cut out, 0–180), pick (0 none, 1 crust, 2 mantle, 3 outer core, 4 inner core: the others go dim), drill, flow (the mantle moves), field (magnetic field), wind (from the Sun),
// tp and ts (minutes since the earthquake, for P and S waves), shade (the shadow zones), light. Slice: plate (0–1, shows the lithosphere), ooze. Block: load (0–1, the ground bends), slip (0–1, it breaks), ring (how far the shaking has come),
// focus, wp, ws, wl, wr (P, S, Love and Rayleigh waves), band (rings of damage). land = 1 for scenes 2 and 3: the sky is blue there.

const R = 6, D = Math.PI / 180, MID = 140 // the longitude in the middle of the cut
const at = (lat, lon, r = R) => [r * Math.cos(lat * D) * Math.sin(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lon * D)]
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
const SLICE = 600, BLOCK = -600, DRUM = 1200, X = 9, Z = 4.5, H = 7, DIP = .42, FOCUS = [-.42 * 4.2, -4.2, 4.5] // the block of ground: half sizes, depth, slope of the fault, focus
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

const CUT = /* glsl */`uniform float uOpen, uPick; varying vec3 vE, vW, vN; const float DEG = 57.29578;
float apart(vec3 d){ return abs(mod(atan(d.x,d.z)*DEG-${MID.toFixed(1)}+540.,360.)-180.); }`
const VERT = 'varying vec3 vE, vW, vN; void main(){ vE = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }'

const EARTH = /* glsl */`uniform sampler2D uDay, uMore; uniform float uLight; uniform vec3 uSunE;
float more(vec2 uv, float k){ return texture2D(uMore, vec2(uv.x, (clamp(uv.y,.002,.998)+2.-k)/3.)).r; }
void main(){
  vec3 d = normalize(vE); if (apart(d) < uOpen*.5) discard;
  vec2 ll = vec2(atan(d.x,d.z)*DEG, asin(clamp(d.y,-1.,1.))*DEG), uv = vec2(ll.x/360.+.5, ll.y/180.+.5);
  vec2 wrap = vec2(fract(uv.x+.5)-.5, uv.y), gx = abs(dFdx(uv.x))<abs(dFdx(wrap.x))?dFdx(uv):dFdx(wrap), gy = abs(dFdy(uv.x))<abs(dFdy(wrap.x))?dFdy(uv):dFdy(wrap);
  vec3 col = textureGrad(uDay, uv, gx, gy).rgb; float px = 1./2048., cl = max(cos(ll.y/DEG),.08), sea = more(uv,1.);
  float hx = more(uv+vec2(px,0.),0.)-more(uv-vec2(px,0.),0.), hy = more(uv+vec2(0.,px*2.),0.)-more(uv-vec2(0.,px*2.),0.);
  vec3 e = normalize(vec3(d.z,0.,-d.x)+1e-5), no = cross(d,e), n = normalize(d-(e*hx/cl+no*hy)*2.6*(1.-sea)), V = normalize(cameraPosition-vW);
  float fl = dot(d,uSunE), lit = smoothstep(-.15,.2,fl)*max(dot(n,uSunE),0.); vec3 c = col*vec3(1.,.97,.92)*(lit*2.7+.05)+col*vec3(.40,.52,.80)*uLight*(1.-smoothstep(-.1,.4,fl));
  float sp = pow(max(dot(normalize(d),normalize(uSunE+V)),0.),110.); c += vec3(1.,.95,.85)*sp*sea*.22;
  vec3 q = d*vec3(1.,1.8,1.); float cloud = smoothstep(.54,.78,texture2D(uNoise,q.xy*.42+q.z*.2+uTime*.0008).r*.7+texture2D(uNoise,q.zx*1.1+q.y*.3).r*.3)*.5; c = mix(c, vec3(max(fl,0.)*1.6+.05+uLight*.2), cloud);
  float rim = pow(1.-max(dot(normalize(vN),V),0.),2.6); c = mix(c, vec3(.20,.48,1.)*(.25+1.4*smoothstep(-.2,.5,fl)), rim*.6); c *= mix(1.,.42,smoothstep(.5,1.5,uPick));
  gl_FragColor = vec4(c,1.);${OUT}}`

// the cut faces. The crust is drawn much thicker than it is, or nobody would see it
const INNER = /* glsl */`uniform float uFlow, uSign, uDim; uniform vec3 uAxis;
void main(){
  float r = length(vE)/${R.toFixed(1)}; if (r > 1.) discard; vec2 q = vec2(dot(vE,uAxis), vE.y); float a = atan(q.y,q.x); float dir = uSign; q.x *= dir; // so that the two faces are not mirror images
  float n = texture2D(uNoise,q*.06).r, m = texture2D(uNoise,q*.23+n*.3).g, f = texture2D(uNoise,q*.9).b, g = texture2D(uNoise,q*2.7).r;
  // the mantle: dark and stiff outside, orange deep down. Hot rock rises in some places and cool rock sinks in others
  float k = clamp((r-.547)/(.972-.547),0.,1.), cell = cos(a*5.+n*1.2+.4), turn = sin(a*5.+n*1.2+.4);
  a = atan(q.y,q.x); cell = cos(a*5.+n*1.2+.4); turn = sin(a*5.+n*1.2+.4); vec2 up = q/max(length(q),.01), side = vec2(-up.y,up.x); vec2 v = (up*cell*sin(3.1416*k)+side*turn*cos(3.1416*k)*.8)*.55;
  float hot = .70-.36*k+.12*(m-.5)+.18*(n-.5); hot += uFlow*.17*cell*sin(3.1416*pow(k,.8)); float run = melt(q*.30, v, .0)-.56; 
  vec3 c = heat(hot+.20*run*uFlow+.07*(f-.5)+.05*(g-.5))*1.05; c = mix(c, vec3(.42,.12,.045)*(.55+.9*f), smoothstep(.80,.97,r)*.55);
  float line = smoothstep(.006,.0,abs(r-.896))*.35; c *= 1.-line; // where the lower mantle begins
  vec3 lith = vec3(.20,.17,.13)*(.5+.6*f+.5*g); c = mix(c, lith, smoothstep(.940,.950,r+(n-.5)*.012)); 
  vec3 crust = mix(vec3(.46,.33,.22),vec3(.30,.20,.13),m)*(.5+.6*f+.6*g); c = mix(c, crust, smoothstep(.972,.977,r+(n-.5)*.006));
  // hot plumes from the bottom of the mantle, cold plates that sink into it, the change of minerals at 410 and 660 km, the patchy floor
  float pl = 0.; for (int i=0;i<2;i++) { float ap = i==0 ? .62 : -.98, wob = .018*sin(r*17.+uTime*.10+float(i)*2.)+.05*(m-.5), w = abs(a-ap+wob)*r, head = smoothstep(.075,.0,abs(r-.905))*.075+smoothstep(.60,.55,r)*.03; pl += smoothstep(.034+head,.010,w+.02*(f-.5))*smoothstep(.55,.58,r)*smoothstep(.945,.90,r); } c = mix(c, heat(.86+.14*(f-.5)), min(pl,1.)*.8);
  float sl = 0.; for (int i=0;i<2;i++) { float as = i==0 ? 1.12+(.95-r)*.75 : -.20-(.95-r)*.9, w = abs(a-as)*r; sl += smoothstep(.030,.020,w+.012*(f-.5))*smoothstep(i==0 ? .66 : .80,i==0 ? .69 : .82,r)*step(r,.955); } c = mix(c, vec3(.20,.085,.06)*(.45+.7*f+.7*g), min(sl,1.)*.9);
  c *= 1.-.22*smoothstep(.876,.884,r)*smoothstep(.922,.914,r); c = mix(c, c*vec3(1.05,.82,.7)+vec3(.05,.0,.0), smoothstep(.905,.93,r)); c = mix(c, heat(.55+.75*(texture2D(uNoise,vec2(a*2.2,r*3.)).g-.35)), smoothstep(.578+.02*(m-.5),.560,r)*.7);
  // the outer core flows, the inner core is solid
  vec2 w = vec2(sin(a*3.+uTime*.05), cos(a*2.-uTime*.04))*.5+side*.7; float o = melt(q*.42, w, .12); float o2 = melt(q*1.1+3., w*1.4, .0); vec3 liquid = heat(.69+.62*(o-.5)+.20*(o2-.56)+.10*smoothstep(.45,.2,r))*vec3(1.0,1.12,1.0); c = mix(c, liquid, smoothstep(.549,.543,r));
  vec2 cq = q*2.6; vec2 ci = floor(cq+vec2(n,m)*2.2); float fac = fract(sin(dot(ci,vec2(12.98,78.23)))*43758.5); vec3 iron = mix(vec3(1.7,1.35,.95), vec3(3.6,3.3,2.8), .45*fac+.35*f+.25*smoothstep(.192,.0,r))*(.42+.42*g+.22*m)*.62; c = mix(c, iron, smoothstep(.1935,.189,r)); float grainy = abs(fract((q.x*.35+q.y)*4.+n*3.)-.5); if (r < .19) c *= .82+.36*smoothstep(.05,.3,grainy);
  float bd = min(abs(r-.547),min(abs(r-.1917),abs(r-.974))), px = fwidth(r); float near = r < .3 ? .1917 : r < .8 ? .547 : .974, dash = step(.38,fract(a*near*13.)); vec3 ink = r < .3 ? vec3(.72,.22,1.) : r < .8 ? vec3(1.,.16,.70) : vec3(.55,1.,.10); float line2 = smoothstep(.0075+px,.0045,bd);
  c *= mix(1., .30, uDim); if (uPick > .01) { float id = r > .95 ? 1. : r > .547 ? 2. : r > .1917 ? 3. : 4.; c *= mix(1., .13, min(uPick,1.)*smoothstep(.4,.9,uPick > 4.5 ? step(id,2.5) : abs(uPick-id))); }
  c = mix(c, vec3(.01), smoothstep(.013+px,.007,bd)*.8); c = mix(c, ink*1.5, line2*dash);
  gl_FragColor = vec4(c,1.);${OUT}}`

const ROCKS = /* glsl */`uniform highp sampler2DArray uRock; uniform sampler2D uGrain; uniform vec3 uLit;
vec3 tile(vec2 q, float k){ return texture(uRock, vec3(q,k)).rgb; }
vec3 lamp(vec3 c, vec3 p, float bump, float g){ vec3 px = dFdx(p), py = dFdy(p), n = normalize(cross(px,py)); if (dot(n,cameraPosition-p) < 0.) n = -n; vec3 a = cross(py,n), b = cross(n,px); float d = dot(px,a); n = normalize(abs(d)*n-g*sign(d)*(dFdx(bump)*a+dFdy(bump)*b)); return c*(vec3(1.,.90,.74)*max(dot(n,uLit),0.)*2.7+vec3(.42,.55,.80)*(.55+.35*n.y)); }`

// ---- scene 2: from the sea floor to the Himalaya
const TOP = (x, z) => {
  const w = Math.sin(x * 1.3 + z * .8) * .5 + Math.sin(x * 2.9 - z * 1.7) * .25 + Math.sin(x * 5.3 + z * 4.1) * .14 + Math.sin(x * 9.7 - z * 7.3) * .07, sea = sm(-3.2, -6.2, x), m = sm(3.2, 7.5, x) * (1 - .55 * sm(9.5, 13.5, x))
  const ridge = Math.abs(Math.sin(x * .95 + z * .33 + .5 * Math.sin(z * .9))) * .6 + Math.abs(Math.sin(x * 2.1 - z * .8 + 1)) * .3 + Math.abs(Math.sin(x * 4.3 + z * 2.2)) * .13
  return .25 + .10 * w - sea * 2.5 + m * (.5 + 2.7 * (1 - ridge)) + m * w * .3
}
const SLAB = /* glsl */`varying vec3 vP, vW; varying float vTop, vFace; uniform float uPlate, uOoze;
void main(){
  vec2 q = vFace < .5 ? vP.xz : vFace < 1.5 ? vP.xy : vP.zy; float x = vP.x, y = vP.y, n = texture2D(uNoise,vP.xy*.05+vP.z*.03).r-.5, m = texture2D(uNoise,vP.xy*.21+vP.z*.1).r-.5, g = texture2D(uGrain,q*.8).b;
  float land = smoothstep(-5.6,-3.6,x), mount = smoothstep(2.5,8.,x)*(1.-.35*smoothstep(10.,15.,x));
  float moho = mix(-3.35, -4.3-3.4*mount, land)+n*.35, base = mix(-6.2,-9.4,smoothstep(-6.,7.,x))+n*.5; vec3 c, glow = vec3(0.); float edge = 9.;
  if (y > moho) { // crust
    float push = mount*(1.1*sin(x*1.15+y*.5)+.5*sin(x*2.6-y*.8+1.)), bed = y*1.15+push+m*.5, sheet_ = fract(bed); // the mountains are made of folded beds
    vec3 cont = tile(q*.24,6.); cont = mix(vec3(dot(cont,vec3(.4))), cont, .55)*vec3(1.55,1.32,1.22)+.10; vec3 low = tile(q*.24+.3,5.)*vec3(.80,.78,.86), beds = sheet_ < .3 ? tile(q*.3,2.)*vec3(1.,.90,.74) : sheet_ < .55 ? tile(q*.3,3.)*.95 : sheet_ < .78 ? tile(q*.3,1.)*.85 : tile(q*.3,5.)*.9; beds *= .55+.45*smoothstep(.0,.06,min(abs(sheet_-.3),min(abs(sheet_-.55),min(abs(sheet_-.78),min(sheet_,1.-sheet_))))); cont = mix(cont, beds, smoothstep(.2,.6,mount)*smoothstep(-3.4,-1.8,y+n));
    float hd = vTop-y, od = hd/max(vTop-moho,.2); vec3 ocean = od < .20 ? tile(q*.5,1.)*.75 : od < .46 ? tile(q*vec2(.9,1.2),4.)*vec3(.42,.47,.52) : tile(q*.35,0.)*vec3(.70,.80,.95); if (od > .46 && od < .72) ocean *= .55+.6*step(.4,fract(x*5.+m)); ocean *= .6+.4*smoothstep(.0,.03,min(abs(od-.20),abs(od-.46)));
    float th = smoothstep(.055,.02,abs(fract((x-y*1.5)*.34+.1)-.5))*step(3.2,x)*step(-5.,y); cont *= 1.-.75*th; // great cracks along which slices are pushed up
    vec3 gr = vec3(dot(tile(q*.2+.5,6.),vec3(.5)))*vec3(1.5,1.35,1.28)+.14; float body = smoothstep(.1,.0,length((vP.xy-vec2(.6,-2.4))*vec2(.55,.9))-1.+m*.5); cont = mix(cont, gr, body*.8); float con = mix(-1.2,-3.,land)-2.*mount+n; cont = mix(cont, low, smoothstep(.1,-.1,y-con)*.85);
    c = mix(ocean, cont, smoothstep(-.05,.05,land-.5+m*.3+(y+2.)*.10)); float dep = vTop-y; c = mix(c, tile(q*.35,3.), smoothstep(.75,.65,dep+m*.3)*smoothstep(.2,.6,land)*(1.-mount)); c = mix(c, tile(q*.4,1.)*.8, smoothstep(.28,.2,dep+m*.1)*(1.-smoothstep(.0,.3,land)));
  } else { // the stiff top of the mantle, then the weak layer below it
    vec3 per = tile(q*.2,5.)*vec3(.50,.62,.42); c = per; float soft = smoothstep(.25,-.25,y-base); float me = melt(vec2(x,y)*.19, vec2(.5,.04), .22); c = mix(c, tile(q*.17,6.)*.8, soft); glow = heat(.40+.17*(me-.5)+.022*(base-y)+uOoze*.05)*soft*1.1;
  }
  edge = min(abs(y-moho),9.); c *= .35+.65*smoothstep(.0,.06,edge); c *= .75+.4*texture2D(uGrain,q*2.6).g;
  if (vFace < .5) { // the land from above
    float h = y, st = normalize(cross(dFdx(vW),dFdy(vW))).y; st = abs(st); vec3 grass = tile(q*.33,7.)*(.6+.8*texture2D(uNoise,q*.06).r); vec3 rock = tile(q*.3,2.)*vec3(.62,.56,.52); c = mix(rock, grass, smoothstep(.72,.9,st+n*.2)*smoothstep(2.0,1.2,h)); c = mix(c, vec3(.92,.96,1.), smoothstep(1.55,2.0,h+m*.9+n*.5)*smoothstep(.35,.62,st)); c = mix(c, tile(q*.4,1.), smoothstep(.17,.05,h)); 
  } else { float dep = vTop-y; c = mix(c, tile(q*.5,7.)*.7, smoothstep(.10,.05,dep)*step(.02,vTop)); }
  c *= .5+.95*g; vec3 o = lamp(c*c*1.25+c*.10, vW, g, .05)+glow;
  if (uPlate > .01 && vFace > .5) { float in_ = smoothstep(-.03,.03,y-base); vec3 t = mix(vec3(1.,.42,.12), vec3(.25,.75,1.), in_); o = mix(o, o*.72+t*.10, uPlate); o = mix(o, vec3(.05,.85,1.)*1.6, uPlate*smoothstep(.075,.045,abs(y-base))*step(.36,fract((vFace < 1.5 ? x : vP.z)*1.7))); }
  if (vFace > .5) { float run = vFace < 1.5 ? x : vP.z, da = step(.36,fract(run*1.7)), co = mix(-1.2,-3.,land)-2.*mount+n; o = mix(o, vec3(.01), smoothstep(.13,.07,edge)*.75); o = mix(o, vec3(.55,1.,.10)*1.5, smoothstep(.065,.04,edge)*da);
    float cd = abs(y-co); if (land > .9 && y > moho+.3) o = mix(o, vec3(1.,.98,.9), smoothstep(.05,.02,cd)*step(.55,fract(run*3.4))*.8); }
  gl_FragColor = vec4(o,1.);${OUT}}`

// ---- scene 3: how the ground moves. The same rule in the shader and in JS, for the town.
// A train of waves enters on the left and runs through rock that is at rest. Real proportions: S has 0.58 of the speed of P, Love and Rayleigh waves are a little slower than S.
// amp: how far the rock moves, k: 2π / wavelength, c: speed, long: length of the train
export const TRAIN = { p: { amp: .40, k: 1.43, c: 3.2, long: 13.2 }, s: { amp: .25, k: 2.47, c: 1.85, long: 10.2 }, l: { amp: .34, k: 2.1, c: 1.75, long: 9 }, r: { amp: .30, k: 2.25, c: 1.68, long: 8.4 } }
const f = (x) => x.toFixed(4), train = (n) => { const w = TRAIN[n]; return `float s = uHead-(p.x+${f(X)}), e = smoothstep(0.,${f(3 / w.k)},s)*smoothstep(${f(w.long)},${f(w.long - 3 / w.k)},s), a = ${f(w.amp)}*e, q = ${f(w.k)}*s, d = max(-p.y,0.)*${f(w.k)};` }
// Rayleigh: near the top the rock goes round backwards, against the way the wave runs; deeper down the circle shrinks quickly
const RU = (d) => (Math.exp(-.85 * d) - .58 * Math.exp(-.39 * d)) / .42, RW = (d) => (1.47 * Math.exp(-.39 * d) - .85 * Math.exp(-.85 * d)) / .42
const MOVE = /* glsl */`uniform float uLoad, uSlip, uRing, uHead, uP, uS, uL, uR, uBig;
float pulse(float w, float n){ return w < 0. ? 0. : smoothstep(0.,.5,w)*exp(-w*w/(n*n)); }
vec3 move_(vec3 p, float side){
  float x = p.x-p.y*${DIP}; vec3 o = vec3(0.); float bend = x/(abs(x)+2.2); o += vec3(${DIP},1.,0.)*(-mix(bend*.85, side, uSlip)*uLoad*.62);
  if (uP > .01) { ${train('p')} o.x += uP*a*sin(q); }
  if (uS > .01) { ${train('s')} o.y += uS*a*sin(q); }
  if (uL > .01) { ${train('l')} o.z += uL*a*sin(q)*exp(-.75*d); }
  if (uR > .01) { ${train('r')} o += uR*a*vec3((exp(-.85*d)-.58*exp(-.39*d))/.42*cos(q), (1.47*exp(-.39*d)-.85*exp(-.85*d))/.42*sin(q), 0.); }
  if (uRing > .05) { vec3 F = vec3(${FOCUS.join(',')}), n = p-F; float r = max(length(n),.4); n /= r; vec3 up = normalize(vec3(-n.y, n.x, 0.)+vec3(1e-4)); float fade = uBig*3./(3.+r);
    float w = uRing-r; o += n*fade*.13*sin(w*5.)*pulse(w,1.7); w = uRing*.58-r; o += up*fade*.20*sin(w*5.5)*pulse(w,1.7);
    float d = length(p.xz-F.xz), z = max(-p.y,0.)*1.6; w = (uRing*.58-4.2)*.92-d; o += uBig*.24*pulse(w,2.6)*exp(-z*.5)*vec3(cos(w*3.6)*(p.x-F.x)/max(d,.4), sin(w*3.6)*1.4, cos(w*3.6)*(p.z-F.z)/max(d,.4)); }
  return o; }`
const step3 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, pulse = (w, n) => (w < 0 ? 0 : step3(0, .5, w) * Math.exp(-w * w / (n * n)))
const moveJS = (v) => (x0, y0, z0) => {
  const x = x0 - y0 * DIP, side = x < 0 ? -1 : 1, b = ((x / (Math.abs(x) + 2.2)) * .85 * (1 - v.slip) + side * v.slip) * v.load * .62; let X1 = x0 - b * DIP, Y = y0 - b, Z1 = z0
  for (const n of 'pslr') { const on = v['w' + n]; if (!(on > .01)) continue; const w = TRAIN[n], s = v.head - (x0 + X), a = on * w.amp * step3(0, 3 / w.k, s) * step3(w.long, w.long - 3 / w.k, s), q = w.k * s, d = Math.max(-y0, 0) * w.k
    if (n === 'p') X1 += a * Math.sin(q); else if (n === 's') Y += a * Math.sin(q); else if (n === 'l') Z1 += a * Math.sin(q) * Math.exp(-.75 * d); else { X1 += a * RU(d) * Math.cos(q); Y += a * RW(d) * Math.sin(q) } }
  if (v.ring > .05) { const [a, c, e] = FOCUS; let nx = x0 - a, ny = y0 - c, nz = z0 - e; const r = Math.max(.4, Math.hypot(nx, ny, nz)); nx /= r; ny /= r; nz /= r; const fade = v.big * 3 / (3 + r), h = Math.hypot(nx, ny) || 1; let w = v.ring - r, k = fade * .13 * Math.sin(w * 5) * pulse(w, 1.7); X1 += nx * k; Y += ny * k; Z1 += nz * k; w = v.ring * .58 - r; k = fade * .20 * Math.sin(w * 5.5) * pulse(w, 1.7); X1 -= ny / h * k; Y += nx / h * k
    const d = Math.max(.4, Math.hypot(x0 - a, z0 - e)); w = (v.ring * .58 - 4.2) * .92 - d; k = v.big * .24 * pulse(w, 2.6) * Math.exp(Math.min(0, y0) * .8); X1 += k * Math.cos(w * 3.6) * (x0 - a) / d; Y += k * Math.sin(w * 3.6) * 1.4; Z1 += k * Math.cos(w * 3.6) * (z0 - e) / d }
  return [X1, Y, Z1]
}
const GROUND = /* glsl */`varying vec3 vP, vW; varying float vFace, vMove; uniform float uFocus, uRing, uBand, uGrid, uCrack; uniform sampler2D uTown;
void main(){
  vec2 q = vFace < .5 ? vP.xz : vFace < 1.5 ? vP.xy : vP.zy; float n = texture2D(uNoise,q*.07).r-.5, m = texture2D(uNoise,q*.31).g-.5, g = texture2D(uGrain,q*.8).b, g2 = texture2D(uGrain,q*2.7).g, s = vP.y+.18*sin(vP.x*.5+vP.z*.2)+n*.5; vec3 c;
  // soil, clay with stones, sandstone, limestone, hard old rock with veins
  vec3 a1 = tile(q*.55,0.)*vec3(1.25,1.0,.78)*1.25, a2 = mix(tile(q*.42,1.)*.95, tile(q*.6,4.), smoothstep(.02,.16,m)*.8), a3 = tile(q*vec2(.30,.42),3.)*vec3(.98,.86,.74), a4 = tile(q*.30,2.)*vec3(.92,.86,.78), a5 = tile(q*.28,5.), a6 = tile(q*.26,6.); a6 = mix(vec3(dot(a6,vec3(.4))), a6, .45)*vec3(1.35,1.25,1.25)+.10;
  c = s > -.42 ? a1 : s > -1.05 ? a2 : s > -2.3 ? a3 : s > -3.6 ? a4 : s > -5.1 ? a5 : a6;
  float thin = abs(fract(s*(s > -2.3 ? 5.5 : 3.)+m*.7)-.5); if (s > -3.6 && s < -1.05) c *= .80+.28*smoothstep(.03,.12,thin); // thin beds
  float vein = smoothstep(.022,.004,abs(q.x*.35+q.y*.8+1.4*n+.25*m-floor(q.x*.35+q.y*.8+1.4*n+.25*m+.5))); if (s < -3.6) c = mix(c, vec3(.70,.66,.62), vein*.5); float cr = smoothstep(.012,.0,abs(texture2D(uNoise,q*vec2(.23,.09)+.7).r-.52)); c *= 1.-.6*cr;
  float e = min(min(abs(s+.42),abs(s+1.05)),min(min(abs(s+2.3),abs(s+3.6)),abs(s+5.1))); c *= .5+.5*smoothstep(0.,.05,e); c *= .72+.45*g2; float dep = -vP.y; c = mix(c, tile(q*.8,0.)*vec3(.55,.45,.36), smoothstep(.14,.07,dep+m*.1)); 
  if (vFace < .5) { vec3 dry = mix(vec3(.40,.31,.19), vec3(.20,.26,.10), smoothstep(-.18,.14,n+m*.5)); c = mix(tile(q*.6,7.)*(.6+.8*texture2D(uNoise,q*.05).r), dry*(.55+.7*g2), .55); vec4 t = texture2D(uTown, vec2(vP.x/${(2 * X).toFixed(1)}+.5, vP.z/${(2 * Z).toFixed(1)}+.5)); c = mix(sqrt(c*c*1.25+c*.10), sqrt(t.rgb)*(.85+.3*g2), t.a); c = c*c; c *= .62+.7*g; }
  else { c *= .5+.95*g; c = c*c*1.25+c*.10; }
  vec3 o = lamp(c, vW, g, .05);
  if (uGrid > .01) { float wx = fwidth(q.x), wy = fwidth(q.y), k = vFace < .5 || max(wx,wy) > .026 ? 1. : 2.; vec2 l = abs(fract(q*k-.5)-.5)/k; float line = max(smoothstep(1.4,.5,l.x/wx), smoothstep(1.4,.5,l.y/wy)); o = mix(o, vec3(.95,.97,1.), line*uGrid*(vFace < .5 ? .28 : .50));
    if (vFace > .5) { o = mix(o, vec3(1.,.36,.06)*(.35+o), clamp(vMove,0.,1.)*.62); o = mix(o, vec3(.05,.38,1.)*(.30+o), clamp(-vMove,0.,1.)*.62); } }
  float fx = abs(vP.x-vP.y*${DIP}); o = mix(o, vec3(.015), smoothstep(.05,.02,fx)*uCrack);
  // the waves that leave the focus: blue P, yellow S, and orange surface waves that run along the top
  vec3 F = vec3(${FOCUS.join(',')}); float r = distance(vP, F);
  if (uRing > .05) { float w = uRing-r, k = smoothstep(16.,9.,r); o = mix(o, vec3(.12,.72,1.)*1.5, k*(smoothstep(.10,.03,abs(w))+.42*smoothstep(1.7,.0,w)*step(0.,w)*(.45+.55*sin(w*10.)))); w = uRing*.58-r; o = mix(o, vec3(1.,.80,.05)*1.5, k*(smoothstep(.10,.03,abs(w))+.42*smoothstep(1.7,.0,w)*step(0.,w)*(.45+.55*sin(w*11.))));
    w = (uRing*.58-4.2)*.92-length(vP.xz-F.xz); float top = vFace < .5 ? 1. : smoothstep(-2.4,-.2,vP.y); o = mix(o, vec3(1.,.20,.04)*1.5, step(4.2,uRing*.58)*top*(smoothstep(.12,.04,abs(w))+.5*smoothstep(2.6,.0,w)*step(0.,w)*(.5+.5*sin(w*7.2)))); }
  if (uBand > .01) { float b = length(vP.xz-F.xz)+n*1.5; vec3 k = b < 2.4 ? vec3(.95,.06,.04) : b < 4.8 ? vec3(1.,.42,.03) : b < 7.4 ? vec3(1.,.85,.08) : vec3(.25,.80,.25); if (vFace < .5) { o = mix(o, o*.55+k*.40, uBand*.8); float ed = min(abs(b-2.4),min(abs(b-4.8),abs(b-7.4))); o = mix(o, vec3(1.), uBand*smoothstep(.045,.02,ed)*.8); } }
  gl_FragColor = vec4(o,1.);${OUT}}`

export async function buildInside({ THREE, renderer, camera, scene, texture, uniforms, sky, sun, small, calm }) {
  const [day, more, atlas] = await Promise.all([texture(`/geo/globe/day${small ? '-small' : ''}.webp`, { color: true }), texture('/geo/globe/more.webp'), texture('/geo/bodies/rock.webp')])
  day.wrapS = THREE.RepeatWrapping; more.generateMipmaps = false; more.minFilter = THREE.LinearFilter
  const ctx = Object.assign(document.createElement('canvas'), { width: 512, height: 4096 }).getContext('2d', { willReadFrequently: true }); ctx.drawImage(atlas.image, 0, 0); atlas.dispose()
  const rock = new THREE.DataArrayTexture(new Uint8Array(ctx.getImageData(0, 0, 512, 4096).data.buffer), 512, 512, 8)
  Object.assign(rock, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true })
  sky.material.transparent = true; sun.castShadow = false; sun.position.set(-20, 40, 30)
  const val = (v) => ({ value: v }), u = { ...uniforms, uDay: val(day), uMore: val(more), uRock: val(rock), uSunE: val(new THREE.Vector3(...at(24, MID - 40, 1))), uLit: val(new THREE.Vector3(-.42, .72, .55).normalize()) }
  for (const k of ['Open', 'Pick', 'Flow', 'Light', 'Plate', 'Ooze', 'Load', 'Slip', 'Ring', 'Head', 'Big', 'P', 'S', 'L', 'R', 'Focus', 'Band', 'Grid', 'Crack', 'TP', 'TS', 'Shade', 'Field', 'Wind', 'Dim']) u['u' + k] = val(0)
  const town = buildTown(uniforms, small); u.uTown = val(town.ground)
  const mat = (frag, o = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: `${NOISE_GLSL}\n${frag}`, ...o })
  const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, toneMapped: false, ...o })
  const mesh = (g, m, to, order = 0) => { const x = new THREE.Mesh(g, m); x.renderOrder = order; to.add(x); return x }
  const earth = new THREE.Group(), slice = new THREE.Group(), block = new THREE.Group(), desk = new THREE.Group(), recorder = buildRecorder(); slice.position.x = SLICE; block.position.x = BLOCK; desk.position.x = DRUM; desk.add(recorder.group); scene.add(earth, slice, block, desk)

  // ---- 1: the Earth
  mesh(new THREE.SphereGeometry(R, small ? 128 : 220, small ? 80 : 140), mat(CUT + EARTH), earth)
  const half = (sign) => { const g = new THREE.Group(), axis = new THREE.Vector3(), c = new THREE.CircleGeometry(R * .9995, 128, -Math.PI / 2, Math.PI), m = mat(CUT + INNER, { side: THREE.DoubleSide, uniforms: { ...u, uAxis: val(axis), uSign: val(sign) } }), x = mesh(c, m, g); earth.add(g)
    m.vertexShader = VERT.replace('vE = position;', 'vE = mat3(modelMatrix)*position;'); return (open) => { const lon = MID + sign * open / 2; x.rotation.y = (lon - 90) * D; axis.set(Math.sin(lon * D), 0, Math.cos(lon * D)) } }
  const left = half(-1), right = half(1)
  const air = mesh(new THREE.SphereGeometry(R * 1.09, 96, 64), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; void main(){ vec3 ro = cameraPosition, rd = normalize(vP-ro); float b = -dot(ro,rd), h = length(ro+rd*b)/${R.toFixed(1)}; gl_FragColor = vec4(vec3(.22,.52,1.)*exp(-max(h-1.,0.)*42.)*smoothstep(1.09,1.03,h),1.);\n#include <colorspace_fragment>\n}` }), earth, 5)
  // the deepest hole: a needle that hardly scratches the ground
  const needle = new THREE.Group(); earth.add(needle); { const p = new THREE.Vector3(...at(69.4, 30.6, 1)); needle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p); needle.position.copy(p).multiplyScalar(R); mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 10).translate(0, .55, 0), glow(0xffd23f), needle); mesh(new THREE.SphereGeometry(.09, 16, 12).translate(0, 1.1, 0), glow(0xff5a4a), needle) }

  // the flat picture that fills the cut when half the Earth is taken away: waves, stations, shadow
  const flat = new THREE.Group(); flat.rotation.y = MID * D; flat.position.set(...at(0, MID, .03)); earth.add(flat)
  const rayMat = (color, time) => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, vertexShader: 'attribute float t; varying float vT; void main(){ vT = t; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float ${time}; varying float vT; void main(){ float d = ${time}-vT; if (d < 0.) discard; float h = exp(-d*d*5.), w = .5+.5*sin(vT*9.); gl_FragColor = vec4(mix(vec3(${color}), vec3(1.), h*.9), .62+.2*w+.3*h); }` })
  const ribbons = (list, m) => { for (const sign of [1, -1]) for (const pts of list) { const pos = [], t = [], ix = [], P = pts.map(([a, r]) => [Math.sin(a * D) * r * R * sign, Math.cos(a * D) * r * R]), w = .028
    P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; pos.push(x + nx, y + ny, .02, x - nx, y - ny, .02); t.push(pts[i][2], pts[i][2]); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k) } })
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('t', new THREE.Float32BufferAttribute(t, 1)); g.setIndex(ix); mesh(g, m, flat, 3) } }
  const pMat = rayMat('.45,.90,1.', 'uTP'), sMat = rayMat('1.,.86,.20', 'uTS'); ribbons(RAYS.p, pMat); ribbons(RAYS.s, sMat)
  // the wave front: a line through the points that all the paths have reached at this moment
  const front = (list, color) => { const n = 80, geo = new THREE.BufferGeometry(), pos = new THREE.Float32BufferAttribute(new Float32Array(n * 2 * 2 * 3), 3), ix = []; for (let s = 0; s < 2; s++) for (let i = 1; i < n; i++) { const k = (s * n + i) * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k) } geo.setAttribute('position', pos); geo.setIndex(ix); const m = mesh(geo, glow(color, { side: THREE.DoubleSide, depthWrite: false }), flat, 5); m.frustumCulled = false
    const core = (p) => p[1] < .5467, where_ = (p, t) => { if (t >= p.at(-1)[2]) return null; let i = 1; while (p[i][2] < t) i++; const a = p[i - 1], b = p[i], k = (t - a[2]) / Math.max(1e-6, b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }
    return (t) => { const pts = list.map((p) => where_(p, t)); let run = []; const runs = [run]; pts.forEach((p, i) => { const a = pts[i - 1]; if (!p || (a && core(p) !== core(a)) || (a && Math.hypot(Math.sin(p[0] * D) * p[1] - Math.sin(a[0] * D) * a[1], Math.cos(p[0] * D) * p[1] - Math.cos(a[0] * D) * a[1]) > .16)) { run = []; runs.push(run) } if (p) run.push(p) })
      const P = runs.filter((x) => x.length > 1), all = []; P.forEach((x, j) => x.forEach((p, i) => { const a = x[Math.max(0, i - 1)], b = x[Math.min(x.length - 1, i + 1)], xy = (q) => [Math.sin(q[0] * D) * q[1] * R, Math.cos(q[0] * D) * q[1] * R], A = xy(a), B = xy(b), C = xy(p), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, w = .05, nx = -(B[1] - A[1]) / l * w, ny = (B[0] - A[0]) / l * w; if (j && !i) all.push([C[0], C[1], C[0], C[1]]); all.push([C[0] + nx, C[1] + ny, C[0] - nx, C[1] - ny]); if (i === x.length - 1) all.push([C[0], C[1], C[0], C[1]]) }))
      m.visible = all.length > 1; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const q = all[Math.min(i, all.length - 1)] ?? [0, 0, 0, 0], k = (s * n + i) * 2, g = s ? -1 : 1; pos.setXYZ(k, q[0] * g, q[1], .05); pos.setXYZ(k + 1, q[2] * g, q[3], .05) } pos.needsUpdate = true } }
  const frontP = front(RAYS.fp, 0xe8fbff), frontS = front(RAYS.fs, 0xfff6c8)
  const reach = (list) => (deg) => { const e = list.map((p) => p.at(-1)).filter((p) => p[1] > .99 && p[0] > 8); const n = e.reduce((b, x) => Math.abs(x[0] - deg) < Math.abs(b[0] - deg) ? x : b); return n[2] }
  const tP = reach(RAYS.p), tS = reach(RAYS.s), stations = []
  for (const sign of [1, -1]) for (let a = 10; a <= 180; a += 10) { if (a === 180 && sign < 0) continue; const m = mesh(new THREE.SphereGeometry(.14, 16, 12), glow(0x8896a8, { transparent: false }), flat, 4); m.position.set(Math.sin(a * D) * R * 1.035 * sign, Math.cos(a * D) * R * 1.035, .05); stations.push([m, a]) }
  const quake = mesh(new THREE.SphereGeometry(.2, 20, 14), glow(0xff2f3a), flat, 4); quake.position.set(0, R * 1.02, .06)
  const zone = (from, to, color, r0) => [1, -1].map((s) => { const g = new THREE.RingGeometry(R * r0, R * (r0 + .035), 60, 1, Math.PI / 2 - s * (s > 0 ? to : from) * D, (to - from) * D); return mesh(g, glow(color, { side: THREE.DoubleSide, depthWrite: false }), flat, 3) })
  const pShade = zone(105, 145, 0x9a7bff, 1.075), sShade = zone(105, 180, 0xff8a3d, 1.075)

  // the magnetic field: lines of a bar magnet that leans 11° from the axis, and the wind from the Sun that goes round it
  const field = new THREE.Group(); field.rotation.set(0, MID * D, 0); earth.add(field); const tiltF = new THREE.Group(); tiltF.rotation.z = -.19; field.add(tiltF)
  const lineMat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float uField, uTime; void main(){ float d = fract(vU.x*9.-uTime*.35); gl_FragColor = vec4(mix(vec3(.10,.50,1.),vec3(.55,1.,.95),smoothstep(.55,1.,d))*(.8+1.2*smoothstep(.5,1.,d))*uField,1.); }' })
  for (const L of [1.55, 2.1, 2.9]) for (let i = 0; i < 10; i++) { const lon = i * 36 * D + L, pts = [], a0 = Math.asin(Math.sqrt(1 / L)); for (let k = 0; k <= 48; k++) { const th = a0 + (Math.PI - 2 * a0) * k / 48, r = R * L * Math.sin(th) ** 2; pts.push(new THREE.Vector3(r * Math.sin(th) * Math.cos(lon), r * Math.cos(th), r * Math.sin(th) * Math.sin(lon))) } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .065, 6), lineMat, tiltF, 4) }
  const NW = small ? 260 : 520, wind = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.075, 1.1, 3, 6).rotateZ(Math.PI / 2), glow(0xffc65a, { blending: THREE.AdditiveBlending, depthWrite: false }), NW), rnd = random(11), wb = Array.from({ length: NW }, () => [rnd() * 17, rnd() * Math.PI * 2, rnd() * 48]); wind.frustumCulled = false; wind.renderOrder = 5; field.add(wind)

  // ---- 2: the slice
  const sheet = (nx, ny, put, face) => { const pos = [], top = [], f = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, y, z, t] = put(i / nx, j / ny); pos.push(x, y, z); top.push(t); f.push(face); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('top', new THREE.Float32BufferAttribute(top, 1)); g.setAttribute('face', new THREE.Float32BufferAttribute(f, 1)); g.setIndex(ix); return g }
  const SX = 14, SZ = 4, SB = -12, slab = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'attribute float top, face; varying vec3 vP, vW; varying float vTop, vFace; void main(){ vP = position; vTop = top; vFace = face; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `${NOISE_GLSL}\n${ROCKS}\n${SLAB}` })
  const N = small ? 170 : 300
  for (const [g] of [[sheet(N, 70, (a, b) => { const x = (a * 2 - 1) * SX, z = (b * 2 - 1) * SZ, y = TOP(x, z); return [x, y, z, y] }, 0)],
    ...[SZ, -SZ].map((z) => [sheet(N, 1, (a, b) => { const x = (a * 2 - 1) * SX, t = TOP(x, z); return [x, SB + (t - SB) * b, z, t] }, 1)]), ...[SX, -SX].map((x) => [sheet(60, 1, (a, b) => { const z = (a * 2 - 1) * SZ, t = TOP(x, z); return [x, SB + (t - SB) * b, z, t] }, 2)])]) mesh(g, slab, slice)
  const water = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D uNoise; uniform float uTime; varying vec3 vP; void main(){ float w = texture2D(uNoise,vP.xz*.16+uTime*.01).b, k = smoothstep(-2.3,0.,vP.y); gl_FragColor = vec4(mix(vec3(.004,.09,.20),vec3(.02,.30,.44),k)+smoothstep(.6,.8,w)*.10*step(-.02,vP.y),.80); ${OUT} }` })
  mesh(new THREE.PlaneGeometry(10.4, SZ * 2).rotateX(-Math.PI / 2).translate(-SX + 5.2, 0, 0), water, slice, 2)
  mesh(sheet(120, 1, (a, b) => { const x = -SX + a * 10.4, t = Math.min(0, TOP(x, SZ)); return [x, t * (1 - b), SZ + .004, 0] }, 1), water, slice, 2); mesh(sheet(40, 1, (a, b) => { const z = (a * 2 - 1) * SZ; return [-SX - .004, Math.min(0, TOP(-SX, z)) * (1 - b), z, 0] }, 1), water, slice, 2)

  // ---- 3: the block that shakes, in two halves that meet at the fault
  const ground = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `attribute float top, face; varying vec3 vP, vW; varying float vFace, vMove; ${MOVE} void main(){ vP = position; vFace = face; vec3 o = move_(position, top); vMove = 0.; if (uP > .01) { vec3 p = position; ${train('p')} vMove = e*cos(q)*uP; } vec4 w = modelMatrix*vec4(position+o,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: `${NOISE_GLSL}\n${ROCKS}\n${GROUND}` })
  for (const s of [-1, 1]) { const nx = small ? 50 : 90, ny = 44, xa = (a, y) => { const f = y * DIP; return f + (s * X - f) * a }
    for (const g of [sheet(nx, 30, (a, b) => [xa(a, 0), 0, (b * 2 - 1) * Z, s], 0), ...[Z, -Z].map((z) => sheet(nx, ny, (a, b) => [xa(a, -H * b), -H * b, z, s], 1)), sheet(24, ny, (a, b) => [s * X, -H * b, (a * 2 - 1) * Z, s], 2), sheet(24, ny, (a, b) => [-H * b * DIP, -H * b, (a * 2 - 1) * Z, s], 2)]) mesh(g, ground, block).frustumCulled = false }
  const boom = mesh(new THREE.SphereGeometry(.2, 24, 16), glow(0xfff0b0), block, 4); boom.position.set(FOCUS[0], FOCUS[1], Z + .03); const plumb = mesh(new THREE.BoxGeometry(.05, 1, .05), glow(0xffffff, { opacity: .8 }), block, 4); const epi = mesh(new THREE.SphereGeometry(.16, 20, 14), glow(0xff2f3a), block, 4)
  block.add(town.group)
  // white balls show how one bit of rock moves; the small dots draw its path. Surface waves: three balls, one below the other
  const beads = [0, 1, 2].map(() => mesh(new THREE.SphereGeometry(.15, 24, 16), glow(0xffffff, { transparent: false }), block, 6)), DOTS = 32, path = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 8, 6), glow(0xffffff, { transparent: false }), DOTS * 3); path.frustumCulled = false; path.renderOrder = 5; block.add(path)
  const beadAt = (v) => (v.wr > .5 || v.wl > .5 ? [-.06, -1.35, -2.9] : [-2.4]).map((y) => [2.2, y, Z + .1])
  const station = mesh(new THREE.ConeGeometry(.17, .42, 4).rotateX(Math.PI).translate(0, .75, 0), glow(0xb9c2cf, { transparent: false }), block, 5), mast = mesh(new THREE.CylinderGeometry(.02, .02, .56, 8).translate(0, .28, 0), glow(0xffffff, { transparent: false }), block, 4), POST = [7.4, 0, 3.6]
  const goes = new THREE.Group(); block.add(goes); { const m = glow(0xffa51f, { side: THREE.DoubleSide }), s = new THREE.Shape([[0, -.11], [2.6, -.11], [2.6, -.32], [3.4, 0], [2.6, .32], [2.6, .11], [0, .11]].map(([a, b]) => new THREE.Vector2(a, b))); const a = mesh(new THREE.ShapeGeometry(s), m, goes, 4); a.position.set(-8.2, 1.7, Z - .2) }
  const push = [[-6.2, 1], [5.6, -1]].map(([x, s]) => { const m = mesh(new THREE.ShapeGeometry(new THREE.Shape([[-.17, 0], [.17, 0], [.17, 1.5], [.46, 1.5], [0, 2.3], [-.46, 1.5], [-.17, 1.5]].map(([a, b]) => new THREE.Vector2(a, b * s)))), glow(0xffffff, { side: THREE.DoubleSide, opacity: .92 }), block, 4); m.position.set(x, -3.6 + (s < 0 ? 1.6 : -.6), Z + .12); return [m, m.position.y, s] })

  const space = new THREE.Mesh(new THREE.SphereGeometry(190, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uNoise; float h3(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
      vec3 stars(vec3 d, float s, float k){ vec3 q = d*s, i = floor(q), f = fract(q)-.5; float r = h3(i); if (r < k) return vec3(0.); vec3 o = (vec3(h3(i+1.),h3(i+2.),h3(i+3.))-.5)*.6; float b = pow(h3(i+4.),5.)*1.8+.22; return mix(vec3(1.,.82,.62),vec3(.70,.84,1.),h3(i+5.))*b*smoothstep(.17,.0,length(f-o)); }
      void main(){ vec3 d = normalize(vD); vec3 c = mix(vec3(.004,.010,.034), vec3(.012,.026,.075), smoothstep(-.8,.7,d.y)); float n = texture2D(uNoise,d.xy*.3+d.z*.12+.5).r, m = texture2D(uNoise,d.yz*.36+d.x*.1+.5).r; float band = exp(-pow(dot(d,normalize(vec3(.35,.8,-.5)))*3.4+(n-.5)*1.3,2.)); c += (vec3(.10,.09,.16)+vec3(.12,.07,.05)*m)*band*smoothstep(.35,.85,n*.55+m*.5)*.5; c += stars(d,62.,.955)+stars(d,120.,.95)*(.35+band*.7); gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n}` })); space.renderOrder = -11; scene.add(space)

  await renderer.compileAsync(scene, camera) // so that no scene is empty when the student first comes to it
  const o3 = new THREE.Object3D(), RED = new THREE.Color(0xff3b46), GREEN = new THREE.Color(0x45e07a), GREY = new THREE.Color(0x8896a8), t3 = new THREE.Vector3(); let still = { load: 0, slip: 0, ring: 0, head: 0, big: 0, wp: 0, ws: 0, wl: 0, wr: 0 }, go = moveJS(still), state = still, open = 0, clock = 0, wave = ''
  return {
    state: ['open', 'pick', 'drill', 'flow', 'field', 'wind', 'tp', 'ts', 'shade', 'light', 'plate', 'ooze', 'load', 'slip', 'ring', 'quake', 'race', 'pen', 'focus', 'wp', 'ws', 'wl', 'wr', 'band', 'land'], ownLight: true,
    rates: { open: 1.5, land: 4 }, even: { open: 24, tp: 1.9, ts: 2.3, quake: .085, field: .2, race: 1.9, pen: .052 },
    // labels: f [distance from the centre, latitude, side of the cut -1 or 1]; sec [angle from the epicentre, side, distance]; s (in the slice); b (in the block, moves with it); ll; at
    where(m) {
      if (m.f) return at(m.f[1], MID + m.f[2] * open / 2 - m.f[2] * .6, R * m.f[0])
      if (m.sec) { const [a, s, r = 1.1] = m.sec; t3.set(Math.sin(a * D) * R * r * s, Math.cos(a * D) * R * r, .1); return flat.localToWorld(t3).toArray() }
      if (m.s) return [SLICE + m.s[0], m.s[1], m.s[2] ?? SZ + .05]
      if (m.drum) { const p = recorder.spot(...m.drum); return p ? [DRUM + p[0], p[1], p[2]] : [0, 1e5, 0] }
      if (m.desk) return [DRUM + m.desk[0], m.desk[1], m.desk[2]]
      if (m.ride) { const w = TRAIN[m.ride], x = state.head - m.n * 2 * Math.PI / w.k - X; if (Math.abs(x) > X - .6 || m.n * 2 * Math.PI / w.k > w.long - 1) return [0, 1e5, 0]; const p = go(x, m.y ?? -1, Z + .05); return [BLOCK + p[0], p[1], p[2]] }
      if (m.ring) { const [n, dx, dy] = m.ring; if (n === 'r') { const d = (state.ring * .58 - 4.2) * .92; return d < .5 || d + FOCUS[0] > X - .3 ? [0, 1e5, 0] : [BLOCK + FOCUS[0] + d, .15, Z] } const d = state.ring * (n === 's' ? .58 : 1), x = FOCUS[0] + dx * d, y = FOCUS[1] + dy * d; return d < .7 || x > X - .2 || y > 0 ? [0, 1e5, 0] : [BLOCK + x, y, Z + .05] }
      if (m.b) { const p = go(...m.b); return [BLOCK + p[0], p[1], p[2]] }
      if (m.ll) return at(m.ll[0], m.ll[1], R * (m.ll[2] ?? 1.01)); return m.at
    },
    solid(x, y, z, v) {
      const r = Math.hypot(x, y, z); if (r < R * .985) { const l = Math.abs(((Math.atan2(x, z) / D - MID + 540 + 720) % 360) - 180); return !(l < v.open / 2 + .3) }
      if (Math.abs(x - SLICE) < SX - .05 && Math.abs(z) < SZ - .05 && y > SB && y < 4) return y < TOP(x - SLICE, z) - .05
      if (Math.abs(x - DRUM) < 12) return Math.hypot(x - DRUM + 1.6, z) < 2.9 && Math.abs(y) < 2.1
      return Math.abs(x - BLOCK) < X - .4 && Math.abs(z) < Z - .7 && y > -H && y < -.7
    },
    frame(v, time, dt, camera) {
      const cx = camera.position.x, where = cx > 900 ? 4 : cx > 300 ? 2 : cx < -300 ? 3 : 1; earth.visible = where === 1; slice.visible = where === 2; block.visible = where === 3; desk.visible = where === 4; open = v.open
      space.position.copy(camera.position); sky.position.copy(camera.position); sky.visible = where !== 1; space.visible = where === 1; sun.intensity = where > 2 ? 3.3 : 0; scene.environmentIntensity = where === 4 ? .75 : .42
      // the story of the quake runs on one clock: bend, break, spread
      const q = v.quake, quaking = q > .001; const load = quaking ? sm(0, .42, q) : v.load, slip = quaking ? sm(.45, .49, q) : v.slip, ring = quaking ? Math.max(0, q - .47) * 17 : v.race > .01 ? v.race : v.ring
      const now = v.wp > .5 ? 'p' : v.ws > .5 ? 's' : v.wl > .5 ? 'l' : v.wr > .5 ? 'r' : ''; if (now !== wave) { wave = now; clock = 0 } clock += dt * (calm ? .4 : 1)
      const tr = TRAIN[wave || 'p'], head = wave ? (clock * tr.c) % (2 * X + tr.long + 1.5) : 0, big = v.race > .01 ? 1 : .8, w = { ...v, load, slip, ring, head, big }; state = w
      for (const [k, x] of [['Open', v.open], ['Pick', v.pick], ['Flow', v.flow], ['Light', v.light], ['Plate', v.plate], ['Ooze', v.ooze], ['Load', load], ['Slip', slip], ['Ring', ring], ['Head', head], ['Big', big], ['P', v.wp], ['S', v.ws], ['L', v.wl], ['R', v.wr], ['Band', v.band], ['Grid', Math.min(1, v.wp + v.ws + v.wl + v.wr)], ['Crack', Math.min(1, v.focus + v.band + v.load)], ['TP', v.tp], ['TS', v.ts], ['Shade', v.shade], ['Field', v.field], ['Dim', Math.min(1, (v.tp + v.ts) / 2)]]) u['u' + k].value = x
      if (where === 1) {
        left(v.open); right(v.open); air.visible = true; needle.visible = v.drill > .02; needle.scale.setScalar(Math.max(.01, v.drill))
        const waves = v.tp > .01 || v.ts > .01; flat.visible = waves; if (waves) { const P = v.ts < .01, now = P ? v.tp : v.ts, all = P ? 21 : 27; for (const [m, a] of stations) { const no = P ? a > 104 && a < 145 : a > 104, tt = no ? 99 : (P ? tP : tS)(a); m.material.color.copy(no ? (now > all - .4 ? RED : GREY) : now > tt ? GREEN : GREY); m.scale.setScalar(now > tt && now < tt + .8 ? 1.5 : 1) } }
        pMat.visible = v.ts < .01; if (waves) { if (v.ts < .01) frontP(v.tp); else frontP(99); if (v.ts > .01) frontS(v.ts); else frontS(99) } pShade.forEach((m) => { m.visible = v.shade > .02 && v.ts < .01 && v.tp > 20; m.material.opacity = v.shade * .9 }); sShade.forEach((m) => { m.visible = v.shade > .02 && v.ts > 26; m.material.opacity = v.shade * .9 }); quake.scale.setScalar(1 + .25 * Math.sin(time * 5))
        field.visible = v.field > .02 || v.wind > .02; wind.visible = v.wind > .02; wind.material.opacity = v.wind * .9
        if (wind.visible) { const P = (s, b) => Math.sqrt(b * b + (s > -13 ? 11.5 * Math.sqrt((s + 13) / 14) : 0) ** 2); wb.forEach(([b, a, s0], i) => { const s = ((s0 + time * (calm ? 1.5 : 7)) % 48) - 26, r = P(s, b), r2 = P(s + .3, b), c = Math.cos(a), d = Math.sin(a); o3.position.set(s, r * c, r * d); t3.set(.3, (r2 - r) * c, (r2 - r) * d).normalize(); o3.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), t3); o3.scale.setScalar(1); o3.updateMatrix(); wind.setMatrixAt(i, o3.matrix) }); wind.instanceMatrix.needsUpdate = true }
      } else if (where === 3) {
        go = moveJS(w); town.move(go, v.band)
        const f = v.focus; boom.visible = plumb.visible = epi.visible = f > .05 && (!quaking || q > .45); if (boom.visible) { const e = go(0, 0, Z), b = go(...FOCUS); boom.scale.setScalar(1 + .3 * Math.sin(time * 7) + (quaking ? 3 * sm(.56, .46, q) : v.race > .01 ? 2 * sm(2.5, 0, v.race) : 0)); plumb.position.set(FOCUS[0], (FOCUS[1] + e[1]) / 2, Z + .04); plumb.scale.y = e[1] - FOCUS[1]; epi.position.set(FOCUS[0], go(FOCUS[0], 0, Z)[1] + .05, Z + .02); boom.position.y = b[1] * 0 + FOCUS[1] }
        push.forEach(([m, y, s]) => { m.visible = quaking && q > .02 && q < .5; m.position.y = y + s * load * .5 }); const g = Math.min(1, v.wp + v.ws + v.wl + v.wr); goes.visible = g > .05; goes.position.x = calm ? 0 : (time * .5 % 1) * .5
        const at_ = beadAt(w), A = wave && TRAIN[wave]; beads.forEach((b, i) => { b.visible = g > .05 && i < at_.length; if (b.visible) b.position.set(...go(...at_[i])) }); path.visible = g > .05
        if (path.visible) { for (let i = 0; i < 3; i++) for (let j = 0; j < DOTS; j++) { const p = at_[i], t = j / DOTS * 2 * Math.PI, d = p ? -p[1] * (A?.k ?? 1) : 0, a = A?.amp ?? 0; o3.position.set(...(p ?? [0, 0, 0])); if (p) { if (wave === 'p') o3.position.x += a * Math.cos(t); else if (wave === 's') o3.position.y += a * Math.cos(t); else if (wave === 'l') o3.position.z += a * Math.cos(t) * Math.exp(-.75 * d); else { o3.position.x += a * RU(d) * Math.cos(t); o3.position.y += a * RW(d) * Math.sin(t) } } o3.rotation.set(0, 0, 0); o3.scale.setScalar(p ? 1 : 0); o3.updateMatrix(); path.setMatrixAt(i * DOTS + j, o3.matrix) } path.instanceMatrix.needsUpdate = true }
        station.visible = mast.visible = v.race > .01; if (station.visible) { const p = go(...POST), far = Math.hypot(POST[0] - FOCUS[0], POST[1] - FOCUS[1], POST[2] - FOCUS[2]), flat_ = Math.hypot(POST[0] - FOCUS[0], POST[2] - FOCUS[2]); station.position.set(...p); mast.position.set(...p); station.material.color.set((ring * .58 - 4.2) * .92 > flat_ ? 0xff4a1c : ring * .58 > far ? 0xffd21f : ring > far ? 0x35c4ff : 0xb9c2cf) }
      } else if (where === 4) { recorder.frame(v.pen)
      }
    },
  }
}
