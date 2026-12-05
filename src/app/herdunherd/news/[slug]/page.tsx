import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PixelArt } from "../../_components/pixel-art";
import { Chips, Lines, Rise } from "../../_components/reveal";
import { articles } from "../../_content/site";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/herdunherd/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  return a ? { title: a.short, description: a.sections[0].p[0] } : {};
}

/** Where the floating sprites sit in the dark panel, as percentages. */
const SPOTS = [
  [22, 18],
  [64, 14],
  [76, 26],
  [18, 70],
  [40, 80],
  [72, 72],
];

export default function NewsPage({ params }: PageProps<"/herdunherd/news/[slug]">) {
  return (
    <Suspense fallback={<div className="news-head" aria-busy="true" style={{ minHeight: "100svh" }} />}>
      <News params={params} />
    </Suspense>
  );
}

async function News({ params }: { params: PageProps<"/herdunherd/news/[slug]">["params"] }) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();

  return (
    <article>
      <header className="news-head">
        <Chips as="h1" size="md" align="center" start="box" label={a.short} words={a.title.map((w) => ({ t: w.t, tone: w.tone }))} />
        <div className="tags">
          <span className="tag">{a.type}</span>
          <span className="tag">{a.date}</span>
        </div>
      </header>

      <Rise className="news-panel" aria-hidden="true">
        <span className="ghost">{a.panel.ghost}</span>
        {a.panel.motifs.map((m, i) => (
          <span
            key={i}
            className="floater"
            style={{ left: `${SPOTS[i][0]}%`, top: `${SPOTS[i][1]}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${6 + (i % 3)}s` }}
          >
            <PixelArt motif={m} grid={false} />
          </span>
        ))}
        <span className="caption">{a.panel.caption}</span>
      </Rise>

      <div className="news-body">
        <aside className="news-meta">
          <span className="label">{a.type}</span>
          <span className="title">{a.short}</span>
          <div className="tags">
            <span className="tag">Article</span>
            <span className="tag">{a.date}</span>
          </div>
        </aside>
        <div className="news-main">
          {a.sections.map((s) => (
            <section key={s.h} style={{ display: "contents" }}>
              <h2>{s.h}</h2>
              {s.p.map((p) => (
                <Lines key={p} className="serif-m">
                  {p}
                </Lines>
              ))}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
