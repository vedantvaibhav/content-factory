import type { Block } from "@/content/crafeed/longform";
import { CrImg } from "./img";

const strip = (html: string) => html.replace(/<[^>]+>/g, "");
export const slugify = (html: string) =>
  strip(html).toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Headings of a long-form body, for the sticky table of contents. */
export function headingsOf(blocks: Block[]) {
  return blocks.filter((b): b is { t: "h"; text: string } => b.t === "h").map((b) => ({ id: slugify(b.text), label: strip(b.text) }));
}

/** Renders captured long-form copy. Inline HTML is our own extracted markup (strong, em, a) only. */
export function CrBlocks({ blocks }: { blocks: Block[] }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = (key: number) => {
    if (!list.length) return;
    out.push(
      <ul key={`ul-${key}`}>
        {list.map((t, i) => <li key={i} dangerouslySetInnerHTML={{ __html: t }} />)}
      </ul>,
    );
    list = [];
  };
  blocks.forEach((b, i) => {
    if (b.t === "li") { list.push(b.text); return; }
    flush(i);
    if (b.t === "img") out.push(<figure key={i}><CrImg src={b.src} alt="" sizes="(max-width: 960px) 100vw, 720px" /></figure>);
    else if (b.t === "h") out.push(<h2 key={i} id={slugify(b.text)} dangerouslySetInnerHTML={{ __html: b.text }} />);
    else out.push(<p key={i} dangerouslySetInnerHTML={{ __html: b.text }} />);
  });
  flush(blocks.length);
  return <div className="cr-prose">{out}</div>;
}

export function CrToc({ items, title = "Table of contents" }: { items: { id: string; label: string }[]; title?: string }) {
  if (!items.length) return null;
  return (
    <nav className="cr-toc" aria-label={title}>
      <p className="cr-toc__title">{title}</p>
      <ol>
        {items.map((h, i) => <li key={i}><a href={`#${h.id}`}>{h.label}</a></li>)}
      </ol>
    </nav>
  );
}
