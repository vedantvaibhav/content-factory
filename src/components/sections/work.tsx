import { Reel } from "@/components/reel";
import { reels } from "@/content/home";
import { SectionLabel } from "./section-label";

export function Work() {
  return (
    <section id="work" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionLabel index="03">Off the line</SectionLabel>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 className="font-display text-[clamp(2.75rem,7vw,6.5rem)] uppercase leading-[0.9]">
            Pick a style. Or bring your own.
          </h2>
          <p className="text-lg text-muted">
            Every house style below is in production right now. Mix two, swap
            the voice, or have us build one that only your brand uses.
          </p>
        </div>

        <ul className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {reels.map((r) => (
            <li key={r.style} className="group">
              <Reel
                reel={r}
                className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-1deg]"
              />
              <h3 className="mt-4 font-semibold">{r.styleName}</h3>
              <p className="mt-1 text-sm text-muted">{r.blurb}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
