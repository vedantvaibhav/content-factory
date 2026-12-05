"""Split each set still into layers for the Blender loop.

For every set in blender/sets.json, reads blender/signs/<name>.png (the still with its sign,
seat and warm-skinned character) and its matte of him + his seat (scripts/mattes.py: the macOS
Vision cut-out merged with the SAM seat matte), and writes to blender/layers/<name>/:
  char.png    the character + seat, cut tight on the matte
  up.png      him + seat looking up (from blender/lookup/<name>.png), cut tight: the look-up layer
              and the Blender move's end card
  bg.png      the set with him taken out: real room from the look-up still where it shows the room,
              push-pull fill only where both poses cover it
  bg-off.png  bg with the sign's lit pixels dimmed, for flicker (only when the set has a sign box)

usage: python3 scripts/prep_sets.py [names...]
"""
import json, os, sys

import numpy as np
from PIL import Image, ImageFilter

from mattes import with_seat

ROOT = os.path.join(os.path.dirname(__file__), "..", "blender")
SETS = json.load(open(os.path.join(ROOT, "sets.json")))


def push_pull_fill(img, known):
    """Fill unknown pixels from their surroundings: average down a pyramid of known pixels,
    then paste the coarse levels back up wherever the finer level had nothing."""
    levels = [(img * known[..., None], known.astype(np.float32))]
    while min(levels[-1][1].shape) > 4:
        c, w = levels[-1]
        h2, w2 = c.shape[0] // 2 * 2, c.shape[1] // 2 * 2
        c, w = c[:h2, :w2], w[:h2, :w2]
        c = c.reshape(h2 // 2, 2, w2 // 2, 2, 3).sum((1, 3))
        w = w.reshape(h2 // 2, 2, w2 // 2, 2).sum((1, 3))
        levels.append((c, w))
    col = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)[..., None]
    for c, w in reversed(levels[:-1]):
        size = (c.shape[1], c.shape[0])
        up = np.stack([np.asarray(Image.fromarray(col[..., k].astype(np.float32), "F").resize(size, Image.BICUBIC)) for k in range(3)], -1)
        a = np.clip(w, 0, 1)[..., None]
        col = c / np.maximum(w, 1e-6)[..., None] * a + up * (1 - a)
    return col


def feathered(shape, rects, blur):
    """1 inside these rectangles (x0, y0, x1, y1 px), 0 outside, blurred by `blur` px at the edges."""
    m = np.zeros(shape, np.uint8)
    for x0, y0, x1, y1 in rects:
        m[y0:y1, x0:x1] = 255
    return np.asarray(Image.fromarray(m).filter(ImageFilter.GaussianBlur(blur))).astype(np.float32) / 255


def decolor(still, regions):
    """Take the red out of these regions (x0, y0, x1, y1 px): red-dominant pixels become a dim,
    slightly green neutral that sits in the scene's shadows. Feathered at the region's edges."""
    f = np.asarray(still).astype(np.float32) / 255
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    red = np.clip((r - np.maximum(g, b)) / np.maximum(r, 1e-3) * 2.2, 0, 1)
    w = (red * feathered(r.shape, regions, 24))[..., None]
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b)[..., None]
    neutral = np.clip(lum * 0.3, 0, 1) * np.array([0.78, 1.0, 0.82], np.float32)
    return Image.fromarray((np.clip(f * (1 - w) + neutral * w, 0, 1) * 255).astype(np.uint8))


def clean(still, cfg):
    """The set's fixes: red taken out ("decolor"), whole objects erased ("erase")."""
    if cfg.get("decolor"):
        still = decolor(still, cfg["decolor"])
    if cfg.get("erase"):
        # whole objects to take out (x0, y0, x1, y1 px): filled from the pixels around them
        f = np.asarray(still).astype(np.float32) / 255
        fill = push_pull_fill(f, feathered(f.shape[:2], cfg["erase"], 0) < 0.5)
        soft = feathered(f.shape[:2], cfg["erase"], 6)[..., None]
        still = Image.fromarray((np.clip(f * (1 - soft) + fill * soft, 0, 1) * 255).astype(np.uint8))
    return still


def tight(matte):
    """Alpha just on his edge (1 px wider, softened): no band of room around him on the dark page."""
    return matte.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))


def main(names):
    for name in names:
        cfg = SETS[name]
        still = clean(Image.open(os.path.join(ROOT, "signs", f"{name}.png")).convert("RGB"), cfg)
        matte = with_seat("signs", name, still.size)  # him + his seat (scripts/seat_mattes.py)
        out = os.path.join(ROOT, "layers", name)
        os.makedirs(out, exist_ok=True)

        # character: cut tight, so no room comes with him once the room has gone
        ch = still.copy()
        ch.putalpha(tight(matte))
        ch.save(os.path.join(out, "char.png"))

        # him looking up (if there is a look-up still): the same fixes, cut tight. It is both the
        # look-up layer and the end card of the Blender move, so the two match exactly.
        up_src = os.path.join(ROOT, "lookup", f"{name}.png")
        look, look_far = None, None
        if os.path.exists(up_src) and os.path.exists(os.path.join(ROOT, "lookup", f"{name}-mask.png")):
            look = clean(Image.open(up_src).convert("RGB").resize(still.size), cfg)
            m_up = with_seat("lookup", name, still.size)
            up = look.copy()
            up.putalpha(tight(m_up))
            up.save(os.path.join(out, "up.png"))
            look_far = np.asarray(m_up.filter(ImageFilter.MaxFilter(11))) > 24

        # background: where he sat, real room. The look-up still shows the room wherever he isn't
        # in that pose (the rooms match), so take it from there; only what both poses cover is
        # filled from around (push-pull), sampled well outside him so it carries none of his colours
        far = np.asarray(matte.filter(ImageFilter.MaxFilter(31))) > 24
        hole = np.asarray(matte.filter(ImageFilter.MaxFilter(5))) > 24
        rgb = np.asarray(still).astype(np.float32) / 255
        src, known = rgb, ~far
        if look is not None:
            from_look = far & ~look_far
            src = np.where(from_look[..., None], np.asarray(look).astype(np.float32) / 255, rgb)
            known = known | from_look
        filled = push_pull_fill(src, known)
        filled = np.where(hole[..., None], filled, rgb)
        bg = Image.fromarray((np.clip(filled, 0, 1) * 255).astype(np.uint8))
        bg.save(os.path.join(out, "bg.png"))

        box = cfg.get("sign")
        if box:
            W, H = bg.size
            x0, y0, x1, y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)
            f = np.asarray(bg).astype(np.float32) / 255
            lum = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
            glow = np.clip((lum - 0.18) / 0.5, 0, 1)
            dim = 1 - 0.9 * glow * feathered(lum.shape, [(x0, y0, x1, y1)], 18)
            off = f * dim[..., None]
            Image.fromarray((np.clip(off, 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, "bg-off.png"))
        print("layers", name, "sign" if box else "")


if __name__ == "__main__":
    main(sys.argv[1:] or list(SETS))
