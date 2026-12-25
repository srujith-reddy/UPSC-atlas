// A ray from the eye intersects concentric spheres. The composition compresses
// altitude and exaggerates curvature to keep the horizon in view throughout.
export const sky = `
uniform sampler2D earth, clouds, letters;
uniform float t, stage, yaw, zoom, aspect;
varying vec2 uv0;
float hash(vec2 p){ return fract(sin(dot(mod(p,300.),vec2(41.3,289.1)))*43758.5); }
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float event(float i){return 1.-smoothstep(.05,.85,abs(stage-i));}
vec2 sphere(vec3 p){
 p=normalize(p);
 float a=.82+yaw+.012*stage;
 p=vec3(p.x,cos(a)*p.y+sin(a)*p.z,-sin(a)*p.y+cos(a)*p.z);
 return vec2(.73+atan(p.x,-p.z)/6.283, .5+asin(clamp(p.y,-1.,1.))/3.14159);
}
float cover(vec2 q){
 return texture2D(clouds,q).a*.98+texture2D(clouds,q*3.4).a*.58+texture2D(clouds,q*14.).a*.34;
}
void main(){
 float high=smoothstep(0.,9.,stage), space=smoothstep(5.,10.,stage);
 vec2 p=(uv0-.5)*vec2(aspect,1.)/zoom;
 float r=1.035+.012*stage+.24*pow(stage/11.,4.)+.61*smoothstep(10.,11.,stage);
 float angle=acos(1./r)-.11+.22*smoothstep(8.,11.,stage);
 vec3 ray=normalize(vec3(p.x,p.y*cos(angle)-sin(angle),-cos(angle)-p.y*sin(angle)));
 float b=-r*ray.y, d=b*b-r*r+1., h=ray.y+sqrt(1.-1./(r*r));
 vec2 sun=vec2(min(.3*aspect,.52)-yaw*.36,.055+.13*space);
 float dist=length(p-sun);
 float lit=exp(-dist*2.);
 vec3 zen=mix(vec3(.025,.19,.48),vec3(.003,.009,.039),smoothstep(0.,7.,stage));
 vec3 edge=mix(vec3(.18,.76,1.),vec3(.04,.32,.92),high);
 vec3 c=mix(zen,edge,exp(-max(h,0.)*(5.+high*18.)));
 c+=vec3(.36,.67,.95)*exp(-abs(h)*50.);
 vec2 stars=(p+vec2(yaw,stage*.02))*330.;
 c+=step(.996,hash(floor(stars)))*exp(-18.*dot(fract(stars)-.5,fract(stars)-.5))*smoothstep(.06,.3,h)*(.24+high);
 if(d>0.&&b>0.){
  vec3 pt=vec3(0,r,0)+ray*(b-sqrt(d));
  vec2 q=sphere(pt);
  float day=1.-.33*space;
  vec3 ground=texture2D(earth,q).rgb;
  bool ocean=ground.b>ground.r*1.25;
  if(ocean)ground=ground*vec3(.36,1.18,1.18)+vec3(.0,.09,.13);
  float spec=exp(-abs(p.x-sun.x)*16.)*exp(-abs(h)*6.);
  if(ocean)ground+=vec3(1.,.62,.24)*spec*(.5+noise(q*900.)*.6);
  float dc=d+.006;
  vec2 qc=sphere(vec3(0,r,0)+ray*(b-sqrt(dc)))+vec2(.00013*t,0.);
  float detail=noise(qc*820.)*.24+noise(qc*2160.)*.12+noise(qc*6220.)*.06;
  float cl=cover(qc)+detail-.14,shade=cover(qc+vec2(.002,-.001))+.25*noise(qc*820.+1.);
  vec3 cloud=mix(vec3(.29,.47,.65),vec3(1.,.99,.96),smoothstep(.06,.69,cl+.4*(cl-shade)));
  cloud+=lit*vec3(.54,.19,.02);
  c=mix(ground*(1.-shade*.64),cloud,smoothstep(.04,.51,cl))*day;
  c=mix(c,edge*.87,exp(h*(8.+high*24.))*.83);
  c+=vec3(.5,.8,1.)*exp(h*95.);
 }
 float warm=(1.-space*.89);
 c=mix(c,vec3(1.,.55,.25),warm*exp(-abs(h)*10.)*lit*.92);
 c+=warm*vec3(1.,.57,.22)*(.019/(dist+.012)+.42*exp(-abs(p.y-sun.y)*250.-dist*4.));
 c+=vec3(1.,.94,.83)*(1.-smoothstep(.021,.025,dist))*(1.-space);
 c+=event(6.)*vec3(.35,.08,.57)*exp(-abs(h-.067)*43.);
 if(stage>8.&&stage<10.){
  float x=p.x+yaw, w=h-.05-.07*sin(x*8.+t*.34)-.07*noise(vec2(x*11.,t*.26));
  float curtain=(.34+.66*noise(vec2(x*174.+w*6.,t*.3)))*smoothstep(-.04,.01,w)*exp(-max(0.,w)*8.);
  c+=event(9.)*mix(vec3(.02,1.38,.75),vec3(.57,.16,1.),smoothstep(.03,.18,w))*curtain;
 }
 if(stage>7.&&stage<9.){
  vec2 dir=normalize(vec2(.85,.53));
  vec2 m=p-vec2(.08,.095)-dir*(.24-.55*fract(t*.21))*(min(aspect,1.));
  float along=dot(m,dir),side=abs(dot(m,vec2(-dir.y,dir.x)));
  c+=event(8.)*(vec3(.46,.81,1.)*.009/(length(m)+.002)+vec3(1.,.57,.22)*exp(-side*230.-abs(along)*5.)*step(0.,along));
 }
 // Longitude follows camera turns. Height is relative to the horizon ray,
 // so the baseline bends with Earth rather than sliding over a flat screen.
 float row=floor(stage+.5);
 if(row>=4.){
  float scale=min(1.,aspect);
  float off=row==11.?.115:-.057;
  float x=(p.x-(aspect>1.25?.13*aspect:0.)+.28*yaw)/(.54*scale)+.5;
  float y=(h-off)/(.05*scale)+.5;
  if(x>0.&&x<1.&&y>0.&&y<1.){
    vec4 ink=texture2D(letters,vec2(x,(11.-row+y)/12.));
    c=mix(c,ink.rgb,ink.a*(1.-smoothstep(.03,.36,abs(stage-row))));
  }
 }
 gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)/240.,1.);
}`
