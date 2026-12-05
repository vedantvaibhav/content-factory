import type { Metadata } from "next";
import { Chips, Lines } from "../_components/reveal";
import { BodyPicker, TypePicker } from "../_components/type-picker";

export const metadata: Metadata = {
  title: "Type",
  description: "Headline and body font options for herdunherd.",
};

export default function TypePage() {
  return (
    <div className="type-page">
      <header>
        <Chips as="h1" size="lg" words={["Pick", "the", { t: "Type", tone: "pink" }]} />
        <Lines className="serif-m">
          Headlines are set in Funnel Display. Below are simple sans options for everything else. Press Use this and
          the whole site switches, in this browser only, so you can click around and judge it in place.
        </Lines>
      </header>
      <section className="type-group" aria-labelledby="type-body">
        <h2 id="type-body" className="label">Body and interface</h2>
        <BodyPicker />
      </section>
      <section className="type-group" aria-labelledby="type-head">
        <h2 id="type-head" className="label">Headlines</h2>
        <TypePicker />
      </section>
    </div>
  );
}
