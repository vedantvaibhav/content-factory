# Content Factory

Marketing site for Content Factory, a shopOS studio: an autonomous production studio and creative
team that runs 24/7, with a Content Factory for channels and a CRO Factory for catalogs.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4 (colour tokens in `src/app/globals.css`, `cf-*`)
- Unbounded (headlines) + Outfit (body) via `next/font`
- pnpm

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Pages

- `/`: the homepage
- `/book`: Book a call
- `/design-system`: the design rules, tokens, type, motion and components (start here before changing anything)
- `/storyboard`, `/fonts`, `/brand`: internal review pages from the design process
- `/crafeed`: the revamped crafeed.com, with all of Crafeed's content. `/crafeed/design-system` holds its design rules, tokens, type, motion and components; `/crafeed/brand` is the asset library; `docs/crafeed/inventory.md` lists what was captured
- `/shopos-website` (the ShopOS site) and `/v2` (Content Factory V2): how both are built, their look, and how to move them to another repo: [`SITES-GUIDE.md`](SITES-GUIDE.md)

## Structure

- `src/app/page.tsx`: homepage sections (to-do, factories, work, results, closer)
- `src/app/design-system/`: the design system page; `rules.ts` is the single source for the rules and the Markdown export
- `src/components/site/`: hero (`scroll-hero`), to-do (`todo-scroll`), work grid, progressive blur, footer and its snap, nav
- `src/components/brand/logo.tsx`: the wordmark
- `public/hero-loop/`: the hero loop (`hero-sign-*`: 720p / 1080p / 1440p)
- `public/work/`, `public/factory/`, `public/closer/`: pictures
- `blender/`: hero source: the Blender scene (`hero-loop.blend`), set plates, stills, the Seedance clips (`sd-clips/`) and their 4K upscales (`sd-clips-up/`)
- `scripts/stitch_hero.py`: builds the hero loop from the clips (eased line wipe, grade, seamless loop)
- `scripts/render_stills.py`: renders one held still per set from the Blender scene

### Hero loop, current pipeline (no video generation)

1. `blender/signs/<set>.png`: one still per set with "Content so good" in the scene, its own seat
   and warm skin (image model, from the Blender stills as reference).
2. `scripts/tools/mask.swift`: subject matte with the macOS Vision cut-out
   (`swiftc -O scripts/tools/mask.swift -o mask && ./mask in.png in-mask.png`).
   The seat (and anything that sits with him, like the TV-room dog) gets its own matte, so he and
   his seat can leave the room together: `blender/seats.json` holds a box + points per set, and
   `uv run --python 3.12 --with "rembg[cpu]" python scripts/seat_mattes.py` writes
   `<set>-seat.png` next to each still (SAM; the first run downloads ~375 MB of weights).
   `scripts/mattes.py` merges the two.
3. `python3 scripts/prep_sets.py`: splits each still into `blender/layers/<set>/` (him + seat, the
   set with them filled out, the sign-off frame). Sign boxes and flicker frames live in `blender/sets.json`.
4. `Blender -b --factory-startup -P scripts/build_living.py`: a seamless 4 s loop per set
   (camera drift + parallax, breathing, sign flicker), about 4 minutes for all ten.
5. Live hero (what the site shows): one scene, the gadget shop, marked `"live": true` in
   `blender/sets.json` (its red neon is taken out by "decolor"/"erase" there, and "face" marks his
   eyes and brows). `blender/lookup/<set>.png` is him looking up at the viewer (image model, from
   the sign still), cut out with the same mask tool. After any change, in order:
   `python3 scripts/prep_sets.py 02-neonshop` (cuts him and the look-up pose tight, fills his spot
   in the room with real room from the look-up still), `python3 scripts/flow_pose.py 02-neonshop`
   then `Blender -b --factory-startup -P scripts/build_lookup_anim.py -- 02-neonshop` (the move
   between the poses), then `python3 scripts/export_live.py` (writes `public/hero-live/` for the live
   sets). `src/components/site/live-hero.tsx` draws it in WebGL2: he breathes and keeps scrolling
   his phone, blinks, glances and raises his brows now and then, the sign shimmers every 5–10 s; as
   soon as you scroll he puts the phone down and looks up at you while the whole picture goes down
   into a box under the headline, and back to his phone at the top. Without WebGL2, or under reduced
   motion, the poster still stands in.
6. Older fallback video (the ten-set loop, not used by the site now): encode each to
   `blender/living-clips/<set>.mp4`, then
   `OFFSETS='{}' GRADE=0 UNSHARP=0.25 OUT_W=2560 python3 scripts/stitch_hero.py blender/living-clips out.mp4 <sets…>`
   and `scripts/encode_hero.sh out.mp4 public/hero-loop/hero-sign`.

Render frames, master videos and archived renders are not committed (see `.gitignore`); they can be
regenerated from `blender/` with the scripts.
