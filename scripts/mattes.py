"""Him + his seat as one matte: the person matte (<set>-mask.png, macOS Vision) merged with the seat
matte (<set>-seat.png, scripts/seat_mattes.py), minus the set's "clip" rectangles in
blender/seats.json (things the person cut-out grabbed that aren't his, like the café table)."""
import json, os

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender")
REF_W, REF_H = 2048, 1152  # the stills' size: px coordinates in sets.json / seats.json are in it
_SEATS = json.load(open(os.path.join(ROOT, "seats.json"))) if os.path.exists(os.path.join(ROOT, "seats.json")) else {}


def person(kind, name, size=None):
    m = Image.open(os.path.join(ROOT, kind, f"{name}-mask.png")).convert("L")
    return m.resize(size) if size else m


def with_seat(kind, name, size=None):
    m = person(kind, name, size)
    a = np.asarray(m).copy()
    seat = os.path.join(ROOT, kind, f"{name}-seat.png")
    if os.path.exists(seat):
        a = np.maximum(a, np.asarray(Image.open(seat).convert("L").resize(m.size)))
    W, H = m.size
    for x0, y0, x1, y1 in _SEATS.get(name, {}).get("clip", []):
        a[int(y0 * H / REF_H):int(y1 * H / REF_H), int(x0 * W / REF_W):int(x1 * W / REF_W)] = 0
    return Image.fromarray(a)
