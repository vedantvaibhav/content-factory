# Rebuild guide: the ShopOS home and Content Factory V2

For the agent building from this repo. It covers two pages, as they stood on 21 December 2026:

| Site | Route | Live | Code |
| --- | --- | --- | --- |
| **ShopOS home** | `/shopos-website` | [open](https://content-factory-liard.vercel.app/shopos-website) | `src/modules/shopos-grid/` |
| **Content Factory V2** | `/v2` | [open](https://content-factory-liard.vercel.app/v2) | `src/components/factory/` |

**How to use this file**

1. Open both live pages first, at 1440 and at 390 wide. Scroll them end to end, slowly. If a live page does not match this file, run this repo ([section 1](#1-run-it)) and use that instead.
2. **Copy the code, then adapt it.** The shaders, the drawing kit and the scroll timings took many rounds to get right. Do not write them again from this description.
3. Use this file to know what exists, why it is that way, and what breaks if you change it.
4. Where this file and the code disagree, the code is right.

The two sites share nothing visually. Never mix their fonts, colours or parts.

**Older guides that no longer match.** `SHOPOS-HANDOVER.md` and `src/modules/shopos-grid/DESIGN.md` describe the ShopOS site before this version (Fredoka, felt art, a cushion film). For how the site looks and what to copy, use this file.

Contents: [1 Run it](#1-run-it) · [2 Move it to another repo](#2-move-it-to-another-repo) · **ShopOS:** [3 The look](#3-shopos-the-look) · [4 The page](#4-shopos-the-page-top-to-bottom) · [5 Light and glass](#5-shopos-light-and-glass) · [6 Art](#6-shopos-art) · **Content Factory:** [7 The look](#7-content-factory-the-look) · [8 The page](#8-content-factory-the-page-top-to-bottom) · [9 The drawing kit](#9-content-factory-the-drawing-kit) · [10 Ink proofs](#10-content-factory-ink-proofs) · [11 Pictures](#11-content-factory-pictures) · **Both:** [12 Rules that keep it working](#12-rules-that-keep-it-working) · [13 Settle before launch](#13-settle-before-launch) · [14 Check-off list](#14-check-off-list)

---

## 1. Run it

```bash
pnpm install
pnpm build
pnpm start
```

Then open `http://localhost:3000/shopos-website` and `http://localhost:3000/v2`. Judge motion and speed on the built site, never on `pnpm dev`.

- Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, Tailwind v4, pnpm. This Next version differs from older ones: read `node_modules/next/dist/docs/` before changing routes or config, as `AGENTS.md` says.
- The only extra package either site uses is `lenis` (smooth scrolling). The glass, silk and drawings are plain WebGL, SVG and CSS. Neither site uses `three`, `matter-js` or an animation library.
- No environment variables, database or API. Both forms open the visitor's own mail app.

---

## 2. Move it to another repo

### ShopOS

| Copy | What it is |
| --- | --- |
| `src/modules/shopos-grid/` | Everything: components, words, styles, fonts |
| `src/app/shopos-website/page.tsx`, `layout.tsx`, `smooth-scroll.tsx`, `about/page.tsx` | The routes |
| `public/images/shopos-grid/` | All art, **including `brands/`**, which the second hero screen uses |
| `public/sounds/shopos-grid/` | The clicks and their licence |

Leave `src/app/shopos-website/contact/`. It is an old page that nothing links to, and it pulls in an earlier site.

Then:

- If the route's folder changes, change its name in `LayoutProps<"/shopos-website">` in `layout.tsx` too, or the types fail.
- Set `HOME` at the top of `content.ts` to the new address. For the root of a domain use `""`, write `HOME || "/"` in `TextPage.tsx`, and narrow the path check in `PageMask.tsx`, which otherwise plays the page change on every link of the domain.
- Keep `"allowJs": true` in `tsconfig.json`. `components/shards.js` is plain JavaScript.
- Case study links (`cases.items[].href` in `content.ts`) point at `/crafeed/work/…`, which exists only in this repo. Put `https://content-factory-liard.vercel.app` in front of them.

### Content Factory V2

| Copy | What it is |
| --- | --- |
| `src/components/factory/` | The whole site |
| `src/app/v2/page.tsx`, `src/app/v2/talk/page.tsx` | The routes |
| `src/components/brand/logo.tsx` | The logo |
| `src/components/site/shopos-egg.tsx` | The small ShopOS credit in the footer (uses Tailwind classes) |
| `src/lib/motion.ts` | `useMediaQuery` |
| `public/v2/` | Pictures, films, `ink/` proofs, `grain.png` |
| `public/brand/shopos-wordmark-ink.svg` | For the footer credit |
| `scripts/ink-proofs.py` | Makes the ink proofs |

The body font, Outfit, is loaded in `src/app/layout.tsx` as `--font-outfit`. Load it in the new repo, or the page falls back to the system font. The paths `/v2`, `/v2/talk` and `/v2/*.jpg` are written into `header.tsx`, `foot.tsx`, `button.tsx`, `pieces.ts` and `factory.module.css` (the grain).

### Both

- The `@/` alias must point at `src/`.
- Both were built on Tailwind v4's base styles (the reset). Without them, spacing, headings, lists and buttons all go wrong. Here `src/app/globals.css` starts with `@import "tailwindcss"`, and the `turbopack.rules` in `next.config.ts` run `@tailwindcss/turbopack` on every CSS file except CSS Modules. There is no PostCSS config. A new repo needs these two pieces, or its own working Tailwind v4.
- These copy lists were tested: both sites were built from them alone in an empty project, and looked the same.
- `src/app/globals.css` sets `scroll-behavior: smooth` on `html`. Code here passes `behavior: "instant"` where a jump must be instant. Keep that.
- All routes are set to `robots: index false`. Remove it when a page goes live for real.

---

## 3. ShopOS: the look

**In three sentences.** Heavy, rounded black type on white paper, with sunlight through a blind moving across it. Objects made of butterfly wing sit around the words, and break into glass near the pointer. Colour arrives only as light: the glow round the mark, the sun, the rays, the silk.

### Colour

Tokens are at the top of `grid.css`, on `.sg`.

| Name | Value | Where |
| --- | --- | --- |
| Paper | `#ffffff` | Hero, About |
| Ink | `#17161a` | All text on light |
| Mute | `#6d6a73` | Small secondary text (About) |
| Night | `#0b0b0c` | Case studies, contact, behind the foot film |
| Ray paper | `#f6f4f0` | Behind the manifesto's rays |
| Grey | `#ebebef` | The manifesto, from its last line on |
| World paper | `#f4f2ee` | The world model |
| Amber | `#f2a33a` | The pen marks in the manifesto, and the contact form's focus lines. Nothing else |

**The six light tones** (`light.ts`), as red, green, blue from 0 to 1. Every glowing thing walks round them, 14 seconds each: `.79 .72 .94` · `.96 .71 .55` · `.95 .72 .78` · `.56 .61 .94` · `.91 .81 .63` · `.83 .65 .91`. None is green.

**Studio colours**, which only tint the sunlight while that studio is pointed at: Herd Unherd `#ff8176` · Content Factory `#eaff9a` · Crafeed `#52a9fe` · 4Lunches `#ffb1c8` · KTLG `#7fe39b` · Sloosh `#ffdc4f`.

**Role colours**, for the turning word in the manifesto: storytellers `#e0262b` · designers `#2463eb` · directors `#f25c05` · technologists `#7a5af0` · humans `#f0307e`.

**World model colours**: `#6f8cff` · `#f7a9c4` · `#ffb27a` · `#b9a3ff`.

### Type

| Use | Font | Weight | Size | Letter spacing | Line height |
| --- | --- | --- | --- | --- | --- |
| Hero line | Cobbler | 700 | 86 units (see below) | −0.02em | 1 |
| Second hero line | Cobbler | 700 | 61 units | −0.02em | 1.04 |
| Manifesto | Cobbler | 700 | clamp(26px, 3.1vw, 46px) | −0.02em | 1.1 |
| World model title | Cobbler | 700 | clamp(24px, 2.9vw, 44px) | −0.04em | 1.05 |
| Contact line | Cobbler | 700 | clamp(40px, 6.4vw, 104px) | −0.035em | 1 |
| Foot links | Cobbler | 700 | clamp(38px, min(7.4vw, 11.6vh), 118px) | −0.045em | 1.02 |
| Header links | Geist | 500 (button 600) | 15.5px, phone 14px | −0.012em | |
| Small line at the hero's foot | Geist | 500 | clamp(15px, 1.18vw, 18px) | −0.012em | 1.3 |
| Contact sentence | Geist | 500 | clamp(21px, 2.1vw, 32px) | −0.025em | 1.62 |
| The site as a file (Agent) | Geist Mono | 400 | 14px | 0 | 1.75 |

- Cobbler comes from `fonts/cobbler-*.woff2`. It is a trial licence: see [section 13](#13-settle-before-launch).
- **Hero units.** On a wide screen `--u` is nine tenths of `min(100vw / 1440, 100svh / 820)`, so the whole hero scales as one picture. Sideways positions use `--ux`, the same but allowed to spread 1.25 times wider on wide windows. At 820px and under it is `min(100vw / 390, 100svh / 760)`. Sizes and positions of the mark, lines and logos are written in these units. The exceptions are the opening wordmark, the small line at the foot and the phone label. Never add another.

**Phone sizes** (820px and under for the hero and manifesto, 760px and under for the rest): hero line 42 units, second line 28.5 units, manifesto clamp(24px, 6.2vw, 32px), world model title 23px, foot links clamp(36px, 11.4vw, 54px).

**Breakpoints.** 820px: hero units, logo positions, manifesto. 760px: arcs, header, dock, world model, foot. 767px: the page-change columns. 700px: the About list. Swiping the case cards depends on touch, not on width.

### Shape and motion

- Big corners `clamp(28px, 2.8vw, 40px)`, small ones 12px, controls fully round.
- Two curves do nearly everything: settle `cubic-bezier(0.16, 1, 0.3, 1)` for what arrives, and spring `cubic-bezier(0.34, 1.5, 0.64, 1)` for things that are pressed or pop.
- Smooth scrolling: Lenis, `lerp: 0.12`.

### Rules

- The ShopOS mark and wordmark are **black or white only**. Colour near the mark is light, never fill.
- No small label ("eyebrow") above a headline. Start with the headline.
- No drop shadows at rest on cards, panels or controls. A case card gets one soft shadow only while pointed at. The cut-out objects keep their own faint one.
- Glass is for controls only: the header button, the dock, the contact button and "Copy markdown". The one other frosted thing is the round name label in the hero. Never a glass card.
- Headlines and lines end with a full stop. Sentence case everywhere.

---

## 4. ShopOS: the page, top to bottom

`components/GridHome.tsx` is the order. **Most words, links, studio and role colours, and the hero's logo positions are in `content.ts`**, and the Agent file is made from it. These live elsewhere:

- `MemoryFlow.tsx`: the second act's words ("One system", "It compounds", "A generation" and so on), "Brand world model", and the four world model colours. The Agent file does not include the second act.
- `Manifesto.tsx`: where each thing pops up. `Dock.tsx`: its button names. `light.ts` and `grid.css`: the light tones and page colours.

**Keep the order.** The contact sheet must be the element right before the foot: the foot film, the dock and the foot's own hiding all watch it. The ids `top`, `work` and `contact` are used by the links.

### Header (`Header.tsx`)

Wordmark left; "Studios", "Studies" and the glass pill "Get started" right. White text with `mix-blend-mode: difference`, so it reads on white, black and film. It slides away once you scroll down past 240px and returns the moment you scroll up.

**It is drawn twice.** Glass inside a `difference` layer has nothing behind it to bend, so a second, identical bar sits underneath and shows only its glass. The dock does the same. If you change the layout of one copy, change the other.

### Opening (`Hero.tsx`)

It plays by itself once, about 3 seconds, and holds the scroll until it is done. A click skips it.

| Time | What happens |
| --- | --- |
| 0 ms | The "ShopOS" wordmark comes up in the middle |
| 550 ms | "Shop" and "OS" part, and the six studio logos pop up in the gap |
| 1850 ms | The two halves leave by the sides; the logos swell out to a ring; the mark and "We roll up taste." rise |
| 3050 ms | Live |

At rest: the glass mark (170 units, 84 on a phone) over the line, six wing logos in a ring, one small line at the foot: "ShopOS acquires creative agencies and accelerates them with context and the best of AI."

- **Pointing at a logo** tints the sunlight to that studio, rewrites the small line, brings a round frosted label with the name (132 units across) that trails the pointer, and enlarges the logo to 1.07. A click opens that studio. On a phone the first tap does all this and the second opens the site. 4Lunches has no link yet, so it opens nothing.
- The logos are shown quieter than their files: `saturate(0.6)`, and 0.9 when pointed at. Not on touch screens.
- Pointing counts only after the pointer has moved 3px, so a logo landing under a resting pointer does nothing.
- Logos lean up to 12° with the pointer, slide by their own depth, and bob by 6px.
- **Letters turn into things** (`Letters.tsx`): letters near the pointer swap for a small object that springs up from its back. It is dealt like cards, so none repeats until all 24 are used. The same on "Stop by and say hi." and the About title.

### Second hero screen

The hero is held for 75vh of extra scroll. After 5% of a screen it turns over: the line becomes "So your brand gets outcomes / never possible before.", the studio logos shrink away, and 33 flat black client logos fan out from the mark in three arcs of 7, 11 and 15. The nearest arc is darkest (opacity .86, then .69, then .52). A phone shows 10 of them. The blind opens and closes over 6.5 seconds.

The list is `arcs` in `content.ts`, as file name and width over height. A wrong ratio makes that logo look too small or too light next to the others.

### Case studies (`Cases.tsx`)

Black rises over the hero. A row of six black cards in a hairline (360 by 460 shape, `clamp(270px, 25vw, 372px)` wide) drifts left, one full turn in 64 seconds, and stops while pointed at. Each card has the client's logo in white and one result. Cosmix and My Avni have no logo file, so their names are set in Cobbler. The photo comes up behind only when pointed at, dimmed to .82 (.74 on touch). On a phone the row is swiped, and the card in the middle shows its photo.

Results are claims about real companies. Use them exactly as written, and never write a new one.

### Manifesto (`Manifesto.tsx`)

Four centred lines on paper with pale rays behind, all there from the start in grey (17% ink). Held while you scroll, 0.6 of a screen per step, 6 steps. Words turn black one after another.

| Line | What pops up round it |
| --- | --- |
| ShopOS is an AI lab. | Nothing |
| We acquire creative studios, and accelerate them with AI. | The six studio logos |
| With AI making everything, standing out takes **meaning, craft and people.** | Four square prints of client work, white border 6px |
| It takes *storytellers* together / to make something **magical.** | Two objects per role |

The amber pen underlines the third line's last words and circles "magical." The role turns every 2.6 seconds, letters flipping in like a station board, and its box glides to the new width so the rest of the line slides. The ground turns from rays to flat grey on the last line.

### World model (`MemoryFlow.tsx`)

"A world model of your brand, that gets better each time." The section is 800svh tall and pinned, so it plays over seven screens of scroll, forwards and back. **There is no video.** One number, `--p` for the first act or `--q` for the second, drives every part through CSS. A first act part has `--a` (when it starts) and `--d` (how long it takes). A second act part has `--b` and `--e` for the same two things.

First act, the first 60% of the scroll:

1. The glass mark alone, large.
2. It moves to the head of a ring that draws itself.
3. **Your brand**: Language, Context, Sources arrive as white pills, and wires run to the ring.
4. **Benchmarks, evals & RL**: three rows are ticked off inside the ring.
5. **Memory, skills & routines**: Memory, Skills, Workflows, Routines wire in.
6. The name in the ring changes to **ShopOS**. The coloured arcs turn (14s) and light runs along the wires.

Second act, the rest:

7. **One system.** The pills go, the ring moves to the centre and fills with soft light.
8. **It compounds.** "A generation", "A studio" and "An outcome" fly in. Each adds a band of light round the ring with a bead circling on it.
9. The mark comes towards you, growing up to 12 times, and night covers the screen.

One line of text under the drawing changes with each step. Pill objects are matched by the pill's name in `MemoryFlow.tsx`: rename a pill in `content.ts` and you must rename it there, or it shows the wrong object.

There are two drawings, `WIDE` (1200 by 700) and `TALL` (600 by 900, at 760px and under), each with its own positions. Change both.

### Contact (`Contact.tsx`)

On the night silk: "Stop by and say hi.", then a sentence to finish: "Hi, I'm *your name* from *your brand* and we'd love help with *our next launch*." Each blank grows with what is typed. The button "Get in touch" opens the visitor's mail with the sentence written out. Nothing is sent from the page. Under it: `hi@shopos.ai` with a copy button, and LinkedIn.

### Foot (`Closing.tsx`, `FootFilm.tsx`)

It waits under the page (`position: sticky; bottom: 0`) and is uncovered as the contact sheet lifts off. A slow film over a butterfly wing fills the screen under a dark gradient. Five large links run down the left: Studios, Pitch to us, Get in touch, Case Studies, Careers. Pointing at one dims the others to .34 and brings in its arrow. The glass mark is bottom right. Last row: "© 2026 ShopOS AI Labs", Instagram, X, LinkedIn.

### Dock (`Dock.tsx`, `agent.ts`, `sound.ts`)

A small glass capsule, bottom left: **Human**, **Agent**, and a speaker.

- **Agent** lays the whole site over the page as one Markdown file, with "Copy markdown". Escape or Human closes it.
- **Sound**: a soft click on press and another on release, at volume 0.32. Each file has four takes and one is picked at random. No sound loads before the first press. The choice is kept in the browser under `shopos-sound`.
- It leaves over the foot, and on a phone while scrolling down.

### About (`TextPage.tsx`, `/shopos-website/about`)

A plain white page: the flat mark (goes home), "About", three paragraphs, then the studios as a list. Pages change behind ten black columns, four on a phone, that rise and drop (`PageMask.tsx`: 550 ms each, 35 ms apart). **Nothing on the new home links to About.** See [section 13](#13-settle-before-launch).

---

## 5. ShopOS: light and glass

| Part | File | How it works | If you touch it |
| --- | --- | --- | --- |
| **The glass mark** | `Orb.tsx` | A WebGL shader. The mark is a formula measured off the brand file, not a picture. White glass, rounded bevel, one highlight; colour only on the bevel and in the glow. Breathes about once every 6 seconds; brighter as the pointer nears | Its canvas is 150% of its box so the glow never meets an edge. It reads the text colour round it to know if it is on light or dark |
| **Night silk** | `Silk.tsx` | A slow warped-noise shader at half size. Used at the end of the world model and behind contact | It is drawn in the frame of the **screen**, not its box. That is why the two pieces look like one cloth with no seam |
| **Blind sunlight** | `Sunshine.tsx`, `.sgb-sunflat` in `grid.css` | One gradient of slats at 192°, tilted, swaying over 15 seconds, with a very wide band of five of the tones behind (70 seconds) | The soft edges are extra stops in the gradient. Do not use `blur()` or `mix-blend-mode` on it: both were removed for speed |
| **Day rays** | `Rays.tsx`, `.sgr` in `grid.css` | Two sheets of slanted bars drifting against each other (80 and 110 seconds), fading from the top right | Manifesto only |
| **Breaking glass** | `Glass.tsx`, `shards.js` | Within 150px of the pointer a logo or object breaks into panes about 58px across that shift it, split its colours and catch the light | One WebGL context draws for all of them. Put `<Glass />` right after its `<img>`, in the same parent. Mouse only |
| **Liquid glass** | `liquid.ts`, `.sg-lq` in `grid.css` | A lens that bends the page at the rim, with red, green and blue bent slightly apart | Only Chromium can do it. Safari and Firefox get the plain blur in `.sg-lq`, which must look finished by itself |

**How the page stays fast.** Shaders draw only while on screen. `Rest.tsx` marks what is off screen with `data-off`, and the CSS pauses every animation inside it. The page holds up to seven WebGL contexts (four marks, two silks, one for the breaking glass). Browsers drop contexts beyond a limit, so do not add one per item.

**Without WebGL** the flat mark shows, and the silk is replaced by plain night. **With reduced motion** the opening is skipped, the shaders' clocks stop, and nothing sways, bobs or breaks. The role word still changes every 2.6 seconds, without the flip.

---

## 6. ShopOS: art

Everything is in `public/images/shopos-grid/`. Cut-outs are `.webp` with a clear background.

| Folder | What | Size |
| --- | --- | --- |
| `patches/` | Six studio logos made of wing, plus `ktlg-light.webp` with cream letters for black | 838 to 1000 px wide |
| `objects/` | Ten small objects for the world model pills: language, context, sources, memory, skills, workflows, routines, generation, studio, outcome | 216 × 216 |
| `roles/` | Ten objects, two per role: book and bubble, pencil and palette, clapper and megaphone, robot and computer, hand and heart | up to 573 px high |
| `things.webp` | One sheet of 24 objects for the letters, 6 across and 4 down | 1152 × 768 |
| `brands/` | Flat client logos, turned black in CSS | varied |
| `cases/` | One photo per case study, and `logos/` | 800 × 1022 |
| `manifesto/` | Four square prints of client work | 1000 × 1000 |
| `foot/` | `evening.mp4`, an 8 second silent loop, and its first frame | 1280 × 720 |
| `flat/shopos.svg` | The mark | 36.5 × 40.4 shape |

### The wing look

Every studio logo and object is made of the same stuff:

- Butterfly wing: fine dark veins branching across the surface, rows of tiny overlapping scales, a slight shimmer between two near colours.
- Thick and rounded, like a paperweight. A thin amber light glows through the edges.
- Lit softly from the upper left. One or two strong colours each, true to the logo's own.
- Straight on for logos; a slight three-quarter turn for objects. Clear background, no ground shadow, no added text.

**The original prompts are not in this repo.** Ask Sai for them before making more. Until then, this starting prompt was written from the finished pictures and has not been tested. Attach `roles/pencil.webp` or `patches/crafeed.webp` as the reference:

> In exactly the same material and lighting as the reference image: OBJECT, IN COLOUR. The whole surface is butterfly wing: fine dark branching veins over rows of tiny overlapping iridescent scales. Thick, rounded and solid like a glass paperweight, with a thin warm amber light glowing through its edges. Soft studio light from the upper left, sharp macro detail. Isolated on a fully transparent background, no shadow on the ground, no text, nothing else in the frame.

`scripts/things-sheet.py` makes the 6 by 4 sheet from two sheets of 12 objects each, 4 across and 3 down. The felt prompts in `DESIGN.md` make the old style: do not use them.

---

## 7. Content Factory: the look

**In three sentences.** A mostly white page where line-drawn machines, seen from one fixed angle, make and move real posts. Dark green ink draws everything, and one bright lime does all the pointing. Colour otherwise comes only from the posts.

### Colour

Tokens are on `.page` in `factory.module.css`. The drawings repeat them in `iso.tsx`.

| Name | Value | Where |
| --- | --- | --- |
| White | `#ffffff` | The page. Most of what you see must stay white |
| Ink | `#0b1f12` | Text, every outline, the numbers board |
| Lime | `#e7ff07` | Buttons, headline pills, machine lids, wheels, rollers |
| Lime, darker | `#c4d800` | Shaded lime faces, the second sweep layer |
| Pale | `#e8ecdc` | Quiet pills, footer bar, close frames |
| Pale, darker | `#d2d8c1` | Dots, labels on the ink board |
| Soft | `#4c5c51` | Small secondary text |
| Drawing greys | `#f6f7f1` front, `#e9ebe1` side, `#e8ebdf` floor tiles | The machines |

**Lime is the one lead colour.** A pink and coral version was tried and rejected. Lime is never text on white.

### Type

- **Rubik 900** for the two giant titles only: "CONTENT FACTORY" at the top (16.7vw, 18.3vw on a phone) and "Start your factory" at the end. Set in `title-font.ts`.
- **Outfit** for everything else: 18px body, 20px from 1280px up. Headlines 600 weight, 30 / 42 / 56px, and the large ones 38 / 54 / 80px, at phone / 768 / 1280.
- Never use Geist Mono on this site.

### Shape and motion

- Outlines are 2px ink. The exceptions: 1.4 in the phone opening, 1.6 in the form page's drawing, and 1.5px `#7c8a80` round form fields. Corners 32px, 40px from 1280px up. Buttons and pills fully round.
- Curves: `cubic-bezier(0.645, 0.045, 0.355, 1)` for sweeps, `cubic-bezier(0.14, 1, 0.34, 1)` for things that arrive.
- **Headline pills** (`headline.tsx`): some words sit on a coloured pill that sweeps in from the left. Two other colours lead, and the pill's own colour covers them 130 ms later. Each next word starts 90 ms after the last. Tones: `lime`, `ink`, `pale`, `white`. A `dot` is an empty pill that starts a line. Nothing else exists.
- **The button** (`button.tsx`): "Talk to us", a lime pill at least 48px high. On hover three large circles (white, darker lime, ink) sweep through and the words turn lime. It is the only button style.
- Smooth scrolling: Lenis, `lerp: 0.11` (`smooth.tsx`).

---

## 8. Content Factory: the page, top to bottom

`src/app/v2/page.tsx` is the order.

| # | Section | File | What it does |
| --- | --- | --- | --- |
| 1 | Header | `header.tsx` | Fixed. The logo gets a white plate after 80px of scroll. Menu in a white outlined capsule; on a phone only the button |
| 2 | Opening | `hero.tsx`, `line.ts`, `line-art.tsx`, `slab.tsx` | A line of machines behind the title. Blank posts go in at the back, finished ones come out, ride three belts and go into a van. A new one every 5.5 seconds, and scrolling speeds it up |
| 3 | "We run your content like a factory" | page | Two short lines |
| 4 | Brand stage | `stage.tsx`, `pieces.ts` | Five sample brands, 4 seconds each, full width. Lead picture with three posts made from it. The old slide wipes upwards |
| 5 | "Every format every day" | `feed.tsx` | Text on the left; on the right a lime window with four columns of posts moving at different speeds, every second one the other way. Three columns on a phone |
| 6 | "It learns what the algorithm rewards" | `floor.tsx`, `floor-art.tsx`, `floor-plan.ts` | The big one. 400lvh tall and pinned, so it is held for three screens of scroll. The camera slides along one long belt past four stops: **Posted, Measured, Learned, Made again** |
| 7 | What we read (no visible title) | `stage.tsx` | Three signal films, 5 seconds each: "We read hooks and formats", "lengths and sounds", "times and trends" |
| 8 | "What has come off the line" | `stats.tsx` | Four numbers counting up over 1.6 seconds, lime on an ink board |
| 9 | "A closer look" | `rail.tsx` | Seven finished posts at their own shapes. Swipe, scroll sideways, arrows or keys. There is no mouse drag |
| 10 | "Start your factory" | `close.tsx` | Giant type scrolls past three frames that settle round one large button. Under 768px wide, under 560px high or with reduced motion it is a plain stacked section |
| 11 | Footer | `foot.tsx` | A pale bar. The small lime post at the right opens the ShopOS credit |

`/v2/talk` is the form: three numbered steps, a drawing, and four fields that open the visitor's mail.

**On the factory floor**

- Winners are always the Zubbo posts, so what goes into the copier matches what comes out. Losers stop at the third stop, an arm pushes them off, they turn back to ink and fall in the bin.
- The bars and the score board show no numbers on purpose. No claim is made there.
- Phones use their own camera stops (`STOPS_TALL`). Change both lists.

**On the stage under 1024px**, the lead picture fills the top 55% (56% on a phone) and the small posts stand below it. The lead is inside a `Clip`, so its height is set on `.campaign > .clip`, and its crop on the `.cover` and `.proof` in it. Set both crops, or the picture jumps as it prints. The signal films use the same rule: film on top, their text card under it.

---

## 9. Content Factory: the drawing kit

The owner's favourite part. **Any new picture on this site must be drawn with it.**

`iso.tsx` places things in plain 3D units and draws them flat: x runs down to the right, y down to the left, z is up. The camera is always `camera(45, 36, scale)`. There is no perspective, so a photo can sit exactly on any face with one CSS matrix (`cam.matrix("front", x, y, z)`).

Parts: `Box`, `Panel`, `Belt`, `Legs`, `Crate`, `Drum`, `Cart`, `Van`. Tones: `paper`, `lime`, `ink`, `floor`.

- **Three greys make it solid.** Top white, front `#f6f7f1`, side `#e9ebe1`, always in that order. Lime faces go `#e7ff07`, `#dbf200`, `#c4d800`.
- **Draw from the back to the front.** There is no depth sorting. The hero has three layers: what is behind (`LineBack`), the machine (`LineMachine`), and the van (`LineFront`). Posts pass between them.
- **A post must fit its belt.** In the opening the belt is 220 wide and no post is wider than 188 or taller than 236 (`standing()` in `line.ts`). On the floor, posts stand along the belt instead of across it: up to 236 tall and 300 long (`floor.tsx`). An earlier version broke this and was sent back.
- Inside a machine a post is cut with `clip-path` to what the slot would show. If you move a machine, move its numbers in `line.ts` or `floor-plan.ts`; never move the drawing alone.
- Positions for wide screens and phones are two sets of numbers, `WIDE` and `TALL` in `line.ts`.
- `useFrame` in `frame.ts` runs every moving part. It works only near the screen and reads sizes only on resize. Use it for anything new that moves.

---

## 10. Content Factory: ink proofs

Every picture starts as an **ink proof**, the same picture in coloured dots on dark ink, and prints into full colour the first time it is seen. This is what makes the page feel like a factory.

How it works, in `clip.tsx` and the "Print" part of `factory.module.css`:

1. The finished picture is underneath. The proof lies on top, cut from above by `--print`.
2. When 45% of the picture is on screen, `--print` goes from 0% to 100% over 1.3 seconds. A 3px lime line with a glow rides the edge.
3. Film plays on the finished picture, only while on screen.
4. Over everything: a soft dark vignette and `grain.png` at 160px.

Where the factory decides instead:

| Place | State |
| --- | --- |
| Going into the machine in the opening | Proof at 30% strength, so the dark title in front stays readable |
| Coming out of it | Printed |
| On the floor's belt | Printed |
| Pushed off the belt | Back to ink over 0.6 seconds |
| Reduced motion | Printed, except the blanks in the opening |

**After adding or changing any `public/v2/*.jpg`, make its proof** or a broken image shows:

```bash
uv run --with pillow --with numpy python scripts/ink-proofs.py
```

It writes `public/v2/ink/<same name>.webp`: 76 dots across the short side, 8px a dot. Proofs are never resized, or the dots turn to mush.

---

## 11. Content Factory: pictures

All posts are for five made-up brands: **Hushel** (home), **Blipo** (tech), **Norrow** (fashion), **Zubbo** (food), **Ovvie** (beauty). The page says so under the rail: keep that line.

- The one list is `pieces.ts`: id, format, shape, alt text, and a film if it has one. File names are the ids.
- Shapes: 9:16, 4:5, 1:1, 16:9. Lead pictures are `<brand>-stage.jpg`, 2400 × 1350.
- Films are 4 second silent loops at 24 frames a second. The still is the film's own first frame, so the swap cannot be seen.
- Every picture was made in Sloosh. **All prompts are in `research/cf-assets.md`.** Use them and the listed references to make more in the same style.
- Do not show one post twice in the same view. The owner notices.

`research/mindrobotics-teardown.md` and `research/cf-mapping.md` explain which part of the reference site each section comes from.

---

## 12. Rules that keep it working

| Never | Because |
| --- | --- |
| Set a picture's still on a different frame than its film starts on | The swap jumps |
| Add `blur()` or blend modes to large moving layers | Scrolling stutters. The few already there (the header, the dock, the light inside the world model's ring) were measured and are fine |
| Add a WebGL context per item | Browsers drop the oldest, and the mark disappears |
| Rename `--p`, `--q`, `--k`, `--print` or a `data-` state without searching the CSS | The CSS reads them. Nothing will report an error |
| Change only the wide or only the phone positions | Each site keeps two sets |
| Let a sticky section's parent clip with `overflow: hidden` | The pinning stops. Use `overflow: clip` |
| Remove the reduced motion rules | Each moving part has its own still state |

Left over in the ShopOS code, and safe to clear: in `content.ts`, the block `clients` (its six logos are hidden by CSS but still downloaded), and the keys `hi`, `hero.then.line`, `cases.title`, `cases.read`, `cases.items[].tone`, `contact.social`, `contact.careers`, `contact.pages`, `contact.city`, `contact.time`, `contact.scene`, and `closing.line`, `closing.sub` and `closing.go`. `leaves.webp`, `brands/color/` and the brand files not named in `arcs` are not used either. `ktlg-light.webp` is downloaded but cannot be seen in practice. To remove `clients`, take its loop out of `Hero.tsx` too.

Measured on 21 December 2026 in desktop Chrome on a Mac, scrolling at a steady pace: 16.7 ms a frame at the median on both pages (60 a second). On ShopOS 12 of 919 frames ran over 34 ms; on Content Factory none did.

---

## 13. Settle before launch

**Must be done**

- [ ] **Cobbler is a trial font.** Buy the full licence, or change the font in `fonts.ts` (one place). Fredoka, from Google, is free and was the owner's earlier pick.
- [ ] `/v2/talk` writes to a placeholder address, `hello@contentfactory.example` (`talk-form.tsx`).
- [ ] The four numbers in `stats.tsx` need confirming by the owner. Do not present them as fact until then.
- [ ] Remove `robots: index false`. Write a description for the ShopOS pages, and make a share image for both sites: today they show Content Factory's. Set the real domain in `src/config/site.ts`, which still says `example.com`.
- [ ] Give 4Lunches a link, and decide whether Content Factory opens the home page or `/v2` (`patches` in `content.ts`).
- [ ] Try both on a real iPhone and a real Android phone. They have only been tested in desktop browsers at phone size.
- [ ] Listen to the click sounds.

**Ask the owner.** This version changes things they had chosen before:

| Now | Chosen before |
| --- | --- |
| The section says "A world model of your brand" and "Brand world model" | "Memory", and not "brand world model" |
| Headlines in Cobbler, text in Geist | Fredoka and Manrope |
| The header button says "Get started" | "Get in touch" |
| The foot has Careers and no About link | About in the foot, no Careers for now |
| "Ideas, Art & Technology." is gone from the end | It was the closing line |

---

## 14. Check-off list

**ShopOS**, at 1440 and at 390 wide:

- [ ] The opening plays once, and a click skips it
- [ ] Pointing at each of the six logos tints the sun, changes the small line and shows the name
- [ ] Logos break into glass near the pointer, and letters turn into objects
- [ ] One scroll on, 33 black logos (10 on a phone) fan out from the mark, evenly weighted
- [ ] Cards drift, stop when pointed at, and show their photo
- [ ] Manifesto words turn black in order; five roles turn, each with two objects
- [ ] The world model plays forwards and backwards with no jump, and ends in night with no seam before "Stop by and say hi."
- [ ] The sentence opens a mail to `hi@shopos.ai`
- [ ] The foot is uncovered from below, and its film plays
- [ ] Agent shows the file, Copy works, Escape closes it, and the speaker mutes the clicks

**Content Factory**, at 1440, 768 and 390 wide:

- [ ] "CONTENT FACTORY" is easy to read at every moment of the loop
- [ ] In the opening no post is wider or taller than its belt allows, and posts go fully into the van
- [ ] Every picture prints from ink to colour once, with the lime line
- [ ] Below 1024px the lead picture stops above its three posts
- [ ] The floor's four stops each show their own words; losers turn to ink and fall in the bin
- [ ] The page still reads as mostly white, with lime as the only lead colour

**Both**

- [ ] `pnpm build`, `npx tsc --noEmit` and `npx eslint src` on the copied folders are clean
- [ ] No failed requests after scrolling to the very end
- [ ] No sideways scrolling at 390
- [ ] Safari: glass controls show a clean blur, and every picture loads
- [ ] With reduced motion on, everything can still be read, and only the role word changes by itself
- [ ] Side by side with the live page, it looks the same
