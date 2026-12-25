"""Real scanned models made light for the web. Run in Blender: blender -b --factory-startup -P scripts/geo/model.py -- <out folder> <name=file.glb:faces[:lod faces]> ...
Corals and shells: Smithsonian Open Access (CC0). Rocks and plants: polyhaven.com (CC0).
File: points, corners, places (int16), normals (int16), picture places (uint16), corners (uint16), and how open each point is to the sky (uint8)."""
import bpy, bmesh, sys, os, numpy as np, math
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]
rng = np.random.default_rng(3)
def ao(me, n=40):
    me.calc_loop_triangles(); V = [v.co.copy() for v in me.vertices]; T = [t.vertices[:] for t in me.loop_triangles]; b = BVHTree.FromPolygons(V, T); out = np.zeros(len(V)); D = rng.normal(size=(n, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; D = [Vector(d) for d in D]
    for i, v in enumerate(me.vertices):
        s = h = 0
        for d in D:
            c = d.dot(v.normal)
            if c < 0: d = -d; c = -c
            w = c * (.6 + .4 * d.z); s += c
            if b.ray_cast(v.co + v.normal * .006, d, .9)[0] is None: h += w
        out[i] = h / s if s > 0 else .5
    return out
def save(ob, name, faces, dim, mid):
    me = ob.data.copy(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    n = len(me.polygons)
    if n > faces: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = faces / n; me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    for v in me.vertices: v.co = (v.co - mid) / dim
    me.update(); occ = ao(me); me.calc_loop_triangles(); uv = me.uv_layers.active.data if me.uv_layers.active else None; key = {}; P, N, U, O, I = [], [], [], [], []
    for t in me.loop_triangles:
        for l in t.loops:
            vi = me.loops[l].vertex_index; u = tuple(round(x * 4095) for x in uv[l].uv) if uv else (0, 0); k = (vi, u)
            if k not in key: key[k] = len(P); c = me.vertices[vi].co; m = me.vertices[vi].normal; P.append((c.x, c.z, -c.y)); N.append((m.x, m.z, -m.y)); U.append((uv[l].uv[0] % 1.00001, 1 - uv[l].uv[1] % 1.00001) if uv else (0, 0)); O.append(occ[vi])
            I.append(key[k])
    if len(P) > 65535: print('TOO MANY', name, len(P)); return
    P, N, U = map(np.array, (P, N, U)); b = np.array([len(P), len(I)], np.uint32).tobytes() + np.round(np.clip(P, -1, 1) * 32767).astype(np.int16).tobytes() + np.round(N * 32767).astype(np.int16).tobytes() + np.round(np.clip(U, 0, 1) * 65535).astype(np.uint16).tobytes() + np.array(I, np.uint16).tobytes() + np.round(np.clip(O, 0, 1) * 255).astype(np.uint8).tobytes()
    open(f'{OUT}/{name}.bin', 'wb').write(b); print('MADE', name, len(P), len(I) // 3, P.min(0).round(2), P.max(0).round(2), len(b) // 1024, 'KB', flush=True)
def turn(ob, how):
    # front: the side that looks at us becomes the top; flip: upside down; mount: cut off the black block of the museum, what stood on it is the bottom
    me = ob.data
    if how == 'front': me.transform(Matrix.Rotation(-math.pi / 2, 4, 'X'))
    if how == 'flip': me.transform(Matrix.Rotation(math.pi, 4, 'Y'))
    if how != 'mount': return
    im = next(n.image for n in me.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and any(l.to_socket.name == 'Base Color' for l in n.outputs[0].links)); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[..., :3].max(2); uv = me.uv_layers.active.data; co = np.array([v.co for v in me.vertices]); lum = np.ones(len(co))
    for p in me.polygons:
        for l in p.loop_indices: u = uv[l].uv; lum[me.loops[l].vertex_index] = a[int(u[1] % 1 * (h - 1)), int(u[0] % 1 * (w - 1))]
    k = lum < .16; up = co[~k].mean(0) - co[k].mean(0); up /= np.linalg.norm(up); d = co @ up; cut = np.percentile(d[k], 90); print('MOUNT', k.mean().round(3), up.round(2), ((cut - d.min()) / (d.max() - d.min())).round(2)); b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.nonzero(d < cut)[0]], context='VERTS'); b.to_mesh(me); b.free(); me.transform(Vector(up).rotation_difference(Vector((0, 0, 1))).to_matrix().to_4x4())
def pixels(im, S=1024): im.scale(S, S); a = np.empty(S * S * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(S, S, 4)[::-1, :, :3]
for a in A[1:]:
    name, rest = a.split('=', 1); rest, _, how = rest.partition('@'); file, *f = rest.replace(':', '|').replace('|/', ':/').split('|'); f = [int(x) for x in f]
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.abspath(file)); ms = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active; ob.data.transform(ob.matrix_world); ob.matrix_world.identity(); turn(ob, how); co = np.array([v.co for v in ob.data.vertices]); lo, hi = co.min(0), co.max(0); mid = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2])); dim = float(max(hi - lo)); M = ob.data.materials[0]
    pic = {}
    for n in M.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            def src(s):
                q = [l.from_node for l in s.links]
                while q:
                    x = q.pop()
                    if x.type == 'TEX_IMAGE': return x.image
                    q += [l.from_node for i in x.inputs for l in i.links]
            pic['c'] = src(n.inputs['Base Color']); pic['n'] = src(n.inputs['Normal'])
    for i, c in enumerate(f): save(ob, name + ('' if i == 0 else f'-{i}'), c, dim, mid)
    S = 1024; c = pixels(pic['c'], S) if pic.get('c') else np.full((S, S, 3), .8, np.float32); n = pixels(pic['n'], S) if pic.get('n') else np.full((S, S, 3), .5, np.float32)
    np.savez_compressed(f'{OUT}/{name}.npz', c=(c * 255).astype(np.uint8), n=(n * 255).astype(np.uint8))
