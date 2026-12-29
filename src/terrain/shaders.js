// Light, haze, sea and sky of the 3D terrain.

// how much air lies between the eye and a point: thick near the ground, thin above
const AIR = /* glsl */`
uniform vec3 uSun; uniform float uEx, uAlt;
vec3 skyColour(vec3 d){
  float up = clamp(uAlt/160., 0., 1.), h = max(d.y, 0.);
  vec3 low = mix(vec3(.60,.72,.84), vec3(.36,.52,.74), up), high = mix(vec3(.07,.22,.52), vec3(.004,.012,.045), up);
  vec3 c = mix(low, high, 1.-exp(-h*mix(4.2, 11., up)));
  float s = max(dot(d, uSun), 0.);
  c += vec3(1.,.72,.42)*(pow(s, 6.)*.13+pow(s, 60.)*.25)*(1.-up*.6);
  return c;
}
vec3 haze(vec3 c, vec3 eye, vec3 p){
  vec3 v = p-eye; float len = length(v), H = 8.5*uEx;
  float a = max(eye.y, 0.)/H, b = max(p.y, 0.)/H, k = b-a;
  float mean = abs(k) < .001 ? exp(-a) : (exp(-a)-exp(-b))/k;
  float t = exp(-len*mean*.0042);
  vec3 d = v/len; d.y = .015;
  return mix(skyColour(normalize(d))*.93, c, clamp(t, 0., 1.));
}`

export const LAND_VERT = /* glsl */`
attribute float aH;
uniform float uSize, uWy0, uEx2;
varying vec2 vUv; varying vec3 vP; varying float vH;
void main(){
  vUv = position.xz;
  float s = cosh(3.14159265*(1.-2.*(uWy0+position.z*uSize/40075.017)));
  vH = aH;
  vec3 p = vec3(position.x*uSize, aH*s*uEx2, position.z*uSize);
  vP = (modelMatrix*vec4(p, 1.)).xyz;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.);
}`

export const LAND_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; varying vec3 vP; varying float vH;
uniform sampler2D uImg, uSlope, uLines, uGrain, uIndia;
uniform vec3 uImgAt; uniform vec4 uBox; uniform vec3 uShow; uniform vec2 uKm;
uniform float uBoost, uSize, uFocus;
${AIR}
float dec(float v){ v = (v*255.-127.5)/127.; return v*abs(v)*2.5; }
void main(){
  vec3 base = texture2D(uImg, uImgAt.xy+vUv*uImgAt.z).rgb;
  vec2 sl = texture2D(uSlope, vUv).rg; vec2 slope = vec2(dec(sl.x), dec(sl.y));
  vec3 eye = cameraPosition; float far = distance(eye, vP);
  float steep = length(slope);

  // open water: level, and bluer than anything on land
  float water = step(vH, .004)*smoothstep(1.2, 1.7, base.b/max(base.r, .004));

  // close to the ground the satellite picture runs out of detail: grain, and bare rock on steep faces
  float near = 1.-smoothstep(6., 45., far);
  if (near > 0. && water < .5) {
    vec2 km = uKm+vUv*uSize;
    float g = texture2D(uGrain, km*.9).g*.5+texture2D(uGrain, km*3.7).g*.5;
    base *= 1.+(g-.5)*.55*near;
  }
  float white = smoothstep(.45, .75, min(base.r, base.b));
  base = mix(base, vec3(dot(base, vec3(.4,.45,.15)))*vec3(1.06,.98,.9), smoothstep(.55, 1.15, steep)*.45*(1.-white));

  // the land around India is quieter, so that the country stands out
  vec2 q = (vP.xz-uBox.xy)/(uBox.zw-uBox.xy);
  float india = texture2D(uIndia, q).r;
  base = mix(base, mix(vec3(dot(base, vec3(.3,.59,.11))), base, .6)*.8, (1.-india)*uFocus*(1.-water));

  // seen from far away the relief is drawn stronger, or the mountains would vanish
  vec3 n = normalize(vec3(-slope.x, 1./(uEx*uBoost), -slope.y));
  float sun = max(dot(n, uSun), 0.)/uSun.y;
  float light = mix(sun, 1., .0);
  vec3 lit = base*(vec3(.30,.36,.46)*(.55+.45*n.y)+vec3(.86,.80,.70)*light);

  if (water > 0.) {
    vec3 d = normalize(vP-eye); vec2 k = uKm+vUv*uSize;
    vec2 w = (texture2D(uGrain, k*.35).rg-.5)*.10*(1.-smoothstep(20., 400., far));
    vec3 wn = normalize(vec3(w.x, 1., w.y)), r = reflect(d, wn); r.y = abs(r.y);
    float f = .03+.97*pow(1.-max(dot(-d, wn), 0.), 5.);
    lit = mix(lit, mix(base*1.05, skyColour(r), f*.8)+vec3(1.,.85,.6)*pow(max(dot(r, uSun), 0.), 90.)*.35, water);
  }

  vec3 l = texture2D(uLines, vUv).rgb*uShow;
  lit = mix(lit, vec3(.10,.42,.85), l.b*.85);
  lit = mix(lit, vec3(.93,.95,.98), l.g*.55);
  lit = mix(lit, vec3(1.,.72,.16), l.r*.95);

  lit = haze(lit, eye, vP);
  // the land melts into the haze where the picture ends
  vec2 e = min(q, 1.-q); float edge = smoothstep(.004, .10, min(e.x, e.y));
  vec3 d = normalize(vP-eye); d.y = .015;
  lit = mix(skyColour(normalize(d))*.93, lit, edge);
  gl_FragColor = vec4(lit, 1.);
  #include <colorspace_fragment>
}`

export const SKY_VERT = 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position = p.xyww; }'
export const SKY_FRAG = /* glsl */`
precision highp float;
varying vec3 vD;
${AIR}
void main(){
  vec3 d = normalize(vD); if (d.y < .015) d = normalize(vec3(d.x, .015, d.z));
  vec3 c = skyColour(d)*mix(.93, 1., smoothstep(.015, .06, d.y));
  c += vec3(1.,.93,.8)*smoothstep(.99955, .9998, dot(d, uSun))*2.;
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`
