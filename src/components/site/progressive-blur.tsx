/**
 * Progressive blur: stacked backdrop-blur layers, each masked to its own band, so the blur is
 * strongest at the bottom edge and fades smoothly to nothing at the top. Pure CSS, server-safe.
 */
const LAYERS = [
  { blur: 1, from: 0, to: 25 },
  { blur: 2, from: 12, to: 37 },
  { blur: 4, from: 25, to: 50 },
  { blur: 8, from: 37, to: 62 },
  { blur: 16, from: 50, to: 75 },
  { blur: 32, from: 62, to: 100 },
];

export function ProgressiveBlur({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      {LAYERS.map((l) => {
        // band runs top->bottom; each layer is transparent above `from`, solid by its middle
        const mid = (l.from + l.to) / 2;
        const mask = `linear-gradient(to bottom, transparent ${l.from}%, black ${mid}%, black ${l.to === 100 ? 100 : l.to}%, ${l.to === 100 ? "black" : "transparent"} ${Math.min(100, l.to + 12)}%)`;
        return (
          <div
            key={l.blur}
            className="absolute inset-0"
            style={{ backdropFilter: `blur(${l.blur}px)`, WebkitBackdropFilter: `blur(${l.blur}px)`, maskImage: mask, WebkitMaskImage: mask }}
          />
        );
      })}
    </div>
  );
}
