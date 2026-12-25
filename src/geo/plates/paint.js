import { NOISE_GLSL } from '../stage.js'
import { DEEP, SHAPES, X, Z } from './shape.js'

// What every point of a block is made of, on its cut faces and on its surface. The rocks move with their plate.
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
const SEA = ['andes', 'mariana', 'himalaya', 'tethys', 'engine', 'rift', 'hotspot'], BEDS = ['fold', 'folds', 'block', 'dome', 'aravalli']

const HEAD = (name) => `precision highp float; uniform highp sampler2D uRel; uniform float uGo; float T;\nfloat rel(float u, float v){ return textureLod(uRel, vec2(u,v), LOD).r; }\n${SHAPES[name]}`
// a block that is pressed gets narrower, one that is pulled gets wider
export const width = (name, t) => { const s = Math.min(1, Math.max(0, (t - .1) / .62)), k = s * s * (3 - 2 * s); return name === 'fold' ? 1.16 - .22 * k : name === 'block' ? .93 + .09 * k : 1 }

// The ground is worked out once whenever it changes, into two pictures: first its height, then its slope, the shadows that the mountains throw, and the height again
export const heightPass = (name) => /* glsl */`#define LOD 0.
varying vec2 vU; ${HEAD(name)}
void main(){ T = uGo; gl_FragColor = vec4(top((vU.x*2.-1.)*${X.toFixed(1)}, (vU.y*2.-1.)*${Z.toFixed(1)})); }`
export const slopePass = (w, h) => /* glsl */`precision highp float; varying vec2 vU; uniform highp sampler2D uHigh; uniform float uWide; uniform vec3 uLit;
float at(vec2 u){ vec2 p = u*vec2(${w}.,${h}.)-.5, f = fract(p); ivec2 i = ivec2(floor(p)), m = ivec2(${w - 1},${h - 1}), o = ivec2(0); return mix(mix(texelFetch(uHigh,clamp(i,o,m),0).r,texelFetch(uHigh,clamp(i+ivec2(1,0),o,m),0).r,f.x),mix(texelFetch(uHigh,clamp(i+ivec2(0,1),o,m),0).r,texelFetch(uHigh,clamp(i+1,o,m),0).r,f.x),f.y); }
void main(){ vec2 e = vec2(1./${w}.,1./${h}.), S = vec2(${(2 * X).toFixed(1)},${(2 * Z).toFixed(1)}); float h = at(vU); vec2 g = vec2(at(vU+vec2(e.x,0.))-at(vU-vec2(e.x,0.)), at(vU+vec2(0.,e.y))-at(vU-vec2(0.,e.y)))/(2.*e*S); g.x /= uWide;
  float sun = 1., t = .07; for (int i=0;i<22;i++) { vec2 u = vU+uLit.xz*t/S; if (u.y < 1. && u.x > 0. && u.x < 1.) sun = min(sun, clamp(.5+(h+.02+uLit.y*t-at(u))*7./(t+.2),0.,1.)); t *= 1.21; }
  gl_FragColor = vec4(g, sun, h); }`
export const passVertex = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy,0.,1.); }'
export const vertex = (name) => /* glsl */`#define LOD 0.
attribute float face; uniform float uWide; uniform highp sampler2D uLand; varying vec3 vP, vW; varying float vFace, vTop;
${HEAD(name)}
void main(){ T = uGo; vec3 p = position; vFace = face; float h = textureLod(uLand, vec2(p.x/${(2 * X).toFixed(1)}+.5, p.z/${(2 * Z).toFixed(1)}+.5), 0.).a; vTop = h; p.y = face < .5 ? h : mix(${DEEP.toFixed(1)}, h, p.y); vP = p; p.x *= uWide; vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`

const TOOLS = /* glsl */`
uniform highp sampler2DArray uRock, uBump; uniform sampler2D uGrain; uniform vec3 uLit; uniform float uWide, uGlow; varying vec3 vP, vW; varying float vFace, vTop;
vec2 gN = vec2(0.), gV = vec2(0.); float gH = .5; // slope and height of the rock that was painted last; the way we look along the face
// 0 dark rock, 1 sandstone, 2 pale limestone, 3 red cliff, 4 blocks of stone, 5 granite, 6 grass with stones, 7 grass from the air
vec3 tile(vec2 q, float k){ return textureLod(uRock, vec3(q,k), max(0.,PT)).rgb; }
vec3 scan(vec2 q, float k){ float h = textureLod(uBump, vec3(q,k), max(0.,PT+1.)).b; q += gV*(h-.55)*.035; vec3 m = textureLod(uBump, vec3(q,k), max(0.,PT-.4)).rgb; gN = (m.rg-.502)*2.; gH = m.b; return textureLod(uRock, vec3(q,k), max(0.,PT-.4)).rgb*(.62+.55*smoothstep(.05,.75,m.b)); }
vec3 mute(vec3 c, float k){ return mix(vec3(dot(c,vec3(.3,.55,.15))), c, k); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 relit(vec3 c, vec3 n, float sun){ return c*(vec3(1.,.91,.76)*max(dot(n,uLit),0.)*3.5*sun+vec3(.42,.52,.70)*(.46+.34*n.y)); }
vec3 flatN(vec3 p){ vec3 n = normalize(cross(dFdx(p),dFdy(p))); return dot(n,cameraPosition-p) < 0. ? -n : n; }
// thick beds of real rock, each a little under the edge of the bed above it. b: height in the pile, q.x runs along the bed
vec3 strata(float b, vec2 q){
  float wav = texture2D(uNoise, vec2(q.x*.045, b*.03)).r-.5, jag = texture2D(uGrain, vec2(q.x*.42, b*.15)).g-.5, big = texture2D(uNoise, vec2(q.x*.16, b*.05)).r-.5; float z = -b+.30*wav+.10*big+.075*jag+.30, i = floor(z/4.1), t = z-i*4.1, a, e, k; vec3 tint;
  if (t < .95) { a = 0.; e = .95; k = 1.; tint = vec3(1.02,.86,.62); } else if (t < 1.50) { a = .95; e = 1.50; k = 2.; tint = vec3(1.08,1.04,.98); } else if (t < 2.45) { a = 1.50; e = 2.45; k = 3.; tint = vec3(1.18,1.0,.92); } else if (t < 2.72) { a = 2.45; e = 2.72; k = 0.; tint = vec3(.95,.92,.95); } else if (t < 3.55) { a = 2.72; e = 3.55; k = 4.; tint = vec3(1.22,1.06,.94); } else { a = 3.55; e = 4.1; k = 2.; tint = vec3(.66,.62,.70); }
  vec3 c = scan(vec2(q.x*.30+a*1.7+i*.4, b*.30), k)*tint; float u = t-a, d = e-t; c *= mix(.30,1.,smoothstep(-.02,.13,u))*mix(.62,1.,smoothstep(0.,.05,d)); float thin = texture2D(uGrain, vec2(q.x*.07, b*1.5)).g; c *= .80+.38*thin; c *= .86+.26*texture2D(uNoise, vec2(q.x*.11,b*.2)).g; return c; }
vec3 basement(vec2 q){ vec3 g = mute(scan(q*.24,5.),.62)*vec3(1.22,1.10,1.06); g *= .74+.5*texture2D(uNoise,q*.09).g; float v = abs(texture2D(uNoise,q*.07).r-.5); return mix(g, mute(tile(q*.3,2.),.7)*1.05, smoothstep(.010,.003,v)*.40); }
vec3 stiff(vec2 q){ return mute(scan(q*.26,5.),.22)*vec3(.76,.80,.64)*(.80+.34*texture2D(uNoise,q*.10).g); }
vec3 pillows(vec2 q){ return mute(scan(q*.42,4.),.35)*vec3(.74,.80,.88); }
// melted rock on its way up: soft long streaks climb at different speeds and bend a little, never two times the same
vec3 rising(vec2 q, float skin){ float t = uTime; vec2 w = texture2D(uNoise, vec2(q.x*.21, q.y*.13-t*.018)).rg-.5; vec2 p = q+w*vec2(.75,.35);
  float a = texture2D(uNoise, vec2(p.x*.62, p.y*.20-t*.036)).r, b = texture2D(uNoise, vec2(p.x*1.35+.3, p.y*.46-t*.105)).g, c = texture2D(uNoise, vec2(p.x*3.1+.6, p.y*1.25-t*.33)).b, crust = 1.-smoothstep(.02,.24,texture2D(uNoise, vec2(p.x*.95+.17, p.y*.33-t*.066)).g);
  return heat(.70+.62*(a-.5)+.40*(b-.5)+.20*(c-.5)-.34*crust-.50*skin)*1.05; }
// soft marks that slide along with the plate and show which way it goes; a thin shadow keeps them clear on light rock
vec4 gA = vec4(0.);
void mark(float s, float d, float on){ float p = fract((s-uTime*.28)/2.6)-.5, a = abs(d), v = abs(p*2.6+a*.78), line = smoothstep(.17,.075,v)*smoothstep(.43,.30,a), sh = smoothstep(.40,.05,v)*smoothstep(.62,.26,a), al = max(line*.96, sh*.62)*smoothstep(.5,.24,abs(p))*clamp(on,0.,1.); if (al > gA.a) gA = vec4(mix(vec3(.035,.022,.012), vec3(1.55), line), al); }
`

// ---- the cut face of the scenes where a plate sinks
const SINKING = (name) => {
  const cc = name === 'himalaya', oo = name === 'mariana', oc = name === 'andes'
  return /* glsl */`
vec3 magma(vec2 q, float skin){ return rising(q, skin); } // the same fire as in the volcano story: hot inside, a dark red skin outside
vec3 paint(vec3 P, out vec3 glow, out float wet){
  float x = P.x-bend(P.z), y = P.y, h = vTop; glow = vec3(0.); wet = 0.; vec2 q = vec2(x+P.z*.8, y); vec3 g = texture2D(uGrain,q*.7).rgb; float n = texture2D(uNoise,q*.045).r-.5, m = texture2D(uNoise,q*.19+.3).r-.5, gr = grow();
  // where this point lies in the sinking plate: s along it, d below its top
  float s, d; { vec2 c = vec2(XT, Y0-RB), v = vec2(x,y)-c; float a = atan(v.x, v.y); vec2 e = c+RB*vec2(sin(TH),cos(TH)); if (x < XT && v.y > -RB*3.) { s = x-XT; d = Y0-y; } else if (a < TH && v.y > 0.) { s = RB*a; d = RB-length(v); } else { vec2 w = vec2(x,y)-e; s = RB*TH+dot(w,vec2(cos(TH),-sin(TH))); d = -dot(w,vec2(sin(TH),cos(TH))); } }
  float end = tip()+.45*m-.42*(d-1.05)*(d-1.05), u = s-ride(); vec2 t = vec2(u, d);
  float co = ${cc ? 'land(s-shove())' : '0.'}, thick = 2.05+.55*co; float sink = smoothstep(.0,3.,s);
  // the hot, soft rock below the plates
  vec3 c = vec3(0.); float deep = clamp((-y-3.5)/3.7,0.,1.); bool hotRock = y < -3.3; if (hotRock) { // dark rock that glows from inside, with fire in its cracks
    c = scan(q*.22,5.)*vec3(.62,.52,.50); vec2 v = vec2(q.x*.17+uTime*.0035, y*.24)+(textureLod(uNoise,vec2(q.x*.05,y*.07-uTime*.002),0.).rb-.5)*.22; float crack = 1.-smoothstep(.0,.25,textureLod(uNoise,v,.6).g), thin = 1.-smoothstep(.0,.16,textureLod(uNoise,v*2.7+.3,1.).g), glowIn = .55+.75*deep+.7*n+.5*m;
    glow = c*c*vec3(2.5,.24,.03)*glowIn+heat(.22+.40*crack+.13*thin*crack+.14*deep)*(.50+.35*deep); c *= .55+.8*g.g; } float black = 1.;
  // the upper plate
  float ax = ${cc ? 'x+1.5*gr' : 'x'}; float mount = ${cc ? 'smoothstep(-2.6,.4,ax)*gr' : 'range(x)*gr'}; float moho = ${oo ? '-2.55-.25*mount' : cc ? '-3.0-.9*mount' : '-3.05-.95*mount'}+n*.22, base = ${oo ? '-3.7' : '-4.75'}+n*.35-.2*mount; 
  float ink = 9.;
  if (y > base) { 
    if (y > moho) {
      ${oo ? `float od = (moho+.95+m*.05-y); vec3 up; if (y < moho+.42+.08*m) up = scan(q*.33,0.)*vec3(.88,.95,1.05); else up = pillows(q); c = up;
      float arc = range(x)*smoothstep(.0,.25,gr); vec3 ash = scan(q*.30,4.)*vec3(.86,.78,.74); c = mix(c, ash, arc*.65*smoothstep(-2.4,-1.7,y));`
    : `float push = mount*(.62*sin(x*2.1+y*.7)+.26*sin(x*4.7-y*1.1+1.)), bed = y+push*.75+m*.10+.10*x*(1.-mount)*0.; float cover = y-(-1.30-.45*mount+n*.8), under = y-(moho+.95+n*.3); if (cover > 0.) c = strata(bed*1.05-.25, vec2(x,bed))*mix(.55,1.,smoothstep(0.,.10,cover)); else if (under > 0.) c = basement(q)*mix(.45,1.,smoothstep(.0,.22,-cover)); else c = mute(scan(q*.23+.4,2.),.6)*vec3(.62,.58,.64)*mix(.55,1.,smoothstep(0.,.18,-under));
      float th = abs(fract((x-y*${cc ? '1.35' : '1.05'}+y*y*.10+.55*m+.9*n)*.40+.22)-.5)/.40; float on = smoothstep(.25,.8,mount)*smoothstep(moho+.4,moho+1.2,y)*${cc ? 'smoothstep(3.4,2.2,x)' : '1.'}; c *= 1.-.62*smoothstep(.050,.0,th)*on;`}
    } else c = stiff(q);
    ink = min(abs(y-moho), abs(y-base)); glow *= smoothstep(.10,-.05,y-base); black = smoothstep(-.03,.14,ink);
    // sediment scraped off the sinking plate, piled up in slices
    float toe = ${cc ? '-1.4-1.5*gr' : oo ? '-2.7' : '-2.7'}, wd = ${cc ? '1.9' : '1.35'}, wedge = smoothstep(toe+wd+.1,toe+wd-.1,x+y*.35+${cc ? '.0' : '.7'})*step(toe-.8,x)*step(d,.05)*smoothstep(-2.95,-2.8,y+n*.3); if (wedge > .01) { float jagg = g.g, sl = (x*1.0-y*.55+m*.25)*2.6; vec3 w = scan(vec2(x+y,sl)*.30, step(.5,fract(sl*.5+.1*jagg)) < .5 ? 1. : 2.)*vec3(.86,.78,.66); w *= mix(.45,1.,smoothstep(.0,.22,abs(fract(sl*.5)-.5)*2.)); c = mix(c, w, wedge); }
  } else glow *= 1.+.0*n;
  // the sinking plate. Its rocks travel with it
  float skin = -1.24*co; if (s < end && d > skin-.02 && d < thick+n*.25 && y < h+.02) {
    vec3 c0 = c, glow0 = glow; float gone = 1.-smoothstep(.1,2.1,end-s+1.1*m+.35*(g.g-.5)); // the hot rock takes the end of the plate: no hard edge
    glow = vec3(0.); black = 1.; vec2 tq = t; float dm = mix(.70,2.05,co); 
    vec3 oc = vec3(0.); float s1 = d-.13-.05*m, s2 = d-.42-.06*m; if (co < .6) { if (s1 < 0.) oc = scan(tq*.4,1.)*vec3(.92,.84,.70); else if (s2 < 0.) oc = pillows(tq)*mix(.5,1.,smoothstep(0.,.08,s1)); else oc = scan(tq*.33,0.)*vec3(.88,.95,1.05)*mix(.55,1.,smoothstep(0.,.08,s2)); }
    vec3 ct = vec3(0.); if (co > .4) { float cv = d+n*.4+.30; ct = cv < 0. ? strata(-d*1.05-1.25+.1*m, vec2(tq.x,-d)) : basement(tq)*mix(.45,1.,smoothstep(0.,.2,cv)); }
    vec3 cr = mix(oc, ct, smoothstep(.45,.55,co+m*.2)); if (d < dm) c = cr; else c = stiff(tq); mark(s, d-(dm+thick)*.5, smoothstep(-6.5,-5.,s)*smoothstep(.4,.0,gone)); ink = min(abs(d-dm), min(abs(d-skin), abs(d-thick-n*.25))); black = smoothstep(-.03,.12,ink);
    float crack = smoothstep(.030,.008,abs(fract((tq.x+d*.55)*.8+m*.1)-.5)/.8)*smoothstep(-1.6,.2,s)*(1.-smoothstep(3.5,5.5,s))*smoothstep(1.3,.3,d); c *= 1.-.55*crack; // bending cracks it, and sea water gets in
    float warm = smoothstep(4.6,10.,s); glow = heat(.30+.20*warm+.10*m)*warm*.55*smoothstep(.2,.0,min(d,thick-d)); gone *= step(y,-3.3); c = mix(c, c0, gone); glow = mix(glow, glow0, gone)+vec3(.9,.16,.02)*gone*(1.-gone)*.9; black = mix(black, 1., gone);
  }
  ${cc ? '' : /* glsl */`
  // sea water is squeezed out, the hot rock above it melts, and the melt rises
  float mY = ${oo ? '-4.55' : '-4.75'}, wOn = smoothstep(.38,.46,T), mOn = smoothstep(.48,.58,T), front = mix(mY, ${oo ? '-2.35' : '-1.75'}, smoothstep(.56,.68,T)), front2 = mix(front, h, smoothstep(.68,.76,T)); 
  if (d < .04 && d > -1.25 && y < -3.7 && y > -6.6) { float w1 = texture2D(uNoise,vec2(s*.62+.10*sin(d*5.+uTime*.5),d*.30+uTime*.030)).r, w2 = texture2D(uNoise,vec2(s*1.7,d*.8+uTime*.075)).b; float seep = smoothstep(.53,.72,w1*.68+w2*.36)*wOn*smoothstep(-1.25,-.35,d)*smoothstep(.04,-.06,d)*smoothstep(-6.6,-5.9,y)*smoothstep(-3.7,-4.3,y); c = mix(c, c*vec3(.55,.9,1.2), seep*.6); glow = mix(glow, vec3(.10,.62,.95)*(.35+1.1*w2), seep*.85); }
  if (abs(x-XV) < 2.6 && d < .1 && T > .46) { vec2 e = vec2(x-XV+.25*m, y-mY+.2*n)/vec2(1.25,.50); float r = length(e); float zone = smoothstep(1.05,.70,r+.35*m)*mOn*step(d,-.02); vec3 hot = vec3(0.); if (zone > .003) hot = magma(q, 1.-zone); c *= 1.-zone; glow = mix(glow, hot, zone);
    float wob = XV+.16*sin(y*2.1+1.)*smoothstep(h+.1,h-1.,y), dx = abs(x-wob); float rise = fract(uTime*.05); float run = 0.;
    for (int i=0;i<4;i++) { float k = fract(rise+float(i)*.25), by = mix(mY, ${oo ? '-2.3' : '-1.7'}, k); vec2 b = vec2(x-wob-.22*sin(float(i)*2.4+k*3.), (y-by)*(y > by ? 1. : .62)); float sz = .27*(1.-.25*k)*smoothstep(0.,.12,k); run = max(run, smoothstep(sz,sz-.09,length(b)+.05*m)*step(by,front+.1)); }
    run = max(run, smoothstep(.075,.04,dx+.03*m)*step(mY,y)*smoothstep(.0,-.08,y-front2)); 
    vec2 ch = vec2(x-XV+.06*sin(y*9.), y-(${oo ? '-2.25' : '-1.6'}))/vec2(.95,.36); float room = smoothstep(1.02,.90,length(ch)+.22*m+.12*n)*smoothstep(.62,.72,T); run = max(run, room); float open2 = smoothstep(.70,.76,T); run = max(run, smoothstep(.12,.06,dx-.11*smoothstep(h-.42,h,y)*open2)*step(-2.,y)*step(y,front2+.02)*open2); run *= mOn*step(d,-.02);
    float halo = max(smoothstep(1.45,.95,length(ch)), 0.)*smoothstep(.62,.75,T); c = mix(c, c*vec3(1.5,.55,.35), halo*.5); 
    if (T > .70) { float k = cones(x,P.z); float in_ = smoothstep(.06,.14,k)*smoothstep(-.05,.05,y-h+k+.10*m); float lay = (h-y)*3.1+.16*m+.05*g.g, fl = fract(lay); vec3 ash = fract(lay*.5) < .5 ? mute(scan(vec2(x,y)*.36,4.),.55)*vec3(.80,.70,.66) : scan(vec2(x,y)*.30,0.)*vec3(.86,.72,.68); ash *= mix(.38,1.,smoothstep(0.,.35,fl)); c = mix(c, ash, in_*${oo ? '.95' : '.9'}); }
    if (run > .003) { c *= 1.-run; glow = mix(glow, magma(q, 1.-run), smoothstep(0.,.45,run)); } }`}
  black = mix(.36, 1., black); c *= black; glow *= black; return c; }`
}

// ---- the cut face of the scene with two sinking plates
const TWO_PLATES = /* glsl */`
vec3 magma(vec2 q, float skin){ return rising(q, skin); }
// where a point lies in a sinking plate that bends at xt: x along it, y below its top
vec2 lie(vec2 p, float xt){ vec2 c = vec2(xt, Y0-RB), v = p-c; float a = atan(v.x,v.y); if (p.x < xt && v.y > -RB*3.) return vec2(p.x-xt, Y0-p.y); if (a < TH && v.y > 0.) return vec2(RB*a, RB-length(v)); vec2 w = p-c-RB*vec2(sin(TH),cos(TH)); return vec2(RB*TH+dot(w,vec2(cos(TH),-sin(TH))), -dot(w,vec2(sin(TH),cos(TH)))); }
vec3 oceanic(vec2 t, float d, float m){ float a = d-.13-.05*m, b = d-.42-.06*m; if (a < 0.) return scan(t*.4,1.)*vec3(.92,.84,.70); if (b < 0.) return pillows(t)*mix(.5,1.,smoothstep(0.,.08,a)); return scan(t*.33,0.)*vec3(.88,.95,1.05)*mix(.55,1.,smoothstep(0.,.08,b)); }
// water leaves the plate, the rock above it melts, the melt rises to the volcanoes
void fire(float x, float y, float h, float xv, float cone, float on, float d, float s, vec2 q, float n, float m, inout vec3 c, inout vec3 glow){
  float mY = -4.35;
  if (d < .04 && d > -1.1 && y < -3.4 && y > -5.6) { float w1 = texture2D(uNoise,vec2(s*.62+.10*sin(d*5.+uTime*.5),d*.30+uTime*.030)).r, w2 = texture2D(uNoise,vec2(s*1.7,d*.8+uTime*.075)).b; float seep = smoothstep(.53,.72,w1*.68+w2*.36)*on*smoothstep(-1.1,-.3,d)*smoothstep(.04,-.06,d)*smoothstep(-5.6,-5.,y)*smoothstep(-3.4,-3.9,y); c = mix(c, c*vec3(.55,.9,1.2), seep*.6); glow = mix(glow, vec3(.10,.62,.95)*(.35+1.1*w2), seep*.85); }
  if (abs(x-xv) < 2.2 && d < -.02) {
    float zone = smoothstep(1.05,.70,length(vec2(x-xv+.25*m,y-mY-.45+.2*n)/vec2(.95,.38))+.35*m)*on; 
    float wob = xv+.14*sin(y*2.1+1.)*smoothstep(h+.1,h-1.,y), dx = abs(x-wob), rise = fract(uTime*.05), run = zone;
    for (int i=0;i<4;i++) { float k = fract(rise+float(i)*.25), by = mix(mY+.4,-1.7,k); vec2 b = vec2(x-wob-.18*sin(float(i)*2.4+k*3.), (y-by)*(y > by ? 1. : .62)); float sz = .22*(1.-.25*k)*smoothstep(0.,.12,k); run = max(run, smoothstep(sz,sz-.08,length(b)+.05*m)*on); }
    run = max(run, smoothstep(.10,.055,dx+.02*m-.10*smoothstep(h-.42,h,y))*step(mY+.4,y)*on); vec2 ch = vec2(x-xv+.06*sin(y*9.), y+1.65)/vec2(.70,.27); run = max(run, smoothstep(1.02,.88,length(ch)+.22*m+.12*n)*on);
    float cold = smoothstep(1.02,.88,length(ch)+.22*m+.12*n)*(1.-on); // the magma room cools to granite
    if (cone > .06) { float in_ = smoothstep(.06,.14,cone)*smoothstep(-.05,.05,y-h+cone+.10*m), lay = (h-y)*2.1+.35*m, fl = fract(lay); vec3 ash = fract(lay*.5) < .5 ? mute(scan(vec2(x,y)*.36,4.),.55)*vec3(.80,.70,.66) : scan(vec2(x,y)*.30,0.)*vec3(.86,.72,.68); c = mix(c, ash*mix(.38,1.,smoothstep(0.,.35,fl)), in_*.95); }
    c = mix(c, mute(tile(q*.36,5.),.30)*vec3(1.35,1.30,1.28), cold);
    if (run > .003) { c *= 1.-run; glow = mix(glow, magma(q, 1.-run), smoothstep(0.,.45,run)); } }
}
vec3 paint(vec3 P, out vec3 glow, out float wet){
  float x = P.x, y = P.y, h = vTop; glow = vec3(0.); wet = 0.; vec2 q = vec2(x+P.z*.8, y); vec3 g = texture2D(uGrain,q*.7).rgb; float n = texture2D(uNoise,q*.045).r-.5, m = texture2D(uNoise,q*.19+.3).r-.5, gr = grow(), xa = X1();
  vec2 A = lie(vec2(x,y), xa), B = lie(vec2(x,y), X2); float black = 1., ink = 9.;
  float deep = clamp((-y-3.5)/3.7,0.,1.); vec3 c = vec3(.1); if (y < -2.6) { c = scan(q*.22,5.)*vec3(.62,.52,.50); vec2 v = vec2(q.x*.17+uTime*.0035, y*.24)+(textureLod(uNoise,vec2(q.x*.05,y*.07-uTime*.002),0.).rb-.5)*.22; float crack = 1.-smoothstep(.0,.25,textureLod(uNoise,v,.6).g), thin = 1.-smoothstep(.0,.16,textureLod(uNoise,v*2.7+.3,1.).g), glowIn = .55+.75*deep+.7*n+.5*m;
    glow = c*c*vec3(2.5,.24,.03)*glowIn+heat(.22+.40*crack+.13*thin*crack+.14*deep)*(.50+.35*deep); c *= .55+.8*g.g; }
  float co = land(A.x-shove()), skin = -1.24*co, thA = 1.55+.55*co, thB = 1.55; bool inA = A.x < tipA()+.35*m && A.y > skin-.02 && A.y < thA+n*.25, upA = A.y < skin;
  bool inB = upA && B.x < tipB()+.35*m && B.y > -.02 && B.y < thB+n*.25 && x > xa-.5, over = upA && B.y < 0.;
  float mount = range(x)*gr, moho = -3.0-.9*mount+n*.22, base = -4.15+n*.3-.25*mount; bool asia_ = over && x > 5.0 && y > base; float isleB = x-isleX(), arc = exp(-isleB*isleB*.75);
  if (asia_) { 
    if (y > moho) { float push = mount*(.62*sin(x*2.1+y*.7)+.26*sin(x*4.7-y*1.1+1.)), bed = y+push*.75+m*.10, cover = y-(-1.30-.45*mount+n*.8), under = y-(moho+.95+n*.3); if (cover > 0.) c = strata(bed*1.05-.25, vec2(x,bed))*mix(.55,1.,smoothstep(0.,.10,cover)); else if (under > 0.) c = basement(q)*mix(.45,1.,smoothstep(.0,.22,-cover)); else c = mute(scan(q*.23+.4,2.),.6)*vec3(.62,.58,.64)*mix(.55,1.,smoothstep(0.,.18,-under)); }
    else c = stiff(q); glow = vec3(0.); ink = min(abs(y-moho), abs(y-base)); }
  else if (over && y > -2.7+.3*m && x < 6.6) { // on the middle plate: the island rock, sea mud scraped into slices
    glow = vec3(0.); float bedd = y-.55*x+m*.3; vec3 mud = scan(vec2(x+y,bedd*2.2)*.30, fract(bedd*1.3) < .5 ? 1. : 2.)*vec3(.86,.78,.66)*mix(.45,1.,smoothstep(0.,.18,abs(fract(bedd*1.3)-.5))); c = mix(mud, scan(q*.30,4.)*vec3(.86,.78,.74), smoothstep(.12,.4,arc)); 
    float fold_ = y+gr*(.62*sin(x*2.1+y*.7)+.26*sin(x*4.7-y*1.1+1.))*.75; c = mix(c, strata(fold_*1.05-.25, vec2(x,fold_)), gr*step(-.6-.6*arc,y)); }
  if (inB) { glow = vec3(0.); vec2 t = vec2(B.x-tipB(), B.y); float dm = .70+.75*arc; c = B.y < dm ? mix(oceanic(t, B.y, m), scan(q*.30,4.)*vec3(.80,.74,.74), smoothstep(.15,.5,arc)) : stiff(t); mark(B.x, B.y-(dm+thB)*.5, 1.*smoothstep(-2.5,-1.,B.x)); ink = min(abs(B.y-dm), min(abs(B.y), abs(B.y-thB-n*.25))); float warm = smoothstep(4.6,10.,B.x); glow = heat(.30+.20*warm+.10*m)*warm*.55*smoothstep(.2,.0,min(B.y,thB-B.y)); }
  if (inA) { glow = vec3(0.); vec2 t = vec2(A.x-tipA(), A.y); float dm = mix(.70,1.75,co); vec3 cr = vec3(0.);
    if (co < .6) cr = oceanic(t, A.y, m); if (co > .4) { float cv = A.y+n*.4+.30; vec3 ct = cv < 0. ? strata(-A.y*1.05-1.25+.1*m, vec2(t.x,-A.y)) : basement(t)*mix(.45,1.,smoothstep(0.,.2,cv)); cr = mix(cr, ct, smoothstep(.45,.55,co+m*.2)); }
    c = A.y < dm ? cr : stiff(t); mark(A.x, A.y-(dm+thA)*.5, 1.*smoothstep(-6.5,-5.,A.x)); ink = min(abs(A.y-dm), min(abs(A.y-skin), abs(A.y-thA-n*.25))); float warm = smoothstep(4.6,10.,A.x); glow = heat(.30+.20*warm+.10*m)*warm*.55*smoothstep(.2,.0,min(A.y,thA-A.y)); }
  black = mix(.36, 1., smoothstep(-.03,.13,ink)); c *= black; glow *= black;
  if (!inA) { if (abs(isleB) < 2.4) fire(x, y, h, isleX(), isles(x,P.z), isleOn(), A.y, A.x, q, n, m, c, glow); if (!inB && abs(x-8.5) < 2.4) fire(x, y, h, 8.5, peaks(x,P.z), asiaOn(), B.y, B.x, q, n, m, c, glow); }
  return c; }`

// ---- the cut faces of the five scenes about the sea floor, the heat below, and plates that part or slide
const DEEP_ROCK = /* glsl */`
vec3 magma(vec2 q, float skin){ return rising(q, skin); }
vec3 soft(vec2 q, float y, float n, float m, float g, out vec3 glow){ float deep = clamp((-y-2.5)/4.7,0.,1.); vec3 c = scan(q*.22,5.)*vec3(.62,.52,.50); vec2 v = vec2(q.x*.17+uTime*.0035, y*.24)+(textureLod(uNoise,vec2(q.x*.05,y*.07-uTime*.002),0.).rb-.5)*.22; float crack = 1.-smoothstep(.0,.25,textureLod(uNoise,v,.6).g), thin = 1.-smoothstep(.0,.16,textureLod(uNoise,v*2.7+.3,1.).g), glowIn = .55+.75*deep+.7*n+.5*m;
  glow = c*c*vec3(2.5,.24,.03)*glowIn+heat(.22+.40*crack+.13*thin*crack+.14*deep)*(.50+.35*deep); return c*(.55+.8*g); }
vec3 oceanic(vec2 t, float d, float m){ float a = d-.13-.05*m, b = d-.42-.06*m; if (a < 0.) return scan(t*.4,1.)*vec3(.92,.84,.70); if (b < 0.) return pillows(t)*mix(.5,1.,smoothstep(0.,.08,a)); return scan(t*.33,0.)*vec3(.88,.95,1.05)*mix(.55,1.,smoothstep(0.,.08,b)); }
vec3 ashes(float x, float y, float h, float m){ float lay = (h-y)*2.1+.35*m, fl = fract(lay); return (fract(lay*.5) < .5 ? mute(scan(vec2(x,y)*.36,4.),.55)*vec3(.80,.70,.66) : scan(vec2(x,y)*.30,0.)*vec3(.86,.72,.68))*mix(.38,1.,smoothstep(0.,.35,fl)); }
#define START float x = P.x, y = P.y, h = vTop; glow = vec3(0.); wet = 0.; vec2 q = vec2(x+P.z*.8, y); vec3 g = texture2D(uGrain,q*.7).rgb; float n = texture2D(uNoise,q*.045).r-.5, m = texture2D(uNoise,q*.19+.3).r-.5; vec3 c;
`
const stripe = /* glsl */`float stripe(float b){ return max(smoothstep(-6.90,-7.02,b), smoothstep(-.10,.10,sin(b*2.3)+.55*sin(b*5.1+1.)+.15)); } const vec3 NORMAL_ = vec3(1.,.46,.10), TURNED = vec3(.10,.42,.95);`
const BANDS = `const vec2 BANDS[15] = vec2[15](vec2(-99.,-1.0),vec2(-7.70,1.0),vec2(-6.10,-1.0),vec2(-4.79,1.0),vec2(-3.49,-1.0),vec2(-1.88,1.0),vec2(-0.59,-1.0),vec2(0.71,1.0),vec2(2.00,-1.0),vec2(3.30,1.0),vec2(4.89,-1.0),vec2(6.19,1.0),vec2(7.51,-1.0),vec2(8.84,1.0),vec2(10.13,-1.0));`
const FACES = {
  ridge: /* glsl */`${stripe} ${BANDS}
vec3 paint(vec3 P, out vec3 glow, out float wet){ START
  float ax = axis(P.z), a = abs(x-ax), s = a-slip(), d = h-y, side_ = x > ax ? 1. : -1., low = under(x-ax)+n*.25; vec3 hot; vec3 deep = soft(q, y, n, m, g.g, hot);
  if (y > low) { vec2 t = vec2(s, y); float mud = .22*smoothstep(1.5,11.,a), dm = .95+.05*m; c = d < mud ? scan(t*.4,1.)*vec3(.92,.84,.70)*mix(.6,1.,smoothstep(0.,.05,mud-d)) : d < dm ? oceanic(t, d+.14, m) : stiff(t); 
    float on = smoothstep(.52,.64,T)*smoothstep(dm+.02,dm-.05,d); c = mix(c, c*.55+mix(TURNED,NORMAL_,stripe(a-slip()))*.42, on*.75); mark(a, y-(low+h-dm)*.5, 1.*smoothstep(1.4,2.6,a)); 
    float ink = min(abs(d-dm), abs(y-low)); c *= mix(.36,1.,smoothstep(-.03,.13,ink)); float cr = smoothstep(.030,.008,abs(fract((s*1.3+d*.7)*.55+m*.15)-.5)/.55)*smoothstep(1.4,.2,d); c *= 1.-.5*cr; glow = hot*smoothstep(.22,.0,y-low)*.6; }
  else { c = deep; glow = hot; }
  // magma under the crack
  float yr = h-1.55, room = smoothstep(1.08,.80,length(vec2(a/1.05,(y-yr)/.38))+.30*m), wob = .07*(texture2D(uNoise,vec2(.3,y*.35-uTime*.045)).r-.5)*smoothstep(h,h-.6,y), dike = smoothstep(.125,.05,abs(x-ax-wob)+.03*m)*step(yr,y);
  float down_ = max(yr-y,0.), wide_ = .20+.62*down_*exp(-down_*.16), edge_ = a/wide_+1.1*(texture2D(uNoise,vec2(x*.34,y*.22-uTime*.030)).r-.5), veins = smoothstep(.40,.66,texture2D(uNoise,vec2((x-ax)*.80/(1.+.35*down_),y*.17-uTime*.040)).g+.30*exp(-down_*1.6)+.22*(1.-edge_)), stem = smoothstep(1.,.45,edge_)*veins*step(y,yr+.1)*smoothstep(5.2,2.2,down_*.9);
  float run = max(room, max(dike, stem*.9)); c *= 1.-run; glow = mix(glow, magma(q, 1.-run), smoothstep(0.,.5,run)); return c; }`,
  engine: /* glsl */`
vec2 lie(vec2 p, float xt){ vec2 c = vec2(xt, Y0-RB), v = p-c; float a = atan(v.x,v.y); if (p.x < xt && v.y > -RB*3.) return vec2(p.x-xt, Y0-p.y); if (a < TH && v.y > 0.) return vec2(RB*a, RB-length(v)); vec2 w = p-c-RB*vec2(sin(TH),cos(TH)); return vec2(RB*TH+dot(w,vec2(cos(TH),-sin(TH))), -dot(w,vec2(sin(TH),cos(TH)))); }
// hot rock turns in a big slow wheel. way: 1 with the clock
vec3 wheel(vec2 p, vec2 c, vec2 rad, float way, float m, float cool, out float on){ vec2 v = (p-c)/rad; float r = length(v), th = atan(v.y,v.x)/6.2831853*way, t = uTime*.030; on = smoothstep(1.32,1.05,r)*smoothstep(.12,.40,r);
  float w = texture2D(uNoise, vec2(th*2.+t*2., r*1.3)).r, w2 = texture2D(uNoise, vec2(th*3.+t*3., r*4.6+.3)).g, w3 = texture2D(uNoise, vec2(th*6.+t*6., r*11.)).b; vec3 k = heat(.36+.20*(1.-cool)+.34*(w-.5)+.24*(w2-.5)+.14*(w3-.5));
  float mark_ = 0.; for (int i=0;i<3;i++) { float fi = float(i), R = .56+.19*fi, f = 1.-fract(th*4.+t*4.+fi*.37); mark_ += smoothstep(.35,.96,f)*smoothstep(1.,.975,f)*smoothstep(.036*(.3+.7*f),.008,abs(r-R)); } return k*(.55+.50*w2)*(1.-.35*min(mark_,1.))+vec3(1.35,.86,.32)*mark_; }
vec3 paint(vec3 P, out vec3 glow, out float wet){ START
  float a = x-XR, thick = .55+1.35*sqrt(clamp(abs(a)/9.6,0.,1.)); vec2 B = lie(vec2(x,y), X2); vec3 hot; c = soft(q, y, n, m, g.g, hot); glow = hot;
  float flow = smoothstep(.06,.18,T), o1, o2; vec3 k1 = wheel(vec2(x,y), vec2(-1.0,-4.75), vec2(4.9,2.15), 1., m, smoothstep(-5.5,4.5,x), o1), k2 = wheel(vec2(x,y), vec2(-11.6,-4.75), vec2(5.4,2.15), -1., m, smoothstep(-6.5,-11.,x), o2), k3 = wheel(vec2(x,y), vec2(10.8,-5.4), vec2(3.4,1.5), 1., m, .35, o3_); 
  glow = mix(glow, k1, o1*flow); glow = mix(glow, k2, o2*flow*(1.-o1)); c *= 1.-.8*max(o1,o2)*flow;
  bool plate = B.y > -.02-crest(x) && B.y < thick+n*.2 && x < X2+20., over = B.y < 0. && x > 4.4;
  if (over && y > -4.1+n*.3) { glow = vec3(0.); float moho = -3.+n*.22, cover = y-(-1.30+n*.8), under_ = y-(moho+.95+n*.3); if (y > moho) c = cover > 0. ? strata(y*1.05+.1*m-.25, vec2(x,y))*mix(.55,1.,smoothstep(0.,.10,cover)) : under_ > 0. ? basement(q)*mix(.45,1.,smoothstep(.0,.22,-cover)) : mute(scan(q*.23+.4,2.),.6)*vec3(.62,.58,.64); else c = stiff(q); c *= mix(.36,1.,smoothstep(-.03,.13,min(abs(y-moho),abs(y+4.1-n*.3)))); }
  else if (over && y > -2.6) { glow = vec3(0.); c = scan(vec2(x+y,y-.5*x)*.3,1.)*vec3(.80,.72,.60); }
  if (plate) { float way = a > 0. ? 1. : -1., s = a > 0. ? B.x-run() : -x-run(), d = a > 0. && x > X2 ? B.y : h-y; if (a > 0.) d = mix(h-y, B.y, smoothstep(X2-2.5,X2,x)); vec2 t = vec2(s*way, -d); glow = vec3(0.); c = d < .68 ? oceanic(t, d, m) : stiff(t); mark(a > 0. ? B.x+20. : -a, d-(.68+thick)*.5, 1.*smoothstep(1.2,2.4,abs(a))); 
    float heavy = smoothstep(.50,.58,T)*(1.-smoothstep(.74,.80,T))*smoothstep(.0,2.,B.x); c = mix(c, c*vec3(.45,.75,1.5), heavy*.8); glow += vec3(.05,.22,.55)*heavy*.35*smoothstep(.25,.0,min(d,thick-d)); float push = smoothstep(.78,.84,T)*smoothstep(4.,.5,abs(a)); glow += vec3(.55,.24,.03)*push*.30; float ink = min(abs(d-.68), abs(d-thick-n*.2)); c *= mix(.36,1.,smoothstep(-.03,.13,ink)); }
  { float r = abs(a), run_ = max(smoothstep(.085,.04,r+.03*m)*step(-1.4,y), max(smoothstep(1.05,.84,length(vec2(r/.62,(y+1.5)/.26))+.25*m), smoothstep(.75,.1,r/(.25+.28*max(-y-1.2,0.))+.4*m)*step(y,-1.5)*.9)); c *= 1.-run_; glow = mix(glow, magma(q,1.-run_), smoothstep(0.,.5,run_)); }
  if (over) { float cn = cones(x,P.z); if (cn > .05) c = mix(c, ashes(x,y,h,m), smoothstep(.05,.12,cn)*smoothstep(-.05,.05,y-h+cn+.1*m)); float dx = abs(x-7.6-.10*sin(y*2.1)*smoothstep(h,h-1.,y)), rn = max(smoothstep(.10,.05,dx)*step(-4.3,y), max(smoothstep(1.05,.85,length(vec2((x-7.6)/.62,(y+1.65)/.25))+.22*m), smoothstep(1.05,.7,length(vec2((x-7.5)/.8,(y+4.35)/.3))+.35*m))); c *= 1.-rn; glow = mix(glow, magma(q,1.-rn), smoothstep(0.,.45,rn)); }
  return c; }`.replace('o1, o2;', 'o1, o2, o3_;'),
  rift: /* glsl */`
vec3 paint(vec3 P, out vec3 glow, out float wet){ START
  float w = open_(), a = shore(x,P.z), sd = x > 0. ? 1. : -1., s = w > .02 ? x-sd*w : x, tr = torn(), u = upland(x,P.z); vec3 hot; vec3 deep = soft(q, y, n, m, g.g, hot);
  float thin = exp(-max(a,0.)*.55)*smoothstep(.10,.60,T), moho = mix(-3.35,-1.85,thin)-.25*smoothstep(.35,-.35,a)+n*.2, low = mix(-4.9,-2.35,thin*(.55+.45*smoothstep(.3,.7,T)))+n*.3; low = mix(low, -2.15-1.1*sqrt(min(abs(x),w+.3)/9.), .8*smoothstep(.5,.7,T)*smoothstep(.45,-.45,a)); 
  float shoreK = T > .47 ? smoothstep(-.22,.22,a+.32*(y+1.6)+.45*m+.5*(g.g-.5)) : 1.; vec3 cSea = vec3(0.);
  if (y > low) { glow = vec3(0.);
    if (shoreK < 1.) { float d = h-y; vec2 t = vec2(abs(x)-w,y); c = d < .85 ? oceanic(t, d+.05, m) : stiff(t); c *= mix(.4,1.,smoothstep(.0,.12,abs(d-.85))); cSea = c; }
    if (shoreK > 0.) { float af = a+.36*max(u-y,0.), D = (.55*smoothstep(.86,.90,af)+.45*smoothstep(1.73,1.77,af)-1.)*tr*min(u-floor_(x,P.z),1.5), bed = y-D-1.05*rise()*exp(-x*x/16.)*.9; if (y > moho) { float cover = bed-(-1.15+n*.8); c = cover > 0. ? strata(bed*1.05-.1, vec2(s,bed))*mix(.55,1.,smoothstep(0.,.10,cover)) : basement(vec2(s,y))*mix(.45,1.,smoothstep(.0,.22,-cover)); } else c = stiff(vec2(s,y)); 
      float f1 = abs(af-.88), f2 = abs(af-1.75); c *= 1.-.80*smoothstep(.075,.02,min(f1,f2))*smoothstep(.16,.28,T)*smoothstep(moho-.4,moho+.8,y); c *= mix(.4,1.,smoothstep(-.02,.12,abs(y-moho))); c = mix(cSea, c, shoreK); } 
    mark(abs(x)+6., y-(low+moho)*.5, 1.*smoothstep(1.5,3.,abs(x))*smoothstep(.10,.2,T)); glow = hot*smoothstep(.22,.0,y-low)*.6; }
  else { c = deep; glow = hot; float up_ = smoothstep(2.6,.2,abs(x))*smoothstep(.0,.14,T); glow += glow*up_*1.1+vec3(.5,.10,.0)*up_*.25; float ar = fract((y-uTime*.35)*.55+abs(x)*.22), mk = smoothstep(.55,.95,ar)*smoothstep(1.,.96,ar)*smoothstep(1.7,.2,abs(x))*smoothstep(.0,.1,T); glow += vec3(1.3,.75,.25)*mk*.5; }
  { float cn = cones(x,P.z); if (cn > .05) c = mix(c, ashes(x,y,h,m), smoothstep(.05,.12,cn)*smoothstep(-.05,.05,y-h+cn+.1*m)); float on = smoothstep(.22,.32,T), r = abs(x-.08*sin(y*2.)*(1.-flood())), yr = mix(-1.55,h-1.2,smoothstep(.5,.7,T)); float top_ = mix(-3.4, h, smoothstep(.18,.34,T)); float rn = on*max(smoothstep(.09,.045,r+.03*m)*step(y,top_), max(smoothstep(1.05,.84,length(vec2(x/.80,(y-yr)/.30))+.25*m), smoothstep(.8,.1,r/(.22+.30*max(-y-1.4,0.))+.4*m)*step(y,yr)*.9)); c *= 1.-rn; glow = mix(glow, magma(q,1.-rn), smoothstep(0.,.5,rn)); }
  return c; }`,
  slide: /* glsl */`
vec3 paint(vec3 P, out vec3 glow, out float wet){ START
  bool end_ = abs(P.x) > ${(X - .01).toFixed(2)}; float z = P.z, s = x-disp(z); vec2 t = end_ ? vec2(z+s*.3, y) : vec2(s, y); float bed = y+.10*s+.12*sin(s*.5+z*.3); vec3 hot; vec3 deep = soft(end_ ? vec2(z*1.3+x,y) : q, y, n, m, g.g, hot); float moho = -3.4+n*.2, low = -5.3+n*.3;
  if (y > low) { float cover = bed-(-1.75+n*.8); c = y > moho ? (cover > 0. ? strata(bed*1.05, vec2(t.x,bed))*mix(.55,1.,smoothstep(0.,.10,cover)) : basement(t)*mix(.45,1.,smoothstep(.0,.22,-cover))) : stiff(t); c *= mix(.4,1.,smoothstep(-.02,.12,abs(y-moho))); glow = hot*smoothstep(.22,.0,y-low)*.6;
    if (end_) { float f = abs(z+.05*sin(y*3.)+.05*m), st = strain(); c = mix(c, tile(vec2(z,y)*.9,4.)*.55, smoothstep(.20,.06,f)*.9); c *= 1.-.9*smoothstep(.045,.015,f); glow += vec3(1.,.16,.04)*smoothstep(.55,.0,f)*st*.85*smoothstep(-5.,-2.,y); } }
  else { c = deep; glow = hot; } return c; }`,
  hotspot: /* glsl */`
vec3 paint(vec3 P, out vec3 glow, out float wet){ START
  float f = flat_(x), d = f+.08-y, s = x+slip(), low = f-2.15+.5*exp(-(x-XP)*(x-XP)/5.)+n*.2, cn = cones(x,P.z); vec3 hot; c = soft(q, y, n, m, g.g, hot); glow = hot;
  if (y > low) { glow = vec3(0.); vec2 t = vec2(s,y); c = d < 0. && cn > .02 ? ashes(s,y,h,m) : d < .95 ? oceanic(t, max(d,0.), m) : stiff(t); c *= mix(.4,1.,smoothstep(-.02,.12,min(abs(d-.95),abs(y-low)))); mark(30.-x, d-1.5, 1.); 
    for (int i=0;i<4;i++) { float b = i == 0 ? -.62 : i == 1 ? -.34 : i == 2 ? -.06 : .22, aw = away(b); if (aw > 2.) { float xo = XP-aw, r = abs(x-xo); float cold = smoothstep(.12,.05,r+.03*m)*step(y,h)*step(low,y)+smoothstep(1.02,.86,length(vec2((x-xo)/.62,(y+1.95)/.24))+.2*m); c = mix(c, mute(tile(t*.36,5.),.30)*vec3(1.35,1.30,1.28), min(cold,1.)*smoothstep(2.1,2.8,aw)); } } }
  // the plume: a narrow column of hot rock that spreads below the plate
  float w = .55+.10*sin(y*2.4-uTime*.8)+.05*sin(y*5.-uTime*1.3), col = smoothstep(1.,.55,abs(x-XP-.12*sin(y*1.2+uTime*.2))/w+.35*m)*step(y,low+.3), head = smoothstep(1.05,.72,length(vec2((x-XP+.5)/2.1,(y-low+.02)/.52))+.3*m); float run = max(col, head)*step(y,low+.12);
  float xn = newest(), on = born(), k = clamp((y-low)/(f-low),0.,1.), xc = mix(XP,xn,k), r = abs(x-xc); run = max(run, on*step(y,h)*step(low-.1,y)*max(smoothstep(.12,.055,r+.03*m), smoothstep(1.05,.84,length(vec2((x-xn)/.62,(y+1.55)/.24))+.25*m))); c *= 1.-run; glow = mix(glow, magma(q,1.-run)*(1.+.25*col), smoothstep(0.,.5,run)); return c; }`,
  melts: /* glsl */`
// one kind of magma: hot is its colour, run its speed, gas how many bubbles
void well(float x, float y, float h, float xv, float yc, vec2 size, float pipe, float hot, float run, float gas, float on, vec2 q, float n, float m, inout vec3 c, inout vec3 glow){
  if (abs(x-xv) > 3.) return; float yb = -7.3, dx = abs(x-xv-.10*sin(y*2.1)*smoothstep(h,h-1.,y)); float body_ = smoothstep(1.05,.84,length(vec2(x-xv,y-yc)/size)+.24*m+.10*n), rise = smoothstep(pipe,pipe*.5,dx+.03*m)*step(yc,y)*step(y,h)*max(on,.0), feed = smoothstep(pipe*1.5,pipe*.6,dx+.05*m)*step(y,yc);
  float r = max(body_, max(rise,feed)); if (r < .003) return; vec2 v = vec2((x-xv)*1.3, y-uTime*run); float lump = texture2D(uNoise, v*vec2(.42,.30)+.3*n).r, fine = texture2D(uNoise, v*1.15).g; vec3 k = heat(hot+.42*(lump-.5)+.22*(fine-.5)-.34*(1.-r));
  // bubbles of gas grow on the way up
  vec2 b = vec2((x-xv)*3.4, (y-uTime*run*1.6)*3.4), id = floor(b), f = fract(b)-.5; vec2 off = (vec2(hash(id),hash(id+7.3))-.5)*.5; float size_ = .10+.22*smoothstep(yc-.6,h,y)*(.5+.5*hash(id+3.1)), bub = step(1.-gas,hash(id+1.7))*smoothstep(size_,size_-.07,length(f-off))*smoothstep(.6,.9,r); k = mix(k, vec3(1.,.93,.78)*1.15, bub*.85);
  float halo = smoothstep(1.5,1.,length(vec2(x-xv,y-yc)/size)); c = mix(c, c*vec3(1.5,.6,.4), halo*.5*(1.-r)); c *= 1.-r; glow = mix(glow, k, smoothstep(0.,.5,r)); }
vec3 paint(vec3 P, out vec3 glow, out float wet){ START
  vec3 hot; c = soft(q, y, n, m, g.g, hot); glow = hot; float low = -5.6+n*.4, moho = -4.5+n*.3;
  if (y > low) { glow = vec3(0.); float cover = y-(-1.9+n*.9); c = y > moho ? (cover > 0. ? strata(y*1.05+.1*m-.25, vec2(x,y))*mix(.55,1.,smoothstep(0.,.10,cover)) : basement(q)*mix(.45,1.,smoothstep(.0,.22,-cover))) : stiff(q); c *= mix(.4,1.,smoothstep(-.02,.12,min(abs(y-moho),abs(y-low)))); }
  float cn = cones(x,P.z), s1 = shield(x,P.z), s2 = peak(x,P.z), s3 = dome_(x,P.z), base = h-cn; float in_ = smoothstep(.05,.12,cn)*smoothstep(-.05,.05,y-base+.1*m);
  if (in_ > .0) { vec3 k; if (s1 >= s2 && s1 >= s3) { float lay = fract((h-y)*5.+.5*m+.3*g.g); k = scan(vec2(x*.35,y*.9),0.)*vec3(.95,.88,.86)*mix(.45,1.,smoothstep(0.,.25,lay)); } else if (s2 >= s3) { float lay = (h-y)*3.1+.16*m+.05*g.g, fl = fract(lay); k = mix(mute(tile(vec2(x,y)*.50,0.),.5)*vec3(1.02,.90,.82), mute(tile(vec2(x,y)*.45,4.),.6)*vec3(.52,.44,.42), smoothstep(.42,.58,abs(fract(lay*.5)-.5)*2.)); k *= mix(.72,1.,smoothstep(0.,.15,fl)); } else { k = mute(scan(vec2(x,y)*.40,2.),.5)*vec3(1.12,1.02,.96); } c = mix(c, k, in_); }
  well(x, y, h, V1, -4.75, vec2(1.7,.55), .15, .80, .95, .10, a1(), q, n, m, c, glow);
  well(x, y, h, V2, -3.05, vec2(1.35,.62), .13, .62, .42, .34, a2(), q, n, m, c, glow);
  well(x, y, h, V3, -2.30, vec2(1.75,.80), .24, .43, .12, .72, max(a3(),smoothstep(.62,.70,T)), q, n, m, c, glow);
  if (s3 > .05 && abs(x-V3) < 1.25) { float k = length(vec2((x-V3)/1.18,max(y-base,0.)/max(s3,.1))); float d_ = smoothstep(1.02,.80,k+.1*m)*step(base-.2,y)*smoothstep(.12,.35,plug()); vec3 stone = mute(scan(vec2(x,y)*.7,2.),.4)*vec3(.92,.80,.76); float cr = smoothstep(.07,.0,abs(texture2D(uNoise,vec2(x,y)*.42).g-.45)); c = mix(c, stone, d_*(1.-smoothstep(.2,.5,dot(glow,vec3(.4))))); glow = mix(glow, max(glow,heat(.45)*cr*1.1+vec3(.20,.03,.01)), d_); }
  return c; }`,
}

// ---- the cut face of the scenes made of beds
const LAYERED = (name) => ({
  fold: 'float b = y-lift(x,y); { float cv = b+4.6+.5*n; c = cv > 0. ? strata(b, vec2(x,b)) : basement(vec2(x,b))*mix(.4,1.,smoothstep(0.,.25,-cv)); }',
  aravalli: 'float b = y-lift(x,y); { float cv = b+4.6+.5*n; c = cv > 0. ? strata(b, vec2(x,b)) : basement(vec2(x,b))*mix(.4,1.,smoothstep(0.,.25,-cv)); }',
  folds: /* glsl */`float b = y-lift(x,y); float cut = 1.; { float line = x-6.9-1.55*(y+1.2)-.25*sin(y*1.5), on = smoothstep(.78,1.,T); if (line < 0.) { float yy = y+.9*on*0.; } float jump = on*1.35*smoothstep(0.,.02,-line)*smoothstep(2.6,1.8,-line); b = (y-jump*.55)-lift(x-jump,y-jump*.55); cut = 1.-on*.95*smoothstep(.055,.02,abs(line)); } { float cv = b+5.3+.5*n; c = cv > 0. ? strata(b, vec2(x,b)) : basement(vec2(x,b))*mix(.4,1.,smoothstep(0.,.25,-cv)); } c *= cut;`,
  block: /* glsl */`float g0 = go(), k = K; float f0 = x+6.5-k*y, f1 = x+2.1+k*y, f2 = x-2.1-k*y, f3 = x-6.5+k*y; bool scree = f1 > 0. && f2 < 0. && y > down()+.16; float D = scree ? (x < 0. ? up() : up()*.88) : f0 < 0. ? -.2*g0 : f1 < 0. ? up() : f2 < 0. ? down() : f3 < 0. ? up()*.88 : -.2*g0; float b = y-D; { float cv = b+3.5+.4*n; c = cv > 0. ? strata(b, vec2(x,b)) : basement(vec2(x,b))*mix(.4,1.,smoothstep(0.,.25,-cv)); }
    float seen = smoothstep(.16,.34,T), fd = min(min(abs(f0),abs(f1)),min(abs(f2),abs(f3))); float reach = smoothstep(-7.2,.2,y+7.4*(1.-seen)); float ln = smoothstep(.085,.045,fd)*seen; vec3 crushed = tile(vec2(x,y)*.8,4.)*.8; c = mix(c, crushed, smoothstep(.17,.05,fd+.12*m)*seen*.85); c *= 1.-smoothstep(.06,.0,fd+.03*m)*seen*.80; 
    float fill = down()+.16*g0; if (f1 > 0. && f2 < 0. && !scree && g0 > .1) { float dep = y-(down()-.02); c = mix(c, tile(vec2(x,y)*.4,1.)*vec3(.80,.72,.60), smoothstep(-.42,-.36,dep+.05*m)*smoothstep(.1,.5,g0)); }`,
  dome: /* glsl */`float F = bulge(x,P.z), floor_ = -4.1; float in_ = step(floor_,y)*step(y,floor_+F); float feed = smoothstep(.16,.11,abs(x-.18*sin(y*1.7))+.05*m)*step(y,floor_+.1)*step(y, mix(-7.4,-3.9,smoothstep(.10,.26,T))); float b = y > floor_ ? y-F : y; vec2 q2 = vec2(x,b); { float cv = b+5.6+.4*n; c = cv > 0. ? strata(b, q2) : basement(q2)*mix(.4,1.,smoothstep(0.,.25,-cv)); } float lava = max(in_*step(.03,F), feed), cool = smoothstep(.66,.84,T); float edge = min(abs(y-floor_),abs(y-floor_-F));
    float halo = smoothstep(.5,.0,y-floor_-F)*step(floor_+F,y)*smoothstep(.1,.5,F); c = mix(c, c*vec3(1.35,.62,.45), halo*.6); vec3 stone = mute(tile(vec2(x,y)*.36,5.),.30)*vec3(1.42,1.38,1.36); vec3 hot = heat(melt(vec2(x,y)*.45,vec2(.04,.35),.20)+.12-.40*smoothstep(.30,.0,edge)); c = mix(c, stone*cool, lava); glow = hot*lava*(1.-cool); c *= mix(1., .35+.65*smoothstep(.0,.05,edge), in_*step(.03,F));`,
}[name])
const BEDDED = (name) => /* glsl */`
vec3 paint(vec3 P, out vec3 glow, out float wet){ float x = P.x, y = P.y; glow = vec3(0.); wet = 0.; vec2 q = vec2(x+P.z*.8,y); float n = texture2D(uNoise,q*.05).r-.5, m = texture2D(uNoise,q*.21).r-.5, g = texture2D(uGrain,q*.7).g, ink = 9.; vec3 c; if (abs(P.x) > ${(X - .01).toFixed(2)}) x += P.z*.0;
  ${LAYERED(name)}
  ${{ fold: 'if (vFace < 1.5) mark(11.-abs(P.x), (y+3.75)/1.25, smoothstep(.09,.13,T)*smoothstep(.72,.66,T)*smoothstep(5.6,6.6,abs(P.x)));', folds: 'if (vFace < 1.5) mark(11.-abs(P.x), (y+4.6)/1.25, smoothstep(.02,.06,T)*smoothstep(.98,.94,T)*smoothstep(5.6,6.6,abs(P.x)));', block: 'if (vFace < 1.5) mark(abs(P.x), (y+3.95)/1.25, smoothstep(.09,.13,T)*smoothstep(.82,.76,T)*smoothstep(5.6,6.6,abs(P.x)));', dome: 'if (vFace < 1.5) mark(y+4., abs(x)-1.7, smoothstep(.24,.30,T)*smoothstep(.66,.60,T)*smoothstep(-3.3,-2.7,y)*smoothstep(-.3,-.7,y));' }[name] ?? ''}
  return c; }`

// ---- the surface
const GROUND = (name) => /* glsl */`
uniform highp sampler2D uLand;
vec3 ground(vec3 P, out vec3 n, out float sun, out vec3 glow){
  glow = vec3(0.); ${name === 'slide' ? 'vec3 P0 = P; ' : ''}float x = P.x, z = P.z, h = P.y; vec4 la = texture2D(uLand, P.xz/vec2(${(2 * X).toFixed(1)},${(2 * Z).toFixed(1)})+.5); n = normalize(vec3(-la.x,1.,-la.y)); ${name === 'slide' ? 'P.x -= disp(z); x = P.x;' : name === 'rift' ? 'P.x -= sign(x)*open_();' : ''}
  vec2 ru = vec2(x*.0625,z*.125); float r = textureLod(uRel,ru,0.).r, soft = textureLod(uRel,ru,4.5).r, flow = texture2D(uRel,ru).g; float N = texture2D(uNoise,P.xz*.07).r-.5, M = texture2D(uNoise,P.xz*.31).r-.5, g = texture2D(uGrain,P.xz*.9).g, g2 = texture2D(uGrain,P.zx*2.7).g, st = n.y;
  sun = mix(.10,1.,la.z);
  vec3 field = mix(scan(P.xz*.34,6.), tile(P.zx*.21+.4,7.)*vec3(.92,.96,.85), smoothstep(-.12,.16,N+.4*M)); vec2 fN = gN; vec3 c = mix(vec3(.36,.42,.20), mute(field,.72), .55)*vec3(.86,.86,.76)*(.74+.5*texture2D(uNoise,P.zx*.17).g); c *= mix(vec3(1.), vec3(.62,.74,.60), smoothstep(-.05,.18,M+.8*(flow-.35)));
  vec2 side = abs(n.x) > abs(n.z) ? vec2(z,h) : vec2(x,h); vec3 cliff = mix(mute(scan(side*vec2(.42,.55),4.),.6)*vec3(.92,.86,.82), mute(tile(side*vec2(.38,.5),2.),.8)*vec3(.80,.77,.76), smoothstep(-.12,.16,N+.3*M)); cliff *= .70+.55*texture2D(uNoise,side*.5).g;
  ${name === 'dome' || name === 'fold' || name === 'aravalli' || name === 'folds' || name === 'block' ? /* glsl */`{ float b = h-${name === 'dome' ? 'bulge(x,z)' : name === 'block' ? '(h > .6 ? up() : h < -.5 ? down() : 0.)' : 'lift(x+.35*sin(z*.7)+.2*sin(z*1.7+1.),h)'}; cliff = mix(cliff, strata(b, side)*1.02, .78); }` : ''}
  float bare = smoothstep(.86,.62,st+.18*M); ${name === 'dome' ? 'bare = max(bare, carve()*smoothstep(3.6,2.2,length(P.xz-vec2(0.,4.5)))*.85);' : name === 'folds' ? 'bare = max(bare,.25);' : ''} ${name === 'himalaya' ? 'float high = smoothstep(1.2,2.,x)*grow(); vec3 dry = tile(P.xz*.4,1.)*vec3(.72,.62,.50); c = mix(c, mix(dry, tile(P.zx*.42,4.)*vec3(1.05,.96,.88), smoothstep(-.1,.2,M)), max(high, smoothstep(.7,1.4,h+N)));' : name === 'andes' ? 'c = mix(c, tile(P.xz*.4,1.)*vec3(.66,.56,.44), smoothstep(-.6,.2,x)*smoothstep(1.4,.5,x)*.7*grow()+smoothstep(.9,1.6,h+N)*.8);' : name === 'aravalli' ? 'c = mix(c, tile(P.xz*.4,1.)*vec3(.72,.60,.44), smoothstep(.0,.25,M+N*.6)*wear()*.75);' : ''}
  c = mix(c, cliff, bare); c = mix(c, tile(P.xz*.6,4.)*vec3(.95,.90,.85), smoothstep(.62,.9,flow)*smoothstep(.93,.8,st)*.35);
  float snowline = ${name === 'himalaya' ? '2.05' : name === 'tethys' ? '1.95' : name === 'andes' ? '1.75' : name === 'aravalli' ? '1.55' : name === 'fold' ? '1.60' : '9.'}; c = mix(c, vec3(.90,.95,1.02), smoothstep(-.12,.16,h-snowline+.7*M+.3*N)*smoothstep(.36,.66,st+.2*g)); 
  float ao = clamp(1.+(r-soft)*3.2,.30,1.30); c *= mix(1., ao, smoothstep(.1,.9,h+.3));
  ${SEA.includes(name) ? /* glsl */`float bx = x${name === 'mariana' ? '-bend(z)' : ''}; vec3 bed = mix(tile(P.xz*.35,1.)*vec3(.62,.60,.55), tile(P.zx*.3,4.)*.7, smoothstep(-.15,.2,N+M*.6)); c = mix(c, tile(P.xz*.6,1.)*1.05, smoothstep(.13,.05,h+.12*M)); c = mix(c, bed, smoothstep(.0,-.25,h)); if (h < 0.) { c = mix(c, tile(P.xz*.4,4.)*.8, bare*.8); c *= mix(vec3(1.), vec3(.42,.72,.86), smoothstep(0.,-1.8,h)); }` : ''}
  ${name === 'andes' || name === 'mariana' ? /* glsl */`{ float cn = cones(x${name === 'mariana' ? '-bend(z)' : ''},z), k = smoothstep(.05,${name === 'mariana' ? '1.2' : '.45'},cn); float zc = z > ${name === 'mariana' ? '2.8 ? 4.5 : z > -.7 ? 1.1 : -2.4' : '2.7 ? 4.5 : z > -.9 ? .9 : -2.7'}; vec2 a = vec2(x${name === 'mariana' ? '-bend(z)' : ''}-XV, z-zc); float an = atan(a.y,a.x), d = length(a); vec3 ash = mix(tile(P.xz*.5,0.)*vec3(.84,.74,.70), mute(tile(P.xz*.45,4.),.5)*vec3(.74,.66,.62), .5+M); ash *= .7+.6*texture2D(uNoise,vec2(an*1.6,d*.12)).g;
    float wild = ${name === 'mariana' ? 'smoothstep(.07,.16,h+.1*M)*smoothstep(1.0,.72,h+.9*M)' : '0.'}; c = mix(c, ash, k); ${name === 'mariana' ? 'float green = wild*smoothstep(.88,1.,T); c = mix(c, mix(vec3(.24,.30,.12), mute(field,.7), .35)*(.6+.7*g), green*.95); n = normalize(mix(n, vec3(0.,1.,0.), green*.25));' : ''} ${name === 'andes' ? 'c = mix(c, vec3(.90,.95,1.02), k*smoothstep(-.1,.15,h-2.15+.8*M)*smoothstep(.16,.26,d)*.9);' : ''}
    float crater = smoothstep(.20,.13,d)*smoothstep(.72,.78,T); float st_ = abs(texture2D(uNoise,vec2(an*.55+zc,d*.16)).r-.5); float runny = smoothstep(.035,.0,st_)*smoothstep(${name === 'mariana' ? '1.0' : '1.05'},.12,d)*smoothstep(.76,.88,T)*k*step(-.1,h); glow = heat(.40+.42*melt(vec2(an*.6,d*1.1),vec2(0.,.5),.1))*max(crater*1.15, runny*1.15*.95); c *= 1.-min(1.,max(crater,runny)); }` : ''}
  ${name === 'ridge' ? /* glsl */`{ float q = x-axis(z), a = abs(q), b = a-slip(); vec2 t = vec2(b*sign(q),z); vec3 dark = mute(scan(t*.40,0.),.6)*vec3(1.05,1.10,1.22), pil = mute(tile(t*.55,4.),.35)*vec3(.92,.98,1.08); c = mix(dark, pil, smoothstep(-.1,.15,M+.4*N)); c = mix(c, scan(t*.36,1.)*vec3(.80,.72,.60), smoothstep(3.5,10.,a)*smoothstep(-.12,.12,N+.5*M+.05)*.8); c *= .72+.75*g; float on = smoothstep(.52,.64,T); c = mix(c, c*.42+mix(TURNED,NORMAL_,stripe(b))*(.26+.30*g), on*.86);
    float vein = abs(texture2D(uNoise,vec2(b*sign(q)*.9,z*.22)).r-.5), up_ = smoothstep(.60,.68,T); if (up_ > .01) { for (int i=0;i<15;i++) { vec2 e = BANDS[i]; float w = abs(b-e.x); if (w < .2) { float row = (fract(z/1.9+.5*step(0.,e.y))-.5)*1.9*-e.y, ar = max(max(-.52-row,row-.12), w-.028), hd = max(.04-row,(w-.155*(.52-row)/.48)*.95), dd = min(ar,hd); gA = vec4(mix(vec3(.02,.02,.05), vec3(1.25,1.2,1.1), smoothstep(.012,-.008,dd)), smoothstep(.055,.012,dd)*up_*.92); } } } float line_ = smoothstep(.16,.03,a+.05*M)+smoothstep(.030,.0,vein)*smoothstep(.75,.1,a)*.8; glow = heat(.52+.45*melt(vec2(a*1.3,z*.5),vec2(.42,.06),.12))*min(line_,1.); c *= 1.-min(line_,1.); c *= mix(1.,.45,smoothstep(1.1,.15,a)); }` : ''}
  ${name === 'slide' ? /* glsl */`{ vec2 f = vec2(x*.62+.2*sin(z*.6), z*.80), id = floor(f), k = fract(f); float hs = hash(id), edge_ = min(min(k.x,1.-k.x)/.62,min(k.y,1.-k.y)/.80); vec3 crop = hs < .25 ? vec3(.50,.44,.16) : hs < .5 ? vec3(.20,.33,.08) : hs < .72 ? vec3(.32,.22,.12) : vec3(.34,.44,.12); float rows = .82+.30*smoothstep(.2,.8,abs(fract((hs > .5 ? x : z)*7.)-.5)*2.); float farm = smoothstep(-1.7,-1.1,z); c = mix(c, crop*rows*(.55+.60*g), farm*.92); c *= 1.-.55*smoothstep(.055,.015,edge_)*farm;
    float road = abs(x+2.3); vec3 tar = vec3(.10,.10,.11)*(.8+.5*g); c = mix(c, vec3(.42,.36,.26), smoothstep(.30,.22,road)); c = mix(c, tar, smoothstep(.20,.17,road)); c = mix(c, vec3(.9,.86,.72), smoothstep(.022,.012,road)*step(.45,fract(z*2.2))); float bank = abs(river(x,z)); c = mix(c, tile(P.xz*.6,1.), smoothstep(.55,.36,bank+.1*M)); c = mix(c, mix(vec3(.02,.17,.26),vec3(.07,.34,.42),g), smoothstep(.30,.24,bank+.05*M));
    float zf = abs(z+.04*sin(P0.x*2.1)+.05*M), st = strain(); c = mix(c, tile(P0.xz*.8,4.)*.6, smoothstep(.20,.05,zf)*.8); c *= 1.-.75*smoothstep(.05,.015,zf); glow = vec3(1.,.15,.03)*smoothstep(.9,.0,zf)*st*st*.42; }` : ''}
  ${name === 'engine' || name === 'rift' || name === 'hotspot' ? /* glsl */`{ float cn = cones(P.x${name === 'rift' ? '+sign(x)*open_()' : ''},z), k = smoothstep(.06,.6,cn); vec2 a = ${name === 'engine' ? 'vec2(x-7.6, z-(z > 2.7 ? 4.5 : z > -.9 ? .9 : -2.7))' : name === 'rift' ? 'vec2(x, z-(z > 1.5 ? 4.5 : -1.4))' : 'vec2(x-newest(), z-4.5)'}; float an = atan(a.y,a.x), d = length(a), on = ${name === 'engine' ? '1.' : name === 'rift' ? 'smoke()' : 'born()'}; vec3 ash = mix(tile(P.xz*.5,0.)*vec3(.84,.74,.70), mute(tile(P.xz*.45,4.),.5)*vec3(.74,.66,.62), .5+M)*(.7+.6*texture2D(uNoise,vec2(an*1.6,d*.12)).g); c = mix(c, ash, k);
    ${name === 'hotspot' ? 'c = mix(c, mix(vec3(.16,.25,.07), mute(field,.75), .45)*(.6+.8*g), smoothstep(2.2,.9,x-(newest()-3.4)+.8*M)*smoothstep(.10,.22,h+.08*M)*smoothstep(1.7,1.0,h+.5*M));' : ''}
    float crater = smoothstep(.15,.09,d)*on, st_ = abs(texture2D(uNoise,vec2(an*.55,d*.16)).r-.5), runny = smoothstep(.032,.0,st_)*smoothstep(${name === 'hotspot' ? '1.7' : '.8'},.12,d)*on*k*step(-.05,h); glow = heat(.40+.42*melt(vec2(an*.6,d*1.1),vec2(0.,.5),.1))*max(crater*1.15, runny*1.15*.9); c *= 1.-min(1.,max(crater,runny)); 
    ${name === 'rift' ? 'float a_ = shore(x,z), low_ = smoothstep(.9,.4,a_); c = mix(c, mix(vec3(.38,.30,.16),field,.35)*(.6+.7*g), low_*torn()*step(0.,h)*(1.-k)); float lake = low_*smoothstep(.36,.44,T)*(1.-flood())*smoothstep(.42,.30,h+.10*M)*(1.-k); c = mix(c, mix(vec3(.02,.20,.32),vec3(.08,.42,.52),g), lake); float ax_ = smoothstep(.12,.03,abs(x)+.04*M)*smoothstep(.62,.72,T); glow += heat(.8)*ax_*.55; c *= 1.-ax_;' : ''} }` : ''}
  ${name === 'melts' ? /* glsl */`{ float s1 = shield(x,z), s2 = peak(x,z), s3 = dome_(x,z); vec3 dark = mute(tile(P.xz*.42,0.),.6)*vec3(1.05,1.,1.), grey = mix(tile(P.xz*.5,0.)*vec3(.84,.74,.70), mute(tile(P.xz*.45,4.),.5)*vec3(.80,.70,.64), .5+M), pale = mute(tile(P.xz*.6,2.),.45)*vec3(1.02,.95,.90); float xv = s1 >= s2 && s1 >= s3 ? V1 : s2 >= s3 ? V2 : V3; vec2 a = vec2(x-xv,z-4.5); float an = atan(a.y,a.x), d = length(a), str = .72+.55*texture2D(uNoise,vec2(an*1.6,d*.12)).g;
    c = mix(c, dark*str, smoothstep(.10,.42,s1+.2*M)*.92); c = mix(c, grey*str, smoothstep(.10,.6,s2)); c = mix(c, vec3(.90,.95,1.02), smoothstep(-.1,.15,h-2.35+.8*M)*smoothstep(.2,.3,d)*step(s1,s2)*step(s3,s2)*(1.-a2()*.6)); c = mix(c, pale*str, smoothstep(.16,.45,s3));
    float st_ = abs(texture2D(uNoise,vec2(an*.42,d*.10)).r-.5), st2 = abs(texture2D(uNoise,vec2(an*.9+.3,d*.13)).b-.5); float hole = smoothstep(.20,.13,d); vec3 k = vec3(0.); float run = 0.;
    if (xv == V1) { float reach = mix(.2,4.6,smoothstep(.12,.34,T)); run = max(smoothstep(.050,.012,st_), .8*smoothstep(.030,.006,st2))*smoothstep(reach,reach-.5,d)*step(-.05,h)*max(a1(),.35*smoothstep(.12,.34,T)); k = heat(.62+.45*melt(vec2(an*.8,d*.8),vec2(0.,1.1),.12)); run = max(run, hole*a1()*1.2); }
    else if (xv == V2) { float reach = mix(.1,1.7,smoothstep(.44,.62,T)); float tongue = smoothstep(.34,.20,abs(an+1.35+.12*sin(d*4.))); run = tongue*smoothstep(reach,reach-.22,d)*(.45+.75*smoothstep(.45,.75,texture2D(uNoise,vec2(an*1.6,d*.5-uTime*.02)).r))*max(a2(),.25*smoothstep(.44,.62,T)); k = heat(.50+.34*melt(vec2(an*1.2,d*1.3),vec2(0.,.35),.2)); run = max(run, hole*a2()*1.2); }
    else { float cr = smoothstep(.055,.0,abs(texture2D(uNoise,P.xz*.42).g-.45)); run = cr*smoothstep(1.25,.95,d)*smoothstep(.1,.4,plug())*.9; k = heat(.46+.12*sin(uTime*1.4+d*3.)); run = max(run, smoothstep(.55,.35,d)*a3()); }
    run = min(run,1.); glow = k*run; c *= 1.-run; }` : ''}
  ${name === 'tethys' ? /* glsl */`{ float hi_ = smoothstep(5.8,7.,x)*grow(); vec3 dry = tile(P.xz*.4,1.)*vec3(.72,.62,.50); c = mix(c, mix(dry, tile(P.zx*.42,4.)*vec3(1.05,.96,.88), smoothstep(-.1,.2,M)), hi_*step(0.,h)*(1.-bare*.7));
    float cn = cones(x,z), k = smoothstep(.10,.8,cn), left = step(x,(isleX()+8.5)*.5), on = mix(asiaOn(), isleOn(), left); vec2 a = vec2(x-mix(8.5,isleX(),left), z-(z > 2.7 ? 4.5 : z > -.9 ? .9 : -2.7)); float an = atan(a.y,a.x), d = length(a); vec3 ash = mix(tile(P.xz*.5,0.)*vec3(.84,.74,.70), mute(tile(P.xz*.45,4.),.5)*vec3(.74,.66,.62), .5+M); c = mix(c, ash*(.7+.6*texture2D(uNoise,vec2(an*1.6,d*.12)).g), k*(1.-.7*grow()));
    float crater = smoothstep(.15,.09,d)*on, st_ = abs(texture2D(uNoise,vec2(an*.55,d*.16)).r-.5), runny = smoothstep(.030,.0,st_)*smoothstep(.8,.12,d)*on*k*step(-.05,h); glow = heat(.40+.42*melt(vec2(an*.6,d*1.1),vec2(0.,.5),.1))*max(crater*1.15, runny*1.15*.9); c *= 1.-min(1.,max(crater,runny)); }` : ''}
  ${name === 'block' ? /* glsl */`{ float w = abs(x-.45*sin(z*.95)); float river = smoothstep(.17,.11,w+.03*M)*smoothstep(.75,.9,T); c = mix(c, mix(vec3(.03,.22,.34),vec3(.10,.42,.52),g), river); c = mix(c, tile(P.xz*.6,1.), smoothstep(.27,.20,w+.05*M)*smoothstep(.75,.9,T)*(1.-river)); if (h < -.4) c = mix(c, c*vec3(.85,1.15,.75), .6); }` : ''}
  n = normalize(n+vec3(fN.x,0.,fN.y)*.55*step(.0,h)); return c; }`

// Pictures are read with a sharpness that is worked out beforehand, so that the graphics card can really skip the rocks that are not there
const direct = (src) => { let out = '', i = 0; for (;;) { const m = /texture2D\((uNoise|uGrain|uLand|uRel),/g; m.lastIndex = i; const k = m.exec(src); if (!k) return out + src.slice(i); let j = m.lastIndex, d = 1; while (d) { const c = src[j++]; if (c === '(') d++; else if (c === ')') d-- } const arg = src.slice(m.lastIndex, j - 1), scale = +(arg.match(/\*\s*(\d*\.\d*)/)?.[1] ?? 1) || 1; out += src.slice(i, k.index) + `textureLod(${k[1]},${arg},${k[1] === 'uNoise' ? `max(0.,PX+${(Math.log2(512 * scale)).toFixed(2)})` : k[1] === 'uGrain' ? `max(0.,PX+${(Math.log2(768 * scale)).toFixed(2)})` : '0.'})`; i = j } }
const FIRE = NOISE_GLSL.replace(/texture2D\(uNoise, p\*2\.6([^;]*?)\)\.rgb;/, 'textureLod(uNoise, p*2.6$1, 1.6).rgb;').replace(/texture2D\(uNoise, (p[^()]*(?:\([^()]*\))?[^()]*)\)/g, 'textureLod(uNoise, $1, .6)') // lava stays crisp
// for scenes that are not blocks but want the same rocks, heat and arrows
export const painted = (src) => `float PX = 0., PT = 0.;\n${FIRE}\n${direct(TOOLS + DEEP_ROCK + src)}`
export const fragment = (name) => `#define LOD 0.\nfloat PX = 0., PT = 0.; // log2 of the size of a pixel in the scene\n${FIRE}\n${direct(source(name))}`
const source = (name) => /* glsl */`${HEAD(name)}
${TOOLS}
${name === 'tethys' ? TWO_PLATES : FACES[name] ? DEEP_ROCK + FACES[name] : SEA.includes(name) ? SINKING(name) : BEDDED(name)}
${GROUND(name)}
void main(){ T = uGo; PX = log2(max(length(fwidth(vP))*.62,1e-4)); PT = PX+8.3; vec3 glow, n; float sun = 1., wet; vec3 c;
  if (vFace < .5) { c = ground(vP, n, sun, glow); c = c*c*1.15+c*.12; }
  else { vec3 V = normalize(cameraPosition-vW); gV = vFace < 1.5 ? V.xy/max(abs(V.z),.35) : vec2(V.z,V.y)/max(abs(V.x),.35); c = paint(vP, glow, wet); c = c*c*1.25+c*.10; n = flatN(vW); vec2 q = vFace < 1.5 ? vP.xy : vP.zy; vec3 across = vFace < 1.5 ? vec3(n.z,0.,0.) : vec3(0.,0.,-n.x); n = normalize(n+(across*gN.x+vec3(0.,1.,0.)*gN.y)*1.15);
    float dep = vTop-vP.y; vec3 soil = tile(q*.5,vTop > .02 ? 6. : 1.)*.8; soil = soil*soil; float rim = smoothstep(.10,.04,dep+.02*texture2D(uNoise,q*.9).r); c = mix(c, soil, rim*(1.-step(.2,dot(glow,vec3(1.))))); }
  vec3 o = relit(c, n, sun)+glow; if (vFace > 1.5) o += c*vec3(1.15,1.10,1.02)*max(dot(n,normalize(cameraPosition-vW)),0.); // the sides away from the Sun get light from the sky o = mix(o, o*vec3(.70,.80,1.), .0);
  o = max(mix(vec3(dot(o,vec3(.27,.60,.13))), o, 1.08), 0.); // rich colours: the film curve takes some away
  o = mix(o, gA.rgb, gA.a);
  gl_FragColor = vec4(o,1.);${OUT}}`

// ---- woods: small crowns that stand on the moving ground. t: place (x, z), size, chance
const WOODS = { andes: 'ok *= step(.45,length(vec2(t.x-2.05,min(min(abs(t.y-4.45),abs(t.y-.9)),abs(t.y+2.7))))-.55)*mix(1.,step(2.6,t.x),smoothstep(.2,.7,uGo));', himalaya: 'ok *= mix(1., step(t.x,.6), smoothstep(.55,.8,uGo));', tethys: 'ok *= mix(step(1.,abs(t.x-8.5)), step(t.x,4.2), smoothstep(.72,.9,uGo));', block: 'ok *= step(.42,abs(t.x-.45*sin(t.y*.95)));', engine: 'ok *= step(1.,abs(t.x-7.6));', rift: 'ok *= step(1.9,abs(t.x))*step(abs(at_.x),10.9);', slide: 'ok *= step(t.y,-1.5)*step(.7,abs(t.x-5.2-.35*sin(t.y*.8)))*step(.4,abs(t.x+2.3))*step(abs(at_.x),10.9);', hotspot: 'ok = 0.;', ridge: 'ok = 0.;', melts: 'ok *= step(1.95,length(vec2(t.x-6.9,t.y-4.5)))*step(1.5,length(vec2(t.x-.1,t.y-4.5)))*step(2.6,length(vec2(t.x+6.9,t.y-4.5)));', aravalli: 'ok *= step(t.w,.55);' }
export const treeVertex = (name) => /* glsl */`attribute vec4 t; attribute vec3 color; uniform float uWide, uGo; uniform highp sampler2D uLand; uniform sampler2D uNoise; varying vec3 vN, vC, vW, vQ; varying float vS;
${name === 'slide' ? 'float T;' + SHAPES.slide.split('\n').slice(1, 4).join('\n') : ''}
void main(){ ${name === 'slide' ? 'T = uGo; ' : ''}vec2 at_ = t.xy; ${name === 'rift' ? 'at_.x += sign(t.x)*6.6*pow(max((uGo-.46)/.54,0.),1.25);' : name === 'slide' ? 'at_.x += disp(t.y);' : ''} vec4 l = textureLod(uLand, vec2(at_.x/${(2 * X).toFixed(1)}+.5, at_.y/${(2 * Z).toFixed(1)}+.5), 0.); float dense = textureLod(uNoise, t.xy*.075+.2, 1.).r*.75+textureLod(uNoise, t.xy*.31, 1.).r*.25, steep = length(l.xy);
  float ok = ${name === 'mariana' ? 'smoothstep(.88,1.,uGo)*step(.10,l.a)*step(l.a,.75)' : 'step(.07,l.a)*step(l.a,1.15)*smoothstep(.95,.6,steep)*smoothstep(.36,.56,dense+t.w*.14)'}; ${WOODS[name] ?? ''}
  float s = t.z*ok${name === 'mariana' ? '*.62' : ''}; vec3 p = position*s; p.y *= 1.05; vec3 at = vec3(at_.x*uWide, l.a-.02, t.y)+p; vN = normal; vC = color; vQ = position+t.w*7.; vS = mix(.35,1.,l.z); vec4 w = modelMatrix*vec4(at,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`
export const treeFragment = /* glsl */`uniform sampler2D uGrain; uniform vec3 uLit; varying vec3 vN, vC, vW, vQ; varying float vS;
void main(){ float g = texture2D(uGrain, vQ.xz*.5+vQ.y*.4).g*.5+texture2D(uGrain, vQ.zy*.7).g*.5; vec3 n = normalize(vN); float r = fract(vQ.x*.0+floor(vQ.y)*.37); vec3 leaf = mix(vec3(.035,.060,.014), vec3(.075,.095,.022), g*1.3-.15)*(.35+1.5*g*g*1.6)*vC; vec3 o = leaf*(vec3(1.,.91,.76)*max(dot(n,uLit)*.85+.15,0.)*4.2*vS+vec3(.42,.52,.70)*(.45+.35*n.y)); gl_FragColor = vec4(o,1.);${OUT}}`

// ---- the sea: a clear sheet with small waves, and the cut through it
export const seaVertex = (name) => /* glsl */`#define LOD 0.
attribute float face; varying vec3 vP, vW; varying float vFace, vBed; ${HEAD(name)}
void main(){ T = uGo; vec3 p = position; vFace = face; float h = top(p.x,p.z); vBed = h; if (face > .5) p.y = mix(min(h,0.), 0., p.y); vP = p; vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`
export const seaFragment = /* glsl */`${NOISE_GLSL}
uniform vec3 uLit; varying vec3 vP, vW; varying float vFace, vBed;
void main(){ if (vBed > .0) discard; float dep = -vBed; vec3 c; float a;
  if (vFace < .5) { vec2 q = vP.xz; float t = uTime*.02; float a1 = texture2D(uNoise,q*.35+t).b, a2 = texture2D(uNoise,q*.8-t*1.3).b, a3 = texture2D(uNoise,q*2.1+t*1.7).b; float b = a1*.5+a2*.3+a3*.2; vec3 n = normalize(vec3(-dFdx(b)*.0,1.,0.)+vec3(texture2D(uNoise,q*.8-t*1.3+.02).b-a2, 0., texture2D(uNoise,q*2.1+t*1.7+.02).b-a3)*.55); vec3 V = normalize(cameraPosition-vW); float fr = pow(1.-clamp(dot(n,V),0.,1.),3.); c = mix(vec3(.03,.42,.46), vec3(.002,.075,.22), smoothstep(.05,1.3,dep)); c += vec3(1.,.93,.8)*pow(max(dot(n,normalize(V+uLit)),0.),180.)*.9; c = mix(c, vec3(.42,.66,.92), fr*.55); a = mix(.35,.80,smoothstep(.0,.9,dep)); float foam = smoothstep(.10,.02,dep+.10*(b-.5)); c = mix(c, vec3(.95), foam*.75); a = max(a, foam*.7); }
  else { float d = -vP.y; c = mix(vec3(.02,.34,.48), vec3(.002,.045,.17), smoothstep(0.,2.6,d)); float ray = texture2D(uNoise,vec2(vP.x*.13+d*.05+uTime*.006,d*.03)).b; c += vec3(.10,.22,.24)*smoothstep(.55,.85,ray)*smoothstep(1.8,0.,d); c += .5*smoothstep(.025,.005,d); a = .74; }
  gl_FragColor = vec4(c,a);${OUT}}`
export const hasSea = (n) => SEA.includes(n)
