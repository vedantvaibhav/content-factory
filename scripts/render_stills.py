# Run: Blender -b hero-loop.blend -P render_stills.py
# Swaps the low-res animated sources for the 2048px stills and renders one held frame per set.
import bpy, os, re

BL = os.path.dirname(bpy.data.filepath)
OUT = os.path.join(BL, "stills")
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene

cache = {}
def load(path):
    if path not in cache:
        cache[path] = bpy.data.images.load(path, check_existing=True)
    return cache[path]

swapped = 0
for mat in bpy.data.materials:
    if not mat.use_nodes:
        continue
    for n in mat.node_tree.nodes:
        if n.type != "TEX_IMAGE" or not n.image:
            continue
        fp = bpy.path.abspath(n.image.filepath)
        m = re.search(r"plates-anim[/\\](\d\d-[a-z]+)", fp)
        c = re.search(r"char[/\\](rust|track|oatmeal|vest)[/\\]", fp)
        if m:
            n.image = load(os.path.join(BL, m.group(1) + ".png"))
            swapped += 1
        elif c:
            n.image = load(os.path.join(BL, "hires", f"char-{c.group(1)}.png"))
            swapped += 1
print("swapped", swapped)

# Steady lights (no flicker dip on the still)
for ob in bpy.data.objects:
    if ob.type == "LIGHT" and ob.name.startswith("Light_"):
        ad = ob.data.animation_data
        if ad and ad.action:
            for fc in getattr(ad.action, "fcurves", []):
                fc.mute = True
            ad.action = None
        ob.data.energy = 650

conv = bpy.data.objects["Conveyor"]
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = 100
try:
    sc.eevee.taa_render_samples = 64
except Exception:
    pass
sc.render.image_settings.file_format = "PNG"

names = ["01-alley","02-neonshop","03-dustyroom","04-plantshop","05-laundromat","06-records","07-tree",
         "08-busstop","09-greenhouse","10-cafe","11-tvroom","12-rooftop","13-office","14-rowhouses","15-snow"]
for k, name in enumerate(names):
    # find the frames where the conveyor rests on set k, render the middle one
    rest = []
    for f in range(96 * k + 1, 96 * k + 97):
        sc.frame_set(f)
        if abs(conv.location.x - (-10.8 * k)) < 1e-3:
            rest.append(f)
    f = rest[len(rest) // 2] if rest else 96 * k + 40
    sc.frame_set(f)
    sc.render.filepath = os.path.join(OUT, f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name, "frame", f, "rest frames", len(rest))
