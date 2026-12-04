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
3. `python3 scripts/prep_sets.py`: splits each still into `blender/layers/<set>/` (him, the set
   with him filled out, the sign-off frame). Sign boxes and flicker frames live in `blender/sets.json`.
4. `Blender -b --factory-startup -P scripts/build_living.py`: a seamless 4 s loop per set
   (camera drift + parallax, breathing, sign flicker), about 4 minutes for all ten.
5. Live hero (what the site shows): `blender/lookup/<set>.png` is him looking up at the viewer
   (image model, from the sign still), cut out with the same mask tool; then
   `python3 scripts/export_live.py` writes `public/hero-live/` (WebP layers + `manifest.json` with
   flicker frames, breathing pivot and eye positions). `src/components/site/live-hero.tsx` draws it
   in WebGL2: parallax, breathing, sign flicker, the line wipe, and on scroll he stops, looks up and
   his eyes pop. The video below is the fallback when WebGL2 is missing.
6. Fallback video: encode each to `blender/living-clips/<set>.mp4`, then
   `OFFSETS='{}' GRADE=0 UNSHARP=0.25 OUT_W=2560 python3 scripts/stitch_hero.py blender/living-clips out.mp4 <sets…>`
   and `scripts/encode_hero.sh out.mp4 public/hero-loop/hero-sign`.

Render frames, master videos and archived renders are not committed (see `.gitignore`); they can be
regenerated from `blender/` with the scripts.
