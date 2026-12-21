import { content, studios } from "./content";

/**
 * The whole site as one markdown file, for a reader that is a model and not a person. It is written
 * from the same content the page shows, so the two cannot drift apart.
 */
export function agentMarkdown(): string {
  const { hero, brands, cases, manifesto, memory, contact, closing } = content;
  const roles = manifesto.roles.map((r) => r.word);
  const said = (s: string) =>
    s.replace(/\*/g, "").replace("{role}", `${roles.slice(0, -1).join(", ")} and ${roles.at(-1)}`).replace(/\n/g, " ");
  const out: string[] = [];
  const add = (...lines: string[]) => out.push(...lines);

  add("# ShopOS", "", `> ${hero.title} ${hero.line}`, "");

  add("## Studios", "");
  for (const s of studios) add(`- ${s.link ? `[${s.name}](${s.link})` : s.name}: ${s.line}`);
  add("");

  add("## Brands", "", `${hero.then.title.replace(/\n/g, " ")} ${brands.line}`, "", brands.items.map((b) => b.name).join(", "), "");

  add("## Case studies", "");
  for (const c of cases.items) add(`- ${c.client}: ${c.result}. ${c.line}`);
  add("");

  add("## What we believe", "");
  for (const l of manifesto.lines) add(said(l), "");

  add(`## ${memory.title}`, "");
  for (const layer of memory.layers) {
    add(`### ${layer.name}`, "", layer.line, "");
    for (const k of layer.keys) add(`- ${k.name}: ${k.text}`);
    if (layer.keys.length) add("");
  }

  add("## Contact", "", `- Mail: ${contact.mail} (${contact.mailFor})`);
  for (const l of closing.links) if (!l.href.startsWith("#")) add(`- ${l.label}: ${l.href.replace(/^mailto:/, "").replace(/\?.*$/, "")}`);
  for (const s of closing.social) add(`- ${s.label}: ${s.href}`);
  add("", closing.end, "");
  return out.join("\n");
}
