"""Make the home's card pictures: a generated scene with the studio's logo on it.

For each studio: take the scene (any landscape size), zoom in where asked,
crop it to the card's 16:10 from the middle, dim it a little so every card
sits in the same dark room, and set the studio's logo in the same place on
every card, as drawn, in its own colours (they are made for dark grounds; a
white fill loses their details), all logos about the same area, with only a
faint shadow under it. A studio with no logo file gets its name set in
white in Instrument Sans Bold, the site's own face. A light card (Jammie's,
on its own pale ground) is not dimmed, and its logo's white wordmark is set
in ink instead.

    python3 scripts/glass-home/compose_cards.py SCENES_DIR OUT_DIR FONT.ttf

SCENES_DIR holds <id>.png (or .jpg/.webp) per studio; OUT_DIR gets
<id>-card-v2.webp at 1600x1000.
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
LOGOS = ROOT / 'public/images/glass-home/logos'
# Cards that play a loop: compose_loop.py makes their poster, from the loop's own first frame.
LOOPED = {c['id'] for c in json.loads((ROOT / 'src/modules/glass-home/content/glass-home.json').read_text())['cards'] if 'video' in c}
W, H = 1600, 1000
# A 4:1 logo is this wide; every logo gets about the same area as that one.
BASE_W = 520
MAX_H = 230

STUDIOS = {
    'herdunherd': 'herdunherd-logo-v1.png',
    'content-factory': 'content-factory-logo-v1.png',
    'crafeed': 'crafeed-logo-v1.png',
    '4lunches': None,
    'ktlg': 'ktlg-logo-v1.png',
    'jammie': 'jammie-logo-v1.png',
    'sloosh': 'sloosh-logo-v1.png',
}
NAMES = {'4lunches': '4Lunches'}
# Every logo sits in the same place on its card: centred across, its middle
# a fifth of the way down (where Herd Unherd's sits clear of the flock).
LOGO_Y = 0.2
# Zoom into the scene before cropping: (how far, centre x, centre y as shares of the scene).
ZOOM = {'4lunches': (1.15, 0.5, 0.6)}
# Shrink the scene onto its own corner colour and set it down to the bottom,
# for a subject on a plain ground that would reach the logo: how small.
# Cards on a pale ground, as the studio's own product is: not dimmed, wordmark in ink.
LIGHT = {'jammie'}
INK = (29, 29, 31)
# How much the whole scene is dimmed, so every card sits in the same dark room.
DIM = 0.18


def zoom(img: Image.Image, factor: float, cx: float, cy: float) -> Image.Image:
    """The part of the scene `factor` times closer, around (cx, cy), kept inside the scene."""
    w, h = img.width / factor, img.height / factor
    left = min(max(img.width * cx - w / 2, 0), img.width - w)
    top = min(max(img.height * cy - h / 2, 0), img.height - h)
    return img.crop((round(left), round(top), round(left + w), round(top + h)))


def cover(img: Image.Image) -> Image.Image:
    """Scale to cover 1600x1000 and crop the middle."""
    scale = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left, top = (img.width - W) // 2, (img.height - H) // 2
    return img.crop((left, top, left + W, top + H))


def wordmark(name: str, font_path: str) -> Image.Image:
    font = ImageFont.truetype(font_path, 400)
    box = font.getbbox(name)
    img = Image.new('RGBA', (box[2] - box[0] + 20, box[3] - box[1] + 20), (255, 255, 255, 0))
    ImageDraw.Draw(img).text((10 - box[0], 10 - box[1]), name, font=font, fill=(255, 255, 255, 255))
    return img


def sized(mark: Image.Image) -> Image.Image:
    aspect = mark.width / mark.height
    # Same area as a BASE_W-wide 4:1 logo.
    area = BASE_W * BASE_W / 4
    h = min((area / aspect) ** 0.5, MAX_H)
    return mark.resize((round(h * aspect), round(h)), Image.LANCZOS)


def wash(size) -> Image.Image:
    """The whole scene dimmed a little, the same on every card."""
    return Image.new('L', size, round(255 * DIM))


def inked(mark: Image.Image) -> Image.Image:
    """The logo with its white wordmark (everything right of the first clear
    column after the symbol) set in ink, for a pale ground."""
    alpha = mark.getchannel('A')
    cols = [any(alpha.getpixel((x, y)) > 8 for y in range(mark.height)) for x in range(mark.width)]
    start = next(x for x in range(mark.width) if cols[x])
    gap = next((x for x in range(start, mark.width) if not cols[x]), mark.width)
    out = mark.copy()
    px = out.load()
    for x in range(gap, mark.width):
        for y in range(mark.height):
            r, g, b, a = px[x, y]
            if a and min(r, g, b) > 200:
                px[x, y] = (*INK, a)
    return out


def drop_shadow(layer: Image.Image, art: Image.Image, pos: tuple[int, int], alpha: float, dy: int, blur: int) -> Image.Image:
    """`layer` with a soft shadow of `art`'s shape under where it goes at `pos`."""
    shade = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    dark = Image.new('RGBA', art.size, (0, 0, 0, 0))
    dark.putalpha(art.getchannel('A').point(lambda a: a * alpha))
    shade.paste(dark, (pos[0], pos[1] + dy), dark)
    return Image.alpha_composite(layer, shade.filter(ImageFilter.GaussianBlur(blur)))


def stamp(layer: Image.Image, mark: Image.Image, cy: float, light: bool = False) -> Image.Image:
    """The logo set where every card has it, with only a faint, tight shadow under it."""
    mark = sized(mark)
    pos = (round(W / 2 - mark.width / 2), round(H * cy - mark.height / 2))
    layer = drop_shadow(layer, mark, pos, 0.12 if light else 0.35, 4, 10)
    layer.alpha_composite(mark, pos)
    return layer


def compose(scene: Image.Image, mark: Image.Image, cy: float = LOGO_Y, light: bool = False) -> Image.Image:
    card = cover(scene.convert('RGB')).convert('RGBA')
    if not light:
        card = Image.composite(Image.new('RGBA', card.size, (0, 0, 0, 255)), card, wash(card.size))
    return stamp(card, mark, cy, light).convert('RGB')


def main(scenes_dir: str, out_dir: str, font_path: str) -> None:
    scenes, out = Path(scenes_dir), Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for sid, logo_file in STUDIOS.items():
        if sid in LOOPED:
            continue
        found = [p for p in scenes.glob(f'{sid}.*') if p.suffix in ('.png', '.jpg', '.jpeg', '.webp')]
        if not found:
            print(f'skip {sid}: no scene')
            continue
        mark = Image.open(LOGOS / logo_file).convert('RGBA') if logo_file else wordmark(NAMES[sid], font_path)
        scene = Image.open(found[0])
        if sid in ZOOM:
            scene = zoom(scene, *ZOOM[sid])
        light = sid in LIGHT
        card = compose(scene, inked(mark) if light else mark, LOGO_Y, light)
        target = out / f'{sid}-card-v2.webp'
        card.save(target, 'WEBP', quality=86, method=6)
        print('wrote', target.relative_to(ROOT) if target.is_relative_to(ROOT) else target)


if __name__ == '__main__':
    main(*sys.argv[1:4])
