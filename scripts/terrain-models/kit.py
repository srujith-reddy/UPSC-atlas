import numpy as np
import bpy, math, os, sys
from mathutils import Vector, Matrix
def reset(size=160, samples=20):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    s.render.resolution_x=s.render.resolution_y=size; s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=-.15
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; nt=w.node_tree
    e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load('/tmp/mod/sky.hdr'); b=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground'); b.inputs[1].default_value=.75
    o=nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(e.outputs[0],b.inputs[0]); nt.links.new(b.outputs[0],o.inputs[0])
    l=bpy.data.lights.new('sun','SUN'); l.energy=4.2; l.angle=.03; l.color=(1,.95,.86); ob=bpy.data.objects.new('sun',l); s.collection.objects.link(ob); ob.rotation_euler=Vector((-.75,-.75,1.15)).to_track_quat('Z','Y').to_euler()
def load(p):
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); new=[o for o in bpy.data.objects if o not in old]
    for o in [o for o in new if o.name.startswith('Icosphere') and o.parent is None]: new.remove(o); bpy.data.objects.remove(o)
    r=bpy.data.objects.new('root',None); bpy.context.scene.collection.objects.link(r)
    for o in new:
        if o.parent is None: o.parent=r
    return r
def verts(o):
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=e.to_mesh(); v=np.empty(len(me.vertices)*3,dtype=np.float32); me.vertices.foreach_get('co',v); e.to_mesh_clear()
    v=v.reshape(-1,3); st=max(1,len(v)//20000); v=v[::st]; m=np.array(o.matrix_world); return v@m[:3,:3].T+m[:3,3]
def cloud(objs):
    bpy.context.view_layer.update(); return np.concatenate([verts(o) for o in objs if o.type=='MESH' and not o.hide_render and len(o.data.vertices)])
def box(objs=None):
    v=cloud(objs or bpy.context.scene.objects); return Vector(v.min(0).tolist()),Vector(v.max(0).tolist())
def kids(r): return [o for o in r.children_recursive]
def fit(r,h=1.,at=(0,0,0),by='max'):
    a,b=box(kids(r)); d=b-a; k=h/(max(d) if by=='max' else d.z)
    r.scale=r.scale*k; bpy.context.view_layer.update(); a,b=box(kids(r)); r.location+=Vector(at)-Vector(((a.x+b.x)/2,(a.y+b.y)/2,a.z)); bpy.context.view_layer.update()
def shoot(out,az=-32,el=24,pad=1.04):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; ob=bpy.data.objects.new('c',c); s.collection.objects.link(ob); s.camera=ob
    a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    ob.rotation_euler=d.to_track_quat('Z','Y').to_euler(); bpy.context.view_layer.update(); R=ob.matrix_world.to_3x3().transposed()
    v=cloud(s.objects)@np.array(R).T; lo=v.min(0); hi=v.max(0)
    c.ortho_scale=float(max(hi[0]-lo[0],hi[1]-lo[1])*pad)
    m=ob.matrix_world.to_3x3()@Vector((float(lo[0]+hi[0])/2,float(lo[1]+hi[1])/2,0)); ob.location=m+d*200; c.clip_end=1000
    s.render.filepath=out; bpy.ops.render.render(write_still=True)

def spin(name,yaws,el=26,pad=1.03):
    'one picture for each side, all at one scale, turning about the middle of the model'
    import json
    s=bpy.context.scene; v=cloud(s.objects); a,b=v.min(0),v.max(0); mid=np.array([(a[0]+b[0])/2,(a[1]+b[1])/2,min(a[2],0)]) ; v=v-mid
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.clip_end=1000; ob=bpy.data.objects.new('c',c); s.collection.objects.link(ob); s.camera=ob; e=math.radians(el); Rs=[]
    sun=bpy.data.objects['sun']; q0=sun.matrix_world.copy(); w=0; lo=1e9; hi=-1e9
    for y in range(yaws):
        t=math.radians(-32)+2*math.pi*y/yaws; d=Vector((math.sin(t)*math.cos(e),-math.cos(t)*math.cos(e),math.sin(e))); ob.rotation_euler=d.to_track_quat('Z','Y').to_euler(); bpy.context.view_layer.update(); R=np.array(ob.matrix_world.to_3x3()); p=v@R; w=max(w,abs(p[:,0]).max()); lo=min(lo,p[:,1].min()); hi=max(hi,p[:,1].max()); Rs.append((R,d,ob.rotation_euler.copy(),t))
    size=max(2*w,hi-lo)*pad; c.ortho_scale=float(size)
    for y,(R,d,r,t) in enumerate(Rs):
        ob.rotation_euler=r; ob.location=Vector((mid+R@np.array([0,(lo+hi)/2,0])).tolist())+d*200
        sun.rotation_euler=Vector((math.cos(t)*-.9+math.sin(t)*.55,math.sin(t)*-.9-math.cos(t)*.55,1.15)).to_track_quat('Z','Y').to_euler() # the light always comes from the upper left of the picture
        s.render.filepath=f'/tmp/mod/work/fin/{name}_{y:02d}.png'; bpy.ops.render.render(write_still=True)
    json.dump({'foot':float(((lo+hi)/2)/size+.5-((lo+hi)/2-0)/size-( (lo+hi)/2)/size) if 0 else float((0-(lo+hi)/2)/size+.5),'low':float((lo-(lo+hi)/2)/size+.5)},open(f'/tmp/mod/work/fin/{name}.json','w'))
