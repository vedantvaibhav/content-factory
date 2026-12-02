/**
 * Content Factory wordmark: chunky block letters, each nudged a little
 * (rotation, lift, height) so it reads hand-cut, plus a pink "like" badge.
 */

// Deterministic jitter per letter so server and client render the same.
const JITTER = [
  { r: -3, y: 2, s: 1.04 },
  { r: 2, y: -3, s: 0.96 },
  { r: -1, y: 1, s: 1.0 },
  { r: 3, y: -1, s: 1.06 },
  { r: -2, y: 3, s: 0.98 },
  { r: 1, y: -2, s: 1.03 },
  { r: -3, y: 0, s: 0.97 },
];

export function Wordmark({
  className = "",
  fontClass = "",
  badge = true,
  stacked = false,
}: {
  className?: string;
  fontClass?: string;
  badge?: boolean;
  stacked?: boolean;
}) {
  const words = ["Content", "Factory"];
  let i = 0;
  return (
    <span
      role="img"
      aria-label="Content Factory"
      className={`relative inline-flex select-none ${stacked ? "flex-col items-start" : "flex-wrap items-end gap-x-[0.28em]"} leading-[0.82] ${fontClass} ${className}`}
    >
      {words.map((word, w) => (
        <span key={word} aria-hidden="true" className="relative inline-flex items-end">
          {[...word].map((ch, c) => {
            const j = JITTER[i++ % JITTER.length];
            return (
              <span
                key={c}
                className="inline-block"
                style={{
                  transform: `translateY(${j.y * 0.012}em) rotate(${j.r}deg) scaleY(${j.s})`,
                  transformOrigin: "50% 100%",
                }}
              >
                {ch}
              </span>
            );
          })}
          {badge && w === 0 && (
            <svg
              viewBox="0 0 24 22"
              className="absolute -top-[0.42em] right-[0.6em] w-[0.42em] rotate-[-8deg]"
              aria-hidden="true"
            >
              <path d="M3 1h18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-7l-4 5-1-5H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="var(--cf-pink)" />
              <path d="M12 12.2 8.2 8.6a2.1 2.1 0 0 1 3-3l.8.8.8-.8a2.1 2.1 0 0 1 3 3z" fill="#fff" />
            </svg>
          )}
        </span>
      ))}
    </span>
  );
}
