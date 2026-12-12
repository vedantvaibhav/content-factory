import type { Metadata } from "next";
import { BookForm } from "@/components/site/book-form";
import { Footer } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/home-hero";

export const metadata: Metadata = {
  title: { absolute: "Book a call — Content Factory" },
  description:
    "A 20-minute call. We map your channels and your product pages, pick the formats and show you a week of output before you sign anything.",
};

const steps = [
  { n: "01", title: "We look at what you have", body: "Your channels, your product pages, the ones that should be selling more." },
  { n: "02", title: "We pick the formats", body: "Faceless, creator-led, founder-led, product pages, listings. Whatever moves your numbers." },
  { n: "03", title: "You see a week of output", body: "Before you sign anything. If it isn’t good, you walk away." },
];

export default function BookPage() {
  return (
    <div className="min-h-svh bg-cf-night text-cf-cream">
      <SiteHeader always />
      <main className="relative z-10 bg-cf-night"><div className="mx-auto grid max-w-7xl gap-12 px-5 pb-28 pt-32 sm:px-8 sm:pt-40 lg:grid-cols-2 lg:gap-16">
        {/* desktop: as tall as the form beside it, the headline at the top and the three steps at the
            bottom. Phones: headline, then the form, then the steps (the wrapper steps aside). */}
        <div className="contents lg:flex lg:flex-col lg:justify-between lg:gap-12">
          <h1 className="font-head order-1 text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.045em] [text-wrap:balance] sm:text-5xl lg:text-[2.5rem] xl:text-5xl">
            Your first weekend away from the edit starts here.
          </h1>
          <ol className="order-3 space-y-7">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-5">
                <span className="font-head w-6 shrink-0 text-sm font-semibold tabular-nums text-cf-lime">{s.n}</span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="mt-1 max-w-md text-cf-cream-3">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="order-2 lg:order-none">
          <BookForm />
        </div>
      </div></main>
      <Footer />
    </div>
  );
}
