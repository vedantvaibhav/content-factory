import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AmbientVideo } from "@/components/site/ambient-video";
import { Footer } from "@/components/site/footer";
import { HomeHero, SiteHeader, StatsStrip } from "@/components/site/home-hero";
import { Roll } from "@/components/site/hover-text";
import { ScrollQuote } from "@/components/site/scroll-quote";
import { ProgressiveBlur } from "@/components/site/progressive-blur";
import { TodoScroll } from "@/components/site/todo-scroll";
import { Reveal, RevealText } from "@/components/site/reveal";
import { WorkGrid, type WorkItem } from "@/components/site/work-grid";

export const metadata: Metadata = {
  title: { absolute: "Content Factory — Content so good it stops the scroll." },
  description:
    "An autonomous production studio and creative team that runs 24/7: a Content Factory for your channels and ctrl for your product pages. Not an agency. A shopOS studio.",
};

/* Draft copy. Numbers, quotes and logos are placeholders until we have real ones. */

const todo = [
  "Hunt for this week’s trending audio",
  "Film the hook again (take 14)",
  "Edit 22 videos for 3 platforms",
  "Caption everything by 2am",
  "Reshoot the new drop",
  "Rewrite 40 product descriptions",
  "A/B test the product page",
  "Brief, then chase, the agency",
  "Post. Repeat. Forever.",
];

const factories = [
  {
    title: "Content Factory",
    body: "Channels that never go quiet. Ideas, scripts, shoots, edits and posting. Faceless, creator-led or founder-led, out every day.",
    image: "/factory/content-factory.png",
    wide: true,
  },
  {
    title: "ctrl",
    body: "Product pages that sell more. We test your photos, listings and copy against what you run today. Only the winner ships.",
    image: "/factory/cro-factory.png",
    lift: true,
  },
  {
    title: "Runs 24/7",
    body: "Machines and people on one loop. It keeps shipping while you sleep.",
    image: "/factory/always-on.png",
  },
  {
    title: "Not an agency",
    body: "You don’t pay for meetings. You get work you can count, every week.",
    image: "/factory/not-an-agency.png",
    wide: true,
  },
];

const work: WorkItem[] = [
  { factory: "Content Factory", format: "Character · Cinematic 3D", hook: "Our cat runs this account now.", poster: "/work/01-alley.jpg", video: "/work/01-alley.mp4" },
  { factory: "Content Factory", format: "Faceless · Reddit story", hook: "The group chat never recovered.", poster: "/work/fl-ocean.jpg", overlay: { kind: "reddit", sub: "r/AmItheAsshole", title: "AITA for leaving the group chat at 2am without a word?" } },
  { factory: "Content Factory", format: "Faceless · Product ad", hook: "Smells like a late flight to Lisbon.", poster: "/work/fl-perfume.jpg" },
  { factory: "CRO Factory", format: "Product page · Hero shot + copy", hook: "Same sneaker. New page. More carts.", poster: "/work/cro-pdp.jpg", metric: "+31% add-to-cart" },
  { factory: "Content Factory", format: "Faceless · Satisfying", hook: "Wait for the last slice.", poster: "/work/fl-sand.jpg", overlay: { kind: "captions", text: "Sound on for this one", hl: "Sound on" } },
  { factory: "Content Factory", format: "Character · History short", hook: "Foods invented by accident.", poster: "/work/history-chip.jpg", overlay: { kind: "captions", text: "The chip was revenge", hl: "revenge" } },
  { factory: "Content Factory", format: "Faceless · Space explainer", hook: "If Saturn were as close as the Moon.", poster: "/work/fl-space.jpg" },
  { factory: "Content Factory", format: "Character · Repair series", hook: "Fixing a 1998 phone in 60 seconds.", poster: "/work/02-neonshop.jpg", video: "/work/02-neonshop.mp4" },
  { factory: "Content Factory", format: "Faceless · Hands-only recipe", hook: "3 ingredients. No yeast. 10 minutes.", poster: "/work/fl-dough.jpg", overlay: { kind: "countdown", n: 3 } },
  { factory: "Content Factory", format: "Faceless · History doc", hook: "The trade route behind every spice rack.", poster: "/work/fl-map.jpg" },
  { factory: "Content Factory", format: "Character · POV", hook: "POV: your laundry has a better routine than you.", poster: "/work/05-laundromat.jpg", video: "/work/05-laundromat.mp4" },
  { factory: "CRO Factory", format: "Product pages · Shoot, write, list", hook: "40 SKUs shot, written and live in 48 hours.", poster: "/work/cro-catalog.jpg", metric: "48h" },
  { factory: "Content Factory", format: "Character · Motion-design ad", hook: "Cold brew, but make it cinematic.", poster: "/work/ad-coldbrew.jpg" },
  { factory: "Content Factory", format: "Character · Lore short", hook: "Why dragons sleep on gold.", poster: "/work/lore-dragon.jpg" },
  { factory: "Content Factory", format: "Character · Founder-led", hook: "Rating every record I own. Part 12.", poster: "/work/06-records.jpg", video: "/work/06-records.mp4" },
  { factory: "Content Factory", format: "Character · Taste test", hook: "Ordering the weirdest thing on the menu.", poster: "/work/10-cafe.jpg", video: "/work/10-cafe.mp4" },
];

const testimonial = {
  quote: "Client quote coming soon. We only post real words from real brands.",
  accent: [] as string[],
  who: "Your name, soon",
  role: "Maybe you",
};


/* ------------------------------------------------------------------------- */

function Eyebrow({ children, as: Tag = "p" }: { children: React.ReactNode; as?: "p" | "h2" }) {
  return (
    <Tag className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cf-cream-3">
      <span className="size-1.5 rounded-full bg-cf-lime" aria-hidden="true" />
      {children}
    </Tag>
  );
}

function Manifesto() {
  return (
    <>
      <div id="manifesto" className="bg-cf-night pt-10 text-cf-cream sm:pt-16">
        <TodoScroll label="Why we built this" title="Your week, before us" items={todo} payoff="That’s why we do it." />
      </div>

      <section id="factories" aria-label="Two factories. One studio." className="bg-cf-night px-5 pb-24 pt-24 text-cf-cream sm:px-8 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <RevealText
              as="h2"
              className="font-head text-3xl font-semibold leading-[1.06] tracking-[-0.04em] [text-wrap:balance] sm:text-5xl"
              text="Two factories. One studio."
            />
            <p className="mt-4 max-w-xl text-lg text-cf-cream-3">
              An autonomous production studio and a creative team, running around the clock.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {factories.map((b, i) => (
              <Reveal key={b.title} delay={(i % 2) * 90} className={b.wide ? "md:col-span-3" : "md:col-span-2"}>
                <article className="group relative h-[380px] overflow-hidden rounded-3xl sm:h-[460px]">
                  <div className={`absolute inset-x-0 ${"lift" in b && b.lift ? "-top-[16%] bottom-[16%]" : "inset-y-0"}`}>
                    <Image
                      src={b.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 60vw, 100vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  {/* Progressive blur: full strength at the bottom, easing to none at the top */}
                  <ProgressiveBlur className="absolute inset-x-0 bottom-0 h-[58%]" />
                  <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-cf-night via-cf-night/55 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <h3 className="font-head text-xl font-semibold tracking-[-0.03em] sm:text-2xl">{b.title}</h3>
                    <p className="mt-2 max-w-md text-cf-cream-2">{b.body}</p>
                  </div>
                  {/* Hairline edge, on top so it reads over the picture and the dark foot alike */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/[0.08] transition-[box-shadow] duration-500 group-hover:ring-white/[0.14]" />
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Work() {
  return (
    <section id="work" className="scroll-mt-24 border-t border-cf-line bg-cf-night px-5 py-24 text-cf-cream sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <RevealText
              as="h2"
              className="font-head text-3xl font-semibold leading-[1.06] tracking-[-0.04em] sm:text-5xl"
              text="Straight off the line."
            />
          </div>
          <p className="max-w-sm text-cf-cream-3">
            Faceless channels, character channels and product pages, all from one studio.
          </p>
        </div>
        <div className="mt-10">
          <WorkGrid items={work} />
        </div>
      </div>
    </section>
  );
}

function Bookend() {
  return (
    <section id="book" aria-labelledby="book-heading" className="relative scroll-mt-24 overflow-hidden bg-cf-night text-cf-cream">
      <div className="relative min-h-[92svh]">
        <Image
          src="/closer/chill-a.png"
          alt="The Content Factory character leaning back in his armchair in an endless green field at sunset, feet up, phone dropped in the grass."
          fill
          sizes="100vw"
          className="object-cover object-[50%_70%]"
        />
        {/* The grass moves in the breeze and he breathes (Seedance, from the still above) */}
        <AmbientVideo src="/closer/field-loop.mp4" className="object-cover object-[50%_70%]" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 pt-24 text-center sm:pt-32">
          <h2
            id="book-heading"
            className="font-head text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-cf-cream [text-wrap:balance] [text-shadow:0_2px_24px_rgba(11,11,13,0.35)] sm:text-6xl"
          >
            Your first weekend away from the edit.
          </h2>
          <Link
            href="/book"
            className="group mt-8 rounded-full bg-cf-lime px-7 py-4 font-semibold text-black transition-transform active:scale-[0.98]"
          >
            <Roll>Book a call</Roll>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Testimonial() {
  return (
    <section id="proof" className="relative scroll-mt-24 border-t border-cf-line bg-cf-night px-5 py-24 text-cf-cream sm:px-8 sm:py-36">
      {/* The section was #testimonial: old links still land here, with the same scroll margin */}
      <span id="testimonial" aria-hidden="true" className="absolute inset-x-0 top-0 scroll-mt-24" />
      <div className="mx-auto max-w-5xl">
        <Eyebrow as="h2">Proof</Eyebrow>
        <figure className="mt-10">
          <span aria-hidden="true" className="font-head block text-7xl leading-none text-cf-lime sm:text-8xl">
            &ldquo;
          </span>
          <ScrollQuote
            text={testimonial.quote}
            accent={testimonial.accent}
            className="font-head -mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.035em] [text-wrap:pretty] sm:-mt-6 sm:text-[3.4rem]"
          />
          <figcaption className="mt-10 flex items-center gap-3">
            <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-cf-lime font-head text-sm font-semibold text-black">
              NS
            </span>
            <span className="text-sm">
              <span className="block font-semibold">{testimonial.who}</span>
              <span className="text-cf-cream-3">{testimonial.role}</span>
            </span>
          </figcaption>
        </figure>

      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-svh bg-cf-night text-cf-cream">
      <SiteHeader />
      {/* The page sheet sits above the footer; scrolling past its end uncovers the footer */}
      <main className="relative z-10 bg-cf-night">
        <HomeHero />
        <StatsStrip />
        <Manifesto />
        <Work />
        <Testimonial />
        <Bookend />
      </main>
      <Footer />
    </div>
  );
}
