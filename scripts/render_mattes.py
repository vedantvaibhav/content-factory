# Run: Blender -b blender/hero-loop.blend -P scripts/render_mattes.py
# Renders a transparent, character-only frame per set (sets, lamps' backdrops and seam lines
# hidden) so its alpha is an exact matte of where he sits in that set's clip.
import bpy, os, re

BL = os.path.dirname(bpy.data.filepath)
OUT = os.path.join(BL, "mattes")
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene

# hi-res keyed character stills instead of the old 480p loops
cache = {}
for mat in bpy.data.materials:
    if not mat.use_nodes:
        continue
    for n in mat.node_tree.nodes:
        if n.type != "TEX_IMAGE" or not n.image:
            continue
        c = re.search(r"char[/\\](rust|track|oatmeal|vest)[/\\]", bpy.path.abspath(n.image.filepath))
        if c:
            p = os.path.join(BL, "hires", f"char-{c.group(1)}.png")
            cache.setdefault(p, bpy.data.images.load(p, check_existing=True))
            n.image = cache[p]

for ob in bpy.data.objects:
    if ob.name.startswith(("Set", "SeamLine", "CharShadow")):
        ob.hide_render = True

sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
try:
    sc.eevee.taa_render_samples = 8
except Exception:
    pass

conv = bpy.data.objects["Conveyor"]
names = ["01-alley", "02-neonshop", "03-dustyroom", "04-plantshop", "05-laundromat", "06-records", "07-tree",
         "08-busstop", "09-greenhouse", "10-cafe", "11-tvroom", "12-rooftop", "13-office", "14-rowhouses", "15-snow"]
for k, name in enumerate(names):
    rest = [f for f in range(96 * k + 1, 96 * k + 97) if (sc.frame_set(f) or True) and abs(conv.location.x + 10.8 * k) < 1e-3]
    f = rest[len(rest) // 2] if rest else 96 * k + 40
    sc.frame_set(f)
    sc.render.filepath = os.path.join(OUT, f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("matte", name, f)
