import content from '../content/glass-home.json';

/** The hero's line, and the nudge to scroll. Both go as the scroll starts. */
export function HeroLine() {
  return (
    <div className="gh-hero">
      <h1 className="gh-h gh-line">
        <span className="gh-line-row">{content.hero.line[0]}</span>
        <span className="gh-line-row">
          {content.hero.line[1]} <span className="gh-rainbow">{content.hero.rainbow}</span>
        </span>
      </h1>
      <p className="gh-mono gh-scroll">{content.hero.scroll}</p>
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
              card.studio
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
