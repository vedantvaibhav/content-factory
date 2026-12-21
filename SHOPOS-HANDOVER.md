# Moving the ShopOS website into another repo

> **Out of date.** The site was redesigned on 21 December 2026. Use [`SITES-GUIDE.md`](SITES-GUIDE.md) instead. The list below misses `public/sounds/` and tells you to delete `brands/`, which the site now needs.

For the agent doing the move. This repo holds several sites. You want **one** of them: the ShopOS website, live at https://content-factory-liard.vercel.app/shopos-website. Copy the parts listed here into the main ShopOS repo, wire them up, and open a pull request there. Change nothing in this repo.

The list is tested: these files alone, in an empty Next.js app, build and match the real site element for element on desktop and phone.

## 1. Copy these

| From this repo | What it is |
| --- | --- |
| `src/modules/shopos-grid/` | The whole site: components, words (`content.ts`), styles (`grid.css`), fonts (`fonts.ts`), design guide (`DESIGN.md`) |
| `src/app/shopos-website/page.tsx` | The home |
| `src/app/shopos-website/about/page.tsx` | The About page |
| `src/app/shopos-website/layout.tsx` | Adds the change of page (black columns) |
| `src/app/shopos-website/smooth-scroll.tsx` | Smooth scrolling for the home |
| `public/images/shopos-grid/` **except `brands/`** | Every picture and film it uses, about 10 MB |

From the root of this repo, with `MAIN` set to the main repo's folder:

```bash
MAIN=/path/to/main-repo
mkdir -p "$MAIN/src/modules" "$MAIN/src/app/shopos-website/about" "$MAIN/public/images"
cp -R src/modules/shopos-grid "$MAIN/src/modules/"
cp src/app/shopos-website/{page,layout,smooth-scroll}.tsx "$MAIN/src/app/shopos-website/"
cp src/app/shopos-website/about/page.tsx "$MAIN/src/app/shopos-website/about/"
cp -R public/images/shopos-grid "$MAIN/public/images/" && rm -r "$MAIN/public/images/shopos-grid/brands"
```

## 2. Leave these behind

- `src/app/shopos-website/contact/`: an old contact page. Nothing links to it, and it pulls in an older 3D site.
- `src/modules/glass-home/`, `shopos-folio/`, `shopos-xp/`: earlier ShopOS designs.
- `public/images/shopos-grid/brands/`: logos from a brand grid that was removed.
- Every other route and folder: `4lunches`, `crafeed`, `herdunherd`, `book`, `brand`, the Content Factory home and the rest.
- `src/app/globals.css` and `src/app/layout.tsx`: they belong to Content Factory.
- `three`, `@react-three/*`, `matter-js`, `clsx`, `tailwind-merge`: the ShopOS site uses none of them.

## 3. What it needs

- **Next.js App Router and React 19.** Built on Next 16.4.6 and React 19.3.0. `LayoutProps<'/shopos-website'>` in `layout.tsx` is a type Next generates; on a version without it, use `{ children: React.ReactNode }`.
- **One package:** `lenis` (`^1.3.30`).
- **The `@/` alias** pointing at `src/`. Only the route files use it. If the main repo has no `src/`, move the folders and change those imports.
- **Fonts:** Fredoka and Manrope through `next/font/google`. Nothing to add.
- **No environment variables, database or API.** The contact sentence opens the visitor's own mail app, addressed to `hi@shopos.ai`.
- **Tailwind's reset.** The site uses no Tailwind classes, but it was built on top of Tailwind's base styles. If the main repo has Tailwind v4 with its base styles on, do nothing. If not, add this file and import it in `src/app/shopos-website/layout.tsx`:

```css
/* reset.css */
@layer reset {
  *, ::before, ::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
  html { line-height: 1.5; -webkit-text-size-adjust: 100%; }
  h1, h2, h3 { font-size: inherit; font-weight: inherit; }
  a { color: inherit; text-decoration: inherit; }
  ul { list-style: none; }
  b { font-weight: bolder; }
  img, svg, video { display: block; vertical-align: middle; }
  img, video { max-width: 100%; height: auto; }
  button, input { font: inherit; letter-spacing: inherit; color: inherit; border-radius: 0; background: transparent; }
  ::placeholder { opacity: 1; }
}
```

This reset is global. If other pages in the main repo rely on the browser's default styles, scope it under `.sg` and `.sg-mask` instead.

## 4. Change these in the main repo

1. **The address.** Ask the owner where the site should live. If it isn't `/shopos-website`:
   - Set `HOME` at the top of `content.ts`. Use `""` for the root of the site, then write `HOME || "/"` for the logo's link in `TextPage.tsx`.
   - Rename the route folder to match, and the path in `LayoutProps<…>`.
   - At the root, narrow the check in `components/PageMask.tsx`. It plays the page change for every link whose path starts with `HOME`, which at the root is every link on the domain. Limit it to the home and `/about`.
2. **Case study links.** `cases.items[].href` in `content.ts` points at `/crafeed/work/…`, which exists only in this repo. Put `https://content-factory-liard.vercel.app` in front of each, or they will 404.
3. **Search engines.** Both pages set `robots: { index: false, follow: false }`, because this was a preview. Remove it when the site goes live for real, and add a description and a share image. There are none yet.
4. **The main repo's own header and footer.** This site brings its own. If the root layout adds them, put these routes in a route group with a bare layout.

## 5. How it is put together

The home, top to bottom, is `components/GridHome.tsx`:

| Component | What it does |
| --- | --- |
| `Hero` | White. The wordmark parts, felt studio logos pop out, "We roll up taste." One scroll on, a second line over brand logos. Pointing at a logo turns the screen its colour |
| `Cases` | Black. A slow row of cards; the photo shows on hover, or for the middle card on a phone |
| `Manifesto` | White. Read line by line as you scroll |
| `Memory` | Grey. Six felt cushions stack up, then a black cover marked OS comes down over them |
| `Contact` | Black foot with the sentence to fill in, then a last screen of film |
| `SayHi` | The "Get in touch" pill in the corner |

- **All words, links, colours and logo positions are in `content.ts`.** Change them there, not in the components.
- **Read `DESIGN.md` before changing how anything looks.**
- **Memory is a film driven by scrolling.** The numbers at the top of `Memory.tsx` match `memory/stack.mp4` frame by frame, and both films have a keyframe on every frame. Don't re-encode or compress them, or scrubbing will stutter.
- **Styles** are plain CSS, with every class starting `sg`. Global rules in the main repo for `a`, `h1`, `button` and so on can still leak in, so check for that first if something looks off.
- **Reduced motion** is handled throughout. Keep it.

The scripts that made the pictures stay here: `scripts/memory-stack.py`, `case-art.py`, `things-sheet.py`, `leaf-shadow.py`. The site doesn't need them to run.

## 6. Check before opening the pull request

- [ ] The build and type check pass, and no file imports from `glass-home`
- [ ] No 404s in the network tab after scrolling the home to the very end
- [ ] The opening plays, then the second line appears one scroll on
- [ ] Pointing at each hero logo changes the colour and the line at the foot
- [ ] Memory: six cushions, then the OS cover, then black; the list on the left jumps to each
- [ ] "Get in touch" goes to the foot, and the sentence opens a mail to `hi@shopos.ai`
- [ ] About opens through the black columns, and its logo leads back
- [ ] All of it again at 390 px wide, with no sideways scrolling
- [ ] Side by side with the [live site](https://content-factory-liard.vercel.app/shopos-website), it looks the same
- [ ] The main repo's other pages haven't changed

## 7. Ask the owner

- Where should the site live: `shopos.ai` itself, or a path on it?
- Is the copy final? Some of it, including the Memory lines, is still a draft.
- Should the studio and case study links keep pointing at `content-factory-liard.vercel.app`?
