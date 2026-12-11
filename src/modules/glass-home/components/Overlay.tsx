import content from '../content/glass-home.json';

/**
 * The hero's line, in at the first scroll under the mark, and the nudge to
 * scroll. The line's verbs are written *between stars* in the content and set
 * in the serif.
 */
export function HeroLine() {
  return (
    <div className="gh-hero">
      <h1 className="gh-h gh-line">
        {content.hero.line.map((row) => (
          <span key={row} className="gh-line-row">
            {row.split('*').map((part, i) =>
              i % 2 ? (
                <em key={i} className="gh-accent">
                  {part}
                </em>
              ) : (
                part
              ),
            )}
          </span>
        ))}
      </h1>
      <p className="gh-scroll">
        <span className="gh-scroll-mouse" aria-hidden="true">
          <span />
        </span>
        <span className="gh-mono gh-scroll-label">{content.hero.scroll}</span>
      </p>
    </div>
  );
}

/** Every logo gets about the same area (a 4:1 logo at --gh-logo-h), never taller than --gh-logo-max. */
const logoHeight = (aspect: number) =>
  `calc(var(--gh-logo-h) * ${Math.sqrt(4 / aspect).toFixed(3)})`;

/**
 * The centred card's studio (its own logo; its name where it has none), what
 * it does and what it covers, bottom left.
 */
export function Captions({ active }: { active: number }) {
  return (
    <div className="gh-captions">
      {content.cards.map((card, i) => (
        <article
          key={card.id}
          className="gh-caption"
          data-on={i === active}
          aria-hidden={i !== active}
        >
          <h2 className="gh-h gh-caption-name">
            {'logo' in card && card.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the studio's own logo as drawn
              <img
                src={card.logo}
                alt={card.studio}
                style={{ height: logoHeight(card.logoAspect ?? 4), width: 'auto' }}
              />
            ) : (
              <span className="gh-silver">{card.studio}</span>
            )}
          </h2>
          <p className="gh-does">{card.does}</p>
          <ul className="gh-tags">
            {card.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
