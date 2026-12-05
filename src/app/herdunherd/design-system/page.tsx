import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "../_components/logo";
import { BASE } from "../_components/paths";
import { Chips, Lines } from "../_components/reveal";
import { SLOT_COLOURS } from "../_components/slot-palette";
import { featured, thumbOf } from "../_content/projects";
import { testimonials } from "../_content/site";
import { CopyButton, SectionTabs, Swatch } from "./ds-client";
import { never, rules, rulesMarkdown, settled, voice } from "./rules";

export const metadata: Metadata = {
  title: "Design System",
  description: "The rules, colours, type, motion and pieces every herdunherd page is made of.",
};

const sections = [
  { id: "overview", label: "Overview" },
  { id: "voice", label: "Name and Voice" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Typography" },
  { id: "motion", label: "Motion" },
  { id: "components", label: "Components" },
  { id: "mark", label: "Mark" },
  { id: "computer", label: "The Slot Machine" },
  { id: "imagery", label: "Imagery" },
  { id: "files", label: "Files" },
];

const colours = [
  { name: "Cream", token: "--bg", value: "#faf6ef", use: "Every page background" },
  { name: "Soft", token: "--soft", value: "#f1ede7", use: "Type on ink, quiet panels" },
  { name: "Tile", token: "--tile", value: "#e5dccf", use: "Beige panels in case studies" },
  { name: "Ink", token: "--ink", value: "#0d0d0e", use: "Type, the intro band, the columns", ink: true },
  { name: "Muted", token: "--muted", value: "rgb(13 13 14 / 0.55)", use: "Secondary text, names' roles" },
  { name: "Line", token: "--line", value: "rgb(13 13 14 / 0.16)", use: "Hairlines and full-width dividers" },
  { name: "Pink", token: "--pink-ink", value: "#e83e9c", use: "The one accent: payoff words, hovers, the footer", ink: true },
  { name: "Deep Pink", token: "--foot-deep", value: "#c4227c", use: "The giant footer wordmark, fading off the bottom", ink: true },
  { name: "Soft Pink", token: "--pink", value: "#ffd8f5", use: "Pink text on ink" },
];

const computerColours = [
  { name: "Charcoal", token: "body", value: SLOT_COLOURS.body, use: "Body: brushed gunmetal, matte with a sheen", ink: true },
  { name: "Gunmetal", token: "gunmetal", value: SLOT_COLOURS.gunmetal, use: "Window frame, reel rims, hub, plinth", ink: true },
  { name: "Chrome", token: "chrome", value: SLOT_COLOURS.chrome, use: "Trim plates, axle, lever rod, screws" },
  { name: "Reel", token: "reel", value: SLOT_COLOURS.reel, use: "The three reels, glossy, cream symbols", ink: true },
  { name: "Ball", token: "ball", value: SLOT_COLOURS.ball, use: "Lever ball, lamps, win-line pointers", ink: true },
];

const typeScale = [
  { name: "Hero headline", spec: "Funnel Display 600 · clamp(42px, 6.2vw, 92px) · 0.94 · -0.04em", el: <Chips as="p" size="xl" words={["The", "Feed-Fluent,", { t: "Herd-Breaking", tone: "pink" }]} /> },
  { name: "Section headline", spec: "Funnel Display 600 · clamp(32px, 3.3vw, 48px) · two lines max", el: <Chips as="p" size="lg" words={["Kind", "Words,", { t: "Unedited", tone: "pink" }]} /> },
  { name: "Card title", spec: "Funnel Display 600 · clamp(20px, 1.8vw, 26px)", el: <Chips as="p" size="sm" words={["Koto Ramen", "Social"]} /> },
  { name: "Quote", spec: "Funnel Display 500 · clamp(20px, 1.7vw, 26px) · 1.16", el: <p className="ds-quote">&ldquo;Fast, opinionated, and right more often than we would like to admit.&rdquo;</p> },
  { name: "Lead", spec: "Inter 400 · clamp(19px, 1.65vw, 24px) · 1.35", el: <p className="serif-l">We read what the herd watches. Then we make something else.</p> },
  { name: "Body", spec: "Inter 400 · clamp(17px, 1.3vw, 19px) · 1.45", el: <p className="serif-m">Founded in 2023, herdunherd is a creative studio for brands that live on social.</p> },
  { name: "Small body", spec: "Inter 400 · 15px · 1.5", el: <p className="serif-s">Before we make anything, we read what your category posts.</p> },
  { name: "Subtext", spec: "Geist Pixel · 10–12px · caps · 0.04em", el: <p className="ds-row"><span className="tag">Open Position</span><span className="tag pink">Featured</span><span className="label">Filter</span></p> },
];

const motion = [
  { name: "Rise", body: "Text rises from a mask at its bottom edge as you reach it: headlines word by word, paragraphs line by line, everything else as a block. 0.9s, cubic-bezier(0.2, 0.8, 0.2, 1), once." },
  { name: "Columns", body: "Loader and page changes: ten ink columns scale up from the bottom (0.8s each, 50ms apart, expo out), then drop away (expo in). Four columns on phones." },
  { name: "Footer uncover", body: "The pink footer is sticky under the page. Past the end, the page slides up off it and its text rises in, again each time it is uncovered." },
  { name: "Slot machine", body: "The lever pulls, three reels spin and land on a match, and a ticket prints out of the base: on click, and every 12s or so while you're not pointing at it." },
  { name: "Word swap", body: "Each word of the footer line swaps for another every time the pointer lands on it, rising in from below." },
  { name: "Reduced motion", body: "Every reveal shows its final state, the columns are skipped, the slot machine sits still, and the ShopOS Labs bar shows full." },
];

const files = [
  { path: "src/app/herdunherd/design-system/rules.ts", note: "These rules, and the Markdown you copy" },
  { path: "src/app/herdunherd/herdunherd.css", note: "Tokens, type, reveals, header, footer, every page (all under .hu)" },
  { path: "src/app/herdunherd/_components/fonts.ts · font-picker.tsx", note: "Fonts, and the saved font and credit picks" },
  { path: "src/app/herdunherd/_components/reveal.tsx", note: "Chips, Lines, Rise and AutoReveal: the bottom-up text motion" },
  { path: "src/app/herdunherd/_components/transition-mask.tsx", note: "The column loader and page transitions" },
  { path: "src/app/herdunherd/_components/site-footer.tsx · shopos-credit.tsx", note: "The sticky pink footer and the ShopOS Labs loading-bar credit" },
  { path: "src/app/herdunherd/_components/slot-stage.tsx · slot-palette.ts · reel-icons.ts", note: "The 3D slot machine, built in code; its colours; the pixel icons on its reels" },
  { path: "src/app/herdunherd/_components/logo.tsx", note: "Wordmark (currentColor), symbol and lockup" },
  { path: "public/herdunherd/work/", note: "The work pictures" },
];

function SectionHead({ n, title, intro }: { n: number; title: string; intro: string }) {
  return (
    <div className="ds-head">
      <p className="tag">
        <span className="pink">{String(n).padStart(2, "0")}</span> / {String(sections.length).padStart(2, "0")}
      </p>
      <Chips as="h2" size="lg" words={title.split(" ")} />
      <Lines className="serif-m">{intro}</Lines>
    </div>
  );
}

export default function DesignSystemPage() {
  const md = rulesMarkdown();
  const card = featured[0];
  const quote = testimonials[0];
  return (
    <div className="ds">
      <header className="ds-intro">
        <p className="tag">herdunherd · the design system</p>
        <Chips as="h1" size="xl" words={["Design", { t: "System", tone: "pink" }]} />
        <Lines className="serif-l">
          The rules, colours, type, motion and pieces every herdunherd page is made of, as settled on 5 December 2026. Hand it to a person or an agent before they touch the site.
        </Lines>
        <div className="ds-row">
          <a href="#overview" className="btn">
            <span>Read the rules</span>
            <span aria-hidden="true">↓</span>
          </a>
          <CopyButton text={md} label="Copy the rules as Markdown" />
        </div>
      </header>

      <SectionTabs items={sections} />

      <section id="overview" className="ds-sec">
        <SectionHead n={1} title="Overview" intro="Cream paper, ink type and one pink. Three typefaces with one job each. Text that rises from the bottom, and a metal slot machine that does the playing." />
        <ol className="ds-rules">
          {rules.map((r, i) => (
            <li key={r.title}>
              <span className="tag pink">{String(i + 1).padStart(2, "0")}</span>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </li>
          ))}
        </ol>
        <div className="ds-never">
          <h3>Never</h3>
          <ul className="x-list">
            {never.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="voice" className="ds-sec">
        <SectionHead n={2} title="Name and Voice" intro="herdunherd, one word, all lower case, even at the start of a sentence. Plain, a bit cheeky, said once." />
        <p className="ds-positioning">{voice.positioning}</p>
        <ul className="ds-say">
          {voice.say.map(([s, n]) => (
            <li key={s}>
              <p>
                <span className="tag pink">Say</span> {s}
              </p>
              <p className="not">
                <span className="tag">Not</span> {n}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="colour" className="ds-sec">
        <SectionHead n={3} title="Colour" intro={`Cream and ink do nearly all the work; pink is the only accent. The slot machine has its own palette. Settled ${settled}. Click a swatch to copy it.`} />
        <div className="ds-swatches">
          {colours.map((c) => (
            <Swatch key={c.token} {...c} />
          ))}
        </div>
        <h3 className="label ds-sub">The slot machine</h3>
        <div className="ds-swatches">
          {computerColours.map((c) => (
            <Swatch key={c.name} {...c} />
          ))}
        </div>
      </section>

      <section id="type" className="ds-sec">
        <SectionHead n={4} title="Typography" intro="Funnel Display for headlines, Inter for reading, Geist Pixel for subtext. Try other fonts on the type page; it switches the whole site in your browser." />
        <div className="ds-type">
          {typeScale.map((t) => (
            <div key={t.name}>
              <div>
                <b>{t.name}</b>
                <span className="tag">{t.spec}</span>
              </div>
              {t.el}
            </div>
          ))}
        </div>
        <Link href={`${BASE}/type`} className="btn">
          <span>Open the type page</span>
          <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section id="motion" className="ds-sec">
        <SectionHead n={5} title="Motion" intro="Quick, quiet and once. Text always comes up from below; nothing fades, wipes or bounces." />
        <ul className="ds-motion">
          {motion.map((m) => (
            <li key={m.name}>
              <h3>{m.name}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ul>
        <div className="ds-demo">
          <span className="tag">Rise, as it plays on the site (scroll it into view)</span>
          <Chips as="p" size="lg" words={["We", "Read", "the", "Herd.", "Then", "We", "Make", { t: "Something", tone: "pink" }, { t: "Else.", tone: "pink" }]} />
          <Lines className="serif-m">Paragraphs come up a line at a time, each line a beat after the one above, from a mask at its own baseline.</Lines>
        </div>
      </section>

      <section id="components" className="ds-sec">
        <SectionHead n={6} title="Components" intro="The pieces the pages are made of, as they are on the site. None of them sits on a fill." />
        <div className="ds-comp">
          <div>
            <span className="label">Buttons, tags and filters</span>
            <div className="ds-row">
              <span className="btn">
                <span>View work</span>
                <span aria-hidden="true">→</span>
              </span>
              <span className="tag">Reel</span>
              <span className="tag">9:16</span>
              <span className="tag pink">→ Featured</span>
              <span className="tag">Social</span>
            </div>
          </div>
          <div>
            <span className="label">Field</span>
            <div className="connect-form">
              <label>
                <span className="tag">Brand or website</span>
                <input placeholder="brand.com" readOnly />
              </label>
              <div className="needs">
                <button type="button">Social</button>
                <button type="button">Film</button>
                <button type="button" aria-pressed="true">
                  Both
                </button>
              </div>
            </div>
          </div>
          <div>
            <span className="label">Work card</span>
            <Link href={`${BASE}/work/${card.slug}`} className="card">
              <div className="media">
                <Image src={thumbOf(card)} alt={`${card.client}: ${card.title}`} fill sizes="40vw" />
              </div>
              <div className="meta">
                <Chips as="p" size="sm" words={[card.client, card.pillar]} />
                <div className="tags">
                  <span className="tag">{card.format}</span>
                  <span className="tag">{card.ratio}</span>
                </div>
              </div>
            </Link>
          </div>
          <div>
            <span className="label">Testimonial</span>
            <div className="ds-testimonial kind-words">
              <blockquote>
                <p>&ldquo;{quote.quote}&rdquo;</p>
              </blockquote>
              <p className="who">
                <b>{quote.name}</b>
                <span>
                  {quote.role}, {quote.client}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="mark" className="ds-sec">
        <SectionHead n={7} title="Mark" intro="The herdunherd wordmark, drawn on one pixel grid. It takes currentColor: ink on cream, cream on ink, ink on pink. In the header the symbol sits on its left." />
        <div className="ds-marks">
          <div className="on-cream">
            <Wordmark title="herdunherd wordmark on cream" />
          </div>
          <div className="on-ink">
            <Wordmark title="herdunherd wordmark on ink" />
          </div>
          <div className="on-pink">
            <Wordmark title="herdunherd wordmark on pink" />
          </div>
        </div>
        <h3 className="label ds-sub">The ShopOS Labs credit</h3>
        <ul className="ds-motion">
          <li>
            <h3>Loading bar</h3>
            <p>Under the footer links: the ShopOS logo and “Labs”, over a blocky 18-segment bar that fills one segment at a time each time the footer opens. The caption reads “Building at ShopOS Labs…”, then signs off “A product of ShopOS Labs” at 100%. Geist Pixel, ink.</p>
          </li>
        </ul>
      </section>

      <section id="computer" className="ds-sec">
        <SectionHead n={8} title="The Slot Machine" intro="Built in code and drawn live with three.js. Charcoal brushed gunmetal, chrome trim and pink reels. Never tied to the scroll." />
        <ul className="ds-motion">
          <li>
            <h3>Look</h3>
            <p>Charcoal brushed-gunmetal body, matte with a sheen, lit by a small photo studio for long reflections. Chrome trim, screws, coin slot and lever; gunmetal window frame and reel rims; glass over glossy magenta reels with raised cream pixel symbols; three pink lamps that chase while it spins. Hatched grilles, vents and the herdunherd plate.</p>
          </li>
          <li>
            <h3>Behaviour</h3>
            <p>Tumbles in when the loader lifts. Turns to face the pointer wherever it is on the page, drifts toward it, floats and sways slowly. Squashes when clicked.</p>
          </li>
          <li>
            <h3>Slot machine</h3>
            <p>Lever pull, the reels blur and land one after another on a match, the window flashes, then a ticket prints out of the base (&ldquo;1 OF 1&rdquo;, &ldquo;UNHERD&rdquo;…), hangs for 3.2s and slides back.</p>
          </li>
          <li>
            <h3>Where it lives</h3>
            <p>The home hero only. Loading waits for it (up to 6s), so the page never opens on an empty stage.</p>
          </li>
        </ul>
      </section>

      <section id="imagery" className="ds-sec">
        <SectionHead n={9} title="Imagery" intro="Colour photos, editorial and a little absurd: one person, one odd situation, natural light. Upright and cropped to fill." />
        <div className="ds-imgs">
          {featured.slice(0, 4).map((p) => (
            <figure key={p.slug}>
              <div className="pic">
                <Image src={thumbOf(p)} alt="" fill sizes="25vw" />
              </div>
              <figcaption className="tag">{p.client}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="files" className="ds-sec">
        <SectionHead n={10} title="Files" intro="Where each rule lives in the code." />
        <ul className="ds-files">
          {files.map((f) => (
            <li key={f.path}>
              <span className="tag pink">{f.path}</span>
              <span>{f.note}</span>
            </li>
          ))}
        </ul>
        <div className="ds-row">
          <p className="serif-m">Hand the rules to a person or an agent.</p>
          <CopyButton text={md} label="Copy the rules as Markdown" />
        </div>
      </section>
    </div>
  );
}
