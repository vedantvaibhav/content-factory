"use client";

import { useEffect, useRef, useState } from "react";

type Stat = { value: number; suffix: string; label: string };

const fmt = new Intl.NumberFormat("en-US");
const DURATION = 2400;
const STAGGER = 180;

/** Numbers count up and rise into place the first time the strip scrolls into view. */
export function CountUpStats({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [progress, setProgress] = useState<number[]>(() => stats.map(() => 0));
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setStarted(true);
        if (reduce) {
          setProgress(stats.map(() => 1));
          return;
        }
        const t0 = performance.now();
        const tick = (now: number) => {
          const next = stats.map((_, i) => {
            const t = Math.min(1, Math.max(0, (now - t0 - i * STAGGER) / DURATION));
            return 1 - Math.pow(1 - t, 4); // ease-out quart
          });
          setProgress(next);
          if (next.some((p) => p < 1)) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.9, rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [stats]);

  return (
    <dl ref={ref} className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-4 md:py-20">
      {stats.map((s, i) => {
        const p = progress[i];
        return (
          <div
            key={s.label}
            className="flex flex-col-reverse items-center text-center transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: started ? 1 : 0,
              transform: started ? "translateY(0)" : "translateY(18px)",
              transitionDelay: `${i * STAGGER}ms`,
            }}
          >
            <dt className="mt-2 text-sm text-cf-cream-3">{s.label}</dt>
            <dd className="font-head text-4xl font-semibold tabular-nums tracking-[-0.04em] text-cf-lime sm:text-5xl">
              <span aria-hidden="true">
                {fmt.format(Math.round(s.value * p))}
                {s.suffix}
              </span>
              <span className="sr-only">
                {fmt.format(s.value)}
                {s.suffix}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
