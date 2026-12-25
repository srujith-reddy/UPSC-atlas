"""Real trees (polyhaven.com, CC0) as pictures from 8 sides and 2 heights, so that a whole forest is light. Run in Blender:
blender -b --factory-startup -P scripts/geo/trees.py -- <out folder> <name>=<file.gltf>[@number of the tree in the file] ...
<name>-c.png: colour and shape. <name>-n.png: where the leaf looks (red, green, as seen by the camera) and how far out in the crown it is (blue)."""
import bpy, sys, os, math, numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]; S = 256
def shader(m, kind, lo, hi):
    t = m.node_tree; N = t.nodes; L = t.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None); out = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); src = m.get('src')
    if b is None: return
    e = N.new('ShaderNodeEmission'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    if kind == 'c':
        if b.inputs['Base Color'].links: L.new(b.inputs['Base Color'].links[0].from_socket, e.inputs[0])
        else: e.inputs[0].default_value = b.inputs['Base Color'].default_value
    else:
        g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeVectorTransform'); v.vector_type = 'NORMAL'; v.convert_from = 'WORLD'; v.convert_to = 'CAMERA'; L.new(g.outputs['Normal'], v.inputs[0]); s = N.new('ShaderNodeSeparateXYZ'); L.new(v.outputs[0], s.inputs[0])
        def half(o): a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .5; a.inputs[2].default_value = .5; L.new(o, a.inputs[0]); return a.outputs[0]
        d = N.new('ShaderNodeVectorMath'); d.operation = 'SUBTRACT'; L.new(g.outputs['Position'], d.inputs[0]); d.inputs[1].default_value = ((lo + hi) / 2 + Vector((0, 0, (hi - lo).z * -.05))); q = N.new('ShaderNodeVectorMath'); q.operation = 'DIVIDE'; L.new(d.outputs[0], q.inputs[0]); q.inputs[1].default_value = (hi - lo) / 2; ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(q.outputs[0], ln.inputs[0])
        c = N.new('ShaderNodeCombineXYZ'); L.new(half(s.outputs[0]), c.inputs[0]); L.new(half(s.outputs[1]), c.inputs[1]); L.new(ln.outputs['Value'], c.inputs[2]); L.new(c.outputs[0], e.inputs[0])
    al = b.inputs['Alpha']; k = N.new('ShaderNodeMath'); k.operation = 'GREATER_THAN'; k.inputs[1].default_value = .4
    if al.links: L.new(al.links[0].from_socket, k.inputs[0])
    else: k.inputs[0].default_value = 1
    L.new(k.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface'])
for a in A[1:]:
    name, f = a.split('=', 1); f, _, k = f.partition('@'); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=os.path.abspath(f)); ms = sorted([o for o in bpy.data.objects if o.type == 'MESH'], key=lambda o: o.name)
    print('OBJ', name, [(o.name, len(o.data.polygons)) for o in ms][:8], flush=True)
    if k: ms = [ms[int(k)]]
    for o in bpy.data.objects:
        if o.type == 'MESH' and o not in ms: o.hide_render = True
    bpy.context.view_layer.update(); P = np.array([o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]); lo, hi = Vector(P.min(0)), Vector(P.max(0)); c = (lo + hi) / 2; r = float(max(math.hypot(hi.x - lo.x, hi.y - lo.y), hi.z - lo.z)) * .5
    if k == '' and name == 'broad': r = max(hi - lo) * .56
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = 2 * r; cam.clip_end = 1000
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: sc.render.engine = e; break
        except TypeError: pass
    sc.eevee.taa_render_samples = 8; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = S; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; print('SIZE', name, [round(x, 2) for x in hi - lo], 'half', round(r, 2), 'foot', round((lo.z - c.z) / r, 3), flush=True)
    for kind in 'cn':
        sc.view_settings.view_transform = 'Standard' if kind == 'c' else 'Raw'
        for m in {s.material for o in ms for s in o.material_slots if s.material}: shader(m, kind, lo, hi)
        big = np.zeros((2 * S, 8 * S, 4), np.float32)
        for ei, el in enumerate((8, 48)):
            for i in range(8):
                y = i * math.pi / 4; e = math.radians(el); d = Vector((math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e))); co.location = c + d * r * 4; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); p = f'{OUT}/_{name}.png'; sc.render.filepath = p; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; b = np.empty(S * S * 4, np.float32); im.pixels.foreach_get(b); bpy.data.images.remove(im); big[(1 - ei) * S:(2 - ei) * S, i * S:(i + 1) * S] = b.reshape(S, S, 4)
        im = bpy.data.images.new('o', 8 * S, 2 * S, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'STRAIGHT'; im.pixels.foreach_set(big.ravel()); im.filepath_raw = f'{OUT}/{name}-{kind}.png'; im.file_format = 'PNG'; im.save()
    print('DONE', name, flush=True)
