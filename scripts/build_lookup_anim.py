"""Render the move from scrolling his phone to looking up at the viewer, per set, in Blender.

Two cards over his part of the picture (the box from scripts/flow_pose.py), each a mesh whose
vertices sit on the flow grid:
  - the scrolling card (blender/layers/<set>/char.png) has a shape key that carries every vertex
    to where that bit of him is in the look-up pose (fwd flow): head lifts, phone drops;
  - the look-up card (blender/layers/<set>/up.png) starts bent into the scrolling shape (bwd flow)
    and relaxes to its own shape, fading in on top halfway through.
Both are driven by one eased "pose" curve, so it reads as one movement, not a dissolve.

usage: Blender -b --factory-startup -P scripts/build_lookup_anim.py -- [sets...]
writes blender/lookup-anim/<set>/####.png (FRAMES frames, transparent, box-sized)
"""
import json, os, sys

import bpy
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "blender"))
SETS = json.load(open(os.path.join(ROOT, "sets.json")))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
names = argv or list(SETS)
FRAMES = 16
W, H = 2048, 1152
PX = 0.01  # world units per pixel


def card(name, img_path, fwd_or_none, base_offset, key_offset, z):
    """Grid mesh on the flow grid. base_offset/key_offset: (gh, gw, 2) px offsets for the basis and
    the 'pose' shape key, added to each vertex's own pixel position."""
    gh, gw = base_offset.shape[:2]
    verts, uvs = [], []
    for i in range(gh):
        for j in range(gw):
            px, py = grid_x[j], grid_y[i]
            verts.append(((px + base_offset[i, j, 0]) * PX, -(py + base_offset[i, j, 1]) * PX, z))
            uvs.append((px / W, 1 - py / H))
    faces = []
    for i in range(gh - 1):
        for j in range(gw - 1):
            a = i * gw + j
            faces.append((a, a + gw, a + gw + 1, a + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices:
            uv.data[li].uv = uvs[me.loops[li].vertex_index]
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.shape_key_add(name="basis")
    k = ob.shape_key_add(name="pose")
    for idx, kv in enumerate(k.data):
        i, j = divmod(idx, gw)
        px, py = grid_x[j], grid_y[i]
        kv.co = ((px + key_offset[i, j, 0]) * PX, -(py + key_offset[i, j, 1]) * PX, z)

    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(img_path)
    tex.extension = "CLIP"
    em = nt.nodes.new("ShaderNodeEmission")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    fade = nt.nodes.new("ShaderNodeMath")
    fade.operation = "MULTIPLY"
    val = nt.nodes.new("ShaderNodeValue")
    val.name = "fade"
    val.outputs[0].default_value = 1.0
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(tex.outputs["Alpha"], fade.inputs[0])
    nt.links.new(val.outputs[0], fade.inputs[1])
    nt.links.new(fade.outputs[0], mix.inputs["Fac"])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    mat.surface_render_method = "BLENDED"
    ob.data.materials.append(mat)
    return ob, k, val


def ease(t):
    return t * t * (3 - 2 * t)


for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    d = np.load(os.path.join(ROOT, "flow", f"{name}.npz"))
    fwd, bwd, step = d["fwd"], d["bwd"], int(d["step"])
    x0, y0, x1, y1 = [int(v) for v in d["box"]]
    gh, gw = fwd.shape[:2]
    grid_y = [y0 + i * step for i in range(gh)]
    grid_x = [x0 + j * step for j in range(gw)]
    bw, bh = grid_x[-1] - x0, grid_y[-1] - y0

    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = bw, bh
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.world = bpy.data.worlds.new("w")
    try:
        sc.eevee.taa_render_samples = 8
    except Exception:
        pass
    sc.frame_start, sc.frame_end = 1, FRAMES

    cam_data = bpy.data.cameras.new("cam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = max(bw, bh) * PX
    cam = bpy.data.objects.new("cam", cam_data)
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.location = ((x0 + bw / 2) * PX, -(y0 + bh / 2) * PX, 10)

    zero = np.zeros_like(fwd)
    lay = os.path.join(ROOT, "layers", name)
    rest, krest, _ = card("rest", os.path.join(lay, "char.png"), fwd, zero, fwd, 0.0)
    up, kup, upfade = card("up", os.path.join(lay, "up.png"), bwd, bwd, zero, 0.01)

    for f in range(1, FRAMES + 1):
        t = ease((f - 1) / (FRAMES - 1))
        krest.value = t
        krest.keyframe_insert("value", frame=f)
        kup.value = t
        kup.keyframe_insert("value", frame=f)
        upfade.outputs[0].default_value = ease(min(1, max(0, (t - 0.42) / 0.2)))  # short swap: the warp does the moving
        upfade.outputs[0].keyframe_insert("default_value", frame=f)

    out = os.path.join(ROOT, "lookup-anim", name)
    os.makedirs(out, exist_ok=True)
    sc.render.filepath = os.path.join(out, "")
    bpy.ops.render.render(animation=True)
    print("lookup-anim", name, bw, bh)
