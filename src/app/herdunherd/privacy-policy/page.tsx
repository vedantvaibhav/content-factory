import type { Metadata } from "next";
import { Chips, Rise } from "../_components/reveal";
import { Toc } from "../_components/toc";
import { privacy } from "../_content/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the herdunherd site handles your data.",
};

export default function PrivacyPage() {
  return (
    <article className="doc privacy">
      <Toc items={privacy.map((s) => ({ id: s.id, label: s.h }))} />
      <div className="doc-main">
        <Chips as="h1" size="md" start="box" words={["Privacy", "Policy"]} />
        {privacy.map((s) => (
          <Rise as="section" key={s.id} id={s.id} className="doc-sec">
            <h2>{s.h}</h2>
            {s.p.map((p) => (
              <p key={p} className="serif-s">
                {p}
              </p>
            ))}
          </Rise>
        ))}
      </div>
    </article>
  );
}
