import sys; sys.path.insert(0,'/tmp/mod/work')
from kit import *
import glob, random
TX='/tmp/mod/tex/'
def mat(name,tex=None,col=(1,1,1),rough=.7,metal=0,scale=1.,bump=.6,emit=0,trans=0,mix=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Base Color'].default_value=(*col,1)
    if trans: b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=1.31
    if emit: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit
    if tex:
        co=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; nt.links.new(co.outputs['Object'],mp.inputs[0])
        def im(n,cs):
            t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(TX+tex+n+'.jpg'); t.image.colorspace_settings.name=cs; t.projection='BOX'; t.projection_blend=.3; nt.links.new(mp.outputs[0],t.inputs[0]); return t
        d=im('_d','sRGB'); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
        c=[i for i in mx.inputs if i.type=='RGBA']; nt.links.new(d.outputs[0],c[0]); c[1].default_value=(*col,1); nt.links.new([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color'])
        bw=nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(d.outputs[0],bw.inputs[0]); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.03; nt.links.new(bw.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def put(m,at=(0,0,0),rot=(0,0,0),sc=(1,1,1),smooth=False,bev=0):
    o=bpy.context.object; o.location=at; o.rotation_euler=rot; o.scale=sc; o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        bpy.context.view_layer.update(); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); k=o.modifiers.new('b','BEVEL'); k.width=bev; k.segments=2
    if smooth: bpy.ops.object.shade_smooth()
    return o
def cube(m,at,sz,rot=(0,0,0),bev=.006): bpy.ops.mesh.primitive_cube_add(size=1); return put(m,at,rot,sz,bev=bev)
def cyl(m,at,r,h,r2=None,rot=(0,0,0),n=40): bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h); o=put(m,at,rot); auto(o); return o
def ball(m,at,r,sc=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,radius=r); return put(m,at,(0,0,0),sc,True)
def auto(o):
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    k=o.modifiers.new('b','BEVEL'); k.width=.004; k.limit_method='ANGLE'
def lathe(m,pts,at=(0,0,0),n=56):
    v=[];f=[]
    for r,z in pts:
        for i in range(n): a=2*math.pi*i/n; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(pts)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return mesh(m,v,f,at,True)
def mesh(m,v,f,at=(0,0,0),smooth=False):
    me=bpy.data.meshes.new('m'); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); o.location=at; me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def pc(n): return (glob.glob('/tmp/mod/pc/x*/package/glb/'+n+'*.glb')+glob.glob('/home/user/mintdotgg/free-low-poly-models/glb/'+n+'.glb')+glob.glob('/home/user/kayquer/*/models/'+n+'.glb')+glob.glob('/tmp/mod/ph/'+n+'/*.gltf'))[0]
KEEP={}
def load1(n):
    'a model that stands several times is read once; the others share its mesh'
    if n not in KEEP or KEEP[n][0] is not bpy.context.scene.world:
        r=load(pc(n)); KEEP[n]=(bpy.context.scene.world,r,[o.data.copy() if 0 else None for o in []]); 
        q=bpy.data.objects.new('orig',None); bpy.context.scene.collection.objects.link(q)
        return r
    src=KEEP[n][1]; m={}
    for o in [src]+list(src.children_recursive):
        c=o.copy(); bpy.context.scene.collection.objects.link(c); m[o]=c
    for o,c in m.items():
        if o.parent in m: c.parent=m[o.parent]; c.matrix_parent_inverse=o.matrix_parent_inverse
        for k in c.modifiers:
            if k.type=='ARMATURE' and k.object in m: k.object=m[k.object]
    r=m[src]; r.scale=(1,1,1); r.location=(0,0,0); r.rotation_euler=(0,0,0); bpy.context.view_layer.update(); return r
def get(n,h,at=(0,0,0),yaw=0,by='max',soft=0):
    r=load1(n); r.rotation_euler=(0,0,yaw); fit(r,h,at,by)
    if soft:
        for o in kids(r):
            if o.type=='MESH':
                o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); k=o.modifiers.new('w','WELD'); k.merge_threshold=1e-4; k=o.modifiers.new('s','SUBSURF'); k.render_levels=soft; k.levels=0
    return r
def paint(r,m):
    for o in kids(r):
        if o.type=='MESH': o.data.materials.clear(); o.data.materials.append(m)
def noise(n,seed,oct=6,rid=False):
    rs=np.random.RandomState(seed); out=np.zeros((n,n)); amp=1; y,x=np.mgrid[0:n,0:n]/n
    for k in range(oct):
        g=2**(k+1)+1; a=rs.rand(g+1,g+1); fx=x*g*.999; fy=y*g*.999; i=fx.astype(int); j=fy.astype(int); u=fx-i; v=fy-j; u=u*u*(3-2*u); v=v*v*(3-2*v)
        q=(a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
        out+=amp*(1-abs(2*q-1) if rid else q); amp*=.5
    return out/2
def land(h,col,base=-.03,shape='round'):
    'a cut-out block of land: h heights n*n, col rgb n*n*3, in a 1x1 square'
    n=h.shape[0]; y,x=np.mgrid[0:n,0:n]/(n-1)-.5; r=np.hypot(x,y); keep=r<.5
    v=np.stack([x,-y,h],-1).reshape(-1,3); idx=np.arange(n*n).reshape(n,n)
    q=keep[:-1,:-1]&keep[1:,:-1]&keep[:-1,1:]&keep[1:,1:]; f=np.stack([idx[:-1,:-1],idx[1:,:-1],idx[1:,1:],idx[:-1,1:]],-1)[q]
    use=np.unique(f); re_=np.zeros(n*n,int); re_[use]=np.arange(len(use)); f0=f; f=re_[f]; vall=v; v=v[use]
    m=bpy.data.materials.new('land'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.85
    a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; nt.links.new(a.outputs[0],b.inputs['Base Color'])
    o=mesh(m,v.tolist(),f.tolist(),smooth=True); c=o.data.color_attributes.new('c','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.concatenate([col,np.ones((n,n,1))],-1).reshape(-1,4)[use].astype(np.float32).ravel())
    # rim wall
    ed={}
    for t in f:
        for i in range(4):
            e=(t[i],t[(i+1)%4]); k=(min(e),max(e)); ed[k]=None if k in ed else e
    rim=[e for e in ed.values() if e]; vv=[];ff=[]
    for a_,b_ in rim:
        p,q_=v[a_],v[b_]; k=len(vv); vv+=[tuple(p),tuple(q_),(q_[0],q_[1],base),(p[0],p[1],base)]; ff.append((k+3,k+2,k+1,k))
    mesh(mat('cut','rock_face_03',(.60,.56,.52),scale=1.6),vv,ff)
    return o
def mixc(a,b,t): t=np.clip(t,0,1)[...,None]; return np.array(a)*(1-t)+np.array(b)*t
SNOW=(.92,.95,1.); ROCK=(.20,.165,.14); GRASS=(.10,.17,.035); SAND=(.55,.36,.18)
def grad(h): gy,gx=np.gradient(h,1/(h.shape[0]-1)); return np.hypot(gx,gy)
N=150
yy,xx=np.mgrid[0:N,0:N]/(N-1)-.5
def realpeak(): # Nanda Devi, from the elevation tiles
    from PIL import Image
    import urllib.request
    p='/tmp/mod/nd.npy'
    if not os.path.exists(p):
        z=12; lon,lat=79.9707,30.3759; X=(lon+180)/360*2**z; Y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**z; x0,y0=int(X)-1,int(Y)-1; H=np.zeros((768,768))
        for i in range(3):
            for j in range(3):
                u=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x0+i}/{y0+j}.png'; f=f'/tmp/mod/t{i}{j}.png'; urllib.request.urlretrieve(u,f); a=np.array(Image.open(f).convert('RGB')).astype(float); H[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
        cx,cy=int((X-x0)*256),int((Y-y0)*256); np.save(p,H[cy-150:cy+150,cx-150:cx+150])
    H=np.load(p)[::2,::2]; return (H-H.min())/(300*33.) # true scale
def peak(k=2.0,snowline=.42):
    h=realpeak(); h=h*k; n=noise(N,3); s=grad(h); t=h/h.max(); land(h,mixc(mixc(GRASS,ROCK,(t-.05)*6),SNOW,(t-snowline+(n-.5)*.35)*7-(s-1.5)*1.3))
def saddle():
    r=noise(N,5,6,True); h=.05+.52*np.clip(abs(xx)*2.1,0,1)**1.25*(1-.45*abs(yy)*2)+.16*(r-.5)*np.clip(abs(xx)*5,.12,1)-.25*abs(yy)*(1-np.clip(abs(xx)*3,0,1)); h-=h.min()
    h=.02+h*np.clip(1.32-np.hypot(xx,yy)*2.4,0,1)**.8; way=abs(xx-.04*np.sin(yy*14)); c=mixc(mixc(GRASS,ROCK,h*5-.6),SNOW,(h-.33+(r-.5)*.3)*9); c=mixc(c,(.62,.47,.30),1.6-way*70); land(h,c)
    m=mat('red',col=(.8,.05,.04))
    for x in (-.075,.075): cyl(mat('w',col=(.8,.8,.78)),(x,0,float(h[N//2,N//2+int(x*N)])+.07),.008,.2)
    bpy.context.view_layer.update()
    for i in range(7):
        cs=[(.05,.25,.8),(.95,.95,.95),(.8,.05,.05),(.05,.5,.12),(.95,.7,.05)]; cube(mat('f',col=cs[i%5]),(-.064+i*.0213,0,float(h[N//2,N//2])+.165-.012*math.sin(i/6*3.14)),(.017,.003,.03),bev=0)
def gorge():
    r=noise(N,8,6); path=.09*np.sin(yy*8); d=abs(xx-path); h=.46/(1+np.exp(-(d-.105-(r-.5)*.05)*70))+.05*r; bed=np.floor(h*16)/16; h=h*.55+bed*.45; w=d<.05
    c=mixc((.42,.20,.10),(.66,.38,.21),np.sin(h*75)*.5+.5); c=mixc(c,GRASS,(h-.44)*30); c=mixc(c,(.02,.17,.28),(.055-d)*160); h[w]=.02; land(h,c)
def volcano():
    d=np.hypot(xx,yy); r=noise(N,12,6,True); h=np.clip(.56-1.18*d,0,1)**1.12+.05*(r-.5); cr=d<.085; h[cr]=.36+d[cr]*.9; c=mixc((.075,.06,.055),(.17,.11,.085),r); lav=np.clip(1-abs(xx-.03*np.sin(yy*20))*42,0,1)*(yy>0)*np.clip(1-d*2.4,0,1); c=mixc(c,(1.,.17,.01),lav*1.6); land(h,c)
    ball(mat('lava',col=(1.,.22,.02),emit=5),(0,0,.36),.075,(1,1,.15)); s=mat('smoke',col=(.55,.55,.56),rough=1)
    rs=random.Random(2)
    for i in range(9): ball(s,(.018*i*.5+rs.uniform(-.025,.025),rs.uniform(-.03,.03),.5+i*.024),.03+i*.0045)
def glacier():
    r=noise(N,21,6,True); ctr=.10*np.sin(yy*5); d=abs(xx-ctr); flow=.12+.28*(.5-yy); h=flow+np.clip(d-.11,0,1)*1.15+.13*(r-.5)*np.clip(d*6,.05,1); ice=np.clip((.15-d)*22,0,1); cre=(np.sin(yy*95+abs(d)*50)*.5+.5)*ice; h-=cre*.016
    c=mixc(ROCK,SNOW,(h-.40+(r-.5)*.3)*6); c=mixc(c,(.62,.83,.95),ice); c=mixc(c,(.13,.46,.68),(cre-.55)*1.7*ice); c=mixc(c,(.25,.22,.2),1-abs(d-.145)*70); h-=h.min(); h=.02+h*np.clip(1.32-np.hypot(xx,yy)*2.4,0,1)**.8; land(h,c)
def hills(k=.42,seed=30,dry=0):
    r=noise(N,seed,5); q=noise(N,seed+1,6,True); h=np.clip(r-.42,0,1)*k*3.2+.04*q; h*=np.clip(1.25-np.hypot(xx,yy)*1.7,0,1); land(h,mixc(mixc(GRASS,(.19,.16,.06),q),ROCK,(grad(h)-.9)*1.6))
def mesa():
    r=noise(N,41,6); d=np.hypot(xx,yy*1.15)+.12*(r-.5); h=.36/(1+np.exp((d-.35)*85))+.02*r; h=h*.6+np.floor(h*18)/18*.4; land(h,mixc(mixc((.45,.2,.1),(.6,.36,.2),np.sin(h*110)*.5+.5),(.28,.25,.08),(h-.33)*50))
def plain():
    r=noise(N,51,5); h=.03*r; f=(np.floor((xx+.5)*6)+np.floor((yy+.5)*5)*3)%5; pal=np.array([(.13,.24,.04),(.42,.36,.09),(.2,.3,.06),(.3,.2,.09),(.09,.18,.03)]); c=pal[f.astype(int)]*(.8+.5*r[...,None]); d=abs(xx-.13*np.sin(yy*6)); c=mixc(c,(.03,.2,.33),(.05-d)*90); h[d<.045]=.008; land(h,c)
def dunes():
    r=noise(N,61,4); s=((xx*1.0+yy*.35+.08*np.sin(yy*7)+.05*r)*4.2)%1; h=.02+.17*(np.where(s<.75,s/.75,(1-s)/.25)**2*(3-2*np.where(s<.75,s/.75,(1-s)/.25)))*(.5+r)*np.clip(1.4-np.hypot(xx,yy)*2.4,0,1); land(h,mixc((.62,.36,.14),(.80,.55,.27),h*7))
def coast():
    r=noise(N,71,6); e=xx+.08*np.sin(yy*8)+.08*(r-.5); h=np.clip(e*.5,0,.2)+.03*r*(e>0); c=mixc((.01,.13,.24),(.05,.40,.45),(e+.25)*5); c=mixc(c,(.95,.97,.97),1-abs(e+.012)*75); c=mixc(c,(.75,.6,.38),e*60); c=mixc(c,GRASS,(e-.12)*25); land(h,c)
    for p in ((.27,.1),(.3,-.14),(.2,-.02)): get('palm-tree-a307da',.3,(p[0],p[1],.11))
def forest():
    land(.015*noise(N,81),mixc((.05,.09,.02),(.12,.17,.04),noise(N,82)))
    get('tree_small_02',.86,(-.1,.05,0)); get('tree_small_02',.70,(.2,-.08,0),yaw=2); get('tree_small_02',.60,(-.12,-.24,0),yaw=4); get('tree_small_02',.66,(.12,.24,0),yaw=5)
def mangrove():
    c=np.ones((N,N,1))*np.array((.03,.13,.13)); land(.004*noise(N,83),c)
    b=mat('bark',col=(.16,.10,.06)); rs=random.Random(4)
    for x,y,s in ((-.12,.03,.72),(.17,-.1,.6),(.1,.2,.6)):
        get('tree_small_02',s,(x,y,.07),yaw=x*20)
        for i in range(11): a=i*.571+rs.random()*.3; cyl(b,(x+.05*math.cos(a),y+.05*math.sin(a),.05),.006,.17,rot=(math.sin(a)*.75,-math.cos(a)*.75,0),n=8)
def tiger():
    r=load(pc('cat-base')); fit(r,1.); 
    m=bpy.data.materials.new('tiger'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.75
    co=nt.nodes.new('ShaderNodeNewGeometry'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Position'],sp.inputs[0])
    for o in kids(r):
        if o.type=='MESH':
            o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.modifiers.new('w','WELD'); k=o.modifiers.new('s','SUBSURF'); k.render_levels=1; k.levels=0
    a,c=box(kids(r)); L=1 if (c-a).y>(c-a).x else 0
    w=nt.nodes.new('ShaderNodeTexWave'); w.bands_direction='XY'[L]; w.inputs['Scale'].default_value=4.2; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=2; w.inputs['Detail Scale'].default_value=2.2; nt.links.new(co.outputs['Position'],w.inputs[0])
    st=nt.nodes.new('ShaderNodeValToRGB'); st.color_ramp.elements[0].position=.22; st.color_ramp.elements[1].position=.32; nt.links.new(w.outputs[1],st.inputs[0])
    nz=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Normal'],nz.inputs[0]); bl=nt.nodes.new('ShaderNodeValToRGB'); e=bl.color_ramp.elements; e[0].position=.0; e[0].color=(.82,.74,.62,1); e[1].position=.28; e[1].color=(.80,.24,.025,1); 
    mp=nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value=-1; nt.links.new(nz.outputs[2],mp.inputs[0]); nt.links.new(mp.outputs[0],bl.inputs[0])
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; q=[i for i in mx.inputs if i.type=='RGBA']; nt.links.new(st.outputs[0],mx.inputs[0]); q[0].default_value=(.02,.012,.008,1); nt.links.new(bl.outputs[0],q[1]); nt.links.new([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color'])
    paint(r,m); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for o in kids(r): # the tail is brought down
        if o.type!='MESH' or o.hide_render: continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(n); me.transform(o.matrix_world); o.hide_render=True
        v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); y=v[:,L]; z=v[:,2]; mid=(y.min()+y.max())/2; hi=z.argmax(); s=np.sign(y[hi]-mid) or 1; back=(y-mid)*s; k=(back>.10)&(z>.56); t=z[k]-.56; v[k,2]=.56-t*.55*np.clip(t*3,0,1); v[k,L]+=s*t*.55; me.vertices.foreach_set('co',v.ravel()); me.update()
def elephant(): r=get('elephant-base',1.,soft=1); 
def reeds(): land(.003*noise(N,91),np.ones((N,N,1))*np.array((.02,.16,.22))); get('lotus-flower-cluster',.55,(-.05,-.1,0)); get('cattail-reed',.62,(.15,.16,0)); get('cattail-reed',.52,(.24,.08,0),yaw=2); get('cattail-reed',.58,(.05,.24,0),yaw=1)
def boat(): 
    h=.006*np.sin(xx*60+4*noise(N,93)); land(h,mixc((.015,.14,.25),(.05,.33,.45),noise(N,94))); get('wooden-rowboat',.72,(0,0,-.03),yaw=.6)
def dam():
    con=mat('con','concrete_wall_008',(.95,.93,.9),scale=2.5); wat=mat('wat',col=(.01,.13,.24),rough=.08); n=26; v=[];f=[]
    for i in range(n+1):
        a=(i/n-.5)*1.15; R=.82
        for r,z in ((R,.44),(R-.045,.44),(R-.045,0),(R+.13,0)): v.append((r*math.sin(a),-r*math.cos(a)+.72,z))
    for i in range(n):
        for j in range(4): f.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
    mesh(con,v,f); 
    mesh(wat,[(x*.9,y+.72,.38) for x,y in [((.77)*math.sin((i/n-.5)*1.15),-(.77)*math.cos((i/n-.5)*1.15)) for i in range(n+1)]]+[(.42,.42,.38),(-.42,.42,.38)],[tuple(range(n+3))])
    wh=mat('foam',col=(.9,.96,1.),rough=.5)
    for i in (-2,-1,0,1,2):
        a=i*.11; o=cube(wh,(.90*math.sin(a),-.90*math.cos(a)+.72,.2),(.05,.02,.40),rot=(-.29,0,a),bev=.004); 
    for i in range(-5,6): a=i*.105; cube(con,(.80*math.sin(a),-.80*math.cos(a)+.72,.46),(.022,.05,.05),rot=(0,0,a))
    for x,y,s,k in ((-.5,.12,.62,.2),(.5,.12,.62,2.),(-.52,.42,.5,1),(.52,.42,.5,3)): get('namaqualand_boulder_05',s,(x,y,-.03),yaw=k); 
    cube(wat,(0,-.33,.012),(.62,.3,.02))
def falls():
    r=noise(N,33,6); rr=noise(N,34,6,True); e=yy+.05-.10*np.cos(np.clip(xx*7,-3.1,3.1))*.6+(r-.5)*.09; h=.56/(1+np.exp(e*42))*(.86+.25*r)+.05*rr; h=h*np.clip(1.5-np.hypot(xx,yy)*1.7,0,1)
    c=mixc((.13,.105,.085),(.30,.25,.20),rr); c=mixc(c,GRASS,(1.6-grad(h))*1.2); pool=np.hypot(xx,yy-.17)<.17; h[pool]=.03; c[pool]=(.02,.22,.30); st=(abs(xx+.02*np.sin(yy*20))<.05)&(yy<.02); c[st]=(.05,.3,.4); h[st&(e<-.06)]-=.02; land(h,c)
    w=mat('w',col=(.88,.95,1.),rough=.4); rs=random.Random(6)
    for i in range(34): x=rs.uniform(-.055,.055); t=rs.uniform(-.01,.012); cyl(w,(x,-.055+t,.24),rs.uniform(.005,.011),.47,rot=(-.10,0,0),n=8)
    for i in range(22): ball(w,(rs.uniform(-.075,.075),-.09+rs.uniform(-.05,.02),.03),rs.uniform(.012,.03))
def nuclear():
    con=mat('c','concrete_wall_008',(1,.98,.95),scale=1.6,bump=.3); pts=[(.27*math.sqrt(1+((z-.62)/.52)**2)*.62,z) for z in np.linspace(0,.82,24)]; ins=[(r-.012,z) for r,z in pts[::-1]]
    for x,y in ((-.26,.08),(.12,.26)): lathe(con,pts+ins,(x,y,0))
    cyl(con,(.27,-.12,.15),.15,.3); ball(con,(.27,-.12,.3),.15,(1,1,.75)); cube(mat('b',col=(.55,.6,.66)),(.02,-.2,.08),(.3,.16,.16)); cyl(mat('r',col=(.75,.1,.06)),(.27,-.12,.25),.153,.03)
def thermal():
    con=mat('c','concrete_wall_008',(1,.97,.93),scale=2); red=mat('r',col=(.72,.07,.04)); met=mat('m','rusty_metal_02',(.75,.78,.82),scale=2,metal=.3)
    for x in (.12,.34):
        cyl(con,(x,.12,.45),.055,.9,.038); 
        for z in (.62,.76): cyl(red,(x,.12,z),.0455 if z<.7 else .043,.06)
    cube(met,(-.18,.08,.24),(.42,.34,.48)); cube(met,(-.12,-.2,.12),(.62,.2,.24))
    r=get('namaqualand_boulder_05',.3,(.25,-.25,0)); paint(r,mat('coal',col=(.012,.012,.014),rough=.35))
def solar():
    gl=mat('gl',col=(.012,.035,.15),rough=.12,metal=.35); fr=mat('fr',col=(.78,.8,.83),metal=.9,rough=.3)
    for y in (-.3,.06,.42):
        for x in (-.36,0,.36):
            cube(fr,(x,y,.2),(.35,.3,.012),rot=(.6,0,0)); 
            for i in range(4):
                for j in range(3): 
                    u,w=(i-1.5)*.082,(j-1)*.092; cube(gl,(x+u,y+w*math.cos(.6)-.009*math.sin(.6),.2+w*math.sin(.6)+.009*math.cos(.6)),(.077,.087,.006),rot=(.6,0,0),bev=0)
            cyl(fr,(x,y,.09),.012,.2,n=10)
def wind():
    w=mat('w',col=(.93,.94,.95),rough=.35); cyl(w,(0,0,.33),.024,.66,.014); cube(w,(0,.03,.67),(.04,.12,.04),bev=.012); ball(w,(0,-.04,.67),.024)
    for k in range(3):
        a=.35+k*2*math.pi/3; v=[];f=[]; n=12
        for i in range(n+1):
            t=i/n; r=.02+.34*t; c=.012+.05*math.sin(min(t*3.2,1)*1.57)*(1-t)**.75; tw=.35*(1-t)
            for s,d in ((-.35*c,0),(.0,.006*(1-t)),(.65*c,0),(0,-.006*(1-t))): x,yb=s*math.cos(tw)-d*math.sin(tw),s*math.sin(tw)+d*math.cos(tw); v.append((x*math.cos(a)-r*math.sin(a),-.045+yb,.67+x*math.sin(a)+r*math.cos(a)))
        for i in range(n):
            for j in range(4): f.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
        mesh(w,v,f,smooth=True)
def beam(m,a,b,t=.012): a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cube_add(size=1); return put(m,(a+b)/2,d.to_track_quat('Z','Y').to_euler(),(t,t,d.length))
def derrick():
    m=mat('m',col=(.62,.10,.05),rough=.45,metal=.3); g=mat('g',col=(.10,.11,.12),metal=.5,rough=.4); y=mat('y',col=(.9,.55,.04),rough=.45) # a pump-jack beside its tower
    H=.86; q=lambda z:.17*(1-z/H)+.028
    Z=[0,.17,.33,.48,.62,.75,H]
    for i,(z,z2) in enumerate(zip(Z,Z[1:])):
        c=[[(-.22+sx*q(k),.12+sy*q(k),k) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))] for k in (z,z2)]
        for j in range(4): beam(m,c[0][j],c[1][j],.018); beam(m,c[1][j],c[1][(j+1)%4],.011); beam(m,c[0][j],c[1][(j+1)%4],.008); beam(m,c[0][(j+1)%4],c[1][j],.008)
    cube(g,(-.22,.12,H+.01),(.09,.09,.03)); 
    for s in (-.05,.05): beam(y,(.2+s,-.12,0),(.2,-.12,.34),.022)
    beam(y,(.0,-.12,.29),(.40,-.12,.41),.036); cyl(y,(.0,-.12,.285),.06,.035,rot=(1.571,0,0)); cyl(g,(.40,-.12,.22),.075,.04,rot=(1.571,0,0)); beam(g,(.40,-.12,.40),(.40,-.12,.22),.014); beam(g,(-.055,-.12,.27),(-.055,-.12,0),.008); cube(mat('c','concrete_wall_008',scale=2),(.05,0,-.012),(.95,.62,.03))
def crane():
    r=mat('r',col=(.78,.13,.03),rough=.4); w=mat('w',col=(.02,.14,.24),rough=.1); con=mat('c','concrete_wall_008',scale=2); cube(con,(.12,.05,.02),(.62,.62,.06)); cube(w,(-.35,.05,.0),(.36,.62,.02))
    for y in (-.12,.16):
        for x in (.0,.26): beam(r,(x,y,.04),(x,y,.56),.028)
        beam(r,(0,y,.3),(.26,y,.3),.022); beam(r,(0,y,.56),(.26,y,.56),.028); beam(r,(0,y,.3),(.26,y,.56),.014); beam(r,(-.44,y*.35,.58),(.38,y*.35,.58),.026); beam(r,(-.40,y*.35,.59),(.06,y*.2,.84),.01)
    for x in (0,.26): beam(r,(x,-.12,.56),(x,.16,.56),.028)
    beam(r,(0,-.03,.58),(.05,.02,.85),.024); beam(r,(.12,.02,.58),(.05,.02,.85),.024); g=mat('g',col=(.05,.05,.05)); beam(g,(-.26,.02,.58),(-.26,.02,.36),.006); cols=[(.02,.13,.5),(.65,.06,.04),(.03,.33,.12),(.85,.42,.03),(.75,.75,.75)]; rs=random.Random(8)
    cube(mat('b',col=cols[0]),(-.26,.02,.33),(.075,.19,.075)); cube(mat('hull',col=(.05,.08,.16)),(-.33,.05,.06),(.2,.6,.12),bev=.03)
    for i in range(3):
        for j in range(2): 
            for k in range(1+(i%2)): cube(mat('k',col=rs.choice(cols)),(-.375+j*.09,-.14+i*.19,.155+k*.075),(.08,.17,.07))
    for i in range(2):
        for k in range(2): cube(mat('k',col=rs.choice(cols)),(.13,-.15+i*.22,.09+k*.075),(.08,.19,.07))
def fishing(): h=.006*np.sin(xx*60+4*noise(N,93)); land(h,mixc((.015,.14,.25),(.05,.33,.45),noise(N,94))); get('small-fishing-boat',.8,(0,0,-.03),yaw=.6)
def tallship(): get('dutch_ship_large_01',1.)
def stupa(): # after Sanchi
    s=mat('s','sandstone_blocks_05',(1.05,.92,.74),scale=2.4); d=mat('d','large_sandstone_blocks_01',(1.,.85,.66),scale=2)
    cyl(s,(0,0,.05),.46,.1); cyl(s,(0,0,.14),.40,.09); lathe(d,[(.345*math.cos(a)**.82,.185+.34*math.sin(a)) for a in np.linspace(0,1.5,22)]+[(0,.525)]); cube(s,(0,0,.555),(.13,.13,.075)); cyl(s,(0,0,.66),.01,.2,n=12)
    for z,r in ((.65,.075),(.695,.055),(.735,.035)): cyl(s,(0,0,z),r,.012)
    for i in range(44): a=i*math.pi/22; 
    for i in range(44):
        a=i*math.pi/22
        if abs(math.sin(a)+1)<.02: continue
        cube(s,(.485*math.cos(a),.485*math.sin(a),.07),(.018,.018,.14),rot=(0,0,a),bev=0)
    for z in (.06,.11): 
        bpy.ops.mesh.primitive_torus_add(major_radius=.485,minor_radius=.009,major_segments=60,minor_segments=6); put(s,(0,0,z))
    for x in (-.07,.07): cube(s,(x,-.56,.16),(.026,.026,.32))
    for z in (.235,.28,.32): cube(s,(0,-.56,z),(.25-(z-.235)*.4,.022,.017))
def pillar():
    s=mat('s','marble_01',(1.0,.80,.58),scale=1.3,rough=.3,bump=.2); cyl(s,(0,0,.03),.17,.06); cyl(s,(0,0,.33),.062,.58,.046); lathe(s,[(.046,.60),(.075,.62),(.088,.66),(.07,.70),(.05,.715)]); cyl(s,(0,0,.745),.088,.055)
    for a in (0,1.571,3.142,4.712): r=load(pc('lion-base')); r.rotation_euler=(0,0,a); fit(r,.25,(0,0,.77)); r.location+=Vector((.035*math.sin(a),-.035*math.cos(a),0)); paint(r,s)
def fort():
    s=mat('s','red_sandstone_wall',(1.1,.82,.7),scale=2); d=mat('d',col=(.05,.028,.015)); 
    for x in (-.29,.29):
        cyl(s,(x,0,.25),.13,.5,.115)
        for i in range(10): a=i*.6283; cube(s,(x+.112*math.cos(a),.112*math.sin(a),.525),(.035,.035,.06),rot=(0,0,a),bev=.004)
        ball(s,(x,0,.58),.075,(1,1,.9)); cyl(s,(x,0,.55),.06,.1); cyl(mat('g',col=(.9,.6,.1),metal=.9,rough=.25),(x,0,.67),.006,.07)
    cube(s,(0,.02,.2),(.5,.15,.4)); 
    for i in range(7): cube(s,(-.21+i*.07,-.04,.425),(.042,.03,.055),bev=.004)
    cube(d,(0,-.052,.12),(.15,.02,.24)); cyl(d,(0,-.052,.24),.075,.02,rot=(1.571,0,0)); cube(mat('f',col=(.95,.35,.02)),(.07,.02,.66),(.14,.004,.085)); cyl(d,(0,.02,.55),.007,.32,n=8)
def ore(n): get(n,1.)
def pile(name,parts):
    rs=random.Random(7)
    for x,y,z,s in ((-.2,0,0,.5),(.2,.05,0,.46),(0,-.2,0,.42),(.02,.2,0,.46),(0,0,.17,.44)): get(name,s,(x,y,z),yaw=rs.random()*6)
def iron(): pile('rock_07',0)
def copper():
    pile('boulder_01',0); m=mat('cu',col=(.85,.30,.12),metal=1,rough=.28); g=mat('mal',col=(.02,.38,.27),rough=.35); rs=random.Random(3)
    for i in range(16):
        a=rs.random()*6.28; q=rs.uniform(.12,.36); r=get('garden-rock-7f5d60',rs.uniform(.08,.15),(q*math.cos(a),q*math.sin(a),.36-q*.6),yaw=a); paint(r,m if i%3 else g)
def crystal():
    r=get('crystal-cluster',1.); 
    for o in kids(r):
        if o.type=='MESH':
            for m in o.data.materials:
                b=m.node_tree.nodes.get('Principled BSDF')
                if b: b.inputs['Roughness'].default_value=.06; b.inputs['Coat Weight'].default_value=1
def coal():
    m=mat('coal','rock_face_03',(.05,.05,.055),rough=.28,scale=3); rs=random.Random(9)
    for x,y,z,s in ((-.2,0,0,.42),(.2,.05,0,.4),(0,-.2,0,.36),(.03,.2,0,.4),(0,0,.16,.42),(-.12,.14,.13,.3),(.36,-.16,0,.18),(-.36,-.14,0,.2)): r=get(rs.choice(['boulder_01','namaqualand_boulder_05']),s,(x,y,z),yaw=rs.random()*6); paint(r,m)
def wheat():
    land(.01*noise(N,95),mixc((.20,.13,.06),(.28,.2,.08),noise(N,96))); rs=random.Random(1)
    for i in range(9): get('wheat-crop',.6+rs.random()*.12,((i%3-1)*.24+rs.uniform(-.03,.03),(i//3-1)*.24,0),yaw=rs.random()*6)
def cane():
    for x,y,s in ((-.16,0,.9),(.18,.05,.82),(0,-.18,.7)): get('sugar-cane-clump',s,(x,y,0),yaw=x*9)
def palms(): 
    get('banana-plant',.62,(.26,-.1,0)); get('palm-tree-a307da',1.,(-.08,.05,0)); get('palm-tree-a307da',.72,(.12,.25,0),yaw=2)
def deer(): get('deer-base',1.,soft=1)
def pin():
    m=mat('p',col=(.85,.06,.05),rough=.2); lathe(m,[(.004,0)]+[(.012+.17*(t**1.35),.5*t) for t in np.linspace(.05,1,14)]+[(.19*math.cos(a)+.0,.535+.2*math.sin(a)+.02) for a in np.linspace(.05,1.55,14)]); ball(mat('w',col=(.95,.95,.95),rough=.3),(0,-.0,.60),.2,(.5,1.03,.5))
def confluence():
    r=noise(N,101); a=.17*np.clip(.05-yy,0,1)/.55*2; l=np.minimum(abs(xx-a),abs(xx+a)); d=np.where(yy<.05,l,abs(xx)); h=.05+.04*r-.05*np.clip((.075-d)*30,0,1); c=mixc(GRASS,(.3,.26,.1),r*1.4-.5); c=mixc(c,(.62,.5,.32),(.085-d)*60); w=np.clip((.062-d)*90,0,1); c=mixc(c,np.where((xx<0)[...,None],(.03,.30,.36),(.10,.16,.30)),w) ; land(h,c)
def soil():
    r=noise(N,111,6); land(.10*np.exp(-(xx**2+yy**2)*9)+.05*r,mixc((.10,.055,.03),(.27,.15,.08),r*1.6-.3)); get('fern-plant',.3,(0,0,.12))
def lamp(): # a brass temple lamp (kuthuvilakku), five wicks lit
    b=mat('b',col=(.85,.50,.13),rough=.24,metal=1.); f=mat('f',col=(1.,.55,.12),emit=5)
    lathe(b,[(.23,0),(.23,.02),(.20,.045),(.13,.06),(.07,.09),(.045,.13),(.06,.155),(.045,.18),(.032,.21),(.032,.33),(.055,.35),(.055,.37),(.032,.39),(.030,.52),(.058,.545),(.058,.565),(.032,.59),(.04,.62),(.10,.645),(.19,.675),(.215,.71),(.20,.71),(.17,.69),(.04,.682),(.03,.70),(.028,.76),(.05,.78),(.028,.80),(.045,.83),(.055,.865),(.035,.90),(.012,.93),(.004,.985)])
    for i in range(5):
        a=i*1.2566; c,q=math.cos(a),math.sin(a); ball(b,(.215*c,.215*q,.70),.032,(1,1,.5)); ball(f,(.235*c,.235*q,.752),.018,(1,1,2.3))
def frame():
    r=get('fancy_picture_frame_01',1.)
def shield(): # a round dhal with brass bosses, over two crossed talwars
    l=mat('l',col=(.13,.035,.02),rough=.35); b=mat('b',col=(.85,.52,.15),rough=.25,metal=1.); t=mat('t',col=(.80,.82,.85),rough=.2,metal=1.)
    tilt=(1.35,0,0); M=Matrix.Rotation(1.35,3,'X'); C=Vector((0,0,.48))
    def on(x,y,z): return tuple(C+M@Vector((x,y,z)))
    def dome(m,pts): o=lathe(m,pts); o.rotation_euler=tilt; o.location=C; return o
    dome(l,[(.004,.115)]+[(.33*math.sin(a),.115*math.cos(a)) for a in np.linspace(.08,1.45,16)]+[(.345,.0),(.34,-.02),(.004,-.02)])
    dome(b,[(.325,.012),(.345,.022),(.362,.005),(.345,-.028),(.325,-.022)])
    ball(b,on(0,0,.115),.05,(1,1,1))
    for i in range(4): a=.785+i*1.5708; ball(b,on(.17*math.cos(a),.17*math.sin(a),.10),.032)
    for i in range(24): a=i*.2618; ball(b,on(.285*math.cos(a),.285*math.sin(a),.052),.011)
    for s_ in (-1,1): # blade, curved and pointed; guard, grip and disc pommel
        V=[];F=[]; n=26
        for k in range(n+1):
            u=k/n; x=-.02+.14*u*u; w=.030*(1-max(0,u-.72)/.28*.97); z=-.22+.95*u
            V+=[(x-w,0,z),(x,.007,z),(x+w,0,z),(x,-.007,z)]
            if k: q=4*k; F+=[(q-4+i,q-4+(i+1)%4,q+(i+1)%4,q+i) for i in range(4)]
        F+=[(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)]
        me=bpy.data.meshes.new('blade'); me.from_pydata(V,[],F); me.materials.append(t); o=bpy.data.objects.new('blade',me); bpy.context.scene.collection.objects.link(o)
        parts=[o,cube(b,(-.02,0,-.23),(.17,.03,.022)),cyl(b,(-.02,0,-.30),.016,.13),cyl(b,(-.02,0,-.37),.045,.014),ball(b,(-.02,0,-.39),.014)]
        bpy.context.view_layer.update(); T=Matrix.Translation((0,.10+.03*s_,.46))@Matrix.Rotation(s_*.8,4,'Y')@Matrix.Diagonal((s_,1,1,1))
        for p in parts: p.matrix_world=T@p.matrix_world
def temple(): # a gopuram: storeys that step in, each with a row of small shrines, and a barrel roof with finials
    a=mat('a','sandstone_blocks_05',(1.1,.86,.62),scale=2.2); b=mat('b',col=(.78,.50,.27),rough=.7); c=mat('c',col=(.62,.33,.20),rough=.7); g=mat('g',col=(.95,.62,.15),rough=.22,metal=1.); d=mat('d',col=(.03,.018,.01))
    cube(a,(0,0,.025),(.80,.56,.05)); cube(a,(0,0,.15),(.70,.46,.21)); cube(b,(0,0,.262),(.75,.51,.024))
    for y in (-1,1): cube(d,(0,.232*y,.125),(.13,.012,.16),bev=0); cube(b,(-.085,.24*y,.13),(.03,.03,.18)); cube(b,(.085,.24*y,.13),(.03,.03,.18))
    for x in (-.29,-.21,-.15,.15,.21,.29):
        for y in (-1,1): cube(b,(x,.235*y,.15),(.022,.022,.2))
    z=.274
    for k in range(6):
        w=.62-.062*k; q=.40-.043*k; h=.092-.006*k; cube(a if k%2 else b,(0,0,z+h/2),(w,q,h)); cube(c,(0,0,z+h),(w+.03,q+.03,.012))
        for y in (-1,1): cube(d,(0,(q/2+.003)*y,z+h*.42),(.05,.01,h*.6),bev=0)
        n=7-k//2
        for i in range(n):
            x=(i/(n-1)-.5)*(w-.03)
            for y in (-1,1):
                if abs(x)>.03: cube(c if i%2 else b,(x,(q/2+.008)*y,z+h*.42),(.036,.026,h*.62)); ball(b if i%2 else c,(x,(q/2+.008)*y,z+h*.76),.021)
        for y in (-.3,0,.3):
            for x in (-1,1): cube(c,((w/2+.006)*x,y*q,z+h*.42),(.024,.036,h*.62)); ball(b,((w/2+.006)*x,y*q,z+h*.76),.02)
        z+=h+.006
    cyl(c,(0,0,z+.035),.075,.30,rot=(0,1.5708,0)); 
    for x in (-1,1): cyl(b,(.152*x,0,z+.045),.092,.018,rot=(0,1.5708,0))
    for i in range(5): x=(i-2)*.062; ball(g,(x,0,z+.122),.016); cyl(g,(x,0,z+.155),.007,.05,.001)
def tomb(): # a white marble tomb with an onion dome and four minarets
    m=mat('m','marble_01',(1.15,1.1,1.03),scale=1.2,rough=.35,bump=.1); d=mat('d',col=(.16,.13,.11)); g=mat('g',col=(.95,.62,.15),rough=.22,metal=1.); r=mat('r','red_sandstone_wall',(1.1,.85,.72),scale=2)
    def dome(R,x,y,z): lathe(m,[(R*.86,0),(R*.86,R*.35),(R*.93,R*.42),(R*1.04,R*.75),(R*1.03,R*1.05),(R*.88,R*1.4),(R*.6,R*1.7),(R*.28,R*1.93),(R*.06,R*2.1),(.002,R*2.14)],(x,y,z)); cyl(g,(x,y,z+R*2.3),R*.045,R*.42,.001,n=12)
    cube(r,(0,0,.02),(1.0,1.0,.04)); cube(m,(0,0,.065),(.92,.92,.05))
    b=cube(m,(0,0,.235),(.50,.50,.29),bev=.055)
    for i in range(4):
        a=i*1.5708; c,s_=math.cos(a),math.sin(a); P=lambda x,y:(x*c-y*s_,x*s_+y*c)
        cube(m,(*P(0,-.25),.25),(.19,.03,.34),rot=(0,0,a)); 
        def arch(x,y,w,h,z):
            cube(d,(*P(x,y),z+h*.36),(w,.012,h*.72),rot=(0,0,a),bev=0); o=cyl(d,(*P(x,y),z+h*.70),w/2,.012,rot=(1.5708,0,a)); o.scale=(1,1.25,1)
        arch(0,-.262,.11,.25,.09)
        for x in (-.15,.15): arch(x,-.247,.06,.10,.10); arch(x,-.247,.06,.10,.24)
        dome(.062,*P(.15,-.15),.385); x,y=P(.41,-.41); cyl(m,(x,y,.33),.030,.50,.021)
        for z in (.24,.40,.57): cyl(m,(x,y,z),.036,.012)
        dome(.026,x,y,.575)
    cyl(m,(0,0,.415),.145,.09); dome(.165,0,0,.445)
ALL=dict(temple=temple,tomb=tomb,confluence=confluence,soil=soil,lamp=lamp,frame=frame,shield=shield,peaks=peak,passes=saddle,gorge=gorge,volcano=volcano,ice=glacier,ranges=lambda:peak(1.7,.62),hills=hills,mesa=mesa,plain=plain,dunes=dunes,coast=coast,park=forest,mangrove=mangrove,tiger=tiger,elephant=elephant,deer=deer,reeds=reeds,boat=boat,dam=dam,falls=falls,nuclear=nuclear,thermal=thermal,solar=solar,wind=wind,derrick=derrick,crane=crane,ship=fishing,tallship=tallship,stupa=stupa,pillar=pillar,fort=fort,crystal=crystal,iron=iron,copper=copper,coal=coal,wheat=wheat,cane=cane,palms=palms,pin=pin)
if __name__=='__main__':
    size,smp,yaws=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
    for n in sys.argv[4:]:
        if os.path.exists(f'fin/{n}.json'): continue
        try:
            reset(size,smp); ALL[n](); bpy.context.scene.cycles.seed=1; bpy.context.scene.render.use_persistent_data=True
            spin(n,yaws)
        except Exception as e:
            import traceback; traceback.print_exc(); print('BAD',n,repr(e))
