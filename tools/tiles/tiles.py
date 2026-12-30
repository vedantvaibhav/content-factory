"""
Pictures printed in dots, for the picture squares: black ink and white paper on nothing, so the page gives each its
colour. The photographs were made in Sloosh (Nano Banana 3, nine to a sheet at 4K) and cut out on a Mac (mask.swift).
Every picture is <name>.png in PHOTOS, with its shape, white on black, under the same name in MASKS. Run from the root:
uv run --with numpy --with pillow --with scipy tools/tiles/tiles.py PHOTOS MASKS
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

OUT = "public/images/shopos-squares"
SIZE, DOTS = 800, 60  # across the square, on the slant
OVER = 2400  # everything is drawn this large first
# How it stands on its square. whole: all of it, with air round it. bust: as wide as the square, from the top of the head
# down. The rest names the sides it runs off
STANDS = {
    "whole": "bag banana billboard-legs camera camera-eye crow dice disco falling goldfish horse leaping lipstick magnet megaphone mic parcel-legs phone phone-flowers pigeon record rocket running shopping skate tag tag-hug target telephone trolley tv polaroid clapper shoe",
    "bust": "bulb-head flower-head headphones laughing photographer shouting surprised thinking whispering tiger",
    "b": "palm snap newspaper",
    "lb": "clapping",
    "lr": "frame",
    "l": "finger",
    "tr": "button",
    "off": "eye mouth",
    "ltb": "ear",
}
STAND = {name: how for how, names in STANDS.items() for name in names.split()}
PICK = {name: "b" for name in "clapper phone tiger skate shoe headphones laughing shouting whispering magnet goldfish trolley tv snap surprised".split()}
FILLED = {"record", "disco", "target", "phone", "tag", "dice"}  # nothing is seen through these
FOLDER = {name: "brand-memory" for name in "clapper ear newspaper polaroid shoe".split()}


def screen(shape, dots, across):
    """Ink spreads from the middle of each cell, and the cells lie at 45 degrees."""
    y, x = np.mgrid[0 : shape[0], 0 : shape[1]] * (2 * np.pi * dots / across)
    return 0.5 + 0.25 * (np.cos((x + y) / 2**0.5) + np.cos((x - y) / 2**0.5))


def cut(photos, masks, file):
    grey = np.asarray(Image.open(f"{photos}/{file}.png").convert("L"), float) / 255
    mask = np.asarray(Image.open(f"{masks}/{file}.png").convert("L"), float) / 255
    solid = mask > 0.5
    if file.rsplit("-", 1)[0] in FILLED:
        solid = ndimage.binary_fill_holes(solid)
    parts, n = ndimage.label(solid)
    sizes = ndimage.sum_labels(solid, parts, range(n + 1))
    # A hair in from the edge, where the white of the studio still shows
    return grey, ndimage.binary_erosion(np.isin(parts, np.nonzero(sizes > 900)[0]), iterations=2)


def ink(grey, solid, frame, size, dots, soft=1.7):
    wide, high = size
    shape = (round(OVER * high / wide), OVER)

    def fit(a):
        return np.asarray(Image.fromarray(a.astype("float32")).transform(shape[::-1], Image.EXTENT, frame, Image.BICUBIC, fillcolor=0))

    def down(a):
        return np.asarray(Image.fromarray((a * 255).astype("uint8")).resize(size, Image.LANCZOS), float) / 255

    # The outline stays smooth, however far it is enlarged
    mask = fit(ndimage.gaussian_filter(solid.astype(float), 1.2)) > 0.5
    near = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    sharp = grey + 0.9 * (grey - ndimage.gaussian_filter(grey, 6))
    tone = fit(sharp[tuple(near)])
    lo, hi = np.percentile(grey[solid], [3, 96])
    tone = np.clip((tone - lo) / max(hi - lo, 0.1), 0, 1)
    tone = 0.5 + 0.5 * np.tanh(soft * (tone - 0.45)) / np.tanh(soft * 0.55)
    dark = (np.clip(1 - tone, 0, 1) > 1 - screen(shape, dots, OVER) * 0.95 - 0.025) & mask
    paper, dark = down(mask), down(dark)
    white = np.where(paper > 0, np.clip(1 - dark / np.maximum(paper, 1e-3), 0, 1), 0)
    return Image.fromarray((np.dstack([white, white, white, paper]) * 255).round().astype("uint8"))


def make(job):
    photos, masks, name = job
    grey, solid = cut(photos, masks, f"{name}-{PICK.get(name, 'a')}")
    ys, xs = np.nonzero(solid)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    w, h, how = x1 - x0, y1 - y0, STAND[name]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if how == "bust":
        side = min(w - 6, h / 0.95)
        cy = max(y0 - 0.05 * side, y1 - 2 - side) if h < side else y0 - 0.05 * side
        cy += side / 2
    elif how in ("whole", "off"):
        side = max(w, h) / (0.92 if how == "whole" else 1.02)
    else:
        side = max(w / (0.93 if ("l" in how) != ("r" in how) else 0.985 if "l" in how else 0.86), h / (0.93 if ("t" in how) != ("b" in how) else 0.985 if "t" in how else 0.86))
        if "l" in how:
            cx = x0 + 3 + side / 2
        elif "r" in how:
            cx = x1 - 3 - side / 2
        if "t" in how:
            cy = y0 + 3 + side / 2
        elif "b" in how:
            cy = y1 - 3 - side / 2
    frame = (cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)
    done = ink(grey, solid, frame, (SIZE, SIZE), DOTS)
    if name == "shoe":
        done = done.crop(done.getbbox())
    done.save(f"{OUT}/{FOLDER.get(name, 'tiles')}/{name}.webp", quality=62, alpha_quality=70, method=6)


def face(job):
    """The five faces the page for brands opens on: wider than high, and larger."""
    photos, masks, name = job
    grey, solid = cut(photos, masks, f"{name}-b")
    ys, xs = np.nonzero(solid)
    w = xs.max() - xs.min() - 6
    x, y = (xs.min() + xs.max()) / 2, ys.min() - 0.03 * w
    # Broad enough to stand on the lower edge, and everything over it
    high = min(ys.max() - 2 - y, w)
    wide = high * 1.25
    ink(grey, solid, (x - wide / 2, y, x + wide / 2, y + high), (1200, 960), 84).save(f"{OUT}/brands-page/face-{name}.webp", quality=62, alpha_quality=70, method=6)


if __name__ == "__main__":
    photos, masks = sys.argv[1:3]
    with ProcessPoolExecutor(6) as pool:
        list(pool.map(make, [(photos, masks, name) for name in STAND]))
        list(pool.map(face, [(photos, masks, name) for name in "headphones laughing shouting surprised thinking".split()]))
    print(len(STAND), "pictures")
