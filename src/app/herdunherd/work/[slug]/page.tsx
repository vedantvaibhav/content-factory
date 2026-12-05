import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BASE, connectHref } from "../../_components/paths";
import { PixelArt } from "../../_components/pixel-art";
import { ProjectFrame } from "../../_components/project-frame";
import { Chips, Lines, Rise } from "../../_components/reveal";
import { frameKind, getProject, projects, thumbOf } from "../../_content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/herdunherd/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return { title: `${p.client}: ${p.title}`, description: `${p.herd} ${p.move}` };
}

/** The slug is read inside Suspense so client navigations into a case study stay instant. */
export default function CaseStudyPage({ params }: PageProps<"/herdunherd/work/[slug]">) {
  return (
    <Suspense fallback={<div className="case" aria-busy="true" style={{ minHeight: "100svh" }} />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/herdunherd/work/[slug]">["params"] }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const kind = frameKind(p);

  return (
    <article className="case">
      <aside className="case-side">
        <Chips as="h1" size="sm" start="box" words={p.client.split(" ").concat(p.pillar)} />
        <Chips size="xs" start="box" words={[p.title]} />
        <div className="tags">
          {[p.format, p.ratio, p.length, p.year].map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
        <div className="copy">
          <Lines className="serif-s">{p.context}</Lines>
          <Lines className="serif-s">{p.moveLong}</Lines>
          <Lines className="serif-s">{p.work}</Lines>
        </div>
        <Link href={connectHref} className="btn">
          <span>Start a Project</span>
          <span aria-hidden="true">→</span>
        </Link>
      </aside>

      <div className="case-grid">
        <div className="full hero-tile">
          <Image src={thumbOf(p)} alt={`${p.client}: ${p.title}, spec still`} fill priority sizes="(max-width: 900px) 100vw, 75vw" />
        </div>

        <Rise className="full beige">
          <div className={`frame-wrap${kind === "film" ? "" : " tall"}`}>
            <ProjectFrame project={p} sizes="(max-width: 900px) 90vw, 50vw" />
          </div>
        </Rise>

        <Rise className="half dark">
          <span className="label">The Herd</span>
          <ul className="herd-list">
            {p.herdList.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </Rise>
        <Rise className="half lav" delay={90}>
          <span className="label">Us</span>
          <p className="serif-l">{p.move}</p>
        </Rise>

        <Rise className="full beige">
          <div className="results">
            {p.results.map((r) => (
              <div key={r.k}>
                <b>{r.v}</b>
                <span>{r.k}</span>
              </div>
            ))}
          </div>
        </Rise>

        <Rise className="half peach">
          <span className="label">Deliverables</span>
          <div className="tags">
            {p.deliverables.map((d) => (
              <span key={d} className="tag" style={{ background: "var(--bg)", fontSize: 12 }}>
                {d}
              </span>
            ))}
          </div>
        </Rise>
        <Rise className="half beige" delay={90}>
          <div className="sprite">
            <PixelArt motif={p.art} />
          </div>
        </Rise>

        <Link href={`${BASE}/work/${next.slug}`} className="full next">
          <span className="label">Next Project</span>
          <Chips size="lg" start="box" words={[next.client, next.title]} />
        </Link>
      </div>
    </article>
  );
}
