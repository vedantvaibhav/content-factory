import type { Metadata } from "next";
import Link from "next/link";
import { CrImg } from "@/components/crafeed/img";
import { ClientMarquee, ClosingCta, PageHero, Testimonials } from "@/components/crafeed/sections";
import { caseStudies, clients, hero, work } from "@/content/crafeed/site";

export const metadata: Metadata = { title: "Work" };

/** Work: a wide hero still life, centred statement, logo strip, then square tiles made to fit (1:1). */
export default function WorkPage() {
  return (
    <>
      <PageHero eyebrow={work.eyebrow} title={work.title} />
      <div className="cr-wrap">
        <div className="cr-work-hero">
          <CrImg src="/crafeed/art/work-hero.jpg" alt="Products from Crafeed client brands" sizes="(max-width: 1440px) 100vw, 1312px" priority />
        </div>
        <p className="cr-work-statement">{hero.body}</p>
        <p className="cr-trusted">{clients.title}</p>
      </div>
      <ClientMarquee rows={1} />
      <div className="cr-work-grid">
        {caseStudies.map((c, i) => (
          <Link key={c.slug} href={`/crafeed/work/${c.slug}`} className="cr-work-tile">
            <CrImg src={c.square} alt="" sizes="(max-width: 760px) 100vw, 50vw" priority={i < 2} />
            <span className="cr-work-tile__metric">{c.metric}</span>
            <span className="cr-work-tile__copy">
              <span className="cr-work-tile__name">{c.client}<span aria-hidden>+</span></span>
              <span className="cr-work-tile__tag" style={{ display: "block" }}>{c.headline}</span>
            </span>
          </Link>
        ))}
      </div>
      <Testimonials />
      <ClosingCta />
    </>
  );
}
