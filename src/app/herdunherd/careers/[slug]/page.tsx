import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { newbizEmail } from "../../_components/paths";
import { Chips, Lines, Rise } from "../../_components/reveal";
import { Toc } from "../../_components/toc";
import { roles } from "../../_content/site";

export function generateStaticParams() {
  return roles.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/herdunherd/careers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = roles.find((x) => x.slug === slug);
  return r ? { title: `${r.title}, Careers`, description: r.intro } : {};
}

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "role", label: "Roles & Responsibilities" },
  { id: "location", label: "Location" },
  { id: "salary", label: "Salary" },
  { id: "perks", label: "Perks" },
];

export default function CareerPage({ params }: PageProps<"/herdunherd/careers/[slug]">) {
  return (
    <Suspense fallback={<div className="doc" aria-busy="true" style={{ minHeight: "100svh" }} />}>
      <Career params={params} />
    </Suspense>
  );
}

async function Career({ params }: { params: PageProps<"/herdunherd/careers/[slug]">["params"] }) {
  const { slug } = await params;
  const r = roles.find((x) => x.slug === slug);
  if (!r) notFound();
  const apply = `mailto:${newbizEmail}?subject=${encodeURIComponent(`${r.title} application`)}`;

  return (
    <article className="doc">
      <Toc items={SECTIONS}>
        <a href={apply} className="btn sm">
          <span>Apply Now</span>
          <span aria-hidden="true">→</span>
        </a>
      </Toc>
      <div className="doc-main">
        <div id="overview" className="doc-sec" style={{ paddingTop: 0 }}>
          <Chips as="h1" size="md" start="box" words={[{ t: r.title, tone: "yellow" }]} />
          <Chips size="md" start="box" words={r.headline} label={r.headline.join(" ")} />
          <div className="tags">
            {r.type.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
          <Lines className="serif-l">{r.intro}</Lines>
        </div>
        <section id="role" className="doc-sec">
          <h2>The Role</h2>
          {r.role.map((p) => (
            <Lines key={p} className="serif-m">
              {p}
            </Lines>
          ))}
          <h2 style={{ marginTop: 24 }}>What You&apos;ll Do</h2>
          <Rise as="ul" className="x-list">
            {r.doing.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </Rise>
          <h2 style={{ marginTop: 24 }}>What You&apos;ll Bring</h2>
          <Rise as="ul" className="x-list">
            {r.bring.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </Rise>
        </section>
        <section id="location" className="doc-sec">
          <h2>Location</h2>
          <Lines className="serif-m">{r.location}</Lines>
        </section>
        <section id="salary" className="doc-sec">
          <h2>Salary</h2>
          <Lines className="serif-m">{r.salary}</Lines>
        </section>
        <section id="perks" className="doc-sec">
          <h2>Perks</h2>
          <Rise as="ul" className="x-list">
            {r.perks.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </Rise>
        </section>
      </div>
    </article>
  );
}
