import { siteConfig } from "@/config/site";

export function Cta() {
  return (
    <section id="contact" className="scroll-mt-20">
      <div className="hazard h-3" />
      <div className="relative overflow-hidden bg-signal text-ink">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
          <p className="font-mono text-xs uppercase tracking-[0.2em]">
            Shift starts Monday
          </p>
          <h2 className="mt-6 max-w-5xl font-display text-[clamp(3rem,10vw,9.5rem)] uppercase leading-[0.86]">
            Your feed, on schedule.
          </h2>
          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-lg text-lg text-ink/80">
              One 20-minute call. We&apos;ll come back with hooks, a style and a
              weekly plan — before you&apos;ve paid us anything.
            </p>
            <a
              href={siteConfig.cta.href}
              className="w-fit rounded-full bg-ink px-8 py-4 font-semibold text-cream transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              {siteConfig.cta.label} →
            </a>
          </div>
        </div>
      </div>
      <div className="hazard h-3" />
    </section>
  );
}
