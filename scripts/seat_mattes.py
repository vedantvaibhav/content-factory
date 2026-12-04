"""Seat mattes: the seat (and anything that sits with him, like the TV-room dog) as its own matte,
so he and his seat can leave the room together. The macOS Vision cut-out only takes him.

For every set in blender/seats.json, runs SAM (via rembg) on blender/signs/<set>.png and
blender/lookup/<set>.png with the set's box + points, keeps it inside the box (minus any "clip"
rectangles, applied when merging), optionally opens it ("open": filter size, drops grass strands), and writes
blender/signs/<set>-seat.png and blender/lookup/<set>-seat.png. "extra" objects (same box +
points) are cut on their own and added. scripts/mattes.py merges them with the <set>-mask.png
person mattes (and applies "clip") for prep_sets.py and export_live.py.

usage: uv run --python 3.12 --with "rembg[cpu]" python scripts/seat_mattes.py [sets...]
(first run downloads the SAM ViT-B weights, ~375 MB, to ~/.rembg)
"""
import json, os, sys

import numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender")
SEATS = json.load(open(os.path.join(ROOT, "seats.json")))
PAD = 24


def main(names):
    sam = new_session("sam")
    for name in names:
        cfg = SEATS[name]
        for kind in ("signs", "lookup"):
            im = Image.open(os.path.join(ROOT, kind, f"{name}.png")).convert("RGB")
            # the seat, then any extra objects (each its own SAM call), each kept inside its box
            a = np.zeros(im.size[::-1], np.uint8)
            for obj in [cfg] + cfg.get("extra", []):
                x0, y0, x1, y1 = obj["box"]
                prompt = [{"type": "rectangle", "data": obj["box"], "label": 1}]
                prompt += [{"type": "point", "data": p, "label": 1} for p in obj["points"]]
                m = remove(im, session=sam, sam_prompt=prompt, only_mask=True).convert("L").resize(im.size)
                if cfg.get("open"):
                    k = cfg["open"]
                    m = m.filter(ImageFilter.MinFilter(k)).filter(ImageFilter.MaxFilter(k))
                keep = np.zeros_like(a)
                keep[max(0, y0 - PAD):y1 + PAD, max(0, x0 - PAD):x1 + PAD] = 255
                a = np.maximum(a, np.minimum(np.asarray(m), keep))
            Image.fromarray(a).save(os.path.join(ROOT, kind, f"{name}-seat.png"))
            print(kind, name, "seat %.1f%%" % (100 * (a > 128).mean()), flush=True)


if __name__ == "__main__":
    main(sys.argv[1:] or list(SEATS))
