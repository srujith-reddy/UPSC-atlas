// Light, haze, sea and sky of the 3D terrain.

// how much air lies between the eye and a point: thick near the ground, thin above
const AIR = /* glsl */`
uniform vec3 uSun; uniform float uEx, uAlt, uPix; // uPix: how many km one pixel of the screen covers at a distance of 1 km
// from high up, India floats in space: near black, a breath of blue, small stars
float hash(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float stars(vec3 d, float n, float share){
  vec3 c = floor(d*n); float h = hash(c+n);
  if (h > share) return 0.;
  vec3 at = normalize(c+.25+.5*vec3(hash(c+11.3), hash(c+27.1), hash(c+43.7)));
  float r = length(d-at)/uPix; // pixels
  float big = hash(c+71.9);
  return (1.-smoothstep(.25, .75+.75*big*big, r))*mix(.18, .85, big*big*big);
}
vec3 space(vec3 d){
  vec3 c = mix(vec3(.0015,.0025,.0055), vec3(.0035,.0070,.0150), .5+.5*sin(d.x*2.3+1.)*cos(d.y*2.9-d.z*1.7));
  return c+vec3(.86,.92,1.)*(stars(d, 55., .07)+stars(d, 95., .06)*.55);
}
vec3 skyColour(vec3 d){
  float up = smoothstep(90., 620., uAlt), h = max(d.y, 0.);
  // (haze over far land turns dark up there too)
  vec3 low = mix(vec3(.17,.33,.56), vec3(.005,.010,.020), up), high = mix(vec3(.022,.085,.26), vec3(.0022,.0036,.0075), up);
  vec3 c = mix(low, high, 1.-exp(-h*mix(4.2, 11., up)));
  float s = max(dot(d, uSun), 0.);
  c += vec3(1.,.72,.42)*(pow(s, 6.)*.13+pow(s, 60.)*.25)*(1.-up*.95);
  return c;
}
// what lies behind the land in a direction
vec3 behind(vec3 d){
  float up = smoothstep(90., 620., uAlt);
  vec3 e = normalize(vec3(d.x, max(d.y, .015), d.z)), c = skyColour(e)*mix(.93, 1., smoothstep(.015, .06, e.y));
  return up <= 0. ? c : mix(c, space(d), up);
}
vec3 haze(vec3 c, vec3 eye, vec3 p){
  vec3 v = p-eye; float len = length(v), H = 8.5*uEx;
  float a = max(eye.y, 0.)/H, b = max(p.y, 0.)/H, k = b-a;
  float mean = abs(k) < .001 ? exp(-a) : (exp(-a)-exp(-b))/k;
  float t = exp(-len*mean*.0005);
  vec3 d = v/len; d.y = .015;
  return mix(skyColour(normalize(d))*.93, c, clamp(t, 0., 1.));
}`

// lines, from their distance
const LINES = /* glsl */`
uniform float uKeep; // uKeep: the distance, in parts of the tile, at which the picture of the lines holds 0
float kmFrom(float v){ return (1.-v)*uKeep*uSize; }
// how strongly a line w pixels wide covers this spot, when one pixel is k km
float stroke(float v, float w, float k, float soft){ return v <= .003 ? 0. : 1.-smoothstep(max(w*.5-.5*soft, 0.), w*.5+.6*soft, kmFrom(v)/k); }
float pixelKm(float far, vec3 dir){ return far*uPix/sqrt(clamp(abs(dir.y)*1.15, .2, 1.)); }`

export const LAND_VERT = /* glsl */`
attribute float aH;
uniform float uSize, uWy0, uEx2, uLift;
varying vec2 vUv; varying vec3 vP; varying float vH;
void main(){
  vUv = position.xz;
  float s = cosh(3.14159265*(1.-2.*(uWy0+position.z*uSize/40075.017)));
  vH = aH;
  vec3 p = vec3(position.x*uSize, aH*s*uEx2, position.z*uSize);
  #ifdef CAP
  p.y += uLift;
  #endif
  vP = (modelMatrix*vec4(p, 1.)).xyz;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.);
}`

export const LAND_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; varying vec3 vP; varying float vH;
uniform sampler2D uImg, uSlope, uLines, uTint, uEdge, uGlow, uMore, uGrain, uIndia;
uniform vec3 uShowMore, uImgAt; uniform vec4 uBox; uniform vec3 uShow; uniform vec2 uKm;
uniform float uBoost, uSize, uFocus, uRim, uPick, uRaise; // uRaise: 0 to 1 while a state is lifted off the land (CAP: its top)
uniform vec3 uPickColour; // uPick: 0 nothing is picked, 1 something is, and all else steps back
${AIR}
${LINES}
float bump(vec2 p){ return texture2D(uGrain, p).b; }
float dec(float v){ v = (v*255.-127.5)/127.; return v*abs(v)*2.5; }
void main(){
  #ifdef CAP
  if (texture2D(uGlow, vUv).a < .5) discard;
  #endif
  vec3 base = texture2D(uImg, uImgAt.xy+vUv*uImgAt.z).rgb;
  vec4 sl = texture2D(uSlope, vUv); vec2 slope = vec2(dec(sl.x), dec(sl.y));
  vec3 eye = cameraPosition; float far = distance(eye, vP);
  float steep = length(slope);

  // open water: level, and bluer than anything on land
  float water = step(vH, .004)*smoothstep(1.2, 1.7, base.b/max(base.r, .004));

  float white = smoothstep(.45, .75, min(base.r, base.b));
  base = mix(base, vec3(dot(base, vec3(.4,.45,.15)))*vec3(1.,1.,.94), smoothstep(.55, 1.15, steep)*.45*(1.-white));

  // richer than the raw satellite picture: stronger colour (least where it is already strong) and a little more contrast
  float grey = dot(base, vec3(.3,.59,.11)), strong = max(max(base.r, base.g), base.b)-min(min(base.r, base.g), base.b);
  base = max(mix(vec3(grey), base, mix(1.34-.3*smoothstep(.05, .3, strong), .6, white)), 0.);
  // the satellite sees bare soil and rock much redder than the eye does: red and pink ground is brought to tan and olive
  float red = max(base.r-base.g*1.10, 0.), bare = smoothstep(-.01, .035, base.r-base.g*.98)*(1.-white)*(1.-water);
  base = max(base+red*vec3(-.60, .06, .02), 0.);
  base = mix(base, vec3(dot(base, vec3(.3,.59,.11)))*vec3(1.10,.99,.76), bare*.55);
  // what the ground is made of, read from its colour, height and slope, and its texture as the eye comes near
  float near = 1.-smoothstep(10., 90., far), closer = 1.-smoothstep(2.5, 22., far), closest = 1.-smoothstep(.6, 6., far);
  vec2 rough = vec2(0.);
  if (near > 0. && water < .5) {
    vec2 km = uKm+vUv*uSize;
    float green = smoothstep(.0, .05, base.g-max(base.r, base.b*1.15)), dark = 1.-smoothstep(.10, .24, base.g);
    float forest = green*mix(.35, 1., dark)*(1.-white), rock = smoothstep(.42, .85, steep)*(1.-white*.8), sand = smoothstep(.10, .24, base.r-base.b)*(1.-green)*(1.-rock)*(1.-white);
    float field = (1.-forest)*(1.-rock)*(1.-sand)*(1.-white);
    // three sizes of unevenness; each is a noise picture, read beside itself to find which way it leans
    vec2 e = vec2(1./256., 0.); float g1 = 0., g2 = 0., g3 = 0.;
    #define ROUGH(q, g, w) { float m = bump(q); g = m-.5; rough += vec2(bump(q+e.xy)-m, bump(q+e.yx)-m)*2.*(w); }
    ROUGH(km*.53, g1, near*(rock*.8+forest*.35+sand*.2+field*.1))
    if (closer > 0.) ROUGH(km*2.1+.37, g2, closer*(rock*.8+forest*.7+white*.05+sand*.15+field*.15))
    if (closest > 0.) ROUGH(km*7.3+.71, g3, closest*(rock*.8+forest*.9+white*.05+sand*.15+field*.2))
    float g = g1*near+g2*closer+g3*closest;
    // rock lies in beds, forest is clumps of crowns with dark gaps, snow and sand stay smooth
    float beds = sin((vH*26.+g1*2.2)*6.2831)*.5+sin((vH*71.+g2*2.)*6.2831)*.3;
    base *= 1.+rock*(g*.55+beds*.13*closer)+forest*g*.75+sand*g*.22+field*g*.35+white*g*.08;
  }
  base = mix(base, base*base*(3.-2.*base)*1.32, .42*(1.-white));

  // ridges catch light, hollows and valley floors keep shade
  vec2 rise = (sl.ba-.5)*2.;
  float relief = clamp(1.+rise.x*.34+rise.y*.36, .45, 1.55);
  relief = mix(relief, 1., white*.55);

  // the land around India is quieter, so that the country stands out
  vec2 q = (vP.xz-uBox.xy)/(uBox.zw-uBox.xy);
  float india = texture2D(uIndia, q).r;
  base = mix(base, mix(vec3(dot(base, vec3(.3,.59,.11)))*vec3(.92,.98,1.08), base, .28)*.42, (1.-india)*uFocus*(1.-water));
  base *= 1.+.3*india*uFocus;
  // the sea: deep ink far out, teal over the shallows and round India's coast
  float shoal = smoothstep(.03, .22, base.g), shelf = texture2D(uIndia, q).g;
  vec3 sea = mix(vec3(.004,.020,.044), vec3(.012,.085,.125), shelf*shelf*1.3);
  sea = mix(sea, vec3(.05,.27,.31), shoal*.6);
  base = mix(base, sea, water*.92);

  // the coloured areas: a light wash; a mapped edge is a crisp line, an approximate one a glow that fades inwards
  vec3 dir = (vP-eye)/far; float k = pixelKm(far, dir), high = smoothstep(120., 1800., far);
  vec4 tint = texture2D(uTint, vUv);
  vec2 rim = vec2(0.); vec3 own = vec3(0.);
  if (tint.a > .012) {
    own = tint.rgb/tint.a;
    base = mix(base, mix(own*own, own, .45)*(.42+2.9*dot(base, vec3(.3,.59,.11)))+own*.08, (1.-.75*uPick)*min(tint.a*1.25, .86)*mix(1., .85, high)*mix(1., mix(.3, 1., smoothstep(15., 220., far)), step(tint.a, .7)));
    vec2 v = texture2D(uEdge, vUv).rg;
    rim.x = stroke(v.r, mix(3.6, 2., high), k/uRim, 1.);
    float g = v.g <= .003 ? 0. : clamp(1.-kmFrom(v.g)*uRim/(k*mix(9., 6., high)), 0., 1.);
    rim.y = g*g*mix(.62, .55, high);
  }

  // seen from far away the relief is drawn stronger, or the mountains would vanish
  vec3 n = normalize(vec3(-slope.x-rough.x, 1./(uEx*uBoost), -slope.y-rough.y));
  float sun = max(dot(n, uSun), 0.)/uSun.y;
  vec3 lit = base*(vec3(.36,.37,.40)*(.55+.45*n.y)*relief+vec3(.95,.93,.89)*sun*mix(1., relief, .6));

  if (water > 0.) {
    vec3 d = normalize(vP-eye); vec2 k = uKm+vUv*uSize;
    vec2 w = (texture2D(uGrain, k*.35).rg-.5)*.10*(1.-smoothstep(20., 400., far));
    vec3 wn = normalize(vec3(w.x, 1., w.y)), r = reflect(d, wn); r.y = abs(r.y);
    float f = .02+.6*pow(1.-max(dot(-d, wn), 0.), 5.);
    lit = mix(lit, mix(base*1.05, skyColour(r), f*.8)+vec3(.8,.9,1.)*pow(max(dot(r, uSun), 0.), 90.)*.12, water);
  }

  float quiet = 1.-.62*uPick;
  vec4 pick = uPick > 0. ? texture2D(uGlow, vUv) : vec4(0.);
  lit *= 1.-.34*uPick*(1.-pick.g);
  lit = mix(lit, own*1.15, max(rim.x*.92, rim.y)*quiet)+own*(rim.y*.16+rim.x*.10)*quiet; // and a trace of light

  vec4 l = texture2D(uLines, vUv);
  float s1 = stroke(l.g, mix(1.7, 1.05, high), k, 1.)*uShow.y, s0 = stroke(l.g, mix(4.2, 2.4, high), k, 1.6)*uShow.y;
  float r1 = max(stroke(l.b, mix(2.6, 1.3, high), k, 1.), stroke(l.a, mix(1.7, .9, high), k, 1.)*mix(1., .7, high))*uShow.z;
  float o1 = stroke(l.r, mix(3.9, 2.1, high), k, 1.)*uShow.x;
  lit = mix(lit, vec3(.035,.19,.46), r1*.94*quiet);
  lit *= 1.-s0*.42*quiet; lit = mix(lit, vec3(.93,.95,.98), s1*.85*quiet);
  // India's boundary: a bright core in a blue glow, on a darker ground so that it reads on snow and sand
  float od = l.r <= .003 ? 99. : kmFrom(l.r)/k, glow = pow(clamp(1.-od/mix(12., 8., high), 0., 1.), 2.)*smoothstep(0., .22, l.r)*uShow.x;
  lit *= 1.-.40*glow;
  lit += vec3(.02,.30,1.)*glow*.50;
  lit = mix(lit, vec3(.22,.66,1.), o1); lit = mix(lit, vec3(.55,.84,1.), stroke(l.r, mix(1.5, .9, high), k, 1.)*uShow.x);
  if (uShowMore.x+uShowMore.y+uShowMore.z > 0.) {
    vec3 m = texture2D(uMore, vUv).rgb;
    vec3 w = vec3(stroke(m.r, 3., k, 1.), stroke(m.g, 2.2, k, 1.), stroke(m.b, 2.2, k, 1.))*uShowMore*quiet;
    lit *= 1.-.45*max(stroke(m.r, 6., k, 2.)*uShowMore.x, max(stroke(m.g, 5., k, 2.)*uShowMore.y, stroke(m.b, 5., k, 2.)*uShowMore.z));
    lit = mix(mix(mix(lit, vec3(.86,.42,.97), w.r), vec3(.97,.50,.03), w.g), vec3(.93,.17,.17), w.b);
  }
  if (uPick > 0.) { // a bright core, and light that spreads over the land on both sides
    float px = pick.r <= .003 ? 99. : kmFrom(pick.r)*uRim/k, halo = pow(clamp(1.-px/13., 0., 1.), 2.2);
    lit = mix(lit, lit*1.12+uPickColour*.10, pick.g*uPick);
    lit += uPickColour*halo*.95*uPick;
    lit = mix(lit, mix(uPickColour, vec3(1.), .72)*1.1, (1.-smoothstep(1.1, 2.2, px))*uPick);
  }

  if (uRaise > 0.) {
    vec4 up = texture2D(uGlow, vUv); float ed = up.b <= .003 ? 99. : kmFrom(up.b)*uRim/k;
    #ifdef CAP
    lit *= 1.+.10*uRaise;
    lit = mix(lit, vec3(.86,.94,1.), (1.-smoothstep(1., 2.4, ed))*.9*uRaise);
    #else
    lit = mix(lit, vec3(dot(lit, vec3(.3,.59,.11))), .45*uRaise)*(1.-.58*uRaise); // all else steps back
    lit *= 1.-.55*uRaise*pow(clamp(1.-ed/26., 0., 1.), 1.5); // its shadow
    #endif
  }

  lit = haze(lit, eye, vP);
  // the land melts into the haze where the picture ends
  vec2 e = min(q, 1.-q); float edge = smoothstep(.0, .13, min(e.x, e.y));
  // from high up only a round of land and sea about India is lit, and space begins beyond it
  edge *= mix(1., 1.-smoothstep(1.22, 1.72, length((q-vec2(.49, .545))/vec2(.29, .37))), smoothstep(350., 1300., uAlt));
  if (edge < 1.) lit = mix(behind(normalize(vP-eye)), lit, edge);
  gl_FragColor = vec4(lit, 1.);
  #include <colorspace_fragment>
}`

export const GHOST_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; varying vec3 vP; varying float vH;
uniform sampler2D uLines; uniform vec3 uShow; uniform float uSize, uPix, uRaise;
${LINES}
void main(){
  vec3 v = vP-cameraPosition; float far = length(v), k = pixelKm(far, v/far), r = texture2D(uLines, vUv).r;
  float o1 = stroke(r, 2.2, k, 1.), o0 = stroke(r, 5.5, k, 2.), a = max(o1*.5, o0*.25)*uShow.x*smoothstep(-.02, .0, vH)*(1.-uRaise);
  if (a < .02) discard;
  gl_FragColor = vec4(mix(vec3(.01,.04,.10), vec3(.15,.58,1.), o1/max(o1+.4*o0*(1.-o1), .001)), a);
  #include <colorspace_fragment>
}`

export const SKY_VERT = 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position = p.xyww; }'
export const SKY_FRAG = /* glsl */`
precision highp float;
varying vec3 vD;
${AIR}
void main(){
  vec3 d = normalize(vD), c = behind(d);
  c += vec3(1.,.93,.8)*smoothstep(.99955, .9998, dot(d, uSun))*2.;
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`
