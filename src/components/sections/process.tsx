import { stations } from "@/content/home";
import { SectionLabel } from "./section-label";

export function Process() {
  return (
    <section
      id="process"
      className="scroll-mt-20 border-y border-line bg-ink-2 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionLabel index="02">The line</SectionLabel>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 className="font-display text-[clamp(2.75rem,7vw,6.5rem)] uppercase leading-[0.9]">
            Four stations. One weekly drop.
          </h2>
          <p className="text-lg text-muted">
            Your part takes twenty minutes. Everything after that happens on
            the factory floor.
          </p>
        </div>

        <ol className="relative mt-16 grid gap-4 md:grid-cols-4">
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[38px] hidden border-t-2 border-dashed border-line md:block"
          />
          {stations.map((st, i) => (
            <li
              key={st.id}
              className="relative flex flex-col rounded-2xl border border-line bg-ink p-6"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-signal px-2 py-1 font-mono text-xs font-semibold text-ink">
                  {st.id}
                </span>
                {i === 0 && (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-hazard">
                    You are here
                  </span>
                )}
              </div>
              <h3 className="mt-8 font-display text-4xl uppercase">{st.title}</h3>
              <p className="mt-3 flex-1 text-muted">{st.body}</p>
              <p className="mt-6 border-t border-line pt-4 font-mono text-xs uppercase tracking-wider text-cream/70">
                Out → {st.output}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
