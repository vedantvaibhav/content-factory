import { Reel } from "@/components/reel";
import { reels } from "@/content/home";

function Belt({ reverse = false }: { reverse?: boolean }) {
  const order = reverse ? [...reels].reverse() : reels;
  return (
    <div
      className={`marquee ${reverse ? "marquee-reverse" : ""} [--marquee-duration:70s]`}
    >
      {[0, 1].map((copy) => (
        <div key={copy} className="marquee-track gap-4 pr-4" aria-hidden={copy === 1}>
          {order.map((r) => (
            <Reel key={r.style} reel={r} className="w-[170px] sm:w-[210px]" />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Two belts of example reels running in opposite directions. */
export function Conveyor() {
  return (
    <div className="relative -rotate-2 space-y-4 py-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-ink to-transparent sm:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-ink to-transparent sm:w-32" />
      <Belt />
      <Belt reverse />
    </div>
  );
}
