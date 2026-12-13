# Blender (background, --disable-autoexec): import an .fbx/.obj, or use the opened .blend, and export each visible
# mesh object (modifiers applied, triangulated) as an OBJ for the Studio mesh test. Writes <out>/info.json.
# blender -b --factory-startup --python blender-mesh-export.py -- <in.fbx|in.obj> <outdir>
# blender -b --disable-autoexec <file.blend> --python blender-mesh-export.py -- - <outdir>
import bpy, sys, os, json

argv = sys.argv[sys.argv.index("--") + 1:]
src, out = argv[0], argv[1]
os.makedirs(out, exist_ok=True)

if src != "-":
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    if src.lower().endswith(".fbx"):
        bpy.ops.import_scene.fbx(filepath=src)
    else:
        bpy.ops.wm.obj_import(filepath=src)

scene = bpy.context.scene
info = {
    "file": bpy.data.filepath or src,
    "objects": len(bpy.data.objects),
    "meshes": [],
    "actions": [{"name": a.name, "frames": list(a.frame_range)} for a in bpy.data.actions],
    "frame_range": [scene.frame_start, scene.frame_end],
    "fps": scene.render.fps,
    "materials": sorted({m.name for m in bpy.data.materials}),
    "images": sorted({i.name for i in bpy.data.images}),
}
deps = bpy.context.evaluated_depsgraph_get()
meshes = [o for o in scene.objects if o.type == "MESH" and not o.hide_render]
meshes.sort(key=lambda o: -len(o.data.polygons))
for o in meshes[:12]:
    ev = o.evaluated_get(deps)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    mw = o.matrix_world
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in o.name)[:40]
    path = os.path.join(out, safe + ".obj")
    uv = me.uv_layers.active.data if me.uv_layers.active else None
    with open(path, "w") as f:
        for v in me.vertices:
            p = mw @ v.co
            f.write("v %.5f %.5f %.5f\n" % (p.x, p.z, -p.y))  # Blender Z-up -> Roblox Y-up
        n = 0
        for t in me.loop_triangles:
            idx = []
            for li in t.loops:
                if uv:
                    u = uv[li].uv
                    f.write("vt %.5f %.5f\n" % (u.x, u.y))
                    n += 1
                    idx.append("%d/%d" % (me.loops[li].vertex_index + 1, n))
                else:
                    idx.append("%d" % (me.loops[li].vertex_index + 1))
            f.write("f %s\n" % " ".join(idx))
    dims = o.dimensions
    info["meshes"].append({"name": o.name, "tris": len(me.loop_triangles), "verts": len(me.vertices),
                           "size": [round(dims.x, 3), round(dims.z, 3), round(dims.y, 3)], "obj": os.path.basename(path),
                           "materials": [s.material.name for s in o.material_slots if s.material]})
    ev.to_mesh_clear()
with open(os.path.join(out, "info.json"), "w") as f:
    json.dump(info, f, indent=1)
print("EXPORTED", len(info["meshes"]))
