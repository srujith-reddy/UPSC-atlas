// The shape of the ground in every scene, and how it changes while the plates move. It is written once, in the small part of GLSL
// that also reads as JavaScript, so that the picture (on the graphics card) and the labels (in JS) always agree.
// T runs from 0 to 1. top(x, z) is the height of the ground. rel(u, v) is the relief that rain has carved (see scripts/geo/relief.py).

export const X = 11, Z = 4.5, DEEP = -7.2

// a plate that bends at XT and sinks: flat, then an arc of radius RB, then straight down at the angle TH
const SINK = (xt, y0, rb, th) => /* glsl */`
float XT = ${xt}; float Y0 = ${y0}; float RB = ${rb}; float TH = ${th};
float slabY(float x){ float k = (x-XT)/RB; if (k <= 0.) { return Y0; } if (k < sin(TH)) { return Y0-RB+RB*sqrt(1.-k*k); } return Y0-RB+RB*cos(TH)-(x-XT-RB*sin(TH))*tan(TH); }
float slabS(float x){ float k = (x-XT)/RB; if (k <= 0.) { return x-XT; } if (k < sin(TH)) { return RB*asin(k); } return RB*TH+(x-XT-RB*sin(TH))/cos(TH); }
`
const CONE = /* glsl */`
float cone(float x, float z, float zc, float w){ float d = sqrt((x-XV)*(x-XV)+(z-zc)*(z-zc))/w; if (d >= 1.) { return 0.; } float c = pow(1.-d,1.45); return min(c, max(.84-.9*(.085-min(d,.085))*4., .76))*(1.+.10*(rel(x*.21+zc,z*.42)-.4)*smoothstep(0.,.3,d)); }
`
const FOLD = /* glsl */`
float fold(float x){ float a = abs(x); return (sin(x*1.36+.7)*.78+.26*sin(x*2.75-.4)+.10*sin(x*5.3))*smoothstep(10.6,7.6,a); }
`

export const SHAPES = {
  // an ocean plate under a continent
  andes: SINK('-4.6', '-1.35', '4.', '.75') + /* glsl */`float XV = 2.05;` + CONE + /* glsl */`
float bend(float z){ return 0.; }
float ride(){ return 1.6+9.6*T; }
float tip(){ return 6.7+4.5*T; }
float grow(){ return smoothstep(.22,.92,T); }
float range(float x){ return smoothstep(-1.1,1.3,x)*(1.-smoothstep(3.4,6.6,x)); }
float over(float x, float z){ float r = rel(x*.0625,z*.125), w = .16*sin(z*1.3)+.10*sin(z*3.1+1.); float m = range(x+w), g = grow();
  return -2.05+1.62*smoothstep(-2.75,-1.9,x+w)+.62*smoothstep(-1.95,-1.35,x+w)+.16*r+m*(.22+.5*r+g*(.35+1.75*r)); }
float cones(float x, float z){ return 2.45*smoothstep(.70,.98,T)*max(cone(x,z,4.5,2.05), max(cone(x,z,.9,1.7), cone(x,z,-2.7,1.8))); }
float top(float x, float z){ float c = cones(x,z), o = over(x,z); return max(slabY(x)+.05*rel(x*.09,z*.18), mix(o, min(o,.85), min(c*1.6,1.))+c); }
`,
  // an ocean plate under another ocean plate
  mariana: SINK('-4.4', '-1.95', '3.4', '1.02') + /* glsl */`float XV = .15;` + CONE + /* glsl */`
float bend(float z){ return -.062*(20.25-z*z); }
float ride(){ return 1.4+8.8*T; }
float tip(){ return 5.6+4.6*T; }
float grow(){ return smoothstep(.55,.98,T); }
float range(float x){ return smoothstep(-2.2,-.6,x)*(1.-smoothstep(1.2,3.,x)); }
float over(float x, float z){ float r = rel(x*.0625,z*.125); return -2.75+1.05*smoothstep(-2.75,-1.75,x+.08*sin(z*2.3))+.20*r+range(x)*(.12+.50*grow()); }
float cones(float x, float z){ return 3.35*smoothstep(.56,.99,T)*max(cone(x,z,4.5,2.5), max(.92*cone(x,z,1.1,2.05), .84*cone(x,z,-2.4,2.))); }
float top(float x, float z){ float q = x-bend(z); return max(slabY(q)+.05*rel(x*.09,z*.18), over(q,z)+cones(q,z)); }
`,
  // a continent against a continent: the sea between them closes first
  himalaya: SINK('-2.6', '-1.05', '7.', '.40') + /* glsl */`
float bend(float z){ return 0.; }
float shove(){ return T < .55 ? -6.4+7.6*T/.55 : 1.2+2.6*(1.-pow(max(1.-(T-.55)/.45,0.),1.6)); }
float ride(){ return shove()+8.2; }
float tip(){ return shove()+8.2+4.8*(1.-T); }
float grow(){ return smoothstep(.53,.98,T); }
float land(float u){ return smoothstep(1.,-.7,u); }
float range(float x){ return smoothstep(-3.1,.6,x)*(1.-smoothstep(1.9,4.,x)); }
float over(float x, float z){ float g = grow(), w = .22*sin(z*1.1)+.12*sin(z*2.9+2.), r = rel(x*.0625+.31,z*.125+.2), a = x+w+1.5*g; float m = range(x+w+.3*g), p = smoothstep(-.6,2.6,x+w);
  return -1.75+1.45*smoothstep(-1.75,-.75,a)+.55*smoothstep(-.8,-.2,a)+.14*r+g*(m*(.30+2.55*r)+p*(1.30+.42*r)); }
float top(float x, float z){ return max(slabY(x)+1.24*land(slabS(x)-shove())+.10*rel(x*.09,z*.18), over(x,z)); }
`,
  // flat beds pressed from both sides
  fold: FOLD + /* glsl */`
float squeeze(){ return smoothstep(.10,.72,T); }
float carve(){ return smoothstep(.62,1.,T); }
float lean(float x){ return .22*squeeze(); }
float lift(float x, float y){ float g = squeeze(); return g*(1.12*fold(x-lean(x)*y)+.75*smoothstep(10.5,7.,abs(x)))*mix(1.,.55,smoothstep(-2.,-7.,y)); }
float top(float x, float z){ float w = x+.35*sin(z*.7)+.2*sin(z*1.7+1.), h = lift(w,0.); h = lift(w,h); float r = rel(x*.0625,z*.125), e = smoothstep(10.6,8.,abs(x)); return h+.05*r-carve()*e*(.55-1.75*(r-.32))*smoothstep(-.9,.8,h+.3); }
`,
  // how far a fold can go: upright, leaning, overturned, lying down, broken
  folds: /* glsl */`
float lean(float x){ return T*(2.6*smoothstep(-7.,6.5,x)-.05); }
float lift(float x, float y){ float q = x-lean(x)*y; return 1.25*(sin(q*1.22+1.2)*.85+.12*sin(q*2.7))*mix(1.,.35,smoothstep(-3.2,-7.,y)); }
float top(float x, float z){ float r = rel(x*.0625+.5,z*.125); return .72+.55*sin(x*.8+z*.25+1.)*.4+1.15*(r-.4); }
`,
  // the crust is pulled apart and breaks
  block: /* glsl */`
float K = .40;
float go(){ return smoothstep(.34,.86,T); }
float side(float x, float e){ return smoothstep(-e,e,x); }
float up(){ return 1.75*go(); }
float down(){ return -1.15*go(); }
float top(float x, float z){ float w = x+.20*sin(z*1.1)*side(abs(x)-1.,1.)+.10*sin(z*2.7), r = rel(x*.0625+.2,z*.125), a = -6.5-K*.6*up(), b = -2.1+K*.3*up(), g = go(), e = .10+.34*g;
  float d = mix(-.2*g, up(), side(w-a,e)); d = mix(d, down(), side(w-b,e)); d = mix(d, up()*.88, side(w+b,e)); d = mix(d, -.2*g, side(w+a,e));
  float hi = smoothstep(.1,1.2,d); return d+.10*r-hi*g*(.62-1.25*r)*.75-.16*smoothstep(.75,.98,T)*exp(-pow((x-.45*sin(z*.95))/.16,2.))*step(abs(x),2.); }
`,
  // magma pushes from below but does not come out
  dome: /* glsl */`
float swell(){ return smoothstep(.24,.66,T); }
float carve(){ return smoothstep(.74,1.,T); }
float bulge(float x, float z){ float q = (x*x+(z-4.5)*(z-4.5))/11.5; return 2.75*swell()*exp(-q*q*.55-q*.45); }
float bed(float b){ float f = fract(b/.92+.12); return smoothstep(.0,.16,f)*smoothstep(.55,.40,f); }
float top(float x, float z){ float f = bulge(x,z), r = rel(x*.0625,z*.125), c = carve(), h = f*(1.-.42*c); return h+.10*r+c*min(f,1.)*(.62*bed(h-f)-.25+.85*(r-.4)); }
`,
  // two ocean plates sink at once: one under a chain of islands, one under Asia. Then India, the islands and Asia are pressed together
  tethys: /* glsl */`
float Y0 = -1.05; float RB = 3.4; float TH = .85; float X2 = 4.2;
float X1(){ return -4.6+2.3*min(T/.55,1.)+4.6*smoothstep(.60,.86,T); }
float shove(){ return -5.0+6.1*min(T/.55,1.)+1.3*smoothstep(.72,1.,T); }
float grow(){ return smoothstep(.74,.99,T); }
float tipA(){ return shove()+10.3; }
float tipB(){ return 5.3+X1()+4.6; }
float isleX(){ return X1()+4.4-1.7*smoothstep(.68,.88,T); }
float asiaX(){ return 8.5; }
float isleOn(){ return 1.-smoothstep(.57,.64,T); }
float asiaOn(){ return 1.-smoothstep(.84,.90,T); }
float dip(float x){ float k = x/RB; if (k <= 0.) { return Y0; } if (k < sin(TH)) { return Y0-RB+RB*sqrt(1.-k*k); } return Y0-RB+RB*cos(TH)-(x-RB*sin(TH))*tan(TH); }
float along(float x){ float k = x/RB; if (k <= 0.) { return x; } if (k < sin(TH)) { return RB*asin(k); } return RB*TH+(x-RB*sin(TH))/cos(TH); }
float land(float u){ return smoothstep(1.,-.7,u); }
float hill(float x, float z, float xc, float zc, float w){ float d = sqrt((x-xc)*(x-xc)+(z-zc)*(z-zc))/w; if (d >= 1.) { return 0.; } float c = pow(1.-d,1.45); return min(c, max(.84-.9*(.085-min(d,.085))*4., .76))*(1.+.10*(rel(x*.21+zc,z*.42)-.4)*smoothstep(0.,.3,d)); }
float isles(float x, float z){ float a = isleX(); return 2.30*(1.-.55*grow())*max(hill(x,z,a,4.5,1.75), max(hill(x,z,a,.9,1.6), .92*hill(x,z,a,-2.7,1.6))); }
float peaks(float x, float z){ return 1.40*(1.-.35*grow())*max(hill(x,z,8.5,4.5,1.5), max(hill(x,z,8.5,.9,1.4), hill(x,z,8.5,-2.7,1.45))); }
float cones(float x, float z){ return isles(x,z)+peaks(x,z); }
float range(float x){ return smoothstep(.9,4.3,x)*(1.-smoothstep(5.6,7.6,x)); }
float mid(float x, float z){ float a = x-X1()+.10*sin(z*2.3), b = x-isleX(); return -2.1+1.05*smoothstep(1.55,2.5,a)+.08*rel(x*.09+.4,z*.18)+.42*exp(-b*b*.9); }
float asia(float x, float z){ float w = x+.16*sin(z*1.3)+.10*sin(z*3.1+1.); return -1.9+1.5*smoothstep(5.55,6.4,w)+.60*smoothstep(6.3,6.9,w)+.26*rel(x*.0625+.1,z*.125); }
float top(float x, float z){ float q = x-X1(), g = grow(), r = rel(x*.0625+.31,z*.125+.2); float a = dip(q)+1.24*land(along(q)-shove())+.10*rel(x*.09,z*.18), b = dip(x-X2) < mid(x,z)-1.2 ? -9. : mid(x,z)+isles(x,z); 
  return max(max(a, b), asia(x,z)+peaks(x,z))+g*(range(x)*(.75+2.55*r)+smoothstep(5.2,7.2,x)*(1.05+.40*r)); }
`,
  // a ridge in the middle of an ocean: both sides move away from it, and new sea floor is made between them. Shown without its water
  ridge: /* glsl */`
float slip(){ return 8.5*T; }
float axis(float z){ return .10*sin(z*1.3)+.05*sin(z*3.7+1.); }
float under(float x){ return -1.75-1.75*sqrt(min(abs(x)/11.,1.)); }
float top(float x, float z){ float q = x-axis(z), a = abs(q), b = a-slip(), k = q > 0. ? .5 : 0.; float r = rel(b*.0625+k,z*.125), long_ = rel(b*.21+k,z*.030), high = exp(-a*.26);
  return -1.35+1.45*high-.50*exp(-a*a*3.2)+.16*exp(-a*a*40.)+(.30+.30*high)*long_*smoothstep(.1,1.2,a)+.10*r; }
`,
  // what moves the plates: hot rock rises, flows and sinks
  engine: /* glsl */`
float Y0 = -1.15; float RB = 3.0; float TH = .95; float XR = -6.0; float X2 = 3.6;
float run(){ return 9.*T; }
float dip(float x){ float k = x/RB; if (k <= 0.) { return Y0; } if (k < sin(TH)) { return Y0-RB+RB*sqrt(1.-k*k); } return Y0-RB+RB*cos(TH)-(x-RB*sin(TH))*tan(TH); }
float hill(float x, float z, float xc, float zc, float w){ float d = sqrt((x-xc)*(x-xc)+(z-zc)*(z-zc))/w; if (d >= 1.) { return 0.; } float c = pow(1.-d,1.45); return min(c, max(.84-.9*(.085-min(d,.085))*4., .76))*(1.+.10*(rel(x*.21+zc,z*.42)-.4)*smoothstep(0.,.3,d)); }
float cones(float x, float z){ return 1.45*max(hill(x,z,7.6,4.5,1.6), max(hill(x,z,7.6,.9,1.5), hill(x,z,7.6,-2.7,1.5))); }
float crest(float x){ float a = abs(x-XR); return .80*exp(-a*.55)-.22*exp(-a*a*6.); }
float top(float x, float z){ float w = x+.16*sin(z*1.3)+.10*sin(z*3.1+1.); float land = -2.0+1.6*smoothstep(4.95,5.9,w)+.60*smoothstep(5.8,6.4,w)+.30*rel(x*.0625+.1,z*.125);
  float s = x > XR ? x-run() : -x-run(); return max(dip(x-X2)+crest(x)+.09*rel(s*.2,z*.03), land+cones(x,z)); }
`,
  // a continent is pulled apart: first a valley, then a narrow sea, then an ocean
  rift: /* glsl */`
float open_(){ return 6.6*pow(max((T-.46)/.54,0.),1.25); }
float rise(){ return smoothstep(.02,.22,T)*(1.-smoothstep(.52,.80,T)); }
float torn(){ return smoothstep(.20,.44,T); }
float flood(){ return smoothstep(.45,.66,T); }
float smoke(){ return smoothstep(.27,.34,T)*(1.-smoothstep(.45,.50,T)); }
float hill(float x, float z, float xc, float zc, float w){ float d = sqrt((x-xc)*(x-xc)+(z-zc)*(z-zc))/w; if (d >= 1.) { return 0.; } float c = pow(1.-d,1.45); return min(c, max(.84-.9*(.085-min(d,.085))*4., .76))*(1.+.10*(rel(x*.21+zc,z*.42)-.4)*smoothstep(0.,.3,d)); }
float cones(float x, float z){ return .95*smoothstep(.24,.36,T)*(1.-smoothstep(.46,.62,T))*max(hill(x,z,.1,4.5,.95), .8*hill(x,z,-.1,-1.4,.85)); }
float step2(float a){ return .55*smoothstep(.70,1.05,a)+.45*smoothstep(1.55,1.95,a); }
float shore(float x, float z){ return abs(x+.22*sin(z*.9)+.10*sin(z*2.3))-open_(); }
float upland(float x, float z){ float a = shore(x,z), s = x > 0. ? x-open_() : x+open_(); return .34+.34*rel(s*.0625+.2,z*.125)+1.05*rise()*exp(-x*x/16.)+.40*torn()*(1.-.75*smoothstep(.7,1.,T))*exp(-(a-2.3)*(a-2.3)/1.6)-.30*smoothstep(4.,.6,a)*smoothstep(.62,.95,T); }
float floor_(float x, float z){ float a = abs(x); return mix(mix(1.65,.26,torn()), -1.55, flood())+.14*rel(x*.0625+.6,z*.125)+smoothstep(.62,.82,T)*(.62*exp(-a*.75)-.25*exp(-a*a*8.)); }
float top(float x, float z){ float u = upland(x,z), f = min(floor_(x,z), u); return mix(mix(u, f, torn()), u, step2(shore(x,z)))+cones(x,z); }
`,
  // two plates slide past each other: they lock, bend, and then jump
  slide: /* glsl */`
float F(float t){ return 2.5*t; }
float jumped(){ return F(.46)*smoothstep(.460,.472,T)+(F(.78)-F(.46))*smoothstep(.780,.792,T); }
float disp(float z){ float s = z < 0. ? 1. : -1.; float far = min(F(T), F(.92)); return s*mix(jumped(), max(far,jumped()), 1.-exp(-abs(z)*.85)); }
float strain(){ return max(F(T)-jumped(),0.)/1.15*(1.-smoothstep(.86,.95,T)); }
float river(float s, float z){ return s-5.2-.35*sin(z*.8)-.12*sin(z*2.1); }
float top(float x, float z){ float s = x-disp(z), r = rel(s*.0625+.3,z*.125), b = river(s,z); return .40+.16*r+1.35*smoothstep(1.3,4.6,-z)*(.15+r)-.20*exp(-z*z*9.)-.30*exp(-b*b*7.); }
`,
  // a plate slides over a place that stays hot: a row of islands
  hotspot: /* glsl */`
float XP = 4.6;
float slip(){ return 10.5*T; }
float away(float b){ return 10.5*(T-b); }
float hill(float x, float z, float xc, float zc, float w){ float d = sqrt((x-xc)*(x-xc)+(z-zc)*(z-zc))/w; if (d >= 1.) { return 0.; } float c = pow(1.-d,1.22); return min(c, max(.84-.9*(.085-min(d,.085))*4., .76))*(1.+.10*(rel(x*.21+zc,z*.42)-.4)*smoothstep(0.,.3,d)); }
float one(float x, float z, float b, float w){ float d = away(b); if (d <= 0.) { return 0.; } return 3.2*smoothstep(-.1,2.5,d)*(1.-.083*max(d-1.,0.))*hill(x,z,XP-d,4.5,w); }
float born(){ return max(smoothstep(0.,1.2,away(-.06))*(1.-smoothstep(2.0,2.8,away(-.06))), max(smoothstep(0.,1.2,away(.22))*(1.-smoothstep(2.0,2.8,away(.22))), smoothstep(0.,1.2,away(.78)))); }
float newest(){ return T < .22 ? XP-min(away(-.06),2.4) : T < .78 ? XP-min(away(.22),2.4) : XP-min(away(.78),2.4); }
float cones(float x, float z){ return max(max(one(x,z,-.62,2.3), one(x,z,-.34,2.5)), max(one(x,z,-.06,2.65), max(one(x,z,.22,2.7), one(x,z,.78,2.75)))); }
float flat_(float x){ return -1.62+.34*exp(-(x-XP)*(x-XP)/8.); }
float top(float x, float z){ return flat_(x)+.16*rel((x+slip())*.0625,z*.125)+cones(x,z); }
`,
  // old mountains, worn down
  aravalli: FOLD + /* glsl */`
float wear(){ return smoothstep(.16,.96,T); }
float lean(float x){ return .22; }
float lift(float x, float y){ return (1.12*fold(x-lean(x)*y)+.75*smoothstep(10.5,7.,abs(x)))*mix(1.,.55,smoothstep(-2.,-7.,y)); }
float hard(float b){ float f = fract(b/2.3+.2); return smoothstep(.0,.42,f)*smoothstep(1.,.52,f); }
float top(float x, float z){ float w = x+.35*sin(z*.7)+.2*sin(z*1.7+1.), e = smoothstep(10.6,8.,abs(x)), r = rel(x*.0625,z*.125), h = lift(w,0.); h = lift(w,h); float hi = h+e*(-.2+2.35*(r-.25))*smoothstep(-.9,.8,h+.4), n = hard(.45-lift(w,.45)); 
  float lo = .10+e*(.62*n*(.62+.5*r)+.20*r); return mix(hi, lo, wear()); }
`,
  // three volcanoes side by side: thin, middling and stiff magma
  melts: /* glsl */`
float V1 = -6.9; float V2 = .1; float V3 = 6.9;
float a1(){ return smoothstep(.10,.18,T)*(1.-smoothstep(.36,.42,T))+.75*smoothstep(.90,.96,T); }
float a2(){ return smoothstep(.38,.46,T)*(1.-smoothstep(.62,.68,T))+.75*smoothstep(.90,.96,T); }
float a3(){ return smoothstep(.76,.79,T)*(1.-smoothstep(.88,.92,T))+.75*smoothstep(.92,.97,T); }
float plug(){ return smoothstep(.64,.75,T)*(1.-.62*smoothstep(.77,.80,T)); }
float far_(float x, float z, float xc){ return sqrt((x-xc)*(x-xc)+(z-4.5)*(z-4.5)); }
float shield(float x, float z){ float d = far_(x,z,V1)/4.6; if (d >= 1.) { return 0.; } return 1.25*pow(1.-d*d,1.5)-.22*smoothstep(.085,.045,d); }
float peak(float x, float z){ float d = far_(x,z,V2)/2.75; if (d >= 1.) { return 0.; } float c = pow(1.-d,1.42); return 3.05*min(c, max(.84-.9*(.085-min(d,.085))*4., .76))*(1.+.12*(rel(x*.21,z*.42)-.4)*smoothstep(0.,.3,d)); }
float dome_(float x, float z){ float d = far_(x,z,V3), r = 1.18, ring = .62*exp(-(d-1.75)*(d-1.75)*2.4)+.16*exp(-d*d*.12), k = d/r; float p = 0.; if (k < 1.) { p = (.20+1.42*plug())*pow(1.-k*k,.55)*(1.+.16*(rel(x*.33,z*.66)-.4)); } return max(ring,p); }
float cones(float x, float z){ return max(shield(x,z), max(peak(x,z), dome_(x,z))); }
float top(float x, float z){ return .10+.12*rel(x*.0625+.4,z*.125)+cones(x,z); }
`,
}

const NAMES = ['rel', 'sin', 'cos', 'tan', 'asin', 'abs', 'min', 'max', 'sqrt', 'exp', 'pow', 'fract', 'step', 'smoothstep', 'mix']
const own = {
  fract: (x) => x - Math.floor(x), step: (a, x) => (x < a ? 0 : 1), mix: (a, b, t) => a + (b - a) * t,
  smoothstep: (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) },
}
// the same rules as plain functions: { set(T), top, slabY … }
export function shapeJS(name, rel) {
  const src = SHAPES[name], fns = [...src.matchAll(/float (\w+)\(/g)].map((m) => m[1])
  const js = src.replace(/float (\w+)\(([^)]*)\)\s*\{/g, (_, f, a) => `function ${f}(${a.replace(/float /g, '')}) {`).replace(/\bfloat /g, 'let ')
  return new Function(...NAMES, `let T = 0;${js}; return { set(t) { T = t }, ${fns.join(', ')} }`)(...NAMES.map((n) => (n === 'rel' ? rel : own[n] ?? Math[n])))
}
