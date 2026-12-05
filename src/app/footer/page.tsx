import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { ShopOSLabel } from "@/components/site/shopos-label";

export const metadata: Metadata = { title: "Footer sign-off options", robots: { index: false } };

/*
 * Internal review page: ways to sign off the footer ("a shopOS labs product"), each pinned to the
 * footer's bottom-right corner with the same gap from the right and the bottom (EDGE). Pick one and
 * it replaces the "A shopOS studio" block in src/components/site/footer.tsx.
 */

const EDGE = "right-8 bottom-8 sm:right-10 sm:bottom-10"; // 32 px, 40 px from sm: equal on both sides

/** shopOS wordmark in any colour (the SVG as a mask, filled with currentColor). */
function ShopOS({ className = "" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="shopOS"
      className={`inline-block aspect-[1116/261] bg-current [mask:url(/brand/shopos-wordmark-ink.svg)_center/contain_no-repeat] ${className}`}
    />
  );
}

const css = `
@keyframes cf-tick { from { transform: translateX(0) } to { transform: translateX(-50%) } }
.cf-tick { animation: cf-tick 14s linear infinite }
@keyframes cf-caret { 50% { opacity: 0 } }
.cf-caret { animation: cf-caret 1.05s steps(1) infinite }
@media (prefers-reduced-motion: reduce) { .cf-tick, .cf-caret { animation: none } }
`;

const options: { name: string; note: string; node: ReactNode }[] = [
  {
    name: "A · Terminal",
    note: "The reference, in our colours: a prompt in olive, the credit in black. Mono, quiet, a little nerdy.",
    node: (
      <p className="whitespace-nowrap font-mono text-sm tracking-tight sm:text-base">
        <span className="text-cf-olive">
          ~<span className="hidden sm:inline">/content-factory</span> $
        </span> <span className="text-cf-olive">a product of</span>{" "}
        <span className="font-semibold">shopOS labs</span>
        <span className="cf-caret ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] bg-black" aria-hidden="true" />
      </p>
    ),
  },
  {
    name: "B · Line status",
    note: "Reads like a status light on the factory floor: the line is running, and who runs it.",
    node: (
      <p className="flex items-center gap-2.5 font-mono text-[13px] font-medium uppercase tracking-[0.08em] sm:text-sm">
        <span className="relative flex size-2.5" aria-hidden="true">
          <span className="absolute inset-0 animate-ping rounded-full bg-black motion-reduce:animate-none" />
          <span className="relative size-2.5 rounded-full bg-black" />
        </span>
        <span>Line running 24/7</span>
        <span className="text-cf-olive">·</span>
        <span className="text-cf-olive">by</span>
        <ShopOS className="h-[1.05em] translate-y-[0.06em]" />
        <span>labs</span>
      </p>
    ),
  },
  {
    name: "C · Pill",
    note: "A solid black badge with the shopOS wordmark in lime. Most visible, works like the nav's Book a call button.",
    node: (
      <a href="https://shopos.ai" className="inline-flex items-center gap-2.5 rounded-full bg-black py-2.5 pl-5 pr-5 text-sm font-medium text-cf-lime transition-transform hover:scale-[1.03]">
        <span>Made at</span>
        <ShopOS className="h-5" />
        <span>labs</span>
      </a>
    ),
  },
  {
    name: "D · Shipping label (chosen)",
    note: "A glossy black vinyl label: everything leaves the factory with one. The wordmark in white, the rest in lime, a sheen every few seconds. This is the one in the real footer.",
    node: <ShopOSLabel />,
  },
  {
    name: "E · Headline",
    note: "In the site's own voice and type: one line in Unbounded, the wordmark under it. Closest to what's there now.",
    node: (
      <div className="flex flex-col items-end gap-2.5">
        <span className="font-head text-base font-semibold tracking-[-0.03em] sm:text-lg">So good, it&apos;s a</span>
        <span className="flex items-center gap-2">
          <ShopOS className="h-7 sm:h-8" />
          <span className="font-head text-xl font-semibold tracking-[-0.04em] sm:text-2xl">labs</span>
        </span>
        <span className="font-head text-base font-semibold tracking-[-0.03em] sm:text-lg">product.</span>
      </div>
    ),
  },
  {
    name: "F · Ticker",
    note: "A small conveyor of text that never stops, like the studio. Holds still for reduced motion.",
    node: (
      <div className="w-[280px] rounded-full bg-black px-4 py-2.5 text-cf-lime sm:w-[320px]">
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="cf-tick flex w-max font-mono text-[13px] uppercase tracking-[0.08em]">
          {[0, 1].map((k) => (
            <span key={k} className="flex shrink-0 items-center gap-3 pr-3" aria-hidden={k === 1}>
              <span>Content so good</span>
              <span>✦</span>
              <span>a shopOS labs product</span>
              <span>✦</span>
              <span>running 24/7</span>
              <span>✦</span>
            </span>
          ))}
        </div>
        </div>
      </div>
    ),
  },
];

/** The footer's bottom edge as on the site: lime, the giant wordmark fading off, the sign-off in the corner. */
function FooterBase({ children, guides }: { children: ReactNode; guides: boolean }) {
  return (
    <div className="relative h-[clamp(260px,30vw,380px)] overflow-hidden bg-cf-lime text-black">
      <div
        aria-hidden="true"
        className="absolute inset-x-3 top-8 text-cf-lime-deep [mask-image:linear-gradient(to_bottom,black_30%,transparent_100%)] sm:inset-x-6"
      >
        <Logo className="h-auto w-full" />
      </div>
      <div className={`absolute z-10 ${EDGE}`}>
        <div className="relative">
          {children}
          {guides ? (
            <>
              {/* right gap */}
              <span aria-hidden="true" className="absolute left-full top-1/2 flex w-8 items-center sm:w-10">
                <span className="h-px flex-1 bg-cf-pink" />
              </span>
              {/* bottom gap */}
              <span aria-hidden="true" className="absolute left-1/2 top-full flex h-8 justify-center sm:h-10">
                <span className="w-px bg-cf-pink" />
              </span>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function FooterOptions() {
  return (
    <main className="min-h-svh bg-cf-night pb-24 text-cf-cream">
      <style>{css}</style>
      <header className="mx-auto max-w-5xl px-5 pb-10 pt-16 sm:px-8">
        <h1 className="font-head text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Footer sign-off</h1>
        <p className="mt-3 max-w-2xl text-cf-cream-2">
          Six ways to say &ldquo;a shopOS labs product&rdquo; in the footer&apos;s bottom-right corner. Each sits the
          same distance from the right and the bottom edge (32 px, 40 px on wider screens); the pink guides show the two
          gaps.
        </p>
      </header>
      <div className="space-y-14">
        {options.map((o) => (
          <section key={o.name} aria-label={o.name}>
            <div className="mx-auto mb-4 max-w-5xl px-5 sm:px-8">
              <h2 className="font-head text-xl font-semibold tracking-[-0.03em]">{o.name}</h2>
              <p className="mt-1 text-cf-cream-2">{o.note}</p>
            </div>
            <FooterBase guides>{o.node}</FooterBase>
          </section>
        ))}
      </div>
    </main>
  );
}
