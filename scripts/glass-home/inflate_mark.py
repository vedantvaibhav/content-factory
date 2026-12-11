"""Puff the ShopOS mark up like blown glass: the same outline, but every edge
rounded into a soft tube and every point a rounded tip (the look of an
inflated glass lightning bolt).

    blender -b --factory-startup -P scripts/glass-home/inflate_mark.py -- IN.glb OUT.glb [PREVIEW_DIR]

Each part (star, beam) is made thinner front to back and turned into a
signed-distance grid. It is shrunk and grown by RADIUS (an "opening": every
outside edge comes back as a quarter-round of that radius), then grown and
shrunk by FILLET (a "closing": every inside corner, in the outline and where
the rounded arms run into each other, fills to a soft curve). In that order:
growing last would leave the inside corners sharp again, and FILLET < RADIUS
keeps the outside edges round through the closing.
meshed, lightly relaxed and decimated to a web-friendly size. Names and
placement are kept; the mark stays centred in depth, DEPTH deep.
"""
import sys

import bmesh
import bpy

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = argv[0], argv[1]
PREVIEW = argv[2] if len(argv) > 2 else None

DEPTH_SCALE = 0.45  # 0.3 deep → about 0.135: the arms come out nearly round tubes
# soften_outline.py rounds the loader's outline with RADIUS and FILLET too: change them together.
VOXEL = 0.0024
# Nearly half the depth: the edges come out as soft, pillowy tubes with no flat
# land at the rim for a metal reflection to snap across.
RADIUS = 0.046
# The inside corners (where arms meet) filled to a soft curve of this radius first.
FILLET = 0.03
FACES = 12000
RELAX = 12

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
parts = [o for o in bpy.context.scene.objects if o.type == "MESH"]


def puff_tree() -> bpy.types.NodeTree:
    tree = bpy.data.node_groups.new("puff", "GeometryNodeTree")
    tree.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    tree.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    n = tree.nodes
    gi = n.new("NodeGroupInput")
    go = n.new("NodeGroupOutput")
    sdf = n.new("GeometryNodeMeshToSDFGrid")
    fill = n.new("GeometryNodeSDFGridOffset")
    unfill = n.new("GeometryNodeSDFGridOffset")
    shrink = n.new("GeometryNodeSDFGridOffset")
    grow = n.new("GeometryNodeSDFGridOffset")
    fill.inputs["Distance"].default_value = FILLET
    unfill.inputs["Distance"].default_value = -FILLET
    mesh = n.new("GeometryNodeGridToMesh")
    mesh.inputs["Threshold"].default_value = 0.0
    sdf.inputs["Voxel Size"].default_value = VOXEL
    sdf.inputs["Band Width"].default_value = int((RADIUS + FILLET) / VOXEL) + 8
    # SDF offset: positive distance moves the surface outwards.
    shrink.inputs["Distance"].default_value = -RADIUS
    grow.inputs["Distance"].default_value = RADIUS
    link = tree.links.new
    link(gi.outputs[0], sdf.inputs["Mesh"])
    link(sdf.outputs[0], shrink.inputs[0])
    link(shrink.outputs[0], grow.inputs[0])
    link(grow.outputs[0], fill.inputs[0])
    link(fill.outputs[0], unfill.inputs[0])
    link(unfill.outputs[0], mesh.inputs[0])
    link(mesh.outputs[0], go.inputs[0])
    return tree


tree = puff_tree()
for o in parts:
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    for m in list(o.modifiers):
        o.modifiers.remove(m)
    # The file splits vertices at its seams: weld them, so the part is
    # watertight and its inside is known.
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    # Thinner front to back (Blender's y is the glTF's depth), about its middle.
    for v in bm.verts:
        v.co.y *= DEPTH_SCALE
    bm.to_mesh(o.data)
    bm.free()
    gn = o.modifiers.new("puff", "NODES")
    gn.node_group = tree
    bpy.ops.object.modifier_apply(modifier=gn.name)
    # Even out the voxel steps.
    sm = o.modifiers.new("relax", "LAPLACIANSMOOTH")
    sm.iterations = RELAX
    sm.lambda_factor = 0.6
    sm.use_volume_preserve = True
    bpy.ops.object.modifier_apply(modifier=sm.name)
    dec = o.modifiers.new("lighter", "DECIMATE")
    dec.ratio = min(1.0, FACES / max(1, len(o.data.polygons)))
    bpy.ops.object.modifier_apply(modifier=dec.name)
    bpy.ops.object.shade_smooth()
    o.select_set(False)
    ys = [v.co.y for v in o.data.vertices]
    print("PART", o.name, len(o.data.polygons), "depth", round(min(ys), 3), round(max(ys), 3))

for o in parts:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", use_selection=True, export_materials="NONE", export_yup=True
)

if PREVIEW:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "MATCAP"
    scene.render.resolution_x = scene.render.resolution_y = 700
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 1.15
    for name, loc, rot in [
        ("front", (0, -3, -0.07), (1.5708, 0, 0)),
        ("angle", (2.2, -2.2, 0.4), (1.45, 0, 0.785)),
    ]:
        cam.location = loc
        cam.rotation_euler = rot
        scene.render.filepath = f"{PREVIEW}/{name}.png"
        bpy.ops.render.render(write_still=True)
