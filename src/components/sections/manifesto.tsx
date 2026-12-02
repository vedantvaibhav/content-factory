import { manifesto } from "@/content/home";
import { SectionLabel } from "./section-label";

export function Manifesto() {
  return (
    <section
      id="manifesto"
      className="scroll-mt-20 border-b border-line py-24 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionLabel index="00">The manifesto</SectionLabel>

        <p className="mt-10 max-w-5xl font-display text-[clamp(2.5rem,6.5vw,6rem)] uppercase leading-[0.92]">
          {manifesto.opener}
        </p>

        <ul className="mt-12 space-y-4 sm:space-y-5">
          {manifesto.chores.map((chore) => (
            <li
              key={chore}
              className="max-w-4xl text-[clamp(1.25rem,2.6vw,2.25rem)] font-semibold leading-snug text-cream/55 line-through decoration-signal decoration-[3px]"
            >
              {chore}
            </li>
          ))}
        </ul>

        <p className="mt-16 font-display text-[clamp(4rem,13vw,12rem)] uppercase leading-[0.85] text-signal">
          {manifesto.turn}
        </p>
        <p className="mt-8 max-w-2xl text-xl text-cream/80">{manifesto.body}</p>

        <div className="mt-20 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {manifesto.beliefs.map((b, i) => (
            <div key={b.title} className="bg-ink p-7">
              <span className="font-mono text-xs text-signal">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-xl font-bold">{b.title}</h3>
              <p className="mt-3 text-muted">{b.body}</p>
            </div>
          ))}
        </div>

        <p className="mt-20 font-display text-[clamp(2.25rem,6vw,5.5rem)] uppercase leading-[0.95]">
          {manifesto.closer[0]}
          <br />
          <span className="text-hazard">{manifesto.closer[1]}</span>
        </p>
      </div>
    </section>
  );
}
