import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BASE } from "../_components/paths";
import { Chips, Lines, Rise } from "../_components/reveal";
import { StickerPile } from "../_components/sticker-pile";
import { getProject, projects, thumbOf } from "../_content/projects";
import { services, stickers, testimonials } from "../_content/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Herd reading, social, film and production: what herdunherd makes and how.",
};

const clients = [...new Set(projects.map((p) => p.client))].sort();
const quote = testimonials[1];

export default function ServicesPage() {
  return (
    <>
      <section className="svc-hero" aria-labelledby="hu-svc">
        <Chips
          as="h1"
          id="hu-svc"
          size="xl"
          className="svc-title"
          label="Where the feed meets something new"
          words={["Where", "the", "Feed", "Meets", { t: "Something", tone: "pink" }, { t: "New", tone: "pink" }]}
        />
        <div className="svc-intro">
          <Lines className="serif-l">
            Our whole approach is one habit: find what everyone in your category is doing, then do something else. It runs
            through everything below, so what goes out looks like you and nobody else.
          </Lines>
        </div>
      </section>

      {services.map((s, i) => {
        const media = getProject(s.media)!;
        return (
          <section key={s.n} className={`svc${i % 2 ? " flip" : ""}`} aria-labelledby={`svc-${s.n}`}>
            <Rise className="svc-media">
              <div className="phone">
                <Image src={thumbOf(media)} alt={`${media.client}: ${media.title}`} fill sizes="200px" />
              </div>
            </Rise>
            <div className="svc-body">
              <div className="head">
                <Chips size="sm" start="box" words={[`(${s.n})`]} />
                <Chips size="lg" start="box" words={[s.title]} id={`svc-${s.n}`} />
              </div>
              <Rise className="tags stagger">
                {s.tags.map((t, k) => (
                  <span key={t} className="tag" style={{ "--k": k } as CSSProperties}>
                    {t}
                  </span>
                ))}
              </Rise>
              <Lines className="serif-s">{s.body}</Lines>
            </div>
            <div className="svc-work">
              <span className="label">Work</span>
              {s.work.map((slug) => {
                const p = getProject(slug)!;
                return (
                  <Link key={slug} href={`${BASE}/work/${slug}`} className="tag">
                    {p.client}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="quote" aria-label="What a client says">
        <blockquote>
          <p>&ldquo;{quote.quote}&rdquo;</p>
        </blockquote>
        <p className="who">
          <b>{quote.name}</b>
          <span>
            {quote.role}, {quote.client}
          </span>
        </p>
      </section>

      <section className="clients" aria-labelledby="hu-clients">
        <div className="left">
          <Chips size="lg" start="box" words={["Clients"]} id="hu-clients" />
          <Lines className="serif-xl">Challenger Brands, Big Brands Acting Small, and Startups With Opinions.</Lines>
          <Link href={`${BASE}/work`} className="btn">
            <span>View Work</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <Rise as="ul" className="client-list stagger">
          {clients.map((c, k) => (
            <li key={c} style={{ "--k": k } as CSSProperties}>
              {c}
            </li>
          ))}
        </Rise>
      </section>

      <section className="stickers" aria-label="Stickers">
        <Lines as="h2">Badges We&apos;d Give Ourselves, If Anyone Asked</Lines>
        <StickerPile items={stickers} />
      </section>
    </>
  );
}
