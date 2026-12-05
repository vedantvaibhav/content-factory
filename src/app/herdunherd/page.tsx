import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { SlotStage } from "./_components/slot-stage";
import { BASE } from "./_components/paths";
import { Chips, Lines, Rise } from "./_components/reveal";
import { getProject, thumbOf } from "./_content/projects";
import { latest, testimonials } from "./_content/site";

const cards = [
  { slug: "halden-oat-milk-explained-badly", line: "Milk, Explained Badly" },
  { slug: "koto-ramen-nine-second-menu", line: "The Nine-Second Menu" },
].map((c) => ({ ...c, p: getProject(c.slug)! }));

export default function HerdunherdHome() {
  return (
    <>
      <section className="hero" aria-labelledby="hu-hero">
        <SlotStage />
        <Chips
          as="h1"
          id="hu-hero"
          size="xl"
          align="center"
          label="The Feed-Fluent, Herd-Breaking Creative Studio"
          words={[
            "The",
            "Feed-Fluent,",
            { t: "Herd-Breaking", tone: "pink" },
            "Creative",
            "Studio",
          ]}
        />
      </section>

      <section className="intro" aria-labelledby="hu-intro">
        <Chips
          as="h2"
          id="hu-intro"
          size="lg"
          className="intro-title"
          label="We read what the herd watches. Then we make something else."
          words={[..."We Read What the Herd Watches. Then We Make".split(" "), { t: "Something", tone: "pink" }, { t: "Else.", tone: "pink" }]}
        />
        <div className="intro-grid">
          <Lines className="serif-m">
            Founded in 2023, herdunherd is a creative studio for brands that live on social. We keep a running read of
            what your category posts, then make the one thing nobody in your feed is making. Every week, in every
            format, plus the occasional film.
          </Lines>
          <Rise>
            <Link href={`${BASE}/work`} className="reel" aria-label="See the work">
              <Image src={thumbOf(getProject("hush-audio-silent-commute")!)} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
              <span className="play" aria-hidden="true">
                <span>▶ Play Reel</span>
                <span>01:12</span>
              </span>
            </Link>
          </Rise>
        </div>
      </section>

      <section className="links" aria-label="Featured work and latest news">
        {cards.map(({ p, line }, i) => (
          <Rise key={p.slug} delay={i * 90}>
            <Link href={`${BASE}/work/${p.slug}`} className="card">
              <div className="media">
                <Image src={thumbOf(p)} alt={`${p.client}: ${p.title}`} fill sizes="(max-width: 760px) 100vw, 34vw" />
              </div>
              <div className="meta">
                <Chips size="sm" words={[{ t: p.client, shape: "box" }, { t: p.pillar, shape: "pill" }]} />
                <Chips size="xs" words={[{ t: line, shape: "box" }]} />
                <div className="tags">
                  <span className="tag">{p.format}</span>
                  <span className="tag">{p.ratio}</span>
                </div>
              </div>
            </Link>
          </Rise>
        ))}
        <div className="latest">
          <h2>Latest</h2>
          <Rise as="ul" className="stagger">
            {latest.map((l, k) => (
              <li key={l.href} style={{ "--k": k } as CSSProperties}>
                <Link href={l.href}>
                  <span>
                    <span className={`tag ${l.tone}`}>{l.tag}</span>
                  </span>
                  <span className="t">{l.text}</span>
                </Link>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className="kind-words" aria-labelledby="hu-kind">
        <Chips as="h2" id="hu-kind" size="lg" words={["Kind", "Words,", { t: "Unedited", tone: "pink" }]} />
        <ul>
          {testimonials.map((t) => (
            <li key={t.name}>
              <blockquote>
                <p>&ldquo;{t.quote}&rdquo;</p>
              </blockquote>
              <p className="who">
                <b>{t.name}</b>
                <span>
                  {t.role}, {t.client}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
