"""Stitch per-set Seedance clips into one seamless hero loop with an eased slim-line wipe.

Each clip starts and ends on its set's still, so it loops cleanly. Each set plays its clip
twice (SEG s), and the wipe into the next set overlaps the last WIPE s of one set with the
first WIPE s of the next, so both sides sit near the shared still pose while the line passes.
Clean hold per set = SEG - 2*WIPE.

usage: python3 stitch.py <clips_dir> <out.mp4> [names...]
"""
import json, os, subprocess, sys

FF = "/opt/homebrew/bin/ffmpeg"
FPS = 24
OUT_W = int(os.environ.get("OUT_W", "1920"))  # set 2560 for a 1440p master from upscaled clips
OUT_H = OUT_W * 9 // 16
UNSHARP = os.environ.get("UNSHARP", "0.7")  # lower for already-upscaled clips
CLIP_FRAMES = 96          # 4 s per Seedance clip (97th frame duplicates the 1st)
SEG_FRAMES = 144          # 6 s on screen per set
WIPE = 1.2                # seconds; eased out (fast start, slow settle)
SEG = SEG_FRAMES / FPS    # clean hold = SEG - 2*WIPE = 3.6 s
# Per-clip start frame inside its seamless 96-frame loop, chosen so no wipe lands on a
# lighting dropout (the alley tube is dark around frames 34-62).
OFFSET = json.loads(os.environ.get("OFFSETS", '{"01-alley": 62}'))  # OFFSETS={} for the Blender clips
# Seedance clips came out flat and pale and needed this grade; the Blender living stills are
# rendered from already-graded stills, so GRADE=0 skips it.
GRADE = "" if os.environ.get("GRADE") == "0" else (
    "vibrance=intensity=0.25,huesaturation=saturation=0.3:intensity=-0.06:colors=r+y:strength=2,"
    "eq=saturation=1.1:contrast=1.04:gamma=0.95,curves=all='0/0 0.55/0.55 0.88/0.85 1/0.97',")

clips_dir, out = sys.argv[1], sys.argv[2]
names = sys.argv[3:] or sorted(f[:-4] for f in os.listdir(clips_dir) if f.endswith(".mp4"))
seq = names + [names[0]]  # wrap back to the first set for a seamless loop

inputs, chains = [], []
for i, n in enumerate(seq):
    inputs += ["-i", os.path.join(clips_dir, n + ".mp4")]
    o = OFFSET.get(n, 0)
    # normalise, drop the duplicate end frame, loop 3x, then take a 144-frame window from o
    chains.append(
        f"[{i}:v]fps={FPS},scale={OUT_W}:{OUT_H}:flags=lanczos,setsar=1,unsharp=5:5:{UNSHARP}:3:3:0,{GRADE}format=yuv420p,"
        f"trim=end_frame={CLIP_FRAMES},setpts=PTS-STARTPTS,"
        f"loop=loop=2:size={CLIP_FRAMES}:start=0,setpts=N/{FPS}/TB,"
        f"trim=start_frame={o}:end_frame={o + SEG_FRAMES},setpts=PTS-STARTPTS[v{i}]"
    )

# Custom wipe: the line enters at the right edge and travels left, easing out (cubic).
# xfade's P runs 1 -> 0, so line x = W * P^3. New set (B) is revealed to the right of the line.
# A 3px cream line rides the boundary (Y=226, U/V=126/131 approx. #f3eee6).
line = "if(eq(PLANE,0),226,if(eq(PLANE,1),126,131))"
expr = (f"if(lt(abs(X-W*pow(P,3)),1.5*W/1920),{line},"
        f"if(gt(X,W*pow(P,3)),B,A))")

prev = "v0"
for i in range(1, len(seq)):
    offset = i * (SEG - WIPE)
    chains.append(f"[{prev}][v{i}]xfade=transition=custom:duration={WIPE}:offset={offset:.4f}:expr='{expr}'[x{i}]")
    prev = f"x{i}"

# Loop window: from the end of the first incoming wipe to the same point one cycle later.
start = WIPE
length = len(names) * (SEG - WIPE)
chains.append(f"[{prev}]trim=start={start}:duration={length:.4f},setpts=PTS-STARTPTS[out]")

cmd = [FF, "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", "[out]",
       "-c:v", "libx264", "-preset", "slow", "-tune", "film", "-crf", "14", "-x264-params", "aq-mode=3:aq-strength=0.9", "-pix_fmt", "yuv420p",
       "-movflags", "+faststart", "-tag:v", "avc1", "-an", out]
print(f"{len(names)} sets, hold {SEG - 2 * WIPE:.1f}s, wipe {WIPE}s, loop {length:.1f}s")
subprocess.run(cmd, check=True)
