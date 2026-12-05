import type { Metadata } from "next";
import Link from "next/link";
import { CrImg } from "@/components/crafeed/img";
import { ArticleCards, ClosingCta, PageHero } from "@/components/crafeed/sections";
import { blog, posts } from "@/content/crafeed/site";

export const metadata: Metadata = { title: "Blog" };

/** Blog: centred heading, a featured post, then article cards, all on one even gap. */
export default function BlogPage() {
  const [lead] = posts;
  return (
    <>
      <PageHero eyebrow={blog.eyebrow} title={blog.title} />
      <section className="cr-wrap cr-blog">
        <Link href={`/crafeed/blog/${lead.slug}`} className="cr-split" style={{ borderRadius: 24, overflow: "hidden", background: "var(--cr-sky)" }}>
          <div className="cr-split__media" style={{ minHeight: 420 }}><CrImg src={lead.thumb} alt="" sizes="(max-width: 900px) 100vw, 50vw" priority /></div>
          <div style={{ padding: "clamp(28px, 4vw, 64px)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <span className="cr-eyebrow">{lead.short}</span>
            <h2 className="cr-h2" style={{ fontSize: "clamp(30px, 3.4vw, 48px)" }}>{lead.title}</h2>
            <span className="cr-arrow-link" style={{ marginTop: 28, alignSelf: "flex-start" }}>Read article →</span>
          </div>
        </Link>
        <ArticleCards exclude={lead.slug} limit={3} />
      </section>
      <ClosingCta />
    </>
  );
}
