# herdunherd × toyfight structure: spec

What was taken from toyfight.co is structure, layout, timing and interaction. Everything you read or see is herdunherd's: copy, 3D model, illustrations and stickers. Fonts are free stand-ins behind CSS variables, so licensed files can be dropped in later (see "Fonts").

## Tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `rgb(250 246 239)` | page |
| `--ink` | `rgb(13 13 14)` | text, dark panels |
| `--chip` | `rgb(236 232 224)` | default chip fill |
| `--soft` | `rgb(241 237 231)` | type on ink, palette drawer |
| `--lav` | `rgb(233 227 243)` | chip tone |
| `--pink` | `rgb(255 216 245)` | pink text on ink |
| `--yellow` | `rgb(255 244 144)` | tags, role chip |
| `--peach` | `rgb(253 237 212)` | tags, careers card |

Radii: logo 4px, mono tags 2px, box chips 2px, pill chips 999px. Header height 38px, top offset 32px, side gutter 39px.

## Fonts

| Role | toyfight | Stand-in | CSS variable to override |
|---|---|---|---|
| Headlines | FK Raster Grotesk | Funnel Display (8 more on /herdunherd/type) | `--hu-font-head` |
| UI, nav, long copy | Spezia Condensed | Inter (4 more on /herdunherd/type) | `--hu-font-body` |
| Labels, tags, captions, hero foot (subtext) | Spezia Mono | Geist Pixel (Geist Mono fallback) | `--hu-font-mono` |

To use licensed files: add `@font-face` rules and set the variable on `.hu`, e.g. `--hu-font-head: "FK Raster Grotesk"`.

## Motion

- **Columns**: the loader and page transitions share one mask (`transition-mask.tsx`): ten full-height `--ink` columns (four under 768px), `scale(1.05, y)` from the bottom edge, 0.8s each, 50ms apart left to right. Measured frame by frame on toyfight.co.
- **Loader**: the columns start up. When the page and the 3D model are ready (at least 900ms), they drop to the bottom with an expo-in ease, `cubic-bezier(0.7, 0, 0.84, 0)`. toyfight's LOADING / PLS / WAIT pills are left out on purpose.
- **Page transition**: the columns rise from the bottom with an expo-out ease, `cubic-bezier(0.16, 1, 0.3, 1)`. The next page loads behind them, black for at least 450ms, then they drop away like the loader. Reveals wait for `hu-loading` to clear.
- **3D**: the computer follows the pointer only. Scrolling doesn't move it. It is recoloured at runtime (glossy magenta body, periwinkle parts, navy instead of black, sticker colours; see `PALETTE`/`OVERRIDES` in computer-stage.tsx). About every 12s when idle, and on click, it plays a slot machine: the right antenna pulls like a lever, three reels spin on the screen and land on a match, and a sticker card prints from a slot under the screen, hangs for 3.4s, then slides back.
- **Headlines**: plain words, no fills; each word rises from a mask, 70ms apart, 1100ms `cubic-bezier(.19,1,.22,1)`. The headline font can be switched on /herdunherd/type.
- **Accent**: pink only. Soft pink for fills, strong pink for accent words.
- **Paragraphs**: split into lines; each line rises from a mask, 80ms apart, when it scrolls into view.
- **No fills**: nav links, tags, filters and buttons are plain text; pink marks the one that is on. The header uses difference blending so it reads over light and dark.
- **Nav**: right-aligned text links in Funnel Display; an underline draws in on hover and stays on the current page. The logo is the wordmark alone (no symbol on either side), small, and never moves.
- **Text reveals**: every piece of text rises from a mask at its own bottom edge as it scrolls in (headlines by word, paragraphs by line, everything else as a block via AutoReveal), 0.9s `cubic-bezier(0.2, 0.8, 0.2, 1)`, once. No fades or stripe wipes.
- **Footer**: hot pink (`--pink-ink`), sticky under the page and uncovered at the end; its text rises in each time. No link columns: about line, page links, then the ShopOS Labs credit. Giant wordmark in deeper pink (--foot-deep), only its top showing, fading off the bottom with a linear-gradient mask, no blur. ShopOS Labs credit under the links: ShopOS logo over a pixel loading bar. Header shows the symbol left of the wordmark. Work and connect fill the first screen so the footer only follows a full view.
- **Headlines**: two lines at most on desktop, except the home hero.
- **Rules page**: the full design system lives at /herdunherd/design-system (rules in `design-system/rules.ts`).
- **Footer chip line**: hovering a chip cycles its word through alternatives.
- **"/" terminal**: a drawer on the right. Commands go to pages, plus `negative` (invert), `bw` (grayscale) and `reset`.
- **Smooth scroll**: Lenis.

## Pages

| toyfight | herdunherd | Notes |
|---|---|---|
| `/` | `/herdunherd` | 3D hero over the headline; dark intro and a reel panel; two featured cards plus a Latest list; three testimonials |
| `/services` | `/herdunherd/services` | big serif headline with inline sprites; four sections with a sticky dark media panel; client list; sticker pile with physics |
| `/work` | `/herdunherd/work` | horizontal accordion of dark tiles; filter list |
| `/work/[slug]` | `/herdunherd/work/[slug]` | sticky left column, media grid on the right |
| `/connect` | `/herdunherd/connect` | two-line headline and direct email; a form that opens a filled-in email |
| `/careers/[role]` | `/herdunherd/careers/[role]` | contents list with scroll-spy, role chip, ✕ bullets |
| `/news/[slug]` | `/herdunherd/news/[slug]` | coloured chip title, dark media panel, sticky meta column |
| `/privacy-policy` | `/herdunherd/privacy-policy` | contents list, serif body |
| `/store` | none | excluded |

The old `/studio`, `/about` and `/book` redirect to services or connect. `/brand` is kept but not linked in the nav.
