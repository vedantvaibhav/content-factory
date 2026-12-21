"""
Ink proofs for the Content Factory page: every picture in public/v2 redrawn as coloured dots on
dark ink, in an ordered dither (after 21st.dev's "Ink Garden"). The page shows a proof wherever a
post is not finished yet: blanks going into the machine, and every post until it is printed in.

    uv run --with pillow --with numpy python scripts/ink-proofs.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

SRC = Path(__file__).resolve().parent.parent / "public" / "v2"
OUT = SRC / "ink"
INK = (11, 31, 18)  # --ink on the page
CELLS = 76  # dots across the short side
CELL = 8  # pixels per dot cell in the output
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def proof(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGB")
    w, h = im.size
    k = CELLS / min(w, h)
    cols, rows = round(w * k), round(h * k)
    small = np.asarray(im.resize((cols, rows), Image.Resampling.BOX), dtype=np.float32) / 255
    lum = small @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    # Stretch each picture's own range, so a dark picture still has bright dots.
    lo, hi = np.percentile(lum, 3), np.percentile(lum, 99)
    lum = np.clip((lum - lo) / max(hi - lo, 1e-3), 0, 1)
    # Strong colour counts as light too, so a dark red product still shows up in dots.
    chroma = small.max(axis=2) - small.min(axis=2)
    lum = np.maximum(lum, np.clip(chroma * 1.3, 0, 0.9))

    out = Image.new("RGB", (cols * CELL, rows * CELL), INK)
    draw = ImageDraw.Draw(out)
    for y in range(rows):
        for x in range(cols):
            v = lum[y, x]
            # Ordered dither decides whether there is a dot; brightness decides how big it is.
            if v < BAYER[y % 4, x % 4] * 0.85 + 0.06:
                continue
            size = CELL * (0.3 + 0.48 * v)
            c = small[y, x]
            # Push the colour away from grey, so a pale picture still keeps its hue on the ink.
            g = c @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
            c = np.clip(g + (c - g) * 1.9, 0, 0.96)
            x0 = x * CELL + (CELL - size) / 2
            y0 = y * CELL + (CELL - size) / 2
            draw.rectangle([x0, y0, x0 + size - 1, y0 + size - 1], fill=tuple(int(n * 255) for n in c))
    return out


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for path in sorted(SRC.glob("*.jpg")):
        target = OUT / f"{path.stem}.webp"
        proof(path).save(target, "WEBP", quality=62, method=6)
        print(f"{target.relative_to(SRC.parent.parent)}  {target.stat().st_size // 1024} KB")
