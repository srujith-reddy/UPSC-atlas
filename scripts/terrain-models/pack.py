import json,glob,os,re
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
F='/tmp/mod/work/fin/'; O='/home/user/UPSC-atlas/public/data/terrain/models/'; os.makedirs(O,exist_ok=True); foot={}; tot=0
for j in sorted(glob.glob(F+'*.json')):
    n=os.path.basename(j)[:-5]; low=json.load(open(j))['low']; fr=[Image.open(f'{F}{n}_{y:02d}.png').convert('RGBA') for y in range(12)]; S=fr[0].width; A=np.stack([np.array(f)[...,3] for f in fr]).max(0)
    rows=np.where((A>40).any(1))[0]; top=1-rows[0]/S; bot=1-(rows[-1]+1)/S
    strip=Image.new('RGBA',(S*12,S))
    pts=[]
    for y,f in enumerate(fr):
        a=np.array(f)[...,3]; r0=int(rows[-1]-S*.16); cols=np.where((a[r0:]>60).any(0))[0]; 
        cols=cols if len(cols) else np.array([S//2]); rr=np.where((a>60).any(1))[0]; yb=rr[-1]; w=max(cols[-1]-cols[0],S*.18); cx=(cols[0]+cols[-1])/2
        sh=Image.new('L',(S,S),0); ImageDraw.Draw(sh).ellipse((cx-w*.52,yb-w*.27-2,cx+w*.52,yb+w*.06+1),fill=150); sh=sh.filter(ImageFilter.GaussianBlur(S*.022)); base=Image.merge('RGBA',[Image.new('L',(S,S),v) for v in (4,8,14)]+[sh]); base.alpha_composite(f); 
        b=np.array(base); b[:, :1]=0; b[:, -1:]=0; b[:1]=0; strip.paste(Image.fromarray(b),(y*S,0))
    # the foot: the middle of what it stands on
    c=(S/2); foot[n]=[round(float(bot+min(.13,(top-bot)*.2)),3),round(float(top),3)]
    p=O+n+'.webp'; strip.save(p,quality=84,method=6,alpha_quality=90); tot+=os.path.getsize(p)
s=open('/home/user/UPSC-atlas/src/terrain/models.js').read()
s=re.sub(r"/\* models \*/\{.*?\}","/* models */{ "+', '.join(f'{k}: [{a}, {b}]' for k,(a,b) in foot.items())+" }",s,flags=re.S); open('/home/user/UPSC-atlas/src/terrain/models.js','w').write(s); print(len(foot),tot//1000,'KB')
n=11; K=list(foot); S=128; o=Image.new('RGB',(n*S,-(-len(K)//n)*S),(92,88,66))
for i,k in enumerate(K): q=Image.open(O+k+'.webp').crop((0,0,160,160)).resize((S,S)); o.paste(q,(i%n*S,i//n*S),q)
o.save('/tmp/mod/work/sheet.png')
