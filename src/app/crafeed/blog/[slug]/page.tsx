import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CrBlocks, CrToc, headingsOf } from "@/components/crafeed/blocks";
import { Articles, ClosingCta, PageHero } from "@/components/crafeed/sections";
import { contact, cta, posts } from "@/content/crafeed/site";

// Every slug is prerendered, so a blocking navigation serves a static page.
export const instant = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/crafeed/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = posts.find((x) => x.slug === slug);
  return p ? { title: p.short } : {};
}

/** Superside article: centred title, sticky table of contents + promo card on the left. */
export default async function PostPage(props: PageProps<"/crafeed/blog/[slug]">) {
  const { slug } = await props.params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <PageHero
        crumbs={[{ label: "Blog", href: "/crafeed/blog" }, { label: p.short }]}
        title={p.subtitle ? <>{p.title} <span className="cr-it">{p.subtitle}</span></> : p.title}
      />
      <div className="cr-wrap">
        <div className="cr-doc" style={{ paddingTop: 0 }}>
          <aside className="cr-doc__side">
            <CrToc items={headingsOf(p.body)} />
            <div className="cr-sidecard">
              <p className="cr-h3" style={{ color: "var(--cr-on-dark)" }}>{contact.title.join(" ")}</p>
              <Link href={cta.href} className="cr-btn cr-btn--accent">{cta.label}</Link>
            </div>
          </aside>
          <CrBlocks blocks={p.body} />
        </div>
      </div>
      <Articles exclude={p.slug} limit={3} />
      <ClosingCta />
    </>
  );
}
