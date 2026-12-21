/**
 * God rays: two sheets of slanted stripes over slanted colour, drifting against each other, fading
 * out from the top right corner. Pale on paper.
 */
export function Rays({ className = "" }: { className?: string }) {
  return (
    <span className={`sgr ${className}`} aria-hidden>
      <i />
      <i />
    </span>
  );
}
