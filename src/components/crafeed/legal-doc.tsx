import { CrBlocks, CrToc, headingsOf } from "./blocks";
import { PageHero } from "./sections";
import type { legal } from "@/content/crafeed/site";

/** A legal page: title, then the document with its section list in the side column. */
export function LegalDoc({ doc }: { doc: (typeof legal)[keyof typeof legal] }) {
  return (
    <>
      <PageHero title={doc.title} crumbs={[{ label: "Home", href: "/crafeed" }, { label: doc.title }]} />
      <div className="cr-wrap">
        <div className="cr-doc" style={{ paddingTop: 0 }}>
          <aside className="cr-doc__side"><CrToc items={headingsOf(doc.body)} title="Sections" /></aside>
          <CrBlocks blocks={doc.body} />
        </div>
      </div>
    </>
  );
}
