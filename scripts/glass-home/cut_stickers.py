"""
Cuts the studios' stickers out of their green screens, for the story's
"acquires creative agencies" (src/modules/glass-home/lib/story.ts).

The stickers are made in Sloosh (Nano Banana Pro) from each studio's logo:
a contour-cut vinyl sticker, thick white edge, glossy, laid flat on chroma
green (#00B140), since it can't write a transparent picture. Each is asked for
with a different corner peeling (a small curl that stays off the letters), or
none, so they don't all lift in the same place. This keys the green out, trims, and writes each at three
times the size it shows on a 900 px tall screen.

    python3 scripts/glass-home/cut_stickers.py <folder of name.jpg>
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, label, maximum_filter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/images/glass-home/story/stickers'
NAMES = ['herdunherd', 'content-factory', 'crafeed', 'sloosh', '4lunches', 'ktlg', 'jammie']
# Every sticker about the same area, so the long thin ones don't dwarf the rest.
AREA = 3 * 3 * 250 * 96


def cut(src: Path) -> Image.Image:
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(float)
    # The screen's own green, from the corners.
    k = 40
    bg = np.median(np.concatenate([rgb[:k, :k], rgb[:k, -k:], rgb[-k:, :k], rgb[-k:, -k:]]).reshape(-1, 3), axis=0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # How green a point is: by share (the sticker's shadow on the screen is a
    # darker green) and by amount (the gloss on black letters picks up a little
    # green, and stays).
    over = g - np.maximum(r, b)
    full = bg[1] - max(bg[0], bg[2])
    by_share = np.clip((over / np.maximum(g, 1) - 0.1 * full / bg[1]) / (0.62 * full / bg[1]), 0, 1)
    by_amount = np.clip((over - 0.22 * full) / (0.3 * full), 0, 1)
    a = 1 - np.minimum(by_share, by_amount)
    # Only the sticker: the big pieces, not specks of noise.
    parts, n = label(a > 0.5)
    sizes = np.bincount(parts.ravel())
    keep = np.isin(parts, [i for i in range(1, n + 1) if sizes[i] > 0.002 * a.size])
    a = a * binary_erosion(keep | (a < 0.5))
    # Specks outside the sticker's reach go too.
    a = a * maximum_filter(keep, size=9)
    # Take the screen back out of the edge, then any green left in it.
    aa = np.clip(a, 0.05, 1)[..., None]
    fg = np.clip((rgb - (1 - aa) * bg) / aa, 0, 255)
    fg[..., 1] = np.minimum(fg[..., 1], np.maximum(fg[..., 0], fg[..., 2]))
    out = Image.fromarray(np.dstack([fg, a * 255]).astype(np.uint8))
    out = out.crop(out.getbbox())
    s = (AREA / (out.width * out.height)) ** 0.5
    return out.resize((round(out.width * s), round(out.height * s)), Image.LANCZOS)


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    for name in NAMES:
        im = cut(folder / f'{name}.jpg')
        im.save(OUT / f'{name}.webp', 'WEBP', quality=90, method=6)
        print(f"sticker('{name}', {im.width}, {im.height}, ...)")
