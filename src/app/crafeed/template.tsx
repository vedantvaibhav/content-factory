/**
 * Page transition. The template remounts on every route change, so its CSS animations replay:
 * the new page slides up into place, with no overlay. The header stays put. Reduced motion skips it.
 */
export default function CrafeedTemplate({ children }: { children: React.ReactNode }) {
  return <div className="cr-page">{children}</div>;
}
