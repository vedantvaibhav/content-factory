import Link from "next/link";
import { Logo } from "./logo";
import { BoothScene } from "./booth-scene";

const hero = {
  eyebrow: "A shopOS studio · Now taking orders",
  title: ["Your content,", "made to order."],
  body: "We run faceless and creator-led channels for your brand — ideas, scripts, shoots, edits and posting. You run the business. We keep the feed full.",
  /** Seedance loop; falls back to the still, then to the code-drawn scene. */
  videoSrc: "/hero/booth-loop-draft.mp4" as string | null,
  posterSrc: "/hero/booth-still.jpg" as string | null,
  stats: [
    { value: "1,200+", label: "Videos shipped" },
    { value: "480M", label: "Views generated" },
    { value: "40+", label: "Channels running" },
    { value: "6,000+", label: "Founder hours saved" },
  ],
};

export function BrandHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-cf-sky bg-cf-lime/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="Content Factory home" className="text-cf-blue">
          <Logo className="h-11 w-auto" />
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-cf-ink/70 sm:flex">
          <a href="#customers" className="transition-colors hover:text-cf-blue">
            Customers
          </a>
          <a href="#blog" className="transition-colors hover:text-cf-blue">
            Blog
          </a>
        </nav>
        <a
          href="#book"
          className="rounded-full bg-cf-blue px-5 py-2.5 text-sm font-semibold text-cf-lime transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          Book a call
        </a>
      </div>
    </header>
  );
}

export function BrandHero() {
  return (
    <section className="relative overflow-hidden bg-cf-lime text-cf-ink">
      <div className="relative mx-auto max-w-6xl px-4 pt-14 text-center sm:px-6 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border-2 border-cf-blue px-4 py-1.5 text-sm font-semibold text-cf-blue">
          <span className="size-2 rounded-full bg-cf-pink" aria-hidden="true" />
          {hero.eyebrow}
        </p>
        <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.75rem,7.5vw,6rem)] font-bold leading-[0.95] tracking-[-0.035em]">
          {hero.title[0]}
          <br />
          <span className="text-cf-blue">{hero.title[1]}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-cf-ink/80 sm:text-xl">
          {hero.body}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="#book"
            className="rounded-full bg-cf-blue px-7 py-3.5 font-semibold text-cf-lime shadow-[0_10px_30px_-10px_var(--cf-blue)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            Book a call
          </a>
          <a
            href="#work"
            className="rounded-full border-2 border-cf-blue px-7 py-3.5 font-semibold text-cf-blue transition-colors hover:bg-cf-blue hover:text-cf-lime"
          >
            See what we make
          </a>
        </div>
      </div>

      <div className="relative mx-auto mt-12 max-w-6xl px-3 sm:mt-16 sm:px-6">
        <div className="relative aspect-square overflow-hidden rounded-[28px] bg-cf-blue shadow-[0_40px_80px_-40px_var(--cf-blue-deep)] sm:aspect-video sm:rounded-[36px]">
          <BoothScene videoSrc={hero.videoSrc} posterSrc={hero.posterSrc} />
        </div>
      </div>

      <dl className="relative mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-4 py-12 sm:grid-cols-4 sm:px-6 sm:py-16">
        {hero.stats.map((s) => (
          <div key={s.label} className="text-center">
            <dt className="text-sm font-medium text-cf-ink/75">{s.label}</dt>
            <dd className="mt-1 text-4xl font-bold tracking-tight text-cf-blue sm:text-5xl">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
