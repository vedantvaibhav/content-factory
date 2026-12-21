import type { CSSProperties } from "react";

/**
 * Sunshine on the wall behind the hero, as one plain layer: the slats of a blind falling across from
 * the right, swaying a little. `late` warms it and opens and closes the slats; `tone` tints it to
 * the studio under the pointer.
 */
export function Sunshine({ late, tone }: { late: boolean; tone: string | null }) {
  return (
    <span
      className="sgb-sunflat"
      data-late={late ? "" : undefined}
      data-tone={tone ? "" : undefined}
      style={tone ? ({ "--tone": tone } as CSSProperties) : undefined}
      aria-hidden
    >
      <b />
    </span>
  );
}
