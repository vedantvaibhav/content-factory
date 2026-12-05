import type { Metadata } from "next";
import Link from "next/link";
import { CrImg } from "@/components/crafeed/img";
import { CountUp, Reveal, RevealText } from "@/components/crafeed/motion";
import { ScrollSection, ScrollWrite } from "@/components/crafeed/scroll-write";
import { about, cta, resultCards, story } from "@/content/crafeed/site";

export const metadata: Metadata = { title: "About" };

type Pic = { src: string; caption: string; side: "l" | "r"; top: string; r: number; ar?: string; speed?: number };

/** A photo pinned in the margin like a polaroid, tilted, drifting a little against the scroll. */
function Polaroid({ p }: { p: Pic }) {
  return (
    <figure
      className={`cr-pola cr-pola--${p.side}`}
      style={{ top: p.top, ["--r" as string]: `${p.r}deg`, ["--ar" as string]: p.ar ?? "4 / 5", ["--speed" as string]: p.speed ?? 80 }}
    >
      <CrImg src={p.src} alt={p.caption} sizes="220px" />
      <figcaption>{p.caption}</figcaption>
    </figure>
  );
}

const shot = (brand: string) => resultCards.find((r) => r.brand === brand)?.image ?? "";

const ESSAY_PICS: Pic[] = [
  { src: about.image, caption: "The Crafeed team", side: "l", top: "4%", r: -5, ar: "550 / 678", speed: 120 },
  { src: shot("Cosmix"), caption: "Cosmix", side: "r", top: "14%", r: 4, speed: 70 },
  { src: shot("Perfora"), caption: "Perfora", side: "l", top: "58%", r: 3, ar: "1 / 1", speed: 90 },
  { src: shot("Dekor Company"), caption: "Dekor Company", side: "r", top: "66%", r: -4, ar: "1 / 1", speed: 140 },
];

const STORY_PICS: Pic[] = [
  { src: story.image, caption: "Our story", side: "r", top: "2%", r: 5, ar: "720 / 544", speed: 110 },
  { src: shot("SleepyOwl"), caption: "SleepyOwl", side: "l", top: "30%", r: -6, ar: "1 / 1", speed: 70 },
];

const MORE_PICS: Pic[] = [
  { src: shot("Starstruck"), caption: "Starstruck", side: "l", top: "8%", r: -3, ar: "816 / 886", speed: 100 },
  { src: shot("CountryBean"), caption: "CountryBean", side: "r", top: "40%", r: 6, ar: "1 / 1", speed: 80 },
];

/**
 * About, after shopOS's about page: one white page that reads like a letter. A narrow column of
 * Crafeed's own words writes itself in as you scroll, real photos sit pinned in the margins, the
 * manifesto stacks up line by line, and it ends on the closer and the audit button.
 */
export default function AboutPage() {
  return (
    <div className="cr-about2">
      <section className="cr-wrap cr-ab-open">
        <p className="cr-ab-eyebrow">About Crafeed</p>
        <RevealText as="h1" className="cr-ab-title" parts={[{ text: "The" }, { text: "Storytellers", className: "cr-it" }]} stagger={110} />
        <Reveal delay={300}><p className="cr-ab-lead">{about.lead}</p></Reveal>
      </section>

      <ScrollSection className="cr-essay">
        <div className="cr-essay__col">
          {about.body.map((p) => <ScrollWrite key={p.slice(0, 24)} text={p} className="cr-ab-p" />)}
        </div>
        <div className="cr-essay__pics">{ESSAY_PICS.map((p) => <Polaroid key={p.caption} p={p} />)}</div>
      </ScrollSection>

      <section className="cr-ab-manifesto">
        {about.manifesto.map((line, i) => (
          <ScrollWrite key={line} as="h2" text={line} className="cr-ab-mline" accent={i === about.manifesto.length - 1} />
        ))}
      </section>

      <ScrollSection className="cr-essay">
        <div className="cr-essay__col">
          <p className="cr-ab-eyebrow">{story.title}</p>
          <ScrollWrite text={story.body} className="cr-ab-p cr-ab-p--lg" />
          <dl className="cr-ab-stats">
            {story.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd><CountUp value={s.value} className="cr-ab-stat" /><span>{s.note}</span></dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="cr-essay__pics">{STORY_PICS.map((p) => <Polaroid key={p.caption} p={p} />)}</div>
      </ScrollSection>

      <ScrollSection className="cr-essay">
        <div className="cr-essay__col">
          {about.more.map((p) => <ScrollWrite key={p.slice(0, 24)} text={p} className="cr-ab-p" />)}
        </div>
        <div className="cr-essay__pics">{MORE_PICS.map((p) => <Polaroid key={p.caption} p={p} />)}</div>
      </ScrollSection>

      <section className="cr-wrap cr-ab-close">
        <ScrollWrite as="h2" text={about.closer} className="cr-ab-closer" accent />
        <Reveal>
          <div className="cr-ab-cta">
            <Link href={cta.href} className="cr-btn">{cta.label}</Link>
            <Link href="/crafeed/work" className="cr-btn cr-btn--outline">See our work</Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
