# Crafeed: what's on crafeed.com today

Captured on 5 Dec 2026. Everything below is rebuilt at `/crafeed` with the existing brand kept as-is
(logo, colours, Poppins). The new visual direction hasn't been chosen yet. Every page reads its copy from
`src/content/crafeed/`, so a restyle only touches `src/app/crafeed/crafeed.css` and the components.

## Where things live

| What | Where |
| --- | --- |
| All copy (hero, stats, services, case studies, testimonials, about, contact, footer) | `src/content/crafeed/site.ts` |
| Long-form copy (4 blog posts, privacy policy, terms) | `src/content/crafeed/longform.ts` (generated, verbatim) |
| List of every image file | `src/content/crafeed/assets.ts` |
| Image files (same folders as the live `/assets/images/`) | `public/crafeed/legacy/` |
| Styles and design tokens | `src/app/crafeed/crafeed.css` (all tokens on `.cr`) |
| Components | `src/components/crafeed/` |
| Brand assets page (logo, colour, type, page map, image library) | `/crafeed/brand` |

## Pages

| Live URL | Rebuilt at |
| --- | --- |
| `/` | `/crafeed` |
| `/work/` | `/crafeed/work` |
| `/case-study-cosmix/`, `-necesera/`, `-dressfolk/`, `-odd/`, `-myavni/`, `-petsy-new/` | `/crafeed/work/{cosmix, necesera, dressfolk, odd-giraffe, my-avni, petsy}` |
| `/services/` | `/crafeed/services` |
| `/about/` | `/crafeed/about` |
| `/blog/` | `/crafeed/blog` |
| `/blog-potential-of-podcast-advertising/` etc. (4 posts) | `/crafeed/blog/{slug}` |
| `/contact/` | `/crafeed/contact` |
| `/privacy-policy-fb-app/`, `/terms-of-service-fb-app/` | `/crafeed/privacy-policy`, `/crafeed/terms-of-service` |

`redirects` in `site.ts` maps every old URL to its new path, ready for when this replaces the live site.

## Content counts

- Homepage sections, in order: hero + scrolling result cards, client logos, Our Story + 4 stats,
  platform partners, services, case studies, We Value Partnerships, testimonials, contact, blog.
- 6 case studies (challenge + result each), 6 testimonials with portraits, 6 services with icons,
  6 hero result cards, 4 headline stats, 42 client logos, 6 platform-partner badges,
  6 partnership tiles, 4 blog posts, 2 legal pages, 3 offices.
- 104 image files (11 MB).

## Brand as it stands

- **Logo:** a forward chevron in three blues plus the "Crafeed" wordmark in a navy-to-royal gradient.
  Only PNGs exist (1267×221 and 150×26). There is no SVG and no version for dark backgrounds.
- **Colour:** navy `#052b62`, royal `#0458ac`, steel `#2c6094`, chevron blue `#1a8cff`, teal `#00a8ba`,
  aqua `#4cdcec`, ice `#cee5fb`, ink `#323232`, warm white `#fffef9`. Buttons use a teal-to-royal gradient.
- **Type:** Poppins 200/400/500/600/700 (Google Fonts).
- **Voice:** casual and warm ("creative misfits", "7K+ cups of chai", "Let's talk over a chai!"),
  results-led (every case study title is a metric), with emoji in the case-study titles.

## Problems on the live site (worth fixing in the revamp)

Copy is kept verbatim in the rebuild unless noted, so these are decisions for you.

1. **Blog thumbnails swapped:** the Podcast post shows the Personal Branding cover and vice versa.
   *Fixed in the rebuild.*
2. **Leftover old name:** About says "At Ikigai, we marry creative campaign ideas…". The legal pages are
   written for "Ikigai Chase Software", list an Aurangabad address and `grow@ikigaichase.com`, and are
   titled for a Facebook app (`-fb-app`). The footer says "Crafeed (Ikigai Chase)".
3. **About page eyebrow says "Our Services"** above "The Storytellers".
4. **Typos:** "stratergies" on the Services page (the homepage spells it right; the rebuild uses that),
   "stationary creatives" (should be stationery), "Average ROAs" (ROAS), "Not only that , we",
   "take ownership of the whatever", the title "Crafeed |Performance…" (missing space).
5. **SEO:** the meta description is empty, the share image is the 32×32 favicon, and keywords is just "Crafeed".
6. **Accessibility:** every testimonial photo has the alt text "Sinal Shah"; client logos have no alt text.
7. **Broken file:** `safari-pinned-tab.svg` returns an HTML page (not captured).
8. **Contact form** posts to `contact-form-handler.php`. The rebuild opens the visitor's mail app with the
   message filled in until a real backend is picked.
9. **Stat claims to check:** "120+ clients", "5.2 average ROAS", "30M+ ad spends handled" (currency
   not stated), "7K+ cups of chai".
10. **Old blog content:** the four posts are general SEO articles (e.g. "Facebook has 2.3 billion monthly
    users") and have no dates or authors.
