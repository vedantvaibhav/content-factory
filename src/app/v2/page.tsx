import type { Metadata } from "next";
import { Foot } from "@/components/factory/foot";
import { TalkButton } from "@/components/factory/button";
import { Clip } from "@/components/factory/clip";
import { Close } from "@/components/factory/close";
import s from "@/components/factory/factory.module.css";
import { Header } from "@/components/factory/header";
import { Feed } from "@/components/factory/feed";
import { Floor } from "@/components/factory/floor";
import { FloorBack, FloorFront } from "@/components/factory/floor-art";
import { Headline } from "@/components/factory/headline";
import { Hero } from "@/components/factory/hero";
import { TALL, WIDE } from "@/components/factory/line";
import { LineBack, LineFront, LineMachine } from "@/components/factory/line-art";
import { byId, campaigns, RATIO, signals } from "@/components/factory/pieces";
import { Rail } from "@/components/factory/rail";
import { Smooth } from "@/components/factory/smooth";
import { Stage } from "@/components/factory/stage";
import { Stats } from "@/components/factory/stats";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: the AI-native content studio" },
  description: "We run your content like a factory. 24/7, on every channel you have, and it learns what the algorithm rewards.",
  robots: { index: false },
};

export default function Page() {
  return (
    <div id="top" className={s.page}>
      <a href="#what" className={s.skip}>
        Skip to the content
      </a>
      <Smooth />
      <Header />
      <main>
        <Hero
          wide={{ back: <LineBack line={WIDE} />, machine: <LineMachine line={WIDE} />, front: <LineFront line={WIDE} /> }}
          tall={{ back: <LineBack line={TALL} />, machine: <LineMachine line={TALL} />, front: <LineFront line={TALL} /> }}
        />

        <section id="what" className={s.what} aria-labelledby="what-title">
          <Headline
            id="what-title"
            className={s.h1}
            parts={[{ tag: "We run", tone: "ink" }, "your", { tag: "content", tone: "lime" }, { br: true }, "like", "a", { tag: "factory", tone: "pale" }]}
          />
          <div className={s.whatCopy}>
            <p>You bring the brand. We make the posts, put them out and watch how they do.</p>
            <p>24/7, on every channel you have.</p>
          </div>
        </section>

        <section id="output" aria-labelledby="output-title">
          <Stage
            name="Five brands on the line"
            className={s.campaigns}
            slides={campaigns.map((c) => ({
              label: `${c.brand}, ${c.kind}`,
              node: (
                <div className={s.campaign}>
                  <Clip piece={{ src: c.lead, alt: c.alt }} sizes="100vw" />
                  <div className={s.set}>
                    {c.set.map((id) => (
                      <div key={id} className={s.setPost} data-wide={byId[id].ratio === "16:9" || undefined} style={{ aspectRatio: RATIO[byId[id].ratio] }}>
                        <Clip piece={byId[id]} sizes="(max-width: 1023px) 28vw, 18vw" />
                        <span className={s.format}>{byId[id].format}</span>
                      </div>
                    ))}
                  </div>
                  <p className={s.campaignName}>
                    <b>{c.brand}</b> {c.kind}
                  </p>
                </div>
              ),
            }))}
          />
          <div className={s.split}>
            <div>
              <Headline id="output-title" parts={[{ tag: "Every format", tone: "ink" }, { br: true }, { dot: "pale" }, { tag: "every day", tone: "lime" }]} />
              <div className={s.splitCopy}>
                <p>
                  <strong>One idea becomes a reel,</strong> a carousel, an ad and a thumbnail. All of it made here.
                </p>
                <p>Food, beauty, fashion, home or tech. Each brand gets its own line and its own look.</p>
              </div>
            </div>
            <Feed />
          </div>
        </section>

        <section id="learns" aria-labelledby="learns-title">
          <Floor back={<FloorBack />} front={<FloorFront />} />
          <Stage
            name="What we read"
            seconds={5}
            slides={signals.map((x) => ({
              label: x.title,
              node: (
                <div className={s.campaign}>
                  <Clip piece={{ ...x, alt: "" }} sizes="100vw" decorative />
                  <div className={s.signalText}>
                    <h3>{x.title}</h3>
                    <p>{x.body}</p>
                  </div>
                </div>
              ),
            }))}
          />
        </section>

        <section className={s.numbers} aria-labelledby="numbers-title">
          <Headline id="numbers-title" className={`${s.h1} ${s.centred}`} parts={[{ tag: "What has come", tone: "lime" }, { br: true }, "off", { tag: "the line", tone: "pale" }]} />
          <div className={s.card}>
            <Stats />
            <TalkButton />
          </div>
        </section>

        <section className={s.fresh} aria-labelledby="fresh-title">
          <Headline id="fresh-title" parts={["A", { tag: "closer", tone: "lime" }, "look"]} />
          <Rail />
        </section>

        <Close />
      </main>
      <Foot />
    </div>
  );
}
