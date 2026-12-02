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
- `public/hero-loop/`: the hero loop (720p / 1080p / 1440p, Topaz-upscaled)
- `public/work/`, `public/factory/`, `public/closer/`: pictures
- `blender/`: hero source: the Blender scene (`hero-loop.blend`), set plates, stills, the Seedance clips (`sd-clips/`) and their 4K upscales (`sd-clips-up/`)
- `scripts/stitch_hero.py`: builds the hero loop from the clips (eased line wipe, grade, seamless loop)
- `scripts/render_stills.py`: renders one held still per set from the Blender scene

Render frames, master videos and archived renders are not committed (see `.gitignore`); they can be
regenerated from `blender/` with the scripts.
