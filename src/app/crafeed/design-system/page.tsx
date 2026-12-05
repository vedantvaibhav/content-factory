import type { Metadata } from "next";
import Link from "next/link";
import { CrImg } from "@/components/crafeed/img";
import { CountUp, Reveal, RevealText } from "@/components/crafeed/motion";
import { ScrollWrite } from "@/components/crafeed/scroll-write";
import { brand, cta, partnerBadges, platformPartners, resultCards, services, story } from "@/content/crafeed/site";
import { CopyButton, SectionTabs, Swatch, TypeTester } from "./ds-client";
import { never, rules, rulesMarkdown, settled, voice } from "./rules";

export const metadata: Metadata = {
  title: "Design System",
  description: "The rules, colours, type, motion and pieces every Crafeed page is made of.",
  robots: { index: false },
};

const sections = [
  { id: "overview", label: "Overview" },
  { id: "voice", label: "Name and Voice" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Typography" },
  { id: "motion", label: "Motion" },
  { id: "components", label: "Components" },
  { id: "mark", label: "Mark" },
  { id: "imagery", label: "Imagery" },
  { id: "files", label: "Files" },
];

const colours = [
  { name: "Paper", token: "--cr-paper", value: "#fffef9", use: "Every page background" },
  { name: "Ink", token: "--cr-ink", value: "#060d1f", use: "Headlines and body text", dark: true },
  { name: "Ink 2", token: "--cr-ink-2", value: "#454f66", use: "Secondary text, the line under a headline", dark: true },
  { name: "Ink 3", token: "--cr-ink-3", value: "#7a8399", use: "Meta, captions, testimonial body", dark: true },
  { name: "Deep", token: "--cr-deep", value: "#02050d", use: "Top of every dark gradient", dark: true },
  { name: "Royal", token: "--cr-royal", value: "#0458ac", use: "Logo blue: links, hovers, gradient start", dark: true },
  { name: "Footer blue", token: "--cr-grad-dark end", value: "#0a3474", use: "Bottom of dark bands, the footer bar", dark: true },
  { name: "Teal", token: "--cr-teal", value: "#00a8ba", use: "End of the accent-phrase gradient", dark: true },
  { name: "Aqua", token: "--cr-aqua", value: "#4cdcec", use: "The one accent: Free Audit on dark, selection" },
  { name: "Sky", token: "--cr-sky", value: "#cfe3fb", use: "Home stories band" },
  { name: "Grey", token: ".cr-band-grey", value: "#eff1f4", use: "Chai CTA, Services stories" },
  { name: "Lilac", token: "--cr-lilac", value: "#e3dcff", use: "Story split band" },
  { name: "Mint", token: "--cr-mint", value: "#d4f3e1", use: "Article tags" },
  { name: "Sand", token: "--cr-sand", value: "#f2ebdd", use: "Image placeholders, work tiles" },
  { name: "Line", token: "--cr-line", value: "#e4e6ec", use: "Hairlines on white" },
];

const gradients = [
  { name: "Dark band", token: "--cr-grad-dark", value: "linear-gradient(180deg, #02050d 0%, #051534 50%, #0a3474 100%)" },
  { name: "Deep panel", token: "--cr-grad-deep", value: "radial-gradient(120% 90% at 85% 110%, #0b4a9c 0%, #062a63 35%, #03102a 70%, #02050d 100%)" },
  { name: "Accent phrase", token: "--cr-grad-text", value: "linear-gradient(90deg, #0458ac 0%, #1c86de 55%, #00a8ba 100%)" },
  { name: "Accent on dark", token: "--cr-grad-text-dark", value: "linear-gradient(90deg, #8fc8ff 0%, #4cdcec 100%)" },
];

const typeScale = [
  { name: "Display", spec: "Inter Tight 500 · clamp(48px, 7vw, 104px) · 0.94 · -0.045em", el: <p className="cr-display" style={{ textAlign: "left" }}>Performance <span className="cr-it">Marketing Studio</span></p> },
  { name: "Page title", spec: "Inter Tight 500 · clamp(40px, 5vw, 72px) · 1 · -0.04em", el: <p className="cr-h1">Our Story</p> },
  { name: "Section headline", spec: "Inter Tight 500 · clamp(34px, 4vw, 56px) · 1.05 · -0.035em", el: <p className="cr-h2">What Our Clients <span className="cr-it">Have to Say</span></p> },
  { name: "Body", spec: "Inter Tight 400 · 18/26 · ink 2", el: <p className="cr-body">{voice.positioning}</p> },
  { name: "Small body", spec: "Inter Tight 400 · 15/22 · ink 2", el: <p className="cr-body-sm">{story.body}</p> },
  { name: "Eyebrow", spec: "Inter Tight 500 · 13/20 · 0.08em caps", el: <p className="cr-eyebrow" style={{ margin: 0 }}>Proven performance</p> },
];

const motion = [
  { name: "Rise", body: "Headline words rise from behind a line mask, 90–110ms apart; blocks slide up into place. Once, when they enter." },
  { name: "Count-up", body: "Stats count up from zero the first time they scroll into view, over 1.8s." },
  { name: "Write-in", body: "About paragraphs start pale and darken word by word as they travel up the screen." },
  { name: "Page slide-in", body: "On every route change the new page slides up 12vh into place over 0.9s. No overlay, no panel." },
  { name: "Marquees", body: "Client logos and the Services pills drift in an endless row, edges faded." },
  { name: "Footer reveal", body: "The footer waits under the page and is uncovered at the end; it settles open or shut. Off on phones." },
  { name: "Hover", body: "Buttons warm into royal and press to 0.97; pictures lean in to 1.04. Headings never move." },
  { name: "Reduced motion", body: "Every move above has a still: the final state, shown at once." },
];

const files = [
  { path: "src/app/crafeed/design-system/rules.ts", note: "These rules, and the Markdown you copy" },
  { path: "src/app/crafeed/crafeed.css", note: "Every --cr-* token, band, component and motion style" },
  { path: "src/app/crafeed/layout.tsx · template.tsx", note: "Inter Tight, header and footer; the page slide-in" },
  { path: "src/content/crafeed/site.ts", note: "All of Crafeed's copy, results and image paths" },
  { path: "src/components/crafeed/sections.tsx", note: "Home sections: hero and bento, services, stories, partners, quotes, CTA" },
  { path: "src/components/crafeed/motion.tsx · scroll-write.tsx", note: "Rise (one gradient per accent phrase), count-up, the About write-in" },
  { path: "src/components/crafeed/header.tsx · footer.tsx", note: "The nav and the footer" },
  { path: "public/crafeed/art/", note: "Sloosh-made art, each at its slot's ratio" },
  { path: "/crafeed/brand", note: "Inventory of every captured asset and page" },
];

const art = [
  { src: "/crafeed/art/hero-cosmix.jpg", cap: "Bento, tall · 3:4", ar: "3 / 4" },
  { src: "/crafeed/art/tile-perfora.jpg", cap: "Bento, short · 3:2", ar: "3 / 2" },
  { src: "/crafeed/art/wt-petsy.jpg", cap: "Work tile · 1:1", ar: "1 / 1" },
  { src: "/crafeed/art/story.jpg", cap: "Story split · 1:1", ar: "1 / 1" },
];

/** A numbered section; its number and title come from `sections`, so the tabs and heads can't drift. */
function DsSection({ id, intro, children }: { id: string; intro: string; children: React.ReactNode }) {
  const n = sections.findIndex((x) => x.id === id) + 1;
  return (
    <section id={id} className="cr-ds-sec">
      <div className="cr-ds-head">
        <p className="cr-ds-count">
          <span>{String(n).padStart(2, "0")}</span> / {String(sections.length).padStart(2, "0")}
        </p>
        <h2 className="cr-h2">{sections[n - 1].label}</h2>
        <p className="cr-body">{intro}</p>
      </div>
      {children}
    </section>
  );
}

/** The Crafeed design system, on the same pattern as Content Factory's and herdunherd's. */
export default function CrafeedDesignSystem() {
  const md = rulesMarkdown();
  const tile = resultCards.find((r) => r.brand === "Perfora") ?? resultCards[0]; // its art is 3:2, the tile's ratio
  return (
    <div className="cr-ds">
      <section className="cr-wrap cr-ds-intro">
        <p className="cr-eyebrow">Crafeed · the design system</p>
        <RevealText as="h1" className="cr-h1 cr-ds-title" parts={[{ text: "Design" }, { text: "system.", className: "cr-it" }]} stagger={110} />
        <Reveal delay={200}>
          <p className="cr-body cr-ds-lede">
            The rules, colours, type, motion and pieces every Crafeed page is made of, as settled on {settled}. Hand it to a
            person or an agent before they touch the site.
          </p>
          <div className="cr-ds-actions">
            <a href="#overview" className="cr-btn">Read the rules</a>
            <CopyButton text={md} label="Copy the rules as Markdown" className="cr-btn cr-btn--outline" />
          </div>
        </Reveal>
      </section>

      <div className="cr-wrap">
        <SectionTabs items={sections} />

        <DsSection id="overview" intro="White pages and navy ink. Blue only ever as a gradient, aqua as the one accent, one pastel band per section. One typeface. Motion that rises, never fades.">
          <ol className="cr-ds-rules">
            {rules.map((r, i) => (
              <li key={r.title}>
                <p className="cr-ds-n">{String(i + 1).padStart(2, "0")}</p>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            ))}
          </ol>
          <div className="cr-ds-card cr-ds-never">
            <h3>Never</h3>
            <ul>{never.map((n) => <li key={n}><span aria-hidden="true">×</span>{n}</li>)}</ul>
          </div>
        </DsSection>

        <DsSection id="voice" intro="Crafeed's own words, carried over from crafeed.com. Warm, direct, and backed by the client's numbers.">
          <p className="cr-ds-positioning">{voice.positioning}</p>
          <ul className="cr-ds-list">{voice.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          <div className="cr-ds-lines">
            {voice.lines.map((l) => <p key={l}>{l}</p>)}
          </div>
        </DsSection>

        <DsSection id="colour" intro="Paper and ink do most of the work. Blue arrives as a gradient, aqua is the one accent, and each section gets one pastel. Click a swatch to copy it.">
          <div className="cr-ds-swatches">{colours.map((c) => <Swatch key={c.name} {...c} />)}</div>
          <div className="cr-ds-grads">
            {gradients.map((g) => (
              <div key={g.token} className="cr-ds-grad-card">
                <span style={{ background: g.value }} />
                <strong>{g.name}</strong>
                <code>{g.token}</code>
              </div>
            ))}
          </div>
        </DsSection>

        <DsSection id="type" intro="Inter Tight, 400 and 500. Size and weight carry the hierarchy; headlines are tight and balanced, accent phrases take the blue gradient.">
          <div className="cr-ds-scale">
            {typeScale.map((t) => (
              <div key={t.name}>
                <div><strong>{t.name}</strong><span>{t.spec}</span></div>
                {t.el}
              </div>
            ))}
          </div>
          <TypeTester />
        </DsSection>

        <DsSection id="motion" intro="Quick, quiet and once. Things rise into place; nothing fades or bounces, and every move has a still.">
          <ul className="cr-ds-motion">
            {motion.map((m) => <li key={m.name}><strong>{m.name}</strong><p>{m.body}</p></li>)}
          </ul>
          <div className="cr-ds-demos">
            <div className="cr-ds-card">
              <p className="cr-ds-label">Rise (scroll it into view)</p>
              <RevealText as="p" className="cr-h2" parts={[{ text: "Let’s Talk Over" }, { text: "a Chai!", className: "cr-it" }]} />
            </div>
            <div className="cr-ds-card">
              <p className="cr-ds-label">Count-up</p>
              <div className="cr-ds-stats">
                {story.stats.map((s) => (
                  <div key={s.label}><CountUp value={s.value} className="cr-ds-stat" /><span>{s.label}</span></div>
                ))}
              </div>
            </div>
            <div className="cr-ds-card cr-ds-demos__wide">
              <p className="cr-ds-label">Write-in (scroll past it)</p>
              <ScrollWrite text={story.body} className="cr-ab-p" />
            </div>
          </div>
        </DsSection>

        <DsSection id="components" intro="The pieces the pages are made of, shown as they are on the site.">
          <div className="cr-ds-comp">
            <div className="cr-ds-card">
              <p className="cr-ds-label">Buttons</p>
              <div className="cr-ds-row">
                <Link href={cta.href} className="cr-btn">{cta.label}</Link>
                <Link href="/crafeed/work" className="cr-btn cr-btn--outline">See our work</Link>
              </div>
              <div className="cr-ds-row cr-ds-ondark">
                <Link href={cta.href} className="cr-btn cr-btn--accent">{cta.label}</Link>
                <span>Aqua, on dark grounds only</span>
              </div>
            </div>
            <div className="cr-ds-card">
              <p className="cr-ds-label">Partner badges and logos: plain, on white, no borders</p>
              <div className="cr-ds-row">
                {/* eslint-disable-next-line @next/next/no-img-element -- partner badges, original colours */}
                {partnerBadges.map((l) => <img key={l.src} src={l.src} alt={l.name} height={32} className="cr-ds-badge" />)}
              </div>
              <div className="cr-ds-logos">
                {/* eslint-disable-next-line @next/next/no-img-element -- partner logos, original colours */}
                {platformPartners.logos.map((l) => <img key={l.src} src={l.src} alt={l.name} />)}
              </div>
            </div>
            <div className="cr-ds-card">
              <p className="cr-ds-label">Bento tile: art, brand label, result</p>
              <div className="cr-tile cr-ds-tile" style={{ background: tile.bg }}>
                <CrImg src={tile.tile} alt={tile.brand} sizes="320px" />
                <span className="cr-tile__label">{tile.brand}</span>
                <span className="cr-tile__result">{tile.result}</span>
              </div>
            </div>
            <div className="cr-ds-card cr-ds-pillcard">
              <p className="cr-ds-label">Service pill (Services header)</p>
              <div className="cr-ds-pills">
                {services.items.slice(0, 3).map((s) => (
                  <Link key={s.slug} href={`/crafeed/services#${s.slug}`} className="cr-shero__pill">
                    <CrImg src={s.photo} alt="" sizes="64px" />
                    {s.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </DsSection>

        <DsSection id="mark" intro="The chevron and wordmark in Crafeed's own navy-to-blue. On the dark footer bar, the reversed lockup keeps the blue chevron and turns the wordmark white.">
          <div className="cr-ds-marks">
            <div>
              <CrImg src={brand.logo} alt={brand.name} sizes="320px" className="cr-ds-mark" />
            </div>
            <div className="cr-ds-marks__dark">
              {/* eslint-disable-next-line @next/next/no-img-element -- reversed lockup */}
              <img src="/crafeed/logo-reversed.png" alt={`${brand.name} reversed`} width={252} height={44} className="cr-ds-mark" />
            </div>
          </div>
        </DsSection>

        <DsSection id="imagery" intro="Soft 3D still lifes on pastels, made in Sloosh at the exact ratio of the slot they fill, beside Crafeed's real client work. The Services header is the one photograph.">
          <div className="cr-ds-art">
            {art.map((a) => (
              <figure key={a.src}>
                <div style={{ aspectRatio: a.ar }}><CrImg src={a.src} alt="" sizes="25vw" /></div>
                <figcaption>{a.cap}</figcaption>
              </figure>
            ))}
          </div>
          <figure className="cr-ds-art__wide">
            <div><CrImg src="/crafeed/art/svc-hero.jpg" alt="" sizes="100vw" /></div>
            <figcaption>Services header · 16:9 photograph, white headline on its dark left side</figcaption>
          </figure>
        </DsSection>

        <DsSection id="files" intro="Where each rule lives in the code.">
          <ul className="cr-ds-files">
            {files.map((f) => <li key={f.path}><code>{f.path}</code><span>{f.note}</span></li>)}
          </ul>
          <div className="cr-ds-row" style={{ marginTop: 40 }}>
            <p className="cr-body">Hand the rules to a person or an agent.</p>
            <CopyButton text={md} label="Copy the rules as Markdown" className="cr-btn" />
          </div>
        </DsSection>
      </div>
    </div>
  );
}
