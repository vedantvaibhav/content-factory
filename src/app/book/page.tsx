import type { Metadata } from "next";
import { BookForm } from "@/components/site/book-form";
import { Footer } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/home-hero";

export const metadata: Metadata = {
  title: { absolute: "Book a call — Content Factory" },
  description:
    "A 20-minute call. We map your channels and your catalog, pick the formats and show you a week of output before you sign anything.",
};

const steps = [
  { n: "01", title: "We look at what you have", body: "Your channels, your catalog, the pages that should be selling more." },
  { n: "02", title: "We pick the formats", body: "Faceless, creator-led, founder-led, product pages, listings. Whatever moves your numbers." },
  { n: "03", title: "You see a week of output", body: "Before you sign anything. If it isn’t good, you walk away." },
];

export default function BookPage() {
  return (
    <div className="min-h-svh bg-cf-night text-cf-cream">
      <SiteHeader always />
      <main className="relative z-10 bg-cf-night"><div className="mx-auto grid max-w-7xl gap-14 px-5 pb-28 pt-36 sm:px-8 sm:pt-44 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-20">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cf-cream-3">
            <span className="size-1.5 rounded-full bg-cf-lime" aria-hidden="true" />
            Book a call
          </p>
          <h1 className="font-head mt-6 text-4xl font-semibold leading-[1.04] tracking-[-0.045em] [text-wrap:balance] sm:text-6xl">
            Your first weekend away from the edit starts here.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-cf-cream-2">
            Twenty minutes with the team that runs the factory. Bring the brand, we&apos;ll bring the plan.
          </p>
          <ol className="mt-12 space-y-7">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-5">
                <span className="font-head text-sm font-semibold text-cf-lime">{s.n}</span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="mt-1 max-w-md text-cf-cream-3">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:pt-4">
          <BookForm />
        </div>
      </div></main>
      <Footer />
    </div>
  );
}
