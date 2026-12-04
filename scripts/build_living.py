"""Render each set as a seamless 4 s "living still" in Blender, from the layers made by
scripts/prep_sets.py: the set on a back plane, him (with his seat) on a card in front, a slow
camera drift for parallax, breathing on his upper body, and the sign flickering off and on.

Every motion repeats exactly every 96 frames, so the clip loops cleanly and drops straight
into scripts/stitch_hero.py like the Seedance clips did.

usage: Blender -b --factory-startup -P scripts/build_living.py -- [--frames 1,48] [names...]
writes blender/living/<name>/####.png
"""
import json, math, os, sys

import bpy
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "blender"))
SETS = json.load(open(os.path.join(ROOT, "sets.json")))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
frames = None
if "--frames" in argv:
    i = argv.index("--frames")
    frames = [int(f) for f in argv[i + 1].split(",")]
    del argv[i:i + 2]
names = argv or list(SETS)

LOOP = 96
W, H = 2048, 1152
LENS, SENSOR = 50.0, 36.0
D_BG, D_CH = 10.0, 9.0          # camera-to-plane distances: the gap is the parallax
OVERSCAN = 1.05                 # so the drift never shows a plane edge
DRIFT_X, DRIFT_Z, DOLLY = 0.12, 0.04, 0.25
BREATH = 0.0055                 # head rises this fraction of his height at the top of a breath


def plane(name, d, img_path, alpha, rows=1):
    """A camera-facing plane d units away that fills the frame (times OVERSCAN)."""
    fw = d * SENSOR / LENS * OVERSCAN
    fh = fw * H / W
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=2, y_subdivisions=rows, size=1)
    ob = bpy.context.object
    ob.name = name
    ob.scale = (fw, fh, 1)
    ob.rotation_euler = (math.pi / 2, 0, 0)
    ob.location = (0, d, 0)
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(img_path)
    tex.extension = "EXTEND"
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    if alpha:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])
        mat.surface_render_method = "BLENDED"
    else:
        nt.links.new(em.outputs[0], out.inputs["Surface"])
    ob.data.materials.append(mat)
    return ob, mat, tex, em, fw, fh


def key_constant(socket, frame_vals):
    for f, v in frame_vals:
        socket.default_value = v
        socket.keyframe_insert("default_value", frame=f)
    act = socket.id_data.animation_data.action
    for fc in getattr(act, "fcurves", []):
        for k in fc.keyframe_points:
            k.interpolation = "CONSTANT"


def flicker_keys(off_pairs, on, off):
    keys = [(1, on)]
    for a, b in zip(off_pairs[::2], off_pairs[1::2]):
        keys += [(a, off), (b, on)]
    return keys


def build(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.resolution_percentage = 100
    sc.render.fps = 24
    sc.frame_start, sc.frame_end = 1, LOOP
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.film_transparent = False
    sc.world = bpy.data.worlds.new("w")
    try:
        sc.eevee.taa_render_samples = 8
    except Exception:
        pass
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"

    lay = os.path.join(ROOT, "layers", name)
    cfg = SETS[name]

    # camera: a slow loop of drift and dolly, one full cycle per LOOP frames
    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens, cam_data.sensor_width = LENS, SENSOR
    cam = bpy.data.objects.new("cam", cam_data)
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.rotation_euler = (math.pi / 2, 0, 0)
    for axis, amp, phase in ((0, DRIFT_X, 0.0), (2, DRIFT_Z, 0.25), (1, DOLLY, 0.5)):
        fc = cam.driver_add("location", axis)
        fc.driver.expression = f"{amp}*sin(2*pi*(frame-1)/{LOOP}+2*pi*{phase})"
        if axis == 1:
            fc.driver.expression = f"{amp}*(0.5-0.5*cos(2*pi*(frame-1)/{LOOP}))"

    # back plane: the set, swapping to its sign-off frame during a flicker
    bg, bmat, btex, bem, _, _ = plane("bg", D_BG, os.path.join(lay, "bg.png"), alpha=False)
    if cfg.get("sign") and cfg.get("flicker"):
        nt = bmat.node_tree
        off = nt.nodes.new("ShaderNodeTexImage")
        off.image = bpy.data.images.load(os.path.join(lay, "bg-off.png"))
        off.extension = "EXTEND"
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        nt.links.new(btex.outputs["Color"], mix.inputs[6])
        nt.links.new(off.outputs["Color"], mix.inputs[7])
        nt.links.new(mix.outputs[2], bem.inputs["Color"])
        key_constant(mix.inputs[0], flicker_keys(cfg["flicker"], 0.0, 1.0))

    # front card: him and his seat, with a breathing shape key on the upper body
    ch, cmat, ctex, cem, fw, fh = plane("char", D_CH, os.path.join(lay, "char.png"), alpha=True, rows=96)
    px = np.array(ctex.image.pixels[:], np.float32).reshape(H, W, 4)[..., 3]  # Blender rows: bottom up
    rows = np.where(px.max(1) > 0.5)[0]
    y0, y1 = rows.min() / H, rows.max() / H                  # his feet and head, 0..1 from the bottom
    hip = y0 + 0.42 * (y1 - y0)
    ch.shape_key_add(name="rest")
    sk = ch.shape_key_add(name="breathe")
    for v, kv in zip(ch.data.vertices, sk.data):
        t = v.co.z / fh + 0.5                                  # 0 bottom .. 1 top of the card
        lift = max(0.0, (t - hip) / max(1e-6, (y1 - hip)))
        kv.co.z = v.co.z + BREATH * (y1 - y0) * fh * min(lift, 1.0)
    fc = sk.driver_add("value")
    fc.driver.expression = f"0.5-0.5*cos(2*pi*(frame-1)/{LOOP // 2})"

    # the sign's light on him dips with the sign
    if cfg.get("sign") and cfg.get("flicker"):
        key_constant(cem.inputs["Strength"], flicker_keys(cfg["flicker"], 1.0, 0.94))

    out = os.path.join(ROOT, "living", name)
    os.makedirs(out, exist_ok=True)
    sc.render.filepath = os.path.join(out, "")
    return sc, out


for n in names:
    sc, out = build(n)
    if frames:
        for f in frames:
            sc.frame_set(f)
            sc.render.filepath = os.path.join(out, f"test_{f:04d}.png")
            bpy.ops.render.render(write_still=True)
    else:
        bpy.ops.render.render(animation=True)
    print("living", n, "done")
