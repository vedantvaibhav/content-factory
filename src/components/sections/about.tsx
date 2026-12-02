import { crew } from "@/content/home";
import { siteConfig } from "@/config/site";
import { LogoMark } from "@/components/logo";
import { SectionLabel } from "./section-label";

export function About() {
  return (
    <section id="about" className="scroll-mt-20 border-t border-line py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionLabel index="06">About</SectionLabel>
          <h2 className="mt-8 font-display text-[clamp(2.75rem,7vw,6.5rem)] uppercase leading-[0.9]">
            A {siteConfig.parent.name} studio.
          </h2>
          <LogoMark className="mt-10 size-24 opacity-90" />
        </div>
        <div className="space-y-6 text-lg text-cream/80 lg:pt-16">
          <p>
            {siteConfig.name} is the content studio inside{" "}
            {siteConfig.parent.name}. We watched brand after brand burn their
            best people on the content treadmill, so we built a factory to run
            it for them.
          </p>
          <p>
            Writers, motion designers, 3D artists, editors and sound people on
            one line, working from what actually sells — not what looked good in
            a pitch deck.
          </p>
          <div className="pt-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              On the floor
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {crew.map((c) => (
                <li
                  key={c}
                  className="rounded-full border border-line px-4 py-2 text-sm text-cream"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
