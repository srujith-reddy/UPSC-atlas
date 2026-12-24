// Coordinates are in model units. The front section lies on z = 0.
export const vertexShader = `
varying vec3 p;
varying vec3 N;
void main(){
  p=position;
  N=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`

const common = `
varying vec3 p;
varying vec3 N;
uniform sampler2D cliff, grass, stone;
uniform float time, stage;
float sat(float x){ return clamp(x,0.,1.); }
float noise(vec2 uv){ return texture2D(cliff,uv).g; }
vec3 fire(float f){
  return mix(vec3(.97,.088,.006),vec3(1.,.94,.40),pow(sat(f),1.75));
}
`

export const section = common + `
void main(){
  float x=p.x, y=p.y;
  vec2 uv=vec2(x+p.z,y);
  float grit=noise(uv*.52);
  float fold=.16*sin(uv.x*1.8)+.23*sin(uv.x*.71)+.07*sin(uv.x*4.2);
  float dome=2.6*exp(-.57*abs(uv.x));
  float h=y-fold*.42-dome*.47+.21*(grit-.4);
  float stripe=sin(18.*h+sin(h*10.)+grit*.9);
  vec3 rock=texture2D(cliff,uv*vec2(.235,.42)).rgb;
  vec3 tint=mix(vec3(.38,.32,.34),vec3(.82,.59,.48),smoothstep(-2.7,-1.9,h));
  tint=mix(tint,vec3(.34,.31,.35),smoothstep(-1.76,-1.71,h));
  tint=mix(tint,vec3(1.43,1.02,.68),smoothstep(-1.09,-1.06,h));
  tint=mix(tint,vec3(.59,.39,.34),smoothstep(-.86,-.84,h));
  tint=mix(tint,vec3(.32,.30,.34),smoothstep(-.53,-.49,h));
  vec3 col=rock*tint*(.89+.23*stripe+.23*sin(6.*h)+.26*grit);
  col+=.13*vec3(.92,.36,.12)*smoothstep(.44,.93,sin(h*28.)) * smoothstep(-.8,0.,h);
  col*=.55+.45*smoothstep(-3.3,-1.6,y);
  if(p.z<-.001){ gl_FragColor=vec4(col*.7,1.); return; }
  float distortion=(grit-.43)*.16+(noise(uv*.12)-.45)*.32;
  float chamber=length(vec2((x+.15+.19*sin(y*5.))*.45,y+1.73))-.535+distortion;
  float path=x-.09*sin(4.*y)-.045*sin(9.*y);
  float pipe=abs(path)-.105-.05*sin(y*5.)-smoothstep(2.1,2.92,y)*.31+distortion*.63;
  pipe=max(pipe,-1.72-y);
  float feed=abs(x+.35+.28*sin(y*3.))-.09+distortion*.72;
  feed=max(feed,y+1.65);
  float vein=abs(y+1.6-.42*abs(x)-.17*sin(x*3.)-.07*sin(x*6.))-.065+.021*abs(x)+distortion*.56;
  vein=max(vein,abs(x)-3.35);
  float rise=mix(-1.15,3.3,1.-smoothstep(0.,1.,stage)+smoothstep(1.,2.,stage));
  float d=min(min(chamber,feed),max(min(pipe,vein),y-rise));
  float f=noise(uv*.32-vec2(0,time*.09))+.55*noise(uv*.79+time*.023);
  float glow=exp(-max(d,0.)*7.);
  col+=vec3(.91,.135,.017)*glow*(.76+.38*f);
  col+=vec3(.45,.04,.012)*exp(-abs(d)*1.72);
  vec3 hot=fire(f*.95+.26+.13*sin(uv.y*8.-time*3.)-.55*smoothstep(-.16,.02,d));
  col=mix(col,hot,1.-smoothstep(-.018,.018,d));
  // Reveal the successive deposits on the exposed faces of the cone.
  float band=abs(h-.6-.8*sin(time*1.8));
  col+=vec3(.9,.46,.12)*smoothstep(4.,5.,stage)*smoothstep(.1,.85,y)*exp(-12.*band);
  gl_FragColor=vec4(col,1.);
}`

export const surface = common + `
void main(){
  vec2 uv=p.xz;
  float r=length(uv);
  float y=p.y<0.?p.y*11.:p.y;
  float fine=noise(uv*1.13);
  float rough=noise(uv*.21);
  vec3 normal=normalize(N);
  float sun=max(0.,dot(normal,normalize(vec3(-.83,.59,.45))));
  vec3 color=texture2D(stone,uv*.41).rgb*vec3(.74,.69,.69);
  color*=.54+.84*smoothstep(.3,.64,rough);
  vec3 forest=texture2D(grass,uv*.48).rgb*vec3(.65,1.36,.72);
  float growth=(1.-smoothstep(.28,1.34,y+rough-.46))*smoothstep(.45,.94,normal.y);
  color=mix(color,forest,growth);
  color*=vec3(.48,.59,.78)+sun*vec3(1.02,.86,.56);
  color*=.78+.45*fine;
  float ocean=1.-smoothstep(-.12,.075,y);
  float wave=noise(uv*vec2(.42,1.53)+vec2(.03,.09)*time);
  vec3 water=mix(vec3(.01,.19,.35),vec3(.035,.91,.92),sat(1.04+1.7*y+.4*(wave-.55)));
  water+=.5*vec3(.49,.76,.88)*smoothstep(.52,.89,wave)*(.48+rough);
  water+=.47*vec3(.89,1.,1.)*smoothstep(.49,.88,wave+(.13*sin(y*42.0+time*2.)))*smoothstep(-.25,0.,y);
  color=mix(color,water,ocean);
  if(y<-.035){gl_FragColor=vec4(color,1.);return;}
  float a=atan(-p.z,p.x);
  float t=r*1.9-time*.55;
  float bend=.08*sin(6.*r)+.09*sin(2.*r)+.026*sin(18.*r)+.18*(rough-.5);
  float river=min(abs(a-.52-bend),abs(a-2.66+bend))*r;
  river=min(river,abs(a-1.21+bend*.85)*r+.038);
  river=min(river,abs(a-2.19-bend)*r+.06);
  float d=min(r-.43,river-.077+.019*r+.10*(fine-.47));
  float amount=1.-smoothstep(0.,1.,stage)+smoothstep(2.92,4.,stage);
  float reach=1.-smoothstep(3.35*amount,3.35*amount+.14,r);
  float intensity=reach*smoothstep(.0,.35,y);
  color+=vec3(.92,.11,.008)*exp(-max(0.,d)*9.)*intensity;
  color=mix(color,fire(.76+.18*sin(t*6.)+fine*.27),intensity*(1.-smoothstep(-.014,.015,d)));
  gl_FragColor=vec4(color,1.);
}`
