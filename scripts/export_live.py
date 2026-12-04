"""Export the live hero's layers for the web.

Reads blender/layers/<set>/ (from prep_sets.py) plus blender/lookup/<set>.png (him looking up at
the viewer) and its matte, and writes public/hero-live/:
  <set>/{bg,bg-off,char,up}-{2048,1280}.webp
  manifest.json   sets in loop order, which have a sign-off frame, flicker frames, where his hips
                  are (for breathing) and where his eyes are in the look-up still (for the pop)

usage: python3 scripts/export_live.py
"""
import json, os, subprocess

import numpy as np
from PIL import Image, ImageFilter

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


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = {"sets": []}
    for name, cfg in SETS.items():
        lay = os.path.join(BL, "layers", name)
        d = os.path.join(OUT, name)
        os.makedirs(d, exist_ok=True)
        bg = Image.open(os.path.join(lay, "bg.png")).convert("RGB")
        ch = Image.open(os.path.join(lay, "char.png")).convert("RGBA")
        has_off = os.path.exists(os.path.join(lay, "bg-off.png")) and bool(cfg.get("flicker"))
        for s in SIZES:
            save(bg, os.path.join(d, f"bg-{s}.webp"), s)
            save(ch, os.path.join(d, f"char-{s}.webp"), s, alpha=True)
            if has_off:
                save(Image.open(os.path.join(lay, "bg-off.png")).convert("RGB"), os.path.join(d, f"bg-off-{s}.webp"), s)

        # breathing pivot: his hips, 42% up from his feet
        al = np.asarray(ch)[..., 3]
        rows = np.where(al.max(1) > 128)[0]
        head, feet = rows.min() / al.shape[0], rows.max() / al.shape[0]
        # his swiping hand (fingertips at the phone's right edge), measured on gridded crops of
        # every set: it sits at x 1046 px and 74 px below a quarter of the way down his outline
        m_rest = np.asarray(Image.open(os.path.join(BL, "signs", f"{name}-mask.png")).convert("L")) > 128
        ry = np.where(m_rest.max(1))[0]
        y_ref = int(ry.min() + 0.25 * (ry.max() - ry.min())) // 20 * 20
        thumb = [round(1046 / m_rest.shape[1], 4), round((y_ref + 74) / m_rest.shape[0], 4)]
        entry = {
            "thumb": thumb,
            "name": name,
            "off": has_off,
            "flicker": cfg.get("flicker", []),
            "hip": round(feet - 0.42 * (feet - head), 4),
            "head": round(head, 4),
        }

        up_src = os.path.join(BL, "lookup", f"{name}.png")
        up_mask = os.path.join(BL, "lookup", f"{name}-mask.png")
        if os.path.exists(up_src) and os.path.exists(up_mask):
            up = Image.open(up_src).convert("RGB")
            # cover both poses: the backgrounds match, so painting the look-up frame over where
            # he sat a moment ago hides the old pose with real set pixels, no ghost
            m_up = Image.open(up_mask).convert("L").resize(up.size)
            m_rest = Image.open(os.path.join(BL, "signs", f"{name}-mask.png")).convert("L").resize(up.size)
            m = Image.fromarray(np.maximum(np.asarray(m_up), np.asarray(m_rest)))
            m = m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(3))
            up.putalpha(m)
            up_char = Image.open(up_src).convert("RGB")
            up_char.putalpha(m_up)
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
    main()
