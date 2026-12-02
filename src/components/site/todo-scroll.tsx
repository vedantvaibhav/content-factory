"use client";

import { useEffect, useRef } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
// solid colour mix, never opacity on text: cream #f3eee6 -> cream-5 #55534f
const mix = (t: number) => {
  const a = [243, 238, 230], b = [85, 83, 79];
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * t)).join(",")})`;
};

/* Emoji scattered around the list; each pops in when its item is added. `md` = desktop only. */
const EMOJI = [
  { e: "📱", cls: "left-[8%] top-[18%]", at: 0 },
  { e: "🎬", cls: "right-[10%] top-[16%]", at: 1 },
  { e: "✂️", cls: "left-[14%] top-[44%]", at: 2, md: true },
  { e: "⏰", cls: "right-[7%] top-[40%]", at: 3 },
  { e: "📸", cls: "left-[6%] top-[66%]", at: 4, md: true },
  { e: "✍️", cls: "right-[14%] top-[63%]", at: 5, md: true },
  { e: "📈", cls: "left-[18%] bottom-[10%]", at: 6 },
  { e: "📞", cls: "right-[9%] bottom-[14%]", at: 7, md: true },
  { e: "🔁", cls: "left-[26%] top-[11%]", at: 8, md: true },
];

export function TodoScroll({ label, title, items, payoff }: { label: string; title: string; items: string[]; payoff: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<HTMLLIElement[]>([]);
  const textRefs = useRef<HTMLSpanElement[]>([]);
  const lineRefs = useRef<HTMLSpanElement[]>([]);
  const checkRefs = useRef<HTMLSpanElement[]>([]);
  const emojiRefs = useRef<HTMLSpanElement[]>([]);
  const countRef = useRef<HTMLSpanElement>(null);
  const payoffRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = items.length;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const travel = Math.max(1, section.offsetHeight - vh);
      const p = reduce ? 1 : clamp(-section.getBoundingClientRect().top / travel);

      // 0.00-0.42 add the items, 0.46-0.78 cross them off, 0.82-1 payoff
      let added = 0;
      let crossed = 0;
      itemRefs.current.forEach((li, i) => {
        const a = ease(clamp((p + 0.05 - (i / n) * 0.4) / 0.06));
        if (a > 0.5) added++;
        li.style.transform = `translate3d(0, ${(1 - a) * 24}px, 0)`;
        li.style.clipPath = `inset(-10% ${(1 - a) * 100}% -10% 0)`;
        const s = ease(clamp((p - 0.46 - (i / n) * 0.3) / 0.04));
        if (s > 0.5) crossed++;
        if (lineRefs.current[i]) lineRefs.current[i].style.transform = `translateY(-50%) scaleX(${s})`;
        if (textRefs.current[i]) textRefs.current[i].style.color = mix(0.6 * s);
        if (checkRefs.current[i]) checkRefs.current[i].dataset.on = s > 0.5 ? "1" : "";
      });
      EMOJI.forEach((em, i) => {
        const a = ease(clamp((p + 0.05 - (em.at / n) * 0.4) / 0.06));
        const el = emojiRefs.current[i];
        if (el) el.style.transform = `scale(${a}) rotate(${(1 - a) * -25}deg)`;
      });
      if (countRef.current) {
        countRef.current.textContent = crossed > 0 ? `${n - crossed} left` : `${added} on your plate`;
      }
      const pay = ease(clamp((p - 0.82) / 0.1));
      if (payoffRef.current) payoffRef.current.style.transform = `translate3d(0, ${(1 - pay) * 110}%, 0)`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  return (
    <section ref={sectionRef} aria-labelledby="todo-heading" className="relative h-[340svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pt-16 motion-reduce:relative motion-reduce:h-auto motion-reduce:py-24 sm:px-8">
        {EMOJI.map((em, i) => (
          <span
            key={em.e}
            ref={(el) => {
              if (el) emojiRefs.current[i] = el;
            }}
            aria-hidden="true"
            className={`pointer-events-none absolute ${em.cls} ${em.md ? "hidden md:block" : ""} text-3xl sm:text-4xl`}
            style={{ transform: "scale(0)" }}
          >
            {em.e}
          </span>
        ))}

        <div className="relative w-full max-w-xl text-center">
          <h2 id="todo-heading" className="font-head text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
            {label}
          </h2>
          <p className="mt-3 text-cf-cream-3">
            {title} · <span ref={countRef} className="font-semibold text-cf-lime">0 on your plate</span>
          </p>

          <ul className="mx-auto mt-8 inline-flex flex-col items-start gap-2.5 text-left sm:mt-10 sm:gap-3">
            {items.map((it, i) => (
              <li
                key={it}
                ref={(el) => {
                  if (el) itemRefs.current[i] = el;
                }}
                className="flex items-center gap-3 text-lg font-medium sm:text-2xl"
                style={{ clipPath: "inset(-10% 100% -10% 0)" }}
              >
                <span
                  ref={(el) => {
                    if (el) checkRefs.current[i] = el;
                  }}
                  aria-hidden="true"
                  className="grid size-5 shrink-0 place-items-center rounded-md border-2 border-cf-line-3 text-[11px] font-bold text-transparent transition-colors data-[on=1]:border-cf-lime data-[on=1]:bg-cf-lime data-[on=1]:text-black sm:size-6"
                >
                  ✓
                </span>
                <span
                  ref={(el) => {
                    if (el) textRefs.current[i] = el;
                  }}
                  className="relative text-cf-cream"
                >
                  <span className="sr-only">Crossed off: </span>
                  {it}
                  <span
                    ref={(el) => {
                      if (el) lineRefs.current[i] = el;
                    }}
                    aria-hidden="true"
                    className="absolute inset-x-0 top-1/2 h-[3px] origin-left rounded-full bg-cf-pink"
                    style={{ transform: "translateY(-50%) scaleX(0)" }}
                  />
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-10 font-head text-4xl font-semibold tracking-[-0.045em] sm:mt-12 sm:text-6xl">
            <span className="inline-block overflow-hidden pb-[0.12em] align-top">
              <span ref={payoffRef} className="inline-block text-cf-lime" style={{ transform: "translate3d(0, 110%, 0)" }}>
                {payoff}
              </span>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
