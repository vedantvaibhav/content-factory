"""Export the live hero's layers for the web.

Reads blender/layers/<set>/ (from prep_sets.py: bg, bg-off, char, up) and the Blender look-up move
(blender/lookup-anim/<set>/, scripts/build_lookup_anim.py), and writes public/hero-live/:
  <set>/{bg,bg-off,char,up,anim}-{2048,1280}.webp
  <set>/poster.jpg   the first frame (room + him), for first paint and the fallback
  manifest.json      per set: sign-off frame, breathing pivot, thumb, face, look-up eyes, move box

Sets in blender/sets.json can carry "face": his eyes [cx, cy, rx, ry, lid slope] and brows
[cx, cy, r] in px of the 2048 x 1152 still, for blinks, glances and brow raises.

usage: python3 scripts/export_live.py [sets...]   (default: the sets marked "live" in sets.json;
the manifest lists only the sets exported, and the site shows the first)
"""
import json, os, subprocess, sys

import numpy as np
from PIL import Image

from mattes import REF_H, REF_W, person

ROOT = os.path.join(os.path.dirname(__file__), "..")
BL = os.path.join(ROOT, "blender")
OUT = os.path.join(ROOT, "public", "hero-live")
SETS = json.load(open(os.path.join(BL, "sets.json")))
SIZES = (2048, 1280)


def save(img, path, size, alpha=False):
    w = size
    h = round(size * img.height / img.width)
    im = img.resize((w, h), Image.LANCZOS)
    kw = dict(quality=84, method=6)
    if alpha:
        kw.update(alpha_quality=90, exact=False)
    im.save(path, "WEBP", **kw)


def eyes_of(rgba):
    """Find his two eyes in the look-up still. The sclera is the brightest, most neutral patch on
    his face; take the best-matched pair of such blobs in the top fifth of him, then move each to
    the dark pupil just below it (the eye centre, since he looks at the camera). Returns
    ([[x, y], [x, y]] in 0..1, left first, radius in picture-height units) or None."""
    from scipy import ndimage

    a = np.asarray(rgba).astype(np.float32) / 255
    H, W = a.shape[:2]
    m = a[..., 3] > 0.5
    ys, xs = np.where(m)
    top, bot = ys.min(), ys.max()
    hh = int(0.2 * (bot - top))
    row = ys < top + hh
    x0, x1 = xs[row].min(), xs[row].max()
    y0, y1 = top, top + hh
    crop, mk = a[y0:y1, x0:x1, :3], m[y0:y1, x0:x1]
    mn, mx = crop.min(-1), crop.max(-1)
    score = mn - 0.8 * (mx - mn)
    score[~mk] = -1
    blob = score >= np.quantile(score[mk], 0.985)
    lab, k = ndimage.label(blob)
    if k < 2:
        return None
    sizes = ndimage.sum(blob, lab, range(1, k + 1))
    cents = ndimage.center_of_mass(blob, lab, range(1, k + 1))
    cands = [(sizes[i], cents[i]) for i in np.argsort(sizes)[::-1][:6]]
    best = None
    for i in range(len(cands)):
        for j in range(i + 1, len(cands)):
            (sa, (ya, xa)), (sb, (yb, xb)) = cands[i], cands[j]
            dx, dy = abs(xa - xb), abs(ya - yb)
            if dx < 0.08 * crop.shape[1] or dx > 0.6 * crop.shape[1] or dy > 0.25 * dx:
                continue
            sc = min(sa, sb) / max(sa, sb) * (sa + sb)
            if not best or sc > best[0]:
                best = (sc, (ya, xa), (yb, xb))
    if not best:
        return None
    (ya, xa), (yb, xb) = best[1], best[2]
    dist = abs(xa - xb)
    lum = crop @ np.array([0.2126, 0.7152, 0.0722], np.float32) if False else 0.2126 * crop[..., 0] + 0.7152 * crop[..., 1] + 0.0722 * crop[..., 2]
    pts = []
    for (cy, cx) in ((ya, xa), (yb, xb)):
        # window centred a little below the highlight; the pupil is its darkest blob
        r = 0.42 * dist
        wy0, wy1 = int(max(0, cy - 0.1 * dist)), int(min(crop.shape[0], cy + 0.7 * dist))
        wx0, wx1 = int(max(0, cx - r)), int(min(crop.shape[1], cx + r))
        win = lum[wy0:wy1, wx0:wx1]
        dark = win <= np.quantile(win, 0.06)
        dl, dk = ndimage.label(dark)
        if dk:
            big = 1 + int(np.argmax(ndimage.sum(dark, dl, range(1, dk + 1))))
            py, px = ndimage.center_of_mass(dark, dl, big)
            cy, cx = wy0 + py, wx0 + px
        pts.append([(x0 + cx) / W, (y0 + cy) / H])
    pts.sort()
    return pts, max(0.012, (pts[1][0] - pts[0][0]) * W / H * 0.48)


def vision_eyes(path):
    """Eye centres from the macOS Vision face landmarks (works once he faces the camera)."""
    tool = os.path.join(ROOT, "scripts", "tools", "bin", "eyes")
    if not os.path.exists(tool):
        return None
    try:
        d = json.loads(subprocess.run([tool, path], capture_output=True, text=True, timeout=60).stdout.strip() or "{}")
    except Exception:
        return None
    if not d.get("l") or not d.get("r"):
        return None
    l, r = sorted([d["l"], d["r"]])
    return [l, r], max(0.012, (r[0] - l[0]) * 16 / 9 * 0.48)  # radius in picture-height units


def main(names):
    os.makedirs(OUT, exist_ok=True)
    manifest = {"sets": []}
    for name in names:
        cfg = SETS[name]
        lay = os.path.join(BL, "layers", name)
        d = os.path.join(OUT, name)
        os.makedirs(d, exist_ok=True)
        bg = Image.open(os.path.join(lay, "bg.png")).convert("RGB")
        ch = Image.open(os.path.join(lay, "char.png")).convert("RGBA")
        has_off = bool(cfg.get("sign")) and os.path.exists(os.path.join(lay, "bg-off.png"))
        for s in SIZES:
            save(bg, os.path.join(d, f"bg-{s}.webp"), s)
            save(ch, os.path.join(d, f"char-{s}.webp"), s, alpha=True)
            if has_off:
                save(Image.open(os.path.join(lay, "bg-off.png")).convert("RGB"), os.path.join(d, f"bg-off-{s}.webp"), s)

        # his outline (his own matte, not the seat): rows from the top of his head to his feet
        al = np.asarray(person("signs", name, (REF_W, REF_H)))
        rows = np.where(al.max(1) > 128)[0]
        top, bottom = int(rows.min()), int(rows.max())
        head, feet = top / REF_H, bottom / REF_H
        # his swiping hand (fingertips at the phone's right edge), measured on gridded crops of
        # every set: it sits at x 1046 px and 74 px below a quarter of the way down his outline
        y_ref = int(top + 0.25 * (bottom - top)) // 20 * 20
        entry = {
            "thumb": [round(1046 / REF_W, 4), round((y_ref + 74) / REF_H, 4)],
            "name": name,
            "off": has_off,
            "hip": round(feet - 0.42 * (feet - head), 4),  # breathing pivot: 42% up from his feet
            "head": round(head, 4),
        }
        face = cfg.get("face")
        if face:
            W0, H0 = REF_W, REF_H
            entry["face"] = {
                "eyes": [[round(cx / W0, 5), round(cy / H0, 5), round(rx / W0, 5), round(ry / H0, 5), k * W0 / H0] for cx, cy, rx, ry, k in face["eyes"]],
                "brows": [[round(cx / W0, 5), round(cy / H0, 5), round(r / H0, 5)] for cx, cy, r in face["brows"]],
            }
        poster = bg.convert("RGBA")
        poster.alpha_composite(ch.resize(poster.size))
        poster.convert("RGB").resize((1920, 1080), Image.LANCZOS).save(os.path.join(d, "poster.jpg"), quality=86)

        up_src = os.path.join(BL, "lookup", f"{name}.png")
        if os.path.exists(os.path.join(lay, "up.png")):
            # him + seat looking up, cut tight, with the set's fixes: layers/up.png from prep_sets.py,
            # which is also the Blender move's end card, so the move hands over without a jump
            up = Image.open(os.path.join(lay, "up.png")).convert("RGBA")
            up_char = Image.open(up_src).convert("RGB")
            up_char.putalpha(person("lookup", name, up.size))  # eyes are found on him alone
            for s in SIZES:
                save(up, os.path.join(d, f"up-{s}.webp"), s, alpha=True)
            e = eyes_of(up_char) or vision_eyes(up_src)
            entry["up"] = True
            if e:
                entry["eyes"] = [[round(v, 4) for v in p] for p in e[0]]
                entry["eyeR"] = round(e[1], 4)
        # the Blender look-up move (scripts/build_lookup_anim.py): 16 frames on a 4x4 sheet
        anim_dir = os.path.join(BL, "lookup-anim", name)
        flow = os.path.join(BL, "flow", f"{name}.npz")
        if os.path.isdir(anim_dir) and os.path.exists(flow):
            frames = sorted(f for f in os.listdir(anim_dir) if f.endswith(".png") and f[:4].isdigit())
            first = Image.open(os.path.join(anim_dir, frames[0]))
            fw, fh = first.size
            cols, rows = 4, (len(frames) + 3) // 4
            sheet = Image.new("RGBA", (fw * cols, fh * rows), (0, 0, 0, 0))
            for i, f in enumerate(frames):
                sheet.paste(Image.open(os.path.join(anim_dir, f)).convert("RGBA"), ((i % cols) * fw, (i // cols) * fh))
            for s_, k in ((2048, 1.0), (1280, 1280 / 2048)):
                im = sheet if k == 1 else sheet.resize((round(sheet.width * k), round(sheet.height * k)), Image.LANCZOS)
                im.save(os.path.join(d, f"anim-{s_}.webp"), "WEBP", quality=82, alpha_quality=90, method=6)
            bx0, by0 = [int(v) for v in np.load(flow)["box"][:2]]
            W0, H0 = bg.size
            entry["anim"] = {"box": [round(bx0 / W0, 5), round(by0 / H0, 5), round(fw / W0, 5), round(fh / H0, 5)],
                             "cols": cols, "rows": rows, "n": len(frames)}
        manifest["sets"].append(entry)
        print(name, entry)
    json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1:] or [n for n, c in SETS.items() if c.get("live")] or list(SETS))
