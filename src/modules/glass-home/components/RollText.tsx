import type { CSSProperties } from 'react';

/**
 * A CTA's words, letter by letter: when the link or button under them is
 * hovered (or focused), each letter slides up out of sight and its copy
 * rolls in from below, one just after another. Screen readers get the
 * words once.
 */
export function RollText({ text }: { text: string }) {
  return (
    <span className="gh-roll">
      <span className="gh-sr">{text}</span>
      <span className="gh-roll-letters" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span key={i} className="gh-roll-ch" data-ch={ch} style={{ '--i': i } as CSSProperties}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
