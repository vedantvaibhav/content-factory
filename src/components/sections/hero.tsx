import { HeroScene } from "@/components/hero-scene";
import { hero } from "@/content/home";
import { siteConfig } from "@/config/site";

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[62%] sm:h-[74%]">
        <HeroScene videoSrc={hero.videoSrc} posterSrc={hero.posterSrc} />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent"
        />
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-[52svh] sm:px-6 sm:pb-16 sm:pt-[58svh]">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-hazard">
          <span className="mr-2 inline-block size-2 animate-pulse rounded-full bg-[#ff3b3b] align-middle" />
          {hero.eyebrow}
        </p>
        <h1 className="mt-5 font-display uppercase leading-[0.86]">
          <span className="block text-[clamp(3.75rem,11vw,10rem)]">
            {hero.kicker}
          </span>
          <span className="mt-3 block text-[clamp(1.75rem,4.2vw,3.75rem)] text-signal">
            {hero.headline}
          </span>
        </h1>
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-lg text-cream/80">{hero.body}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href={siteConfig.cta.href}
              className="rounded-full bg-signal px-6 py-3.5 font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              Hand it over
            </a>
            <a
              href="#work"
              className="rounded-full border border-cream/25 px-6 py-3.5 font-semibold transition-colors hover:border-cream/60"
            >
              See the work
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
