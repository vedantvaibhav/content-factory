import Image from "next/image";
import Link from "next/link";
import {
  blog,
  caseStudies,
  clients,
  contact,
  cta,
  hero,
  partnership,
  partnerBadges,
  platformPartners,
  posts,
  resultCards,
  services,
  story,
  testimonials,
  work,
  type CaseStudy,
} from "@/content/crafeed/site";
import { CrImg } from "./img";
import { CrCarousel } from "./carousel";
import { CrQuoteSlider } from "./quote-slider";
import { CountUp, Reveal, RevealText } from "./motion";

/* Each section below copies one Superside pattern and fills it with Crafeed content.
   See docs/crafeed/superside-structure-spec.md for the mapping. */

/* ---------------------------------------------------------------- hero */

/** Home fold: partner badges, a centred headline with the sub and buttons under it, then a bento of results. */
export function Hero() {
  // every third card is tall (3:4 art); the rest are short (3:2)
  const tiles = resultCards.map((r, i) => ({ r, src: r.tile, cls: i % 3 === 0 ? "cr-tile--tall" : "" }));
  return (
    <section className="cr-hero">
      <div className="cr-wrap">
        <Reveal>
          <div className="cr-hero__badges" aria-label="Partners">
            {partnerBadges.map((l) => (
              // eslint-disable-next-line @next/next/no-img-element -- small partner badge, original colours
              <img key={l.src} src={l.src} alt={l.name} height={28} />
            ))}
          </div>
        </Reveal>
        <RevealText as="h1" className="cr-display cr-hero__title" parts={[{ text: hero.title[0] }, { text: `${hero.title[1]} ${hero.title[2]}`, className: "cr-it" }]} stagger={90} />
        <Reveal delay={200}>
          <p className="cr-hero__sub">{hero.body}</p>
          <div className="cr-hero__cta">
            <Link href={cta.href} className="cr-btn">{cta.label}</Link>
            <Link href={hero.button.href} className="cr-btn cr-btn--outline">{hero.button.label}</Link>
          </div>
        </Reveal>
        <div className="cr-bento">
          {tiles.map(({ r, src, cls }, i) => (
            <Link key={r.brand} href="/crafeed/work" className={`cr-tile ${cls}`} style={{ background: r.bg, ["--n" as string]: i }}>
              <CrImg src={src} alt={r.brand} sizes="(max-width: 800px) 50vw, 25vw" priority={i < 4} />
              <span className="cr-tile__label">{r.brand}</span>
              <span className="cr-tile__result">{r.result}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One endless row of client logos; the list is doubled so the loop is seamless. */
function LogoRow({ logos, reverse, speed = 60 }: { logos: { name: string; src: string }[]; reverse?: boolean; speed?: number }) {
  return (
    <div className={`cr-marquee${reverse ? " cr-marquee--rev" : ""}`}>
      <div className="cr-marquee__track" style={{ animationDuration: `${speed}s` }}>
        {[...logos, ...logos].map((l, i) => (
          <div key={`${l.src}-${i}`} className="cr-marquee__logo" aria-hidden={i >= logos.length || undefined} title={l.name}>
            <CrImg src={l.src} alt={l.name} sizes="120px" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Two marquee rows of all 42 client logos. */
/** "Trusted by" line over one row of client logos, between two sections. */
export function TrustedStrip({ padBottom = 64 }: { padBottom?: number }) {
  return (
    <section className="cr-logos-sec" style={{ paddingTop: 64, paddingBottom: padBottom }}>
      <p className="cr-trusted" style={{ marginTop: 0 }}>{clients.title}</p>
      <ClientMarquee rows={1} />
    </section>
  );
}

export function ClientMarquee({ rows = 2 }: { rows?: 1 | 2 }) {
  const half = Math.ceil(clients.logos.length / 2);
  return rows === 1 ? (
    <LogoRow logos={clients.logos} speed={90} />
  ) : (
    <>
      <LogoRow logos={clients.logos.slice(0, half)} />
      <LogoRow logos={clients.logos.slice(half)} reverse />
    </>
  );
}

/** Superside "THE AGENCY BEHIND 400+ LEADING GLOBAL BRANDS": uppercase headline over logo rows + CTA. */
export function LogoWall() {
  return (
    <section className="cr-logos-sec">
      <div className="cr-wrap">
        <RevealText as="h2" className="cr-display cr-display--sm" text={clients.title} />
      </div>
      <ClientMarquee />
      <Link href={cta.href} className="cr-btn">{cta.label}</Link>
    </section>
  );
}

/* --------------------------------------------------------------- story */

/** Superside "THE CHALLENGE" band: 50/50, copy left, full-bleed media right, pastel ground. */
export function StorySplit() {
  return (
    <section className="cr-split cr-band-lilac">
      <div className="cr-split__copy">
        <span className="cr-eyebrow">{story.title}</span>
        <RevealText className="cr-statement cr-statement--lg" text={story.body} stagger={14} />
      </div>
      <div className="cr-split__media">
        <CrImg src="/crafeed/art/story.jpg" alt="A lightbulb, a paintbrush, a rocket and a glass of chai: tinkering, experimenting, dreaming" sizes="(max-width: 900px) 100vw, 50vw" />
      </div>
    </section>
  );
}

/** Superside three-up feature row, with the four Crafeed stats set big. */
export function Stats() {
  return (
    <section className="cr-section">
      <Reveal className="cr-wrap cr-stats cr-stagger">
        {story.stats.map((s) => (
          <div key={s.label} className="cr-stat">
            <p className="cr-stat__label">{s.label}</p>
            <CountUp className="cr-stat__value" value={s.value} />
            <p className="cr-stat__note">{s.note}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------- stories */

function StoryCard({ c }: { c: CaseStudy }) {
  return (
    <Link href={`/crafeed/work/${c.slug}`} className="cr-story">
      <CrImg src={c.art} alt="" sizes="380px" />
      <div className="cr-story__top">
        <p className="cr-story__client">{c.metric}</p>
      </div>
      <div className="cr-story__bottom">
        <p className="cr-story__tag">{c.headline}</p>
        <p className="cr-story__name">{c.client}</p>
      </div>
    </Link>
  );
}

/** Superside "SUCCESS STORIES" pink band: centred heading, carousel of tall cards. */
export function Stories({ exclude, band = "cr-band-sky" }: { exclude?: string; band?: string }) {
  const list = caseStudies.filter((c) => c.slug !== exclude);
  return (
    <section className={`cr-section ${band}`} style={{ overflow: "hidden" }}>
      <div className="cr-wrap cr-center">
        <span className="cr-eyebrow">{work.eyebrow}</span>
        <RevealText as="h2" className="cr-h2" text={work.title} />
      </div>
      <CrCarousel label="Case studies">
        {list.map((c) => <StoryCard key={c.slug} c={c} />)}
      </CrCarousel>
    </section>
  );
}

/* ------------------------------------------------------------ services */

export function ServiceGrid() {
  return (
    <Reveal className="cr-svc cr-stagger">
      {services.items.map((s) => (
        <article key={s.slug} id={s.slug} className="cr-svc__card">
          <span className="cr-svc__icon">
            <Image src={s.icon} alt="" width={32} height={32} sizes="32px" />
          </span>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </article>
      ))}
    </Reveal>
  );
}

/** Superside "Ad creative services that scale": heading + paragraph, then a bento of service cards. */
export function Services() {
  return (
    <section className="cr-section">
      <div className="cr-wrap">
        <div className="cr-svc-head">
          <RevealText as="h2" className="cr-h2" text={services.title} />
          <p className="cr-body">{hero.body}</p>
        </div>
        <ServiceGrid />
      </div>
    </section>
  );
}

/* --------------------------------------------------------- partnership */

/** Superside "AI raises the floor. / Creatives raise the ceiling." dark band with a card row. */
export function Partnership() {
  return (
    <section className="cr-section cr-dark">
      <div className="cr-wrap">
        <div className="cr-band-head">
          <RevealText as="h2" className="cr-h2" parts={[{ text: partnership.title[0] }, { text: partnership.title[1], className: "cr-it" }]} />
          <div className="cr-body">
            {partnership.body.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
        <Reveal className="cr-ptiles cr-stagger">
          {partnership.brands.map((b) => (
            <a key={b.href} href={b.href} target="_blank" rel="noreferrer" className="cr-ptile">
              <span className="cr-ptile__logo"><CrImg src={b.src} alt={b.name} sizes="160px" /></span>
              <span className="cr-ptile__name">{b.name}<span aria-hidden>↗</span></span>
            </a>
          ))}
        </Reveal>
        <div className="cr-band-cta">
          <Link href={partnership.button.href} className="cr-btn cr-btn--accent">{partnership.button.label}</Link>
        </div>
      </div>
    </section>
  );
}

/** Trusted partners: a plain white section, heading left, the partner logos as they are underneath. */
export function PlatformPartners() {
  return (
    <section className="cr-section cr-partners">
      <div className="cr-wrap">
        <div className="cr-partners-strip">
          <RevealText as="h2" className="cr-h2" text={platformPartners.title} />
        </div>
        <div className="cr-partner-row">
          {platformPartners.logos.map((l) => (
            <div key={l.src} title={l.name}><CrImg src={l.src} alt={l.name} sizes="180px" /></div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- testimonials */

/** Superside about page "Creative wins, told by our customers": one quote at a time. */
export function Testimonials() {
  return (
    <section className="cr-section">
      <div className="cr-wrap">
        <RevealText as="h2" className="cr-h2 cr-center" parts={[{ text: testimonials.title[0] }, { text: testimonials.title[1], className: "cr-it" }]} />
        <CrQuoteSlider items={testimonials.items} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ articles */

export function ArticleCards({ exclude, limit = 4 }: { exclude?: string; limit?: number }) {
  return (
    <Reveal className={`cr-articles cr-stagger${limit === 3 ? " cr-articles--3" : ""}`}>
      {posts.filter((p) => p.slug !== exclude).slice(0, limit).map((p) => (
        <Link key={p.slug} href={`/crafeed/blog/${p.slug}`} className="cr-article-card">
          <div className="cr-article-card__img"><CrImg src={p.thumb} alt="" sizes="(max-width: 1000px) 50vw, 25vw" /></div>
          <p className="cr-article-card__meta">{blog.eyebrow}</p>
          <p className="cr-article-card__title">{p.title}{p.subtitle ? ` ${p.subtitle}` : ""}</p>
          <span className="cr-tag">#{p.short}</span>
        </Link>
      ))}
    </Reveal>
  );
}

/** Superside "Related articles". */
export function Articles({ exclude, limit }: { exclude?: string; limit?: number }) {
  return (
    <section className="cr-section">
      <div className="cr-wrap">
        <div className="cr-center">
          <span className="cr-eyebrow">{blog.eyebrow}</span>
          <RevealText as="h2" className="cr-h2" text={blog.title} />
        </div>
        <ArticleCards exclude={exclude} limit={limit} />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- CTA */

/** Superside closing CTA: centred headline and one button. */
export function ClosingCta() {
  return (
    <section className="cr-cta cr-band-grey">
      <div className="cr-wrap">
        <RevealText as="h2" className="cr-h2" parts={[{ text: contact.title[0] }, { text: contact.title[1], className: "cr-it" }]} />
        <p className="cr-body cr-measure" style={{ margin: "20px auto 0" }}>{contact.body.replace(/ or you can,$/, ".")}</p>
        <Link href={cta.href} className="cr-btn">{cta.label}</Link>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- page hero */

export function PageHero({ eyebrow, title, body, crumbs }: {
  eyebrow?: string;
  title: React.ReactNode;
  body?: string;
  crumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="cr-phero cr-phero--center">
      <div className="cr-wrap">
        {crumbs && (
          <nav className="cr-crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.label} style={{ display: "contents" }}>
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <span className="cr-eyebrow">{eyebrow}</span>}
        {typeof title === "string" ? <RevealText as="h1" className="cr-h1" text={title} /> : <h1 className="cr-h1">{title}</h1>}
        {body && <p className="cr-body">{body}</p>}
      </div>
    </section>
  );
}
