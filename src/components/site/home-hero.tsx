import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { CountUpStats } from "./count-up-stats";
import { HeaderShell } from "./header-shell";
import { Roll } from "./hover-text";
import { ScrollHero } from "./scroll-hero";
import type { VideoSet } from "./video-hero";

const hero = {
  lead: "Content so good",
  rest: "it stops the scroll.",
  restAccent: 3, // "stops the scroll." in lime
  // he scrolls his phone on a loop and looks up at you as you scroll (Seedance, from the hero still);
  // the sign blinks over it. The poster shows first, and alone under reduced motion.
  video: {
    wide: { loop: "/hero-video/loop.mp4", look: "/hero-video/look.mp4", signOff: "/hero-video/sign-off.webp" },
    tall: { loop: "/hero-video/loop-tall.mp4", look: "/hero-video/look-tall.mp4", signOff: "/hero-video/sign-off-tall.webp" },
  } satisfies Record<"wide" | "tall", VideoSet>,
  poster: { wide: "/hero-video/poster.jpg", tall: "/hero-video/poster-tall.jpg" },
  label:
    "A man sits on a stool outside a little gadget shop at night, scrolling his phone under a glowing \"Content so good\" sign.",
};

const nav = [
  { href: "/#manifesto", label: "Why us" },
  { href: "/#work", label: "Work" },
  { href: "/#proof", label: "Proof" },
];

/** Full-width bar that stays on screen as you scroll. */
export function SiteHeader({ always = false }: { always?: boolean }) {
  return (
    <HeaderShell always={always}>
      <nav
        aria-label="Main"
        className="flex h-20 items-center justify-between px-5 sm:h-24 sm:px-10"
      >
        <Link href="/" aria-label="Content Factory home" className="text-cf-cream">
          <Logo className="h-12 w-auto sm:h-14" />
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="group rounded-full px-4 py-2 text-[15px] text-cf-cream-2 transition-colors hover:text-cf-cream"
            >
              <Roll>{n.label}</Roll>
            </Link>
          ))}
        </div>
        <Link
          href="/book"
          className="group rounded-full bg-cf-lime px-5 py-2.5 text-[15px] font-semibold text-black transition-transform active:scale-[0.98] sm:px-6 sm:py-3"
        >
          <Roll>Book a call</Roll>
        </Link>
      </nav>
    </HeaderShell>
  );
}

/** Landing: full-screen loop with the headline; scrolling turns it into a box that drops. */
export function HomeHero() {
  return (
    <ScrollHero
      lead={hero.lead}
      rest={hero.rest}
      restAccent={hero.restAccent}
      video={hero.video}
      poster={hero.poster}
      label={hero.label}
    />
  );
}

export function StatsStrip() {
  return (
    <section aria-label="Content Factory in numbers" className="bg-cf-night text-cf-cream">
      <CountUpStats
        stats={[
          { value: 1200, suffix: "+", label: "Videos out the door" },
          { value: 480, suffix: "M", label: "Views so far" },
          { value: 40, suffix: "+", label: "Channels live" },
          { value: 6000, suffix: "+", label: "Founder hours given back" },
        ]}
      />
    </section>
  );
}
