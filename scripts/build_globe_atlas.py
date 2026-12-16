"""Pack the globe's tiles into two 9:16 sheets: one of stills, one of films.

Stills from across the studios become 9:16 cells (centre crop) in public/globe/atlas.webp.
The films become one silent 4-second video, public/globe/films.mp4, with every film playing
in its own cell, so the globe decodes a single video however many tiles move. Its first
frame is public/globe/films.webp, shown until the video plays (and instead of it under
reduced motion). src/components/attention/atlas.ts lists both grids.

    python3 scripts/build_globe_atlas.py
"""

import glob
import json
import os
import random
import subprocess
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
CELL_W, CELL_H = 180, 320
COLS = 16

IMG = (".jpg", ".jpeg", ".png", ".webp")


def pick(pattern: str, exclude: tuple[str, ...] = ()) -> list[str]:
    return sorted(f for f in glob.glob(f"{PUB}/{pattern}") if f.lower().endswith(IMG) and not any(x in f for x in exclude))


# The studios' strongest work only, each picture one that still reads as a tall reel:
# faceless reels and ads, a few of the character, Herdunherd's ad frames, Crafeed's tall
# product scenes and night photographs, the clean Ora shots, and one "slop" banner per
# style as the joke. Left out on purpose: wide illustrations that crop to a speck on an
# empty background, and blog graphics whose text gets cut off.
stills = pick("work/*", exclude=("/0", "/1"))  # faceless + CRO; the character shots start with digits
stills += [f"{PUB}/work/{n}.jpg" for n in ("01-alley", "06-records", "12-rooftop")]  # the character, a few times only
stills += pick("herdunherd/work/*")
stills += pick("crafeed/art/cs-*") + pick("crafeed/art/hero-*") + pick("crafeed/art/pill-*") + [f"{PUB}/crafeed/art/story.jpg"]
DRAFTS = f"{PUB}/images/glass-home/story/drafts"
stills += [f"{DRAFTS}/{n}.webp" for n in ("good", "slop-bland-1", "slop-bland-2", "slop-bland-4")]
stills += [f"{DRAFTS}/{n}.webp" for n in ("slop-banner-1", "slop-galaxy-3", "slop-glitter-2", "slop-luxury-4", "slop-template-2")]
stills += pick("globe/new/*")  # stills generated for the globe, when there are any

# The films. Nothing here is also a still above: a picture shows up on the globe as one or the other.
FILM_COLS = 7
FILM_SECONDS = 4
films = sorted(glob.glob(f"{PUB}/globe/films/*.mp4"))  # cut for the globe: 540x960, 4s, silent
films += [f"{PUB}/work/02-neonshop.mp4", f"{PUB}/work/07-tree.mp4"]  # the character, twice more
films += [f"{PUB}/images/glass-home/cards/sloosh-loop.mp4"]


def cell(path: str) -> Image.Image:
    im = Image.open(path).convert("RGB")
    w, h = im.size
    target = CELL_W / CELL_H
    if w / h > target:  # too wide: crop the sides
        nw = round(h * target)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / target)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return im.resize((CELL_W, CELL_H), Image.LANCZOS)


random.Random(7).shuffle(stills)
rows = -(-len(stills) // COLS)
sheet = Image.new("RGB", (COLS * CELL_W, rows * CELL_H), (11, 11, 13))
for i, p in enumerate(stills):
    sheet.paste(cell(p), ((i % COLS) * CELL_W, (i // COLS) * CELL_H))

os.makedirs(f"{PUB}/globe", exist_ok=True)
sheet.save(f"{PUB}/globe/atlas.webp", quality=72, method=6)



def item(path: str) -> dict:
    """What a click opens: the full-size original, and its film when there is one."""
    url = "/" + os.path.relpath(path, PUB).replace(os.sep, "/")
    film = os.path.splitext(path)[0] + ".mp4"
    out = {"src": url}
    if os.path.exists(film):
        out["video"] = "/" + os.path.relpath(film, PUB).replace(os.sep, "/")
    return out


def film_item(path: str) -> dict:
    """What a click on a moving tile opens: the film, over its poster when it has one."""
    poster = os.path.splitext(path)[0] + ".jpg"
    return {
        "src": "/" + os.path.relpath(poster, PUB).replace(os.sep, "/") if os.path.exists(poster) else "",
        "video": "/" + os.path.relpath(path, PUB).replace(os.sep, "/"),
    }


random.Random(7).shuffle(films)
film_rows = -(-len(films) // FILM_COLS)
cmd = ["ffmpeg", "-v", "error", "-y"]
graph = []
for i, p in enumerate(films):
    cmd += ["-t", str(FILM_SECONDS), "-i", p]
    graph.append(
        f"[{i}:v]fps=24,crop='min(iw,ih*9/16)':'min(ih,iw*16/9)',scale={CELL_W}:{CELL_H}:flags=lanczos,setsar=1,"
        f"trim=end_frame={FILM_SECONDS * 24},setpts=PTS-STARTPTS[v{i}]"
    )
place = "|".join(f"{(i % FILM_COLS) * CELL_W}_{(i // FILM_COLS) * CELL_H}" for i in range(len(films)))
graph.append("".join(f"[v{i}]" for i in range(len(films))) + f"xstack=inputs={len(films)}:layout={place}:fill=black,pad={FILM_COLS * CELL_W}:{film_rows * CELL_H}[out]")
cmd += ["-filter_complex", ";".join(graph), "-map", "[out]", "-an", "-frames:v", str(FILM_SECONDS * 24)]
cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", "28", "-pix_fmt", "yuv420p", "-g", "24", "-movflags", "+faststart", f"{PUB}/globe/films.mp4"]
subprocess.run(cmd, check=True)
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{PUB}/globe/films.mp4", "-frames:v", "1", f"{tmp}/first.png"], check=True)
    Image.open(f"{tmp}/first.png").convert("RGB").save(f"{PUB}/globe/films.webp", quality=72, method=6)

os.makedirs(f"{ROOT}/src/components/attention", exist_ok=True)
with open(f"{ROOT}/src/components/attention/atlas.ts", "w") as f:
    f.write("// Generated by scripts/build_globe_atlas.py. Do not edit by hand.\n")
    f.write(f'export const ATLAS = {{ src: "/globe/atlas.webp", cols: {COLS}, rows: {rows}, count: {len(stills)} }} as const;\n\n')
    f.write("/** Per cell, what a click opens: the original still, and its film when it has one. */\n")
    f.write("export const ITEMS: { src: string; video?: string }[] = " + json.dumps([item(p) for p in stills], indent=2) + ";\n\n")
    f.write("/** The moving tiles: one video with a film in every cell, and its first frame as a picture. */\n")
    f.write(
        f'export const FILMS = {{ src: "/globe/films.mp4", poster: "/globe/films.webp", cols: {FILM_COLS}, rows: {film_rows}, count: {len(films)} }} as const;\n\n'
    )
    f.write("/** Per film cell, what a click opens. */\n")
    f.write("export const FILM_ITEMS: { src: string; video: string }[] = " + json.dumps([film_item(p) for p in films], indent=2) + ";\n")

print(len(stills), "stills,", sheet.size, os.path.getsize(f"{PUB}/globe/atlas.webp") // 1024, "KB")
print(len(films), "films,", (FILM_COLS * CELL_W, film_rows * CELL_H), os.path.getsize(f"{PUB}/globe/films.mp4") // 1024, "KB")
