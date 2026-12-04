"""Split each set still into layers for the Blender loop.

For every set in blender/sets.json, reads blender/signs/<name>.png (the still with its sign,
seat and warm-skinned character) and blender/signs/<name>-mask.png (subject matte from the
macOS Vision cut-out), and writes to blender/layers/<name>/:
  char.png    the character + seat, alpha from the matte
  bg.png      the set with the character filled in (push-pull inpaint), for parallax
  bg-off.png  bg with the sign's lit pixels dimmed, for flicker (only when the set has a sign box)

usage: python3 scripts/prep_sets.py [names...]
"""
import json, os, sys

import numpy as np
from PIL import Image, ImageFilter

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


def main(names):
    for name in names:
        cfg = SETS[name]
        src = os.path.join(ROOT, "signs", f"{name}.png")
        still = Image.open(src).convert("RGB")
        matte = Image.open(os.path.join(ROOT, "signs", f"{name}-mask.png")).convert("L").resize(still.size)
        out = os.path.join(ROOT, "layers", name)
        os.makedirs(out, exist_ok=True)

        # character: a few px wider than the matte, carrying the real set pixels around him, so
        # his card always covers the filled hole in the background (no halo band)
        a = matte.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
        ch = still.copy()
        ch.putalpha(a)
        ch.save(os.path.join(out, "char.png"))

        # background: sample the fill from well outside him (so it carries no halo of his
        # colours), but paste it only just past his edge, so the set around him stays real
        far = np.asarray(matte.filter(ImageFilter.MaxFilter(31))) > 24
        hole = np.asarray(matte.filter(ImageFilter.MaxFilter(3))) > 24
        rgb = np.asarray(still).astype(np.float32) / 255
        filled = push_pull_fill(rgb, ~far)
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
            m = np.zeros(lum.shape, np.float32)
            m[y0:y1, x0:x1] = 1
            m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))) / 255
            dim = 1 - 0.9 * glow * m
            off = f * dim[..., None]
            Image.fromarray((np.clip(off, 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, "bg-off.png"))
        print("layers", name, "sign" if box else "")


if __name__ == "__main__":
    main(sys.argv[1:] or list(SETS))
