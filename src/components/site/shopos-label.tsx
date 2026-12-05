import Image from "next/image";

const BARS = [0, 3, 5, 9, 11, 12, 16, 19, 21, 22, 26, 30, 31, 34, 37, 39, 42];

/**
 * The footer's sign-off: a glossy black vinyl label, like the one on everything that leaves the
 * factory. The shopOS wordmark is the original white logo with its own gradient on the cursor under
 * the asterisk; "labs" is white, the rest lime. A soft top highlight, and a light sheen that sweeps
 * across every few seconds (faster on hover); it lifts a little on hover.
 */
export function ShopOSLabel({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://shopos.ai"
      aria-label="Produced by shopOS labs"
      className={`group relative block w-[236px] overflow-hidden rounded-xl bg-[linear-gradient(155deg,#2b2b30_0%,#0b0b0d_48%,#17171a_100%)] font-mono text-[11px] uppercase leading-tight text-cf-lime shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_0_0_1px_rgb(255_255_255/0.06),0_14px_28px_-10px_rgb(0_0_0/0.55),0_3px_6px_-2px_rgb(0_0_0/0.35)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:-rotate-[1.5deg] ${className}`}
    >
      {/* gloss: the top half catches the light */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.1),transparent)]" />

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

      {/* sheen */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
        <span className="cf-sheen absolute inset-y-[-20%] left-0 w-1/2 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.08)_30%,rgb(255_255_255/0.32)_50%,rgb(255_255_255/0.08)_70%,transparent)]" />
      </span>
    </a>
  );
}
