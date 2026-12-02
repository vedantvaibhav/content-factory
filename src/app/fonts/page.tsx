import type { Metadata } from "next";
import Image from "next/image";
import {
  Bricolage_Grotesque,
  Lexend,
  Manrope,
  Outfit,
  Plus_Jakarta_Sans,
  Poppins,
  Sora,
  Space_Grotesk,
  Unbounded,
  Urbanist,
} from "next/font/google";

export const metadata: Metadata = { title: "Font options" };

const poppins = Poppins({ weight: ["400", "600", "700"], subsets: ["latin"] });
const outfit = Outfit({ subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });
const sora = Sora({ subsets: ["latin"] });
const urbanist = Urbanist({ subsets: ["latin"] });
const lexend = Lexend({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"] });
const unbounded = Unbounded({ subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"] });

const options = [
  { name: "Poppins", note: "Closest free match to Panton: round, geometric, friendly", cls: poppins.className },
  { name: "Outfit", note: "Current stand-in: clean geometric, tighter than Poppins", cls: outfit.className },
  { name: "Urbanist", note: "Geometric with sharper terminals, a little more fashion", cls: urbanist.className },
  { name: "Sora", note: "Wide, techy geometric, very legible at small sizes", cls: sora.className },
  { name: "Lexend", note: "Soft and wide, extra readable, calm", cls: lexend.className },
  { name: "Plus Jakarta Sans", note: "Modern grotesk, polished SaaS feel", cls: jakarta.className },
  { name: "Manrope", note: "Neutral grotesk with semi-condensed headlines", cls: manrope.className },
  { name: "Bricolage Grotesque", note: "Characterful, slightly quirky, editorial", cls: bricolage.className },
  { name: "Space Grotesk", note: "Quirky mono-flavoured grotesk, creator energy", cls: spaceGrotesk.className },
  { name: "Unbounded", note: "Wide display face, loud and branded (headlines only)", cls: unbounded.className },
];

export default function FontOptions() {
  return (
    <main className="min-h-svh bg-cf-night px-4 py-12 text-cf-cream sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cf-cream-3">Font options · pick one or two</p>
      <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
        The hero, set in ten typefaces
      </h1>
      <p className="mt-2 max-w-2xl text-cf-cream-3">
        Panton and District are commercial fonts, so these are the closest free options (plus a few with more
        character). Send the licensed files for either and I&apos;ll drop them straight in.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {options.map((o, i) => (
          <section key={o.name} className={`${o.cls} overflow-hidden rounded-3xl border border-cf-line`}>
            <div className="relative aspect-[16/10]">
              <Image src="/hero-loop/hero-loop-poster.jpg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-bottom" />
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--cf-night)_8%,transparent_55%,var(--cf-night)_100%)]" />
              <div className="relative flex items-center justify-between px-5 pt-4 text-[13px] text-cf-cream-2">
                <span className="font-bold text-cf-cream">Content Factory</span>
                <span className="hidden gap-4 sm:flex">
                  <span>Why us</span>
                  <span>Work</span>
                  <span>Results</span>
                </span>
                <span className="rounded-full bg-cf-lime px-3 py-1.5 font-semibold text-black">Book a call</span>
              </div>
              <p className="relative mx-auto mt-6 max-w-[90%] text-center text-[clamp(1.6rem,3vw,2.6rem)] font-semibold leading-[1.04] tracking-[-0.03em] [text-wrap:balance]">
                You scroll. <span className="text-cf-cream-3">We make the stuff worth scrolling.</span>
              </p>
            </div>
            <div className="flex items-end justify-between gap-4 border-t border-cf-line px-5 py-4">
              <div>
                <p className="text-lg font-semibold">
                  {String(i + 1).padStart(2, "0")} · {o.name}
                </p>
                <p className="text-sm text-cf-cream-3">{o.note}</p>
              </div>
              <p className="text-3xl font-semibold tabular-nums text-cf-lime">1,200+</p>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
