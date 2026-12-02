import { Reel } from "@/components/reel";
import { caseStudies, reelByStyle } from "@/content/home";
import { SectionLabel } from "./section-label";

export function CaseStudies() {
  return (
    <section
      id="case-studies"
      className="scroll-mt-20 border-t border-line py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionLabel index="04">Case studies</SectionLabel>
        <h2 className="mt-8 max-w-4xl font-display text-[clamp(2.75rem,7vw,6.5rem)] uppercase leading-[0.9]">
          What happens when brands hand it over.
        </h2>

        <div className="mt-16 space-y-6">
          {caseStudies.map((cs, i) => (
            <article
              key={cs.brand}
              className="grid overflow-hidden rounded-3xl border border-line bg-ink-2 lg:grid-cols-[0.9fr_1.1fr]"
            >
              <div
                className={`relative flex items-center justify-center gap-4 overflow-hidden bg-ink-3 px-6 py-12 ${i % 2 ? "lg:order-2" : ""}`}
              >
                <Reel
                  reel={reelByStyle[cs.reels[0]]}
                  className="w-[44%] max-w-[220px] -rotate-6"
                />
                <Reel
                  reel={reelByStyle[cs.reels[1]]}
                  className="w-[44%] max-w-[220px] translate-y-8 rotate-6"
                />
              </div>
              <div className="flex flex-col p-7 sm:p-10">
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  {cs.brand} · {cs.sector}
                </p>
                <h3 className="mt-5 font-display text-[clamp(2rem,4vw,3.25rem)] uppercase leading-[0.95]">
                  {cs.headline}
                </h3>
                <p className="mt-5 max-w-xl text-muted">{cs.summary}</p>
                <dl className="mt-auto grid grid-cols-3 gap-4 border-t border-line pt-8">
                  {cs.metrics.map((m) => (
                    <div key={m.label}>
                      <dt className="sr-only">{m.label}</dt>
                      <dd className="font-display text-3xl text-signal sm:text-5xl">
                        {m.value}
                      </dd>
                      <dd className="mt-1 text-xs text-muted sm:text-sm">
                        {m.label}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
