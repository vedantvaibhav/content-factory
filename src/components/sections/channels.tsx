import { channels, stats } from "@/content/home";
import { Conveyor } from "./conveyor";
import { SectionLabel } from "./section-label";

export function Channels() {
  return (
    <section id="channels" className="scroll-mt-20 overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionLabel index="01">What we run</SectionLabel>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 className="font-display text-[clamp(2.75rem,7vw,6.5rem)] uppercase leading-[0.9]">
            Channels that run while you sleep.
          </h2>
          <p className="text-lg text-muted">
            Faceless, with faces, or both. We build the channels, fill them
            every week and keep what works. This is what comes off the line.
          </p>
        </div>
      </div>

      <div className="mt-16">
        <Conveyor />
      </div>

      <div className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {channels.map((c) => (
            <div
              key={c.title}
              className="rounded-2xl border border-line bg-ink-2 p-7"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-hazard">
                {c.tag}
              </span>
              <h3 className="mt-5 font-display text-3xl uppercase">{c.title}</h3>
              <p className="mt-3 text-muted">{c.body}</p>
            </div>
          ))}
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-y-10 border-t border-line pt-10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-5xl sm:text-6xl">{s.value}</dd>
              <dd className="mt-1 text-sm text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
