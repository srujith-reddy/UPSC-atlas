// All sky, ground and cloud intersections use the same world rays as the meshes.
export const sky = `
uniform sampler2D earth, clouds, panorama;
uniform mat4 eye, lens;
uniform float t, stage;
varying vec2 uv0;
float hash(vec2 p){return fract(sin(dot(mod(p,300.),vec2(41.3,289.1)))*43758.5);}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec2 sphere(vec3 p){
 p=normalize(p);
 return vec2(.601+atan(p.x,p.y)/6.283,.497-asin(clamp(p.z,-1.,1.))/3.14159);
}
float cover(vec2 q){
 return texture2D(clouds,q).a*.94+texture2D(clouds,q*4.4).a*.42+texture2D(clouds,q*17.).a*.27;
}
void main(){
 vec3 ray=normalize(mat3(eye)*(lens*vec4(uv0*2.-1.,1.,1.)).xyz);
 vec3 origin=eye[3].xyz;
 float r=length(origin), b=-dot(origin,ray),d=b*b-r*r+1000000.;
 float h=ray.y;
 float edge=(sqrt(max(0.,r*r-1000000.))-b)/r;
 float high=smoothstep(1.,7.,stage),orbit=smoothstep(5.,9.,stage);
 vec3 sun=normalize(vec3(.44,.16,-1.));
 float light=length(ray-sun);
 vec3 dawn=mix(vec3(.94,.71,.5),vec3(.45,.78,1.),smoothstep(.1,1.2,light));
 vec3 blue=mix(vec3(.06,.35,.72),vec3(.003,.009,.034),high);
 vec3 rim=mix(dawn,vec3(.035,.35,.99),high);
 float falloff=4.+high*11.+orbit*26.+100.*smoothstep(9.,11.,stage);
 vec3 c=mix(blue,rim,exp(-max(0.,edge)*falloff));
 vec2 skyUV=vec2(.5+atan(ray.x,-ray.z)/6.283,.45+asin(clamp(h,-1.,1.))*.98);
 vec3 sk=texture2D(panorama,vec2(skyUV.x,clamp(skyUV.y,.02,.99))).rgb;
 c=mix(c,sk*vec3(.82,1.,1.12),.77*smoothstep(.0,.23,edge)*(1.-smoothstep(0.,3.,stage)));
 vec2 stars=ray.xy/(abs(ray.z)+1.)*880.;
 c+=step(.996,hash(floor(stars)))*exp(-16.*dot(fract(stars)-.5,fract(stars)-.5))*high*smoothstep(.03,.18,edge);
 if(d>0.&&b>0.){
  vec3 pt=origin+ray*(b-sqrt(d));
  vec2 q=sphere(pt);
  vec3 ground=texture2D(earth,q).rgb;
  float fine=noise(q*700.)*.4+noise(q*1700.)*.27+noise(q*4150.)*.19+noise(q*9040.)*.14;
  ground*=1.+(fine-.5)*.85*(1.-orbit);
  ground=mix(ground,vec3(.055,.25,.36),.19*(1.-orbit));
  if(ground.b>ground.r*1.25)ground=ground*vec3(.45,1.5,1.35)+vec3(.0,.075,.14);
  vec2 qc=sphere(origin+ray*(b-sqrt(d+5500.)))+vec2(.00006*t,0.);
  float cl=cover(qc)+noise(qc*890.)*.17+noise(qc*2620.)*.12-.1;
  float towers=noise(qc*130.)*.43+noise(qc*440.)*.26+noise(qc*1110.)*.17+noise(qc*3670.)*.1+noise(qc*8100.)*.04;
  cl+=max(0.,towers-.48)*1.9*(1.-orbit);
  float shade=cover(qc+vec2(.0015,-.001));
  vec3 cloud=mix(vec3(.33,.49,.65),vec3(1.,.98,.95),smoothstep(.1,.8,cl+.5*(cl-shade)));
  c=mix(ground*(1.-shade*.6),cloud,smoothstep(.04,.56,cl)*smoothstep(2.,4.,stage));
  float daylight=dot(normalize(pt),normalize(vec3(.9,.6,.06)));
  c*=mix(1.,.09+1.04*smoothstep(-.27,.35,daylight),orbit);
  c=mix(c,rim,exp(edge*falloff*1.6)*.78);
 }
 c+=vec3(.42,.73,.99)*exp(-abs(edge)*falloff*3.)*high;
 c+=vec3(.32,.09,.61)*exp(-abs(edge-.056)*60.)*(1.-smoothstep(.0,.9,abs(stage-6.)));
 if(edge>0.)c+=(1.-orbit)*(vec3(1.,.62,.25)*(.033/(light+.012)+.29*exp(-abs(ray.y-sun.y)*220.-light*5.))+vec3(1.,.94,.83)*(1.-smoothstep(.022,.026,light)));
 gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`

export const terrainVertex=`
uniform sampler2D elevation,cone;
varying vec2 q;
varying vec3 world;
void main(){
 q=uv;
 vec2 raw=texture2D(elevation,q).rg;
 float y=dot(raw,vec2(256.,1.))/257.*6.-2.+texture2D(cone,q).b*1.6;
 vec2 xy=(q-.5)*vec2(200.,-160.);
 world=vec3(xy.x,1000.+y*2.-dot(xy,xy)*.0005,xy.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
export const terrainFragment=`
uniform sampler2D photo,detail;
uniform float stage;
varying vec2 q;
varying vec3 world;
void main(){
 vec4 land=texture2D(photo,q);
 vec2 uv=(q-vec2(.4,0.))*vec2(2.25,1.8);
 vec2 border=min(uv,1.-uv);
 land=mix(land,texture2D(detail,uv),smoothstep(0.,.04,min(border.x,border.y)));
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 float sun=clamp(dot(n,normalize(vec3(1.,.72,-.5))),0.,1.);
 vec3 c=land.rgb*(.35+.73*land.a)*(.47+.85*sun);
 float dist=distance(cameraPosition,world);
 c*=.86+.3*texture2D(detail,world.xz*.21).g;
 c=mix(c,vec3(.13,.31,.38),.13);
 vec3 haze=mix(vec3(.39,.66,.9),vec3(.97,.76,.51),smoothstep(.72,1.,dot(normalize(world-cameraPosition),normalize(vec3(.44,.16,-1.)))));
 c=mix(c,haze,1.-exp(-dist*.026));
 gl_FragColor=vec4(c,(1.-smoothstep(43.,78.,dist))*(1.-smoothstep(3.5,5.2,stage)));
}`
