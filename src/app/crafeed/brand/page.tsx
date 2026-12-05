import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/crafeed/sections";
import { assetGroups } from "@/content/crafeed/assets";
import { brand, caseStudies, clients, posts, resultCards, services, story, testimonials } from "@/content/crafeed/site";

export const metadata: Metadata = { title: "Brand assets", robots: { index: false } };

/** One family (Inter Tight); weight 500 for headings, 400 for text. */
const typeScale = [
  { size: 104, lh: 0.94, label: "Display · 500", sample: "Performance Marketing", w: 500, ls: "-0.045em" },
  { size: 56, lh: 1.05, label: "H2 · 500", sample: "Real Results That Drive Revenue", w: 500, ls: "-0.035em" },
  { size: 30, lh: 1.1, label: "Card name · 500", sample: "Cosmix", w: 500, ls: "-0.03em" },
  { size: 26, lh: 1.4, label: "Quote · 400", sample: "Our growth has more than tripled.", w: 400, ls: "-0.02em" },
  { size: 18, lh: 1.45, label: "Body · 400", sample: "We plan, execute, and optimize paid advertising campaigns across platforms like Meta, Google, LinkedIn, Amazon, and TikTok.", w: 400, ls: "0" },
  { size: 13, lh: 1.5, label: "Eyebrow · 500", sample: "PROVEN PERFORMANCE", w: 500, ls: "0.08em" },
];

const pages = [
  ["/crafeed", "Home"],
  ["/crafeed/work", "Work"],
  ...caseStudies.map((c) => [`/crafeed/work/${c.slug}`, `Case study: ${c.client}`]),
  ["/crafeed/services", "Services"],
  ["/crafeed/about", "About"],
  ["/crafeed/blog", "Blog"],
  ...posts.map((p) => [`/crafeed/blog/${p.slug}`, `Post: ${p.short}`]),
  ["/crafeed/contact", "Contact"],
  ["/crafeed/privacy-policy", "Privacy Policy"],
  ["/crafeed/terms-of-service", "Terms of Service"],
];

export default function BrandPage() {
  const inventory = [
    ["Pages", pages.length],
    ["Case studies", caseStudies.length],
    ["Testimonials", testimonials.items.length],
    ["Blog posts", posts.length],
    ["Services", services.items.length],
    ["Client logos", clients.logos.length],
    ["Hero result cards", resultCards.length],
    ["Headline stats", story.stats.length],
    ["Image files", assetGroups.reduce((n, g) => n + g.files.length, 0)],
  ] as const;

  return (
    <>
      <PageHero eyebrow="Internal" title={<>Crafeed <span className="cr-it">brand assets</span></>} />
      <div className="cr-wrap" style={{ paddingBottom: 96 }}>
        <p className="cr-body cr-measure">
          Everything captured from crafeed.com on 5 Dec 2026: the logo, colours, type, imagery and every page of copy.
          The logo and colours are Crafeed&apos;s own; the layout and type follow Superside&apos;s structure.
        </p>
        <nav className="cr-brand-toc" aria-label="Sections">
          <a href="#inventory">Inventory</a>
          <a href="#logo">Logo</a>
          <a href="#colour">Colour</a>
          <a href="#type">Type</a>
          <a href="#pages">Pages</a>
          <a href="#library">Image library</a>
        </nav>

        <section id="inventory" className="cr-brand-sec" style={{ marginTop: 40 }}>
          <h2 className="cr-h2">Inventory</h2>
          <div className="cr-inv">
            {inventory.map(([label, n]) => (
              <div key={label}>
                <p className="cr-stat__value">{n}</p>
                <p className="cr-stat__label">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="logo" className="cr-brand-sec">
          <h2 className="cr-h2">Logo</h2>
          <p className="cr-body">A forward chevron in three blues, then the wordmark in a navy-to-royal gradient. Only raster files exist today (no SVG on the live site).</p>
          <div className="cr-logo-tiles">
            {[
              { bg: "#ffffff", src: brand.logo, note: "Full colour · 1267×221 PNG" },
              { bg: "#fffef9", src: brand.logoSmall, note: "Small · 150×26 PNG" },
              { bg: "#052b62", src: brand.logo, note: "On navy (needs a light version)" },
            ].map((t, i) => (
              <div key={i} className="cr-logo-tile" style={{ background: t.bg }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- show the file as-is */}
                <img src={t.src} alt={brand.name} />
                <a href={t.src} download style={{ color: t.bg === "#052b62" ? "#cee5fb" : "var(--cr-royal)" }}>{t.note} ↓</a>
              </div>
            ))}
          </div>
        </section>

        <section id="colour" className="cr-brand-sec">
          <h2 className="cr-h2">Colour</h2>
          <p className="cr-body">Sampled from the logo and the live stylesheet. Poppins on warm white, navy headings, teal-to-royal gradient on buttons.</p>
          <div className="cr-swatches">
            {brand.colors.map((c) => (
              <div key={c.hex} className="cr-swatch">
                <div className="cr-swatch__chip" style={{ background: c.hex }} />
                <div className="cr-swatch__meta">
                  <strong>{c.name}</strong>
                  <code>{c.hex}</code>
                  <div>{c.use}</div>
                </div>
              </div>
            ))}
            <div className="cr-swatch">
              <div className="cr-swatch__chip" style={{ background: "linear-gradient(90deg, #00a8ba, #0458ac)" }} />
              <div className="cr-swatch__meta">
                <strong>Old button gradient</strong>
                <code>#00a8ba → #0458ac</code>
              </div>
            </div>
          </div>
        </section>

        <section id="type" className="cr-brand-sec">
          <h2 className="cr-h2">Type</h2>
          <p className="cr-body">One family, Inter Tight (Google Fonts), in two weights. Crafeed&apos;s original site used Poppins.</p>
          <div style={{ marginTop: 24 }}>
            {typeScale.map((t) => (
              <div key={t.label} className="cr-type-row">
                <code>{t.size}px / {t.lh}</code>
                <span style={{ fontSize: t.size, lineHeight: t.lh, fontWeight: t.w, letterSpacing: t.ls }}>
                  {t.sample}
                </span>
                <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--cr-ink-2)", flex: "none" }}>{t.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="pages" className="cr-brand-sec">
          <h2 className="cr-h2">Pages</h2>
          <table className="cr-table">
            <thead><tr><th>Page</th><th>New path</th></tr></thead>
            <tbody>
              {pages.map(([href, label]) => (
                <tr key={href}>
                  <td>{label}</td>
                  <td><Link href={href} className="cr-link">{href}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="library" className="cr-brand-sec">
          <h2 className="cr-h2">Image library</h2>
          <p className="cr-body">Every image file from the live site, in <code>public/crafeed/legacy/</code>. Click a file to open it.</p>
          {assetGroups.map((g) => (
            <div key={g.key} style={{ marginTop: 40 }}>
              <h3 className="cr-h3">{g.label} <span style={{ fontWeight: 400, color: "var(--cr-ink-2)" }}>· {g.files.length}</span></h3>
              <div className="cr-asset-grid">
                {g.files.map((f) => (
                  <a key={f} href={f} target="_blank" rel="noreferrer" className="cr-asset">
                    <div className="cr-asset__img" style={g.key === "partnership" ? { background: "#052b62" } : undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- raw asset preview */}
                      <img src={f} alt="" loading="lazy" />
                    </div>
                    <div className="cr-asset__name">{f.split("/").pop()}</div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
