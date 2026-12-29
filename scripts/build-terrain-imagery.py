"""Builds the satellite-colour tiles of the 3D terrain (public/data/terrain/{z}/{x}_{y}.webp and index.json).

  pip install numpy scipy pillow rasterio
  python scripts/build-terrain-imagery.py            # all steps, about 10 minutes, 8 GB of memory
  python scripts/build-terrain-imagery.py tiles      # one step: fetch | dem | base | plan | fetch10 | demfine | prep | tiles | finish

Source: ESA WorldCover Sentinel-2 yearly median composite 2021 (AWS open data, no key), CC BY 4.0:
"(c) ESA WorldCover project / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium".
Sea colour comes from the depth in AWS Terrain Tiles. The pictures hold no borders. Tiles are 512 px, web mercator:
zoom 4-7 for the whole box (56-110 E, 2-46 N), zoom 8 within 160 km of India, zoom 9 (about 140 m a pixel) over India,
zoom 10 (about 70 m) over its mountains, hills and scarps.
Working files go to data/raw/terrain (not in git).
"""
import numpy as np,os,sys,json,math
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor,ThreadPoolExecutor
from functools import lru_cache
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=REPO+'/public/data/terrain'
S=256*256 # world px at z8
RUGGED=int(os.environ.get('RUGGED','230')) # metres of relief in a square that earn it zoom 10
lon2x=lambda lo:(lo+180)/360
lat2y=lambda la:(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2
y2lat=lambda y:np.degrees(np.arctan(np.sinh(math.pi*(1-2*y))))
X0=int(lon2x(56)*256);X1=int(lon2x(110)*256);Y0=int(lat2y(46)*256);Y1=int(lat2y(2)*256)
def base():
  H=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
  for y in range(Y0,Y1+1):
    for x in range(X0,X1+1):
      a=np.asarray(Image.open(f'dem8/{x}_{y}.png').convert('RGB')).astype(np.float32)
      H[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
  from rasterio.features import rasterize
  from affine import Affine
  def ras(files,shape):
    gs=[]
    for f in files:
      for ft in json.load(open(f'{REPO}/public/data/{f}'))['features']:
        g=ft['geometry']; ps=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
        for p in ps:
          q=[]
          for r in p:
            r=np.array(r,float)[:,:2]; q.append(np.c_[(lon2x(r[:,0])*256-X0)*256,(lat2y(np.clip(r[:,1],-84,84))*256-Y0)*256].tolist())
          gs.append(({'type':'Polygon','coordinates':q},1))
    return rasterize(gs,out_shape=shape,transform=Affine.identity(),all_touched=True)
  land=ras(['world/countries.geojson','india/outline.geojson'],H.shape)
  ind=ras(['india/outline.geojson'],H.shape)
  kmpx=40075/S*0.92
  np.save('H.npy',H.astype(np.float16)); np.save('sea.npy',(nd.distance_transform_edt(land[::2,::2]==0)*2*kmpx).astype(np.float32))
  np.save('ind.npy',(nd.distance_transform_edt(ind[::4,::4]==0)*4*kmpx).astype(np.float32))
  print(H.shape,H.max(),H.min())
def samp(A,step,wx,wy): # wx,wy world 0..1
  return nd.map_coordinates(A,[((wy*256-Y0)*256-.5)/step,((wx*256-X0)*256-.5)/step],order=1,mode='nearest')
G={}
def init():
  for k in('H','sea'): G[k]=np.load(k+'.npy',mmap_mode='r')
def sub(k,step,wx,wy):
  A=G[k]; r=((wy*256-Y0)*256-.5)/step; c=((wx*256-X0)*256-.5)/step
  r0=max(0,int(r.min())-1);r1=min(A.shape[0],int(r.max())+3);c0=max(0,int(c.min())-1);c1=min(A.shape[1],int(c.max())+3)
  return nd.map_coordinates(np.asarray(A[r0:r1,c0:c1],np.float32),[r-r0,c-c0],order=1,mode='nearest')
def cv(b,n):
  return np.asarray(Image.fromarray(b).resize((n,n),Image.BILINEAR))
def fill(a,H):
  m=(a.max(0)>0).astype(np.float32)
  if m.all(): return a,m
  num=np.zeros_like(a);den=np.zeros_like(m)
  for s,w in((3,1),(10,.05),(40,.002),(120,1e-4)):
    q=1 if s<10 else 2 if s==10 else 10
    if m.shape[0]%q: q=1
    def G(v):
      if q==1: return nd.gaussian_filter(v,s,truncate=3)
      n=v.shape[0]//q; b=nd.gaussian_filter(v.reshape(n,q,n,q).mean((1,3)),s/q,truncate=3)
      return cv(b,v.shape[0])
    for i in range(3): num[i]+=w*G(a[i]*m)
    den+=w*G(m)
  f=num/np.maximum(den,1e-9)
  sn=np.array([.50,.56,.66],np.float32)[:,None,None]; k=np.clip((H-3600)/1200,0,1)*.65
  f=f*(1-k)+sn*k
  soft=nd.gaussian_filter(m,.8)*m
  return a*soft+f*(1-soft),m
@lru_cache(24)
def cell(la,lo,n):
  f=f'filled/{la}_{lo}_{n}.npy'
  return np.load(f).astype(np.float32) if os.path.exists(f) else None
def prep(c):
  la,lo=c
  if os.path.exists(f'filled/{la}_{lo}_188.npy'): return
  for n in(750,375,188):
    a=cell0(la,lo,n)
    if a is None: return
    np.save(f'filled/{la}_{lo}_{n}.npy',a.astype(np.float16))
@lru_cache(1)
def cell0(la,lo,n):
  if n<750:
    a=cell0b(la,lo)
    if a is None: return None
    while a.shape[1]>n*1.3:
      q=a.shape[1]//2*2; a=a[:,:q,:q].reshape(3,q//2,2,q//2,2).mean((2,4))
    return a
  return cell0b(la,lo)
def prep10(c): # the same at twice the detail, for zoom 10
  la,lo=c
  if os.path.exists(f'filled/{la}_{lo}_1500.npy'): return
  a=cell0b(la,lo,'cells2')
  if a is not None: np.save(f'filled/{la}_{lo}_1500.npy',a.astype(np.float16))
@lru_cache(1)
def cell0b(la,lo,where='cells'):
  f=f'{where}/{la}_{lo}.npy'; n=9999
  if not os.path.exists(f): return None
  a=np.load(f).astype(np.float32)/10000
  k=a.shape[1]
  ys=la+1-(np.arange(k)+.5)/k; xs=lo+(np.arange(k)+.5)/k
  wy,wx=np.meshgrid(lat2y(ys),lon2x(xs),indexing='ij')
  empty=(a.max(0)==0).all()
  if empty: return None
  a,m=fill(a,sub('H',1,wx,wy))
  while a.shape[1]>n*1.3:
    q=a.shape[1]//2*2; a=a[:,:q,:q].reshape(3,q//2,2,q//2,2).mean((2,4))
  return a
def tone(a):
  a=a-np.array([.006,.012,.016])[:,None,None]
  a=np.clip(a*2.9,0,None); a=a/(1+np.maximum(a-.6,0)*.62)
  a=np.clip(a,0,1)**(1/1.55)
  l=(a*np.array([.3,.59,.11])[:,None,None]).sum(0); a=l+(a-l)*1.28
  return np.clip(a,0,1)
def render(z,x,y):
  n=2**z; wx,wy=np.meshgrid((x+(np.arange(512)+.5)/512)/n,(y+(np.arange(512)+.5)/512)/n)
  lat=y2lat(wy);lon=wx*360-180
  res={7:188,8:375,9:750,10:1500}[z]
  o=np.zeros((3,512,512),np.float32); ok=np.zeros((512,512),bool)
  for la in range(int(np.floor(lat.min())),int(np.floor(lat.max()))+1):
    for lo in range(int(np.floor(lon.min())),int(np.floor(lon.max()))+1):
      s=(np.floor(lat)==la)&(np.floor(lon)==lo)
      if not s.any(): continue
      a=cell(la,lo,res)
      if a is None: continue
      k=a.shape[1]; r=(la+1-lat[s])*k-.5; c=(lon[s]-lo)*k-.5
      for i in range(3): o[i][s]=nd.map_coordinates(a[i],[r,c],order=1,mode='nearest')
      ok|=s
  if z==10: # a light sharpening: the picture is resampled twice on its way here
    soft=np.stack([nd.gaussian_filter(c,1.1) for c in o]); o=np.clip(o+(o-soft)*.7,0,None)
  t=tone(o); d=sub('sea',2,wx,wy); H=sub('H',1,wx,wy)
  # open sea: colour from depth; close to the coast the satellite's own (often muddy) water shows through
  dep=np.clip(-H,0,5000)
  p=[0,30,120,1000,3000,5000]
  sea=np.stack([np.interp(dep,p,v) for v in([.16,.10,.055,.035,.022,.016],[.42,.34,.24,.17,.125,.10],[.50,.45,.37,.30,.24,.205])])
  w=np.clip((d-.2)/1.2,0,1); t=t*(1-w)+np.maximum(t,sea*.92)*w
  off=np.clip((dep-150)/400,0,1); k=np.clip((d-1.5+1.2*off)/(14-12.5*off),0,1); k=k*k*(3-2*k); k=np.where(ok,k,1.)
  k=np.where((~ok)&(d<=0),0,k)
  if ((~ok)&(d<=0)).any(): t=np.where(ok,t,np.array([.42,.40,.33])[:,None,None])
  return t*(1-k)+sea*k, d.min()>25
# ---- light: shadows cast by the sun of the 3D view, and the shade of valleys, worked out from the heights and laid into
# the colour. The sun and the height stretch follow src/terrain/engine.js (sun, stretchAt); far tiles take more, as their heights are averaged.
SUN=np.array([-.66,.50,-.46]); TALL={4:13,5:11,6:9,7:6,8:3.8,9:2.3,10:1.7}
@lru_cache(64)
def demtile(d,x,y):
  f=f'dem{d}/{x}_{y}.png'
  if not os.path.exists(f): return None
  a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
  return np.maximum(a[...,0]*256+a[...,1]+a[...,2]/256-32768,0)
def heights(z,x,y,P): # a tile's 512 px and P more on every side, metres
  w=512+2*P
  if z>=8:
    d=z+1; X=x*512-P; Y=y*512-P; o=np.full((w,w),np.nan,np.float32)
    for b in range(Y//256,(Y+w-1)//256+1):
      for a in range(X//256,(X+w-1)//256+1):
        t=demtile(d,a,b)
        if t is None: continue
        i0=max(a*256,X);i1=min(a*256+256,X+w);j0=max(b*256,Y);j1=min(b*256+256,Y+w)
        o[j0-Y:j1-Y,i0-X:i1-X]=t[j0-b*256:j1-b*256,i0-a*256:i1-a*256]
    if not np.isnan(o).any(): return o
  n=2**z
  wx,wy=np.meshgrid((x+(np.arange(w)+.5-P)/512)/n,(y+(np.arange(w)+.5-P)/512)/n)
  g=np.maximum(samp(coarse(max(0,7-z)),2**max(0,7-z),wx,wy),0)
  return g if z<8 else np.where(np.isnan(o),g,o)
@lru_cache(4)
def coarse(k):
  A=np.asarray(G['H'],np.float32)
  if k==0: return A
  q=2**k; h,w=(s//q*q for s in A.shape); return np.maximum(A[:h,:w],0).reshape(h//q,q,w//q,q).mean((1,3))
def light(z,x,y):
  P=96; h=heights(z,x,y,P); lat=float(y2lat((y+.5)/2**z)); m=40075017*math.cos(math.radians(lat))/2**z/512
  c=h[P:-P,P:-P]
  if h.max()-h.min()<20: return None
  e=TALL[z]; at=lambda dx,dy: h[P+dy:P+dy+512,P+dx:P+dx+512]
  flat=math.hypot(SUN[0],SUN[2]); ux,uy=SUN[0]/flat,SUN[2]/flat; tan=SUN[1]/flat
  s=np.zeros_like(c)
  for t in(1,2,3,4,5,7,9,12,15,19,24,30,38,48,60,75,94):
    s=np.maximum(s,((at(round(ux*t),round(uy*t))-c)*e/m-t*tan)/(1+t*.16))
  s=nd.gaussian_filter(np.clip(s,0,1),.8); s=s*s*(3-2*s)
  o=np.zeros_like(c)
  for k in range(8):
    a=k*math.pi/4; g=np.zeros_like(c)
    for t in(2,4,8,16,32,64): g=np.maximum(g,(at(round(math.cos(a)*t),round(math.sin(a)*t))-c)*e/m/t)
    o+=g/np.sqrt(1+g*g)/8
  l=(1-.60*s)*np.clip(1.04-o*1.0,.25,1)
  return np.stack([l**1.06,l**1.0,l**.88])**(1/2.2) # shade is a little blue
def lay(a,z,x,y): # a: 3 x 512 x 512, 0..1
  l=light(z,x,y); return a if l is None else a*l
def path(z,x,y): return f'{OUT}/{z}/{x}_{y}.webp'
def one(t):
  z,x,y=t; a,sea=render(z,x,y)
  pic=lambda v:Image.fromarray((np.clip(v,0,1).transpose(1,2,0)*255+.5).astype(np.uint8))
  im=pic(a); pic(lay(a,z,x,y)).save(path(z,x,y),quality=int(os.environ.get('Q','52' if z==10 else '58')),method=6)
  im.resize((256,256),Image.BOX).save(f'half/{z}_{x}_{y}.png',compress_level=1)
  return t,sea
def main(only=None,plan=False):
  ind=np.load('ind.npy'); sea=np.load('sea.npy')
  def lst(z,km):
    n=2**z;k=256*256/n; r=[]
    for y in range(int(Y0/256*n),int((Y1+1)/256*n)+1):
      for x in range(int(X0/256*n),int((X1+1)/256*n)+1):
        a=int((x*k-X0*256)/4);b=int((y*k-Y0*256)/4);w=max(1,int(k/4))
        I=ind[max(b,0):max(b+w,0),max(a,0):max(a+w,0)]
        if I.size==0: continue
        if km is not None:
          if I.min()>km: continue
          a2,b2,w2=a*2,b*2,w*2
          if z>7 and sea[max(b2,0):b2+w2,max(a2,0):a2+w2].min()>15: continue
        r.append((z,x,y))
    return r
  jobs=lst(7,None)+lst(8,160)+lst(9,8)
  # zoom 10 (about 70 m a pixel) where the land is rugged and people fly close: mountains, hills, gorges, scarps
  H=np.load('H.npy',mmap_mode='r'); rough=[]
  for z,x,y in lst(9,0) if RUGGED else []:
    for i in range(4):
      X=x*2+(i&1);Y=y*2+(i>>1);k=64
      a=X*k-X0*256;b=Y*k-Y0*256
      I=ind[max(b//4,0):(b+k)//4+1,max(a//4,0):(a+k)//4+1]
      h=np.maximum(np.asarray(H[max(b,0):b+k,max(a,0):a+k],np.float32),0)
      if h.size and I.size and I.min()<=0: rough.append((float(np.percentile(h,95)-np.percentile(h,5)),(10,X,Y)))
  jobs+=[t for v,t in rough if v>=RUGGED]
  if only: jobs=[j for j in jobs if j[0]==9][::only]
  for z in range(4,11): os.makedirs(f'{OUT}/{z}',exist_ok=True)
  os.makedirs('half',exist_ok=True)
  print({z:sum(j[0]==z for j in jobs) for z in(7,8,9,10)},flush=True)
  if only is None: json.dump(jobs,open('jobs.json','w'))
  if plan: return
  jobs=[j for j in jobs if not os.path.exists(path(*j))]
  with ProcessPoolExecutor(4,initializer=init) as p: list(p.map(one,jobs,chunksize=6))
def fetch():
  import rasterio,re,urllib.request
  os.makedirs('cells',exist_ok=True)
  B='https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/?list-type=2&max-keys=1000&prefix=rgbnir/2021/N%02d/'
  def ls(la):
    return [int(x) for x in re.findall(r'N\d\dE(\d{3})_S2RGBNIR\.tif</Key>',urllib.request.urlopen(B%la,timeout=60).read().decode())]
  have=[(la,lo) for la in range(2,46) for lo in ls(la) if 56<=lo<110]
  print(len(have),flush=True)
  def inner(la,lo): return 5<=la<=38 and 66<=lo<=98
  env=dict(AWS_NO_SIGN_REQUEST='YES',AWS_REGION='eu-central-1',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='5',GDAL_HTTP_RETRY_DELAY='2',GDAL_CACHEMAX=512)
  def job(c):
    la,lo=c; f=f'cells/{la}_{lo}.npy'
    if os.path.exists(f): return 1
    n=750 if inner(la,lo) else 188
    for k in range(4):
      try:
        with rasterio.Env(**env):
          with rasterio.open('/vsis3/esa-worldcover-s2/rgbnir/2021/N%02d/ESA_WorldCover_10m_2021_v200_N%02dE%03d_S2RGBNIR.tif'%(la,la,lo)) as d:
            lvl=3
            a=d.read([1,2,3],out_shape=(3,750,750))
        if n==188:
          m=(a[0]>0); x=a[:,1:749,1:749].astype(np.float32).reshape(3,187,4,187,4); w=(x[0]>0); s=w.sum((1,3)); a=np.where(s>0,(x*w).sum((2,4))/np.maximum(s,1),0).astype(np.uint16)
        np.save(f+'.tmp.npy',a); os.rename(f+'.tmp.npy',f); return 1
      except Exception as e: err=e
    print('FAIL',c,err,flush=True); return 0
  with ThreadPoolExecutor(12) as p: print(sum(p.map(job,have)),'ok')
def fetch10(): # after `tiles` has listed what it needs in jobs.json; then prep, tiles and finish again
  import rasterio
  os.makedirs('cells2',exist_ok=True)
  env=dict(AWS_NO_SIGN_REQUEST='YES',AWS_REGION='eu-central-1',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='5',GDAL_HTTP_RETRY_DELAY='2',GDAL_CACHEMAX=512)
  need=set()
  for z,x,y in json.load(open('jobs.json')):
    if z!=10: continue
    n=1024
    la=lambda v:math.degrees(math.atan(math.sinh(math.pi*(1-2*v/n))))
    for a in range(math.floor(la(y+1)),math.floor(la(y))+1):
      for o in range(math.floor(x/n*360-180),math.floor((x+1)/n*360-180-1e-9)+1): need.add((a,o))
  need=[c for c in sorted(need) if os.path.exists(f'cells/{c[0]}_{c[1]}.npy')]
  print(len(need),flush=True)
  def job(c):
    la,lo=c; f=f'cells2/{la}_{lo}.npy'
    if os.path.exists(f): return 1
    for k in range(4):
      try:
        with rasterio.Env(**env):
          with rasterio.open('/vsis3/esa-worldcover-s2/rgbnir/2021/N%02d/ESA_WorldCover_10m_2021_v200_N%02dE%03d_S2RGBNIR.tif'%(la,la,lo)) as d: a=d.read([1,2,3],out_shape=(3,1500,1500))
        np.save(f+'.tmp.npy',a); os.rename(f+'.tmp.npy',f); return 1
      except Exception as e: err=e
    print('FAIL',c,err,flush=True); return 0
  with ThreadPoolExecutor(12) as p: print(sum(p.map(job,need)),'ok')
def dem():
  import urllib.request
  os.makedirs('dem8',exist_ok=True)
  def ty(la): return int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*256)
  x0,x1=int((56+180)/360*256),int((110+180)/360*256); y0,y1=ty(46),ty(2)
  def g(t):
    x,y=t;f=f'dem8/{x}_{y}.png'
    if os.path.exists(f): return 1
    for k in range(4):
      try:
        b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/8/{x}/{y}.png',timeout=30).read();open(f,'wb').write(b);return 1
      except Exception as e: pass
    return 0
  T=[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
  with ThreadPoolExecutor(24) as p: print(sum(p.map(g,T)),len(T))
def one4(t,im):
  a=np.asarray(im).astype(np.float32).transpose(2,0,1)/255
  Image.fromarray((np.clip(lay(a,*t),0,1).transpose(1,2,0)*255+.5).astype(np.uint8)).save(path(*t),quality=70,method=6)
def demfine(): # finer heights for the shadows: one zoom beyond each picture, and a tile more all round
  import urllib.request
  need=set()
  for z,x,y in json.load(open('jobs.json')):
    if z>=8: need|={(z+1,a,b) for a in range(x*2-1,x*2+3) for b in range(y*2-1,y*2+3)}
  for d in(9,10,11): os.makedirs(f'dem{d}',exist_ok=True)
  need=[t for t in sorted(need) if not os.path.exists('dem%d/%d_%d.png'%t)]
  print(len(need),flush=True)
  def g(t):
    for k in range(4):
      try:
        b=urllib.request.urlopen('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png'%t,timeout=30).read()
        f='dem%d/%d_%d.png'%t; open(f+'.tmp','wb').write(b); os.rename(f+'.tmp',f); return 1
      except Exception: pass
    return 0
  with ThreadPoolExecutor(48) as p: print(sum(p.map(g,need)),'ok')
def finish():
  import glob
  init()
  have={tuple(map(int,(z,*os.path.basename(f)[:-5].split('_')))) for z in(7,8,9,10) for f in glob.glob(f'{OUT}/{z}/*.webp')}
  lev={k for k in have if k[0]==7}
  for z in range(6,3,-1):
    up={(z,x>>1,y>>1) for _,x,y in lev}
    for _,x,y in up:
      im=Image.new('RGB',(512,512),(5,28,58))
      for i in range(4):
        f=f'half/{z+1}_{x*2+(i&1)}_{y*2+(i>>1)}.png'
        if os.path.exists(f): im.paste(Image.open(f),((i&1)*256,(i>>1)*256))
      one4((z,x,y),im); im.resize((256,256),Image.BOX).save(f'half/{z}_{x}_{y}.png')
    lev=up;have|=up
  idx={}
  for z,x,y in sorted(have,key=lambda t:(t[0],t[2],t[1])):
    r=idx.setdefault(z,{}).setdefault(y,[])
    if r and r[-1][1]==x-1: r[-1][1]=x
    else: r.append([x,x])
  json.dump(idx,open(f'{OUT}/index.json','w'),separators=(',',':'))
def prepare():
  os.makedirs('filled',exist_ok=True)
  cs=[tuple(map(int,f[:-4].split('_'))) for f in os.listdir('cells')]
  with ProcessPoolExecutor(4,initializer=init) as p:
    list(p.map(prep,cs,chunksize=8))
    if os.path.exists('cells2'): list(p.map(prep10,[tuple(map(int,f[:-4].split('_'))) for f in os.listdir('cells2') if f.count('.')==1],chunksize=4))
STEPS={'fetch':fetch,'fetch10':fetch10,'dem':dem,'base':base,'prep':prepare,'tiles':main,'finish':finish,'plan':lambda:main(plan=True),'demfine':demfine}
if __name__=='__main__':
  os.makedirs(REPO+'/data/raw/terrain',exist_ok=True); os.chdir(REPO+'/data/raw/terrain')
  for k in sys.argv[1:] or ['fetch','dem','base','plan','fetch10','demfine','prep','tiles','finish']: print(k,flush=True); STEPS[k]()
