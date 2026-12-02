import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { CountUpStats } from "@/components/site/count-up-stats";
import { Footer } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/home-hero";
import { Roll } from "@/components/site/hover-text";
import { ProgressiveBlur } from "@/components/site/progressive-blur";
import { RevealText } from "@/components/site/reveal";
import { WorkGrid } from "@/components/site/work-grid";
import { CopyButton, SectionTabs, StrikeDemo, Swatch, TypeTester } from "./ds-client";
import { never, rules, rulesMarkdown, settled, voice } from "./rules";

export const metadata: Metadata = {
  title: { absolute: "Design system — Content Factory" },
  description: "The rules, colours, type, motion and pieces every Content Factory page is made of.",
};

const sections = [
  { id: "overview", label: "Overview" },
  { id: "voice", label: "Name and voice" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Typography" },
  { id: "motion", label: "Motion" },
  { id: "components", label: "Components" },
  { id: "mark", label: "Mark" },
  { id: "imagery", label: "Imagery" },
  { id: "files", label: "Files" },
];

const colours = [
  { name: "Night", token: "--cf-night", hex: "#0b0b0d", use: "Every page background", dark: true },
  { name: "Night 2", token: "--cf-night-2", hex: "#141417", use: "Cards, panels, form fields", dark: true },
  { name: "Night 3", token: "--cf-night-3", hex: "#1c1c20", use: "Raised surfaces, avatars", dark: true },
  { name: "Cream", token: "--cf-cream", hex: "#f3eee6", use: "Headlines and body text" },
  { name: "Cream 2", token: "--cf-cream-2", hex: "#bdb8b0", use: "Secondary text, links at rest" },
  { name: "Cream 3", token: "--cf-cream-3", hex: "#908c85", use: "The one line under a headline" },
  { name: "Cream 4", token: "--cf-cream-4", hex: "#6b6864", use: "Meta, captions, placeholders", dark: true },
  { name: "Cream 5", token: "--cf-cream-5", hex: "#55534f", use: "Crossed-off text", dark: true },
  { name: "Lime", token: "--cf-lime", hex: "#e7ff07", use: "The one accent: buttons, numbers, payoff, footer" },
  { name: "Lime deep", token: "--cf-lime-deep", hex: "#d2e600", use: "Giant wordmark on the lime footer" },
  { name: "Olive", token: "--cf-olive", hex: "#3f4500", use: "Small text on lime", dark: true },
  { name: "Pink", token: "--cf-pink", hex: "#f30c6a", use: "Strike-throughs only", dark: true },
  { name: "Line", token: "--cf-line", hex: "#1f1f23", use: "Hairline borders", dark: true },
  { name: "Line 3", token: "--cf-line-3", hex: "#4a4a50", use: "Empty checkboxes, outlines", dark: true },
];

const typeScale = [
  { name: "Page headline", cls: "font-head text-5xl font-semibold tracking-[-0.045em] sm:text-7xl", spec: "Unbounded 600 · clamp(2.4rem, 6vw, 6rem) · -0.045em", sample: "Content so good" },
  { name: "Section headline", cls: "font-head text-3xl font-semibold tracking-[-0.04em] sm:text-5xl", spec: "Unbounded 600 · 1.875rem → 3rem · -0.04em", sample: "Two factories. One studio." },
  { name: "Card title", cls: "font-head text-xl font-semibold tracking-[-0.03em] sm:text-2xl", spec: "Unbounded 600 · 1.25rem → 1.5rem · -0.03em", sample: "CRO Factory" },
  { name: "Number", cls: "font-head text-5xl font-semibold tracking-[-0.03em] text-cf-lime", spec: "Unbounded 600 · lime", sample: "1,200+" },
  { name: "Lead line", cls: "text-lg text-cf-cream-3", spec: "Outfit 400 · 1.125rem · cream 3", sample: "An autonomous production studio and a creative team, running around the clock." },
  { name: "Body", cls: "text-base text-cf-cream-2", spec: "Outfit 400 · 1rem · cream 2", sample: "Product shots, listings and page copy, tested and improved until the numbers move." },
  { name: "Label", cls: "text-xs font-semibold uppercase tracking-[0.18em] text-cf-cream-3", spec: "Outfit 600 · 0.75rem · 0.18em caps", sample: "Why we exist" },
];

const motion = [
  { name: "Hero to box", body: "Full-screen loop shrinks into a box that fits under the headline; 1:1 with scroll over 240svh." },
  { name: "Rise", body: "Blocks rise 28px, words rise from a mask; 0.9–1s, cubic-bezier(.2,.8,.2,1), once." },
  { name: "Count-up", body: "Numbers count up once when 90% in view, 2.4s ease-out, 180ms apart." },
  { name: "Cross-off", body: "Pinned to-do: items add, tick and strike in pink, then the payoff rises." },
  { name: "Light-up quote", body: "Words go from cream 5 to cream as you scroll past; key words land in lime." },
  { name: "Line wipe", body: "In the hero loop, a slim line wipes left with ease-out cubic over 1.2s between sets." },
  { name: "Footer snap", body: "The footer is uncovered at the end and settles open or closed 160ms after scrolling stops." },
  { name: "Reduced motion", body: "Everything above has a still: final states shown, videos replaced by their first frame." },
];

const files = [
  { path: "src/app/design-system/rules.ts", note: "These rules, and the Markdown you copy" },
  { path: "src/app/globals.css", note: "Colour tokens (cf-*), fonts, reveal and scroll-cue keyframes" },
  { path: "src/components/site/scroll-hero.tsx", note: "Hero: full-screen loop to box, headline, scroll cue" },
  { path: "src/components/site/todo-scroll.tsx", note: "Why we exist: the pinned to-do list" },
  { path: "src/components/site/work-grid.tsx", note: "Work tiles, overlays (Reddit, captions, countdown, quiz), filters" },
  { path: "src/components/site/progressive-blur.tsx", note: "The blur under text on pictures" },
  { path: "src/components/site/scroll-quote.tsx", note: "The light-up quote" },
  { path: "src/components/site/footer.tsx · foot-snap.tsx", note: "The lime footer and its snap" },
  { path: "src/components/brand/logo.tsx", note: "The wordmark (currentColor)" },
  { path: "public/hero-loop/ · public/work/ · public/factory/ · public/closer/", note: "Video and pictures" },
];

function SectionHead({ n, title, intro }: { n: number; title: string; intro: string }) {
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-cf-cream-4">
        <span className="text-cf-lime">{String(n).padStart(2, "0")}</span> / {String(sections.length).padStart(2, "0")}
      </p>
      <h2 className="mt-3 font-head text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">{title}</h2>
      <p className="mt-4 text-lg text-cf-cream-3">{intro}</p>
    </div>
  );
}

export default function DesignSystem() {
  const md = rulesMarkdown();
  return (
    <div className="min-h-svh bg-cf-night text-cf-cream">
      <SiteHeader always />
      <main className="relative z-10 bg-cf-night px-5 pb-32 pt-36 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          {/* Intro */}
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cf-cream-3">Content Factory · the design system</p>
          <h1 className="mt-5 font-head text-5xl font-semibold leading-[0.98] tracking-[-0.05em] sm:text-8xl">
            Design <span className="text-cf-lime">system.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-cf-cream-2">
            The rules, colours, type, motion and pieces every Content Factory page is made of, as settled on {settled}. Hand it to
            a person or an agent before they touch the site.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#overview" className="group rounded-full bg-cf-lime px-6 py-3 font-semibold text-black">
              <Roll>Read the rules</Roll>
            </a>
            <CopyButton
              text={md}
              label="Copy the rules as Markdown"
              className="rounded-full border border-cf-line-2 px-6 py-3 font-semibold text-cf-cream hover:border-cf-line-3"
            />
          </div>

          <div className="h-16" aria-hidden="true" />
          <SectionTabs items={sections} />

          {/* 01 Overview */}
          <section id="overview" className="scroll-mt-40 pt-20">
            <SectionHead n={1} title="Overview." intro="Night pages, cream type, one lime accent. Two typefaces. A clay character for the brand and faceless work beside him. Motion that follows the scroll." />
            <ol className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-cf-line bg-cf-line md:grid-cols-2">
              {rules.map((r, i) => (
                <li key={r.title} className="bg-cf-night p-6 sm:p-8">
                  <p className="text-sm font-semibold text-cf-lime">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 font-head text-lg font-semibold tracking-[-0.02em]">{r.title}</h3>
                  <p className="mt-2 text-cf-cream-2">{r.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 rounded-3xl border border-cf-line bg-cf-night-2 p-6 sm:p-8">
              <h3 className="font-head text-lg font-semibold">Never</h3>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {never.map((n) => (
                  <li key={n} className="flex gap-3 text-cf-cream-2">
                    <span className="font-bold text-cf-pink" aria-hidden="true">×</span>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 02 Voice */}
          <section id="voice" className="scroll-mt-40 pt-28">
            <SectionHead n={2} title="Name and voice." intro="Content Factory, two words, both capitalised. Short lines, said once, said plainly. A studio, never an agency." />
            <p className="mt-10 max-w-3xl font-head text-2xl font-semibold leading-snug tracking-[-0.03em]">{voice.positioning}</p>
            <ul className="mt-10 grid gap-3">
              {voice.say.map(([s, n]) => (
                <li key={s} className="grid gap-2 rounded-2xl border border-cf-line p-5 sm:grid-cols-2">
                  <p><span className="mr-2 text-sm font-semibold text-cf-lime">SAY</span>{s}</p>
                  <p className="text-cf-cream-4"><span className="mr-2 text-sm font-semibold text-cf-pink">NOT</span>{n}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* 03 Colour */}
          <section id="colour" className="scroll-mt-40 pt-28">
            <SectionHead n={3} title="Colour." intro="Night and cream do nearly all the work. Lime is the one accent; pink only strikes things out. Click a swatch to copy its value." />
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {colours.map((c) => (
                <Swatch key={c.token} {...c} />
              ))}
            </div>
          </section>

          {/* 04 Type */}
          <section id="type" className="scroll-mt-40 pt-28">
            <SectionHead n={4} title="Typography." intro="Unbounded for headlines and numbers, Outfit for everything you read. Sentence case, a full stop, two lines at most." />
            <div className="mt-12 divide-y divide-cf-line rounded-3xl border border-cf-line">
              {typeScale.map((t) => (
                <div key={t.name} className="grid gap-3 p-6 sm:grid-cols-[220px_1fr] sm:p-8">
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="mt-1 text-sm text-cf-cream-4">{t.spec}</p>
                  </div>
                  <p className={t.cls}>{t.sample}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <TypeTester />
            </div>
          </section>

          {/* 05 Motion */}
          <section id="motion" className="scroll-mt-40 pt-28">
            <SectionHead n={5} title="Motion." intro="Tied to the scroll, quick and quiet, once. Nothing bounces except the scroll cue, and every move has a still." />
            <ul className="mt-12 grid gap-4 md:grid-cols-2">
              {motion.map((m) => (
                <li key={m.name} className="rounded-2xl border border-cf-line p-6">
                  <p className="font-head font-semibold">{m.name}</p>
                  <p className="mt-2 text-cf-cream-2">{m.body}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-cf-line bg-cf-night-2 p-6 sm:p-8">
                <p className="text-sm text-cf-cream-3">Cross-off</p>
                <div className="mt-4">
                  <StrikeDemo />
                </div>
              </div>
              <div className="rounded-3xl border border-cf-line bg-cf-night-2 p-6 sm:p-8">
                <p className="text-sm text-cf-cream-3">Rise (scroll it into view)</p>
                <RevealText as="p" className="mt-4 font-head text-3xl font-semibold tracking-[-0.04em]" text="That’s why we do it." />
                <p className="mt-6 text-sm text-cf-cream-3">Scroll cue</p>
                <span className="cf-scroll-bob mt-3 flex w-fit flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]">
                  <span className="relative flex h-8 w-5 justify-center rounded-full border-2 border-cf-cream">
                    <span className="cf-scroll-dot mt-1.5 block size-1 rounded-full bg-cf-lime" />
                  </span>
                  Scroll
                </span>
              </div>
            </div>
            <div className="mt-4 overflow-hidden rounded-3xl border border-cf-line">
              <CountUpStats
                stats={[
                  { value: 1200, suffix: "+", label: "Videos shipped" },
                  { value: 480, suffix: "M", label: "Views generated" },
                  { value: 40, suffix: "+", label: "Channels running" },
                  { value: 6000, suffix: "+", label: "Founder hours saved" },
                ]}
              />
            </div>
          </section>

          {/* 06 Components */}
          <section id="components" className="scroll-mt-40 pt-28">
            <SectionHead n={6} title="Components." intro="The pieces the pages are made of, shown as they are on the site." />
            <div className="mt-12 grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-cf-line p-6 sm:p-8">
                <p className="text-sm text-cf-cream-3">Buttons and filters</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link href="/book" className="group rounded-full bg-cf-lime px-7 py-4 font-semibold text-black">
                    <Roll>Book a call</Roll>
                  </Link>
                  <span className="rounded-full border border-cf-cream bg-cf-cream px-4 py-2 text-sm text-black">All</span>
                  <span className="rounded-full border border-cf-line-2 px-4 py-2 text-sm text-cf-cream-2">Content Factory</span>
                  <span className="rounded-full bg-cf-lime px-2.5 py-1 text-[11px] font-semibold text-black">Content</span>
                  <span className="rounded-full bg-cf-cream px-2.5 py-1 text-[11px] font-semibold text-black">CRO</span>
                </div>
              </div>
              <div className="relative h-72 overflow-hidden rounded-3xl">
                <Image src="/factory/cro-factory.png" alt="" fill sizes="50vw" className="object-cover" />
                <ProgressiveBlur className="absolute inset-x-0 bottom-0 h-[58%]" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-cf-night via-cf-night/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-head text-xl font-semibold">Bento card</p>
                  <p className="mt-1 text-cf-cream-2">Text on the picture, over a progressive blur.</p>
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-3xl border border-cf-line p-6 sm:p-8">
              <p className="mb-6 text-sm text-cf-cream-3">Work tiles</p>
              <WorkGrid
                items={[
                  { factory: "Content Factory", format: "Character · Cinematic 3D", hook: "Our cat runs this account now.", poster: "/work/01-alley.jpg", video: "/work/01-alley.mp4" },
                  { factory: "Content Factory", format: "Faceless · Reddit story", hook: "The group chat never recovered.", poster: "/work/fl-ocean.jpg", overlay: { kind: "reddit", sub: "r/AmItheAsshole", title: "AITA for leaving the group chat at 2am?" } },
                  { factory: "Content Factory", format: "Faceless · Satisfying", hook: "Wait for the last slice.", poster: "/work/fl-sand.jpg", overlay: { kind: "captions", text: "Sound on for this one", hl: "Sound on" } },
                  { factory: "CRO Factory", format: "Product page", hook: "Same sneaker. New page. More carts.", poster: "/work/cro-pdp.jpg", metric: "+31% add-to-cart" },
                ]}
              />
            </div>
          </section>

          {/* 07 Mark */}
          <section id="mark" className="scroll-mt-40 pt-28">
            <SectionHead n={7} title="Mark." intro="The interlocking Content wordmark with Factory spaced beneath. It takes currentColor: cream on night, black or lime-deep on lime. Never stretched, never outlined." />
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              <div className="grid h-56 place-items-center rounded-3xl bg-cf-night-2 text-cf-cream"><Logo className="h-20 w-auto" /></div>
              <div className="grid h-56 place-items-center rounded-3xl bg-cf-lime text-black"><Logo className="h-20 w-auto" /></div>
              <div className="flex h-56 flex-col items-center justify-center gap-3 rounded-3xl bg-cf-lime text-black">
                <span className="text-sm font-medium">A shopOS studio</span>
                <Image src="/brand/shopos-wordmark-ink.svg" alt="shopOS" width={1116} height={261} className="h-9 w-auto" />
              </div>
            </div>
          </section>

          {/* 08 Imagery */}
          <section id="imagery" className="scroll-mt-40 pt-28">
            <SectionHead n={8} title="Imagery." intro="Our clay character in low-key sets with one pool of light, and faceless work beside him. The closer is the one bright frame: him chilling in an open field." />
            <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { src: "/work/05-laundromat.jpg", cap: "Character · low-key set" },
                { src: "/work/fl-perfume.jpg", cap: "Faceless · product" },
                { src: "/work/fl-dough.jpg", cap: "Faceless · hands only" },
                { src: "/work/fl-space.jpg", cap: "Faceless · explainer" },
              ].map((i) => (
                <figure key={i.src}>
                  <div className="relative aspect-[9/16] overflow-hidden rounded-2xl">
                    <Image src={i.src} alt="" fill sizes="25vw" className="object-cover" />
                  </div>
                  <figcaption className="mt-2 text-sm text-cf-cream-3">{i.cap}</figcaption>
                </figure>
              ))}
            </div>
            <div className="relative mt-3 aspect-[16/7] overflow-hidden rounded-2xl">
              <Image src="/closer/chill-a.png" alt="" fill sizes="100vw" className="object-cover object-[50%_70%]" />
            </div>
            <p className="mt-2 text-sm text-cf-cream-3">The closer: golden hour, open field, chilling, never working.</p>
          </section>

          {/* 09 Files */}
          <section id="files" className="scroll-mt-40 pt-28">
            <SectionHead n={9} title="Files." intro="Where each rule lives in the code." />
            <ul className="mt-10 divide-y divide-cf-line rounded-3xl border border-cf-line">
              {files.map((f) => (
                <li key={f.path} className="grid gap-1 p-5 sm:grid-cols-[1fr_1fr] sm:gap-6">
                  <span className="font-semibold text-cf-lime">{f.path}</span>
                  <span className="text-cf-cream-2">{f.note}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <p className="text-lg">Hand the rules to a person or an agent.</p>
              <CopyButton
                text={md}
                label="Copy the rules as Markdown"
                className="rounded-full bg-cf-lime px-6 py-3 font-semibold text-black"
              />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
