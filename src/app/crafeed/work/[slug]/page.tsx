import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CrImg } from "@/components/crafeed/img";
import { ClosingCta, PageHero, Stories } from "@/components/crafeed/sections";
import { caseStudies, cta } from "@/content/crafeed/site";

// Every slug is prerendered, so a blocking navigation serves a static page.
export const instant = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/crafeed/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const c = caseStudies.find((x) => x.slug === slug);
  return c ? { title: `${c.client} – ${c.headline}`, description: c.summary } : {};
}

/** Superside customer story: centred title, rounded cover, sticky result card beside the story. */
export default async function CaseStudyPage(props: PageProps<"/crafeed/work/[slug]">) {
  const { slug } = await props.params;
  const i = caseStudies.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const c = caseStudies[i];
  const prev = caseStudies[(i - 1 + caseStudies.length) % caseStudies.length];
  const next = caseStudies[(i + 1) % caseStudies.length];

  return (
    <>
      <PageHero
        crumbs={[{ label: "Work", href: "/crafeed/work" }, { label: c.client }]}
        title={<><span className="cr-serif">{c.client}</span> – {c.headline}</>}
        body={c.summary}
      />
      <div className="cr-wrap">
        <div className="cr-cover">
          <CrImg src={c.cover} alt={`${c.client} cover`} sizes="(max-width: 1440px) 100vw, 1312px" priority />
        </div>
        <div className="cr-doc">
          <aside className="cr-doc__side">
            <div className="cr-sidecard">
              <span className="cr-eyebrow" style={{ marginBottom: 0 }}>{c.client}</span>
              <p className="cr-sidecard__metric">{c.metric}</p>
              <p>{c.headline}</p>
              <Link href={cta.href} className="cr-btn cr-btn--accent">{cta.label}</Link>
            </div>
          </aside>
          <article className="cr-prose">
            <h2 id="the-challenge">The Challenge</h2>
            <p className="cr-lede">{c.challenge[0]}</p>
            {c.challenge.slice(1).map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            <div className="cr-result">
              <span className="cr-eyebrow">The Result?</span>
              <p>{c.result}</p>
            </div>
            <div className="cr-pager">
              <Link href={`/crafeed/work/${prev.slug}`} className="cr-arrow-link">← {prev.client}</Link>
              <Link href={`/crafeed/work/${next.slug}`} className="cr-arrow-link">{next.client} →</Link>
            </div>
          </article>
        </div>
      </div>
      <Stories exclude={c.slug} />
      <ClosingCta />
    </>
  );
}
