"""Write the loader's outline of the mark, rounded the way the glass mark is.

The glass mark (inflate_mark.py) is the brand mark with every outer corner
rounded by RADIUS and every inside corner filled by FILLET, both in units of
the mark's height. This does the same, at SOFTNESS of that, to the brand's
flat outline (an opening,
then a closing, each part on its own, as the 3D does), so the line the loader
draws lies on the glass's own soft edge rather than the sharp brand drawing.

    <python with shapely> scripts/glass-home/soften_outline.py

Reads MARK_STAR_PATH and MARK_BEAM_PATH from src/modules/glass-home/lib/
brand-logo.ts; writes src/modules/glass-home/lib/soft-mark.ts.
"""

import re
from pathlib import Path

from shapely.geometry import Polygon
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'src/modules/glass-home/lib/brand-logo.ts'
TARGET = ROOT / 'src/modules/glass-home/lib/soft-mark.ts'

# The mark's height in the brand drawing's units (MARK_SHAPE.h, layout.ts),
# and inflate_mark.py's RADIUS and FILLET (keep them in step), in units of that height.
MARK_H = 239.47
# The drawn line is kept a little crisper than the glass: this share of its rounding.
SOFTNESS = 0.5
RADIUS = 0.046 * MARK_H * SOFTNESS
FILLET = 0.03 * MARK_H * SOFTNESS
# How closely the written line follows the rounded shape, in drawing units.
TOLERANCE = 0.08


def read_path(name: str) -> str:
    text = SOURCE.read_text()
    return re.search(name + r"\s*=\s*'([^']+)'", text).group(1)


def points(d: str) -> list[tuple[float, float]]:
    """The outline of an absolute M/L/H/V/C/Z path, its curves sampled finely."""
    tokens = re.findall(r'[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?', d)
    out: list[tuple[float, float]] = []
    i, cmd, x, y = 0, None, 0.0, 0.0

    def num() -> float:
        nonlocal i
        i += 1
        return float(tokens[i - 1])

    while i < len(tokens):
        if tokens[i].isalpha():
            cmd = tokens[i]
            i += 1
            if cmd == 'Z':
                continue
        if cmd == 'M' or cmd == 'L':
            x, y = num(), num()
            out.append((x, y))
        elif cmd == 'H':
            x = num()
            out.append((x, y))
        elif cmd == 'V':
            y = num()
            out.append((x, y))
        elif cmd == 'C':
            x1, y1, x2, y2, x3, y3 = (num() for _ in range(6))
            for k in range(1, 17):
                t = k / 16
                a, b, c, e = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
                out.append((a * x + b * x1 + c * x2 + e * x3, a * y + b * y1 + c * y2 + e * y3))
            x, y = x3, y3
        else:
            raise ValueError(f'unhandled path command {cmd}')
    return out


def soften(d: str) -> str:
    pts = points(d)
    shape = Polygon(pts).buffer(0)
    # Opening (rounds every outer corner), then closing (fills every inside one).
    soft = shape.buffer(-RADIUS, quad_segs=32).buffer(RADIUS, quad_segs=32)
    soft = soft.buffer(FILLET, quad_segs=32).buffer(-FILLET, quad_segs=32)
    soft = soft.simplify(TOLERANCE)
    # Drawn the same way round as the brand path, from the point nearest its start.
    clockwise = Polygon(pts).exterior.is_ccw is False
    ring = list(orient(soft, sign=-1.0 if clockwise else 1.0).exterior.coords)[:-1]
    sx, sy = pts[0]
    start = min(range(len(ring)), key=lambda k: (ring[k][0] - sx) ** 2 + (ring[k][1] - sy) ** 2)
    ring = ring[start:] + ring[:start]
    head = 'M{:.2f} {:.2f}'.format(*ring[0])
    return head + ''.join('L{:.2f} {:.2f}'.format(*p) for p in ring[1:]) + 'Z'


def main() -> None:
    star = soften(read_path('MARK_STAR_PATH'))
    beam = soften(read_path('MARK_BEAM_PATH'))
    TARGET.write_text(
        '/**\n'
        ' * The mark\'s outline for the loader: the brand drawing (brand-logo.ts) with\n'
        ' * every outer corner rounded and every inside corner filled the way\n'
        ' * scripts/glass-home/inflate_mark.py rounds the 3D, at half its softness.\n'
        ' * Written by scripts/glass-home/soften_outline.py; edit that, not this.\n'
        ' */\n'
        f"export const SOFT_STAR_PATH =\n  '{star}';\n\n"
        f"export const SOFT_BEAM_PATH =\n  '{beam}';\n"
    )
    print('wrote', TARGET.relative_to(ROOT), len(star) + len(beam), 'chars')


if __name__ == '__main__':
    main()
