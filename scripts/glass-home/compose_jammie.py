"""Make Jammie's card scene from Jammie's own design-system art, so the card
looks like the product: its felt mascot waving in the middle and a ring of
its felt 3D icons around it, on the product's soft pale ground. The logo
goes on afterwards with compose_cards.py, which treats Jammie as a light card.

    python3 scripts/glass-home/compose_jammie.py ASSETS_DIR OUT.png

ASSETS_DIR holds pose-wave.png and el-*.png from
https://shop-os-feed.vercel.app/assets/jammie/v3/ (transparent PNGs).
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

from compose_cards import drop_shadow

W, H = 1600, 1000
# The product's tile grey at the middle, a touch deeper at the edges.
CENTRE, EDGE = (250, 250, 250), (232, 232, 234)

MASCOT = ('pose-wave', 0.5, 0.94, 0.56)
# (icon, centre x, centre y, height, tilt in degrees), all as shares of the card;
# kept below the logo (its middle at 0.2) and clear of the mascot.
ICONS = [
    ('el-clapper', 0.15, 0.44, 0.17, -10),
    ('el-megaphone', 0.29, 0.66, 0.19, 8),
    ('el-heart', 0.13, 0.80, 0.14, -6),
    ('el-sparkle', 0.33, 0.40, 0.11, 12),
    ('el-instagram', 0.71, 0.42, 0.15, 9),
    ('el-bag', 0.86, 0.62, 0.18, -7),
    ('el-chart', 0.71, 0.80, 0.14, 4),
    ('el-bell', 0.88, 0.34, 0.12, 14),
]


def ground() -> Image.Image:
    """A soft radial from the pale middle to the slightly deeper edges."""
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).ellipse((-W * 0.1, -H * 0.2, W * 1.1, H * 1.2), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(220))
    return Image.composite(Image.new('RGB', (W, H), CENTRE), Image.new('RGB', (W, H), EDGE), mask).convert('RGBA')


def place(card: Image.Image, art: Image.Image, cx: float, cy: float, height: float, tilt: float, floor: bool) -> None:
    h = round(H * height)
    art = art.resize((round(art.width * h / art.height), h), Image.LANCZOS)
    if tilt:
        art = art.rotate(tilt, resample=Image.BICUBIC, expand=True)
    x, y = round(W * cx - art.width / 2), round(H * cy - art.height / 2)
    if floor:
        # Standing on the ground: a soft contact shadow under the feet.
        y = round(H * cy - art.height)
        spot = Image.new('L', (W, H), 0)
        w = art.width * 0.7
        ImageDraw.Draw(spot).ellipse((W * cx - w / 2, H * cy - 18, W * cx + w / 2, H * cy + 14), fill=70)
        card.alpha_composite(Image.merge('RGBA', (*[Image.new('L', (W, H), 0)] * 3, spot.filter(ImageFilter.GaussianBlur(16)))))
    else:
        # Floating: a soft shadow a little below, as on the product's tiles.
        card.alpha_composite(drop_shadow(Image.new('RGBA', card.size, (0, 0, 0, 0)), art, (x, y), 0.16, round(h * 0.12), 18))
    card.alpha_composite(art, (x, y))


def main(assets_dir: str, out_path: str) -> None:
    assets = Path(assets_dir)
    card = ground()
    for name, cx, cy, height, tilt in ICONS:
        place(card, Image.open(assets / f'{name}.png').convert('RGBA'), cx, cy, height, tilt, floor=False)
    name, cx, cy, height = MASCOT
    place(card, Image.open(assets / f'{name}.png').convert('RGBA'), cx, cy, height, 0, floor=True)
    card.convert('RGB').save(out_path)
    print('wrote', out_path)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
