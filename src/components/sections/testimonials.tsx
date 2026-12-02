import { testimonials } from "@/content/home";
import { SectionLabel } from "./section-label";

export function Testimonials() {
  return (
    <section className="border-t border-line bg-ink-2 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionLabel index="05">From the people who handed it over</SectionLabel>
        <div className="mt-12 grid gap-4 md:grid-cols-[1.5fr_1fr]">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className={`flex flex-col justify-between rounded-3xl p-8 ${
                t.featured
                  ? "bg-signal text-ink md:row-span-3"
                  : "border border-line bg-ink"
              }`}
            >
              <blockquote
                className={
                  t.featured
                    ? "font-display text-[clamp(2rem,4.5vw,4rem)] uppercase leading-[0.95]"
                    : "text-xl font-semibold leading-snug"
                }
              >
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-10">
                <div className="font-semibold">{t.name}</div>
                <div className={t.featured ? "text-ink/70" : "text-muted"}>
                  {t.role}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
