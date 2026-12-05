import type { Metadata } from "next";
import Link from "next/link";
import { CrImg } from "@/components/crafeed/img";
import { ClosingCta, PlatformPartners, ServiceGrid, Stories, Testimonials, TrustedStrip } from "@/components/crafeed/sections";
import { cta, hero, services } from "@/content/crafeed/site";
import { Reveal, RevealText } from "@/components/crafeed/motion";

export const metadata: Metadata = { title: "Services" };

/** Services: a full-bleed photo header with a moving row of service pills, logo strip, then the services. */
export default function ServicesPage() {
  return (
    <>
      <section className="cr-shero">
        <div className="cr-shero__bg"><CrImg src="/crafeed/art/svc-hero.jpg" alt="" sizes="100vw" priority /></div>
        <div className="cr-wrap cr-shero__in">
          <RevealText as="h1" className="cr-shero__title" parts={[{ text: `${hero.title[0]} ${hero.title[1]}` }, { text: hero.title[2], className: "cr-it" }]} stagger={90} />
          <Reveal delay={200}>
            <p className="cr-shero__body">{hero.body}</p>
            <Link href={cta.href} className="cr-btn cr-btn--accent">{cta.label}</Link>
          </Reveal>
        </div>
        <nav className="cr-shero__pills" aria-label={services.title}>
          <div className="cr-shero__track">
            {[...services.items, ...services.items].map((s, i) => (
              <a key={`${s.slug}-${i}`} href={`#${s.slug}`} className="cr-shero__pill" aria-hidden={i >= services.items.length || undefined} tabIndex={i >= services.items.length ? -1 : undefined}>
                <CrImg src={s.photo} alt="" sizes="64px" />
                <span>{s.title}</span>
              </a>
            ))}
          </div>
        </nav>
      </section>
      <TrustedStrip />
      <section className="cr-section" style={{ paddingTop: 0 }}>
        <div className="cr-wrap">
          <div className="cr-center" style={{ marginBottom: 56 }}>
            <h2 className="cr-h2">{services.title}</h2>
          </div>
          <ServiceGrid />
        </div>
      </section>
      <Stories band="cr-band-grey" />
      <PlatformPartners />
      <Testimonials />
      <ClosingCta />
    </>
  );
}
