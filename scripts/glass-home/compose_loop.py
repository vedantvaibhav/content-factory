"""Make a card's loop from an upright (9:16) clip: three copies side by side
filling the card, each a third of the clip later than the last, dimmed and
with the logo where every card has it, as the still cards are
(compose_cards.py). Writes <id>-loop.webm, <id>-loop.mp4
and <id>-card-v2.webp (its first frame, the poster) at the card's 16:10.

    python3 scripts/glass-home/compose_loop.py ID CLIP.mp4 OUT_DIR

Needs ffmpeg and ffprobe.
"""

import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

from compose_cards import H, LOGO_Y, LOGOS, STUDIOS, W, stamp, wash

# The loop's size: the card's 16:10, a little under the poster's 1600x1000.
LW, LH = 1280, 800
COPIES = 3
GAP = 4
PANEL = (LW - (COPIES - 1) * GAP) // COPIES


def run(*args: str) -> str:
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def overlay(logo: Image.Image, cy: float) -> Image.Image:
    """The wash and logo alone, on clear ground, at the loop's size."""
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    layer.putalpha(wash((W, H)))
    return stamp(layer, logo, cy).resize((LW, LH), Image.LANCZOS)


def main(sid: str, clip: str, out_dir: str) -> None:
    out = Path(out_dir)
    logo = Image.open(LOGOS / STUDIOS[sid]).convert('RGBA')
    length = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', clip))
    with tempfile.TemporaryDirectory() as tmp:
        over = Path(tmp) / 'overlay.png'
        overlay(logo, LOGO_Y).save(over)
        inputs: list[str] = []
        for k in range(COPIES):
            inputs += ['-stream_loop', '-1', '-ss', f'{k * length / COPIES:.3f}', '-t', f'{length:.3f}', '-i', clip]
        panel = f'scale={PANEL}:{LH}:force_original_aspect_ratio=increase,crop={PANEL}:{LH},setsar=1'
        # Every copy but the last carries a black gap on its right.
        copies = ''.join(
            f'[{k}:v]{panel}' + (f',pad={PANEL + GAP}:{LH}' if k < COPIES - 1 else '') + f'[c{k}];'
            for k in range(COPIES)
        )
        graph = (
            copies
            + ''.join(f'[c{k}]' for k in range(COPIES))
            + f'hstack={COPIES},pad={LW}:{LH}:0:0:0x0a0a0b[row];'
            + f'[row][{COPIES}:v]overlay=0:0,format=yuv420p[v]'
        )
        common = [*inputs, '-i', str(over), '-filter_complex', graph, '-map', '[v]', '-an', '-t', f'{length:.3f}', '-r', '24']
        run('ffmpeg', '-v', 'error', '-y', *common, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '43', '-row-mt', '1',
            str(out / f'{sid}-loop.webm'))
        run('ffmpeg', '-v', 'error', '-y', *common, '-c:v', 'libx264', '-crf', '29', '-preset', 'slow',
            '-movflags', '+faststart', str(out / f'{sid}-loop.mp4'))
        first = Path(tmp) / 'first.png'
        run('ffmpeg', '-v', 'error', '-y', '-i', str(out / f'{sid}-loop.mp4'), '-frames:v', '1', str(first))
        Image.open(first).convert('RGB').resize((W, H), Image.LANCZOS).save(
            out / f'{sid}-card-v2.webp', 'WEBP', quality=86, method=6
        )
    for name in (f'{sid}-loop.webm', f'{sid}-loop.mp4', f'{sid}-card-v2.webp'):
        print('wrote', out / name)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
