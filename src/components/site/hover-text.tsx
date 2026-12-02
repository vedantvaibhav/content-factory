/**
 * Hover micro-interactions (pure CSS, server-safe).
 * - Roll: a link/button label rolls up and a fresh copy slides in from below.
 * Both switch off under prefers-reduced-motion (colour change only).
 */

/** Put `group` on the parent link/button. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="relative inline-flex h-[1.3em] overflow-hidden align-middle leading-[1.3em]">
      <span className="flex flex-col transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-1/2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}
