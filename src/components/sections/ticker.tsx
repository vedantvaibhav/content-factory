import { tickerWords } from "@/content/home";

export function Ticker() {
  const items = [...tickerWords, ...tickerWords];
  return (
    <div className="relative" aria-hidden="true">
      <div className="hazard h-2" />
      <div className="marquee bg-hazard py-3 text-ink [--marquee-duration:30s]">
        {[0, 1].map((copy) => (
          <div key={copy} className="marquee-track">
            {items.map((w, i) => (
              <span
                key={i}
                className="flex items-center gap-6 pr-6 font-display text-3xl uppercase"
              >
                {w}
                <span className="text-xl">✕</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="hazard h-2" />
    </div>
  );
}
