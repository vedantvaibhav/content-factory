"""
The walking billboard of the opening: the one among the page's pictures (tools/tiles), turned to face left, with our line
on its board, and printed in the same dots.
uv run --with numpy --with pillow --with scipy tools/name/billboard.py PHOTOS MASKS
face.png is the line, set in the page's own serif (Newsreader 650, 218px on 1200 x 600).
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, "tools/tiles")
from tiles import cut, ink  # noqa: E402

W, H = 1200, 600
grey, solid = cut(*sys.argv[1:3], "billboard-legs-a")
grey, solid = grey[:, ::-1].copy(), solid[:, ::-1].copy()
# The board is the largest pale field in the picture; its corners are its furthest points on the diagonals
parts, n = ndimage.label(ndimage.binary_opening((grey > 0.86) & solid, iterations=3))
board = parts == 1 + np.argmax(ndimage.sum_labels(parts > 0, parts, range(1, n + 1)))
ys, xs = np.nonzero(board)
corners = [(xs[k], ys[k]) for k in (np.argmin(xs + ys), np.argmax(xs - ys), np.argmax(xs + ys), np.argmin(xs - ys))]
print(corners)
rows, to = [], []
for (x, y), (u, v) in zip(corners, [(0, 0), (W, 0), (W, H), (0, H)]):
    rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
    to += [u, v]
ys, xs = np.nonzero(solid)
x0, y0, x1, y1 = xs.min() - 4, ys.min() - 4, xs.max() + 4, ys.max() + 4
size = (1000, round(1000 * (y1 - y0) / (x1 - x0)))
grey[board] = 1
out = ink(grey, solid, (x0, y0, x1, y1), size, 74)
# The line is laid on after the dots, so that its letters stay sharp
scale = size[0] / (x1 - x0)
a = np.linalg.solve(np.array(rows, float), np.array(to, float))
a = np.array([[a[0], a[1], a[2]], [a[3], a[4], a[5]], [a[6], a[7], 1]]) @ np.array([[1 / scale, 0, x0], [0, 1 / scale, y0], [0, 0, 1]])
a = (a / a[2, 2]).ravel()[:8]
big = 3  # drawn larger, then brought down
a3 = np.append(a, 1).reshape(3, 3) @ np.diag([1 / big, 1 / big, 1])
face = Image.open("tools/name/face.png").convert("RGBA").resize((W, H))
face = face.transform((size[0] * big, size[1] * big), Image.PERSPECTIVE, (a3 / a3[2, 2]).ravel()[:8], Image.BICUBIC).resize(size, Image.LANCZOS)
under, over = np.asarray(out, float).copy(), np.asarray(face, float)
on = over[..., 3:] / 255
under[..., :3] = under[..., :3] * (1 - on) + on * under[..., :3] / 255 * over[..., :3]
out = Image.fromarray(under.astype("uint8"))
out.save("public/images/shopos-squares/wall/billboard.webp", quality=80, method=6)
print(out.size)
