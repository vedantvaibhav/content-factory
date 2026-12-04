"""Measure how he moves from the scrolling pose to the look-up pose, per set.

Coarse-to-fine block matching between blender/signs/<set>.png (scrolling) and
blender/lookup/<set>.png (looking up), only inside where he is in either picture (the rooms match).
Writes blender/flow/<set>.npz with:
  fwd   (gh, gw, 2)  where each point of the scrolling picture goes in the look-up one (px, full res)
  bwd   (gh, gw, 2)  the reverse
  step  grid spacing in px; box  the region it covers (x0, y0, x1, y1) in px
Blender (scripts/build_lookup_anim.py) turns these into shape keys.

usage: python3 scripts/flow_pose.py [sets...]
"""
import json, os, sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), "..", "blender")
SETS = json.load(open(os.path.join(ROOT, "sets.json")))
STEP = 16  # flow grid spacing in full-res px


def load(name):
    a = Image.open(os.path.join(ROOT, "signs", f"{name}.png")).convert("RGB")
    b = Image.open(os.path.join(ROOT, "lookup", f"{name}.png")).convert("RGB").resize(a.size)
    ma = Image.open(os.path.join(ROOT, "signs", f"{name}-mask.png")).convert("L").resize(a.size)
    mb = Image.open(os.path.join(ROOT, "lookup", f"{name}-mask.png")).convert("L").resize(a.size)
    return a, b, ma, mb


def match(A, B, pts, flow, block, search):
    """For each grid point, find where its block in A sits in B (around the current guess)."""
    H, W = A.shape[:2]
    r = block // 2
    out = flow.copy()
    for i, (y, x) in enumerate(pts):
        if y - r < 0 or x - r < 0 or y + r > H or x + r > W:
            continue
        tpl = A[y - r:y + r, x - r:x + r]
        gy, gx = int(round(y + flow[i, 1])), int(round(x + flow[i, 0]))
        y0, y1 = gy - r - search, gy + r + search
        x0, x1 = gx - r - search, gx + r + search
        if y0 < 0 or x0 < 0 or y1 > H or x1 > W:
            continue
        win = B[y0:y1, x0:x1]
        sw = np.lib.stride_tricks.sliding_window_view(win, (block, block, A.shape[2]))[..., 0, :, :, :]
        d = ((sw - tpl) ** 2).sum((-1, -2, -3))
        dy, dx = np.unravel_index(np.argmin(d), d.shape)
        out[i] = [gx - search + dx - x, gy - search + dy - y]
    return out


def flow_between(A, B, region, box):
    """Dense-ish flow A -> B on a STEP grid over box, coarse to fine, smoothed, zero outside region."""
    x0, y0, x1, y1 = box
    gy, gx = np.mgrid[y0:y1:STEP, x0:x1:STEP]
    pts = np.stack([gy.ravel(), gx.ravel()], 1)
    flow = np.zeros((len(pts), 2), np.float32)
    for scale, block, search in ((4, 16, 28), (2, 20, 10), (1, 24, 6)):
        As = A[::scale, ::scale]
        Bs = B[::scale, ::scale]
        p = pts // scale
        f = match(As, Bs, p, flow / scale, block, search) * scale
        g = f.reshape(gy.shape + (2,))
        # light smoothing: enough to kill stray matches, not so much it erases the phone's move
        g = np.stack([ndimage.median_filter(g[..., k], 3) for k in range(2)], -1)
        g = np.stack([ndimage.gaussian_filter(g[..., k], 0.7) for k in range(2)], -1)
        flow = g.reshape(-1, 2)
    g = flow.reshape(gy.shape + (2,))
    inside = region[gy.clip(0, region.shape[0] - 1), gx.clip(0, region.shape[1] - 1)]
    w = ndimage.gaussian_filter(inside.astype(np.float32), 1.5)
    return g * w[..., None]


def main(names):
    os.makedirs(os.path.join(ROOT, "flow"), exist_ok=True)
    for name in names:
        a, b, ma, mb = load(name)
        A = np.asarray(a).astype(np.float32) / 255
        B = np.asarray(b).astype(np.float32) / 255
        union = np.maximum(np.asarray(ma), np.asarray(mb))
        region = np.asarray(Image.fromarray(union).filter(ImageFilter.MaxFilter(41))) > 24
        ys, xs = np.where(region)
        box = (int(xs.min()) // STEP * STEP, int(ys.min()) // STEP * STEP, int(xs.max()) + STEP, int(ys.max()) + STEP)
        fwd = flow_between(A, B, region, box)
        bwd = flow_between(B, A, region, box)
        np.savez(os.path.join(ROOT, "flow", f"{name}.npz"), fwd=fwd, bwd=bwd, step=STEP, box=np.array(box))
        # the look-up card for Blender: the look-up picture over both outlines (rooms match)
        um = Image.fromarray(union).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5))
        up = b.copy()
        up.putalpha(um)
        up.save(os.path.join(ROOT, "layers", name, "up.png"))
        mag = np.linalg.norm(fwd, axis=-1)
        print(name, "box", box, "grid", fwd.shape[:2], "max move %.0fpx" % mag.max(), "mean %.1f" % mag[mag > 1].mean())


if __name__ == "__main__":
    main(sys.argv[1:] or list(SETS))
