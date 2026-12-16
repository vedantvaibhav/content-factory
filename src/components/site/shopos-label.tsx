import Image from "next/image";

const BARS = [0, 3, 5, 9, 11, 12, 16, 19, 21, 22, 26, 30, 31, 34, 37, 39, 42];

/**
 * The footer's sign-off: a flat black label, like the one on everything that leaves the factory.
 * Kept 2D: one flat colour, no shadow, gloss or sheen. The shopOS wordmark is the original white
 * logo with its own gradient on the cursor under the asterisk; "labs" is white, the rest lime.
 * It lifts a little on hover.
 */
export function ShopOSLabel({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://shopos.ai"
      aria-label="Produced by shopOS labs"
      className={`group relative block w-[236px] overflow-hidden rounded-xl bg-[#0b0b0d] font-mono text-[11px] uppercase leading-tight text-cf-lime transition-transform duration-300 ease-out hover:-translate-y-1 hover:-rotate-[1.5deg] ${className}`}
    >
      <span className="relative flex items-center justify-between border-b border-[#34371a] px-3 py-2 tracking-[0.06em]">
        <span>Produced by</span>
        <span className="text-cf-lime-line">No. 0024/7</span>
      </span>
      <span className="relative flex items-end justify-between gap-3 px-3 pb-3 pt-2.5">
        <span className="text-white">
          <Image src="/brand/shopos-wordmark.svg" alt="shopOS" width={1116} height={261} className="block h-6 w-auto" />
          <span className="mt-1.5 block font-semibold tracking-[0.16em]">labs</span>
        </span>
        <svg viewBox="0 0 44 30" className="h-8 w-auto" aria-hidden="true">
          {BARS.map((x, i) => (
            <rect key={x} x={x} y="0" width={i % 3 === 0 ? 2 : 1} height="30" fill="currentColor" />
          ))}
        </svg>
      </span>
    </a>
  );
}
