/* The Crafeed design rules: one source for the page and for "Copy as Markdown". */

export const settled = "5 Dec 2026";

export const rules: { title: string; body: string }[] = [
  {
    title: "White pages, navy ink",
    body: "Pages are warm white (#fffef9) with near-black navy type (#060d1f). Dark bands are the exception, used for the services grid, partnerships and the footer.",
  },
  {
    title: "Blue is always a gradient",
    body: "Never flat navy. Dark bands run from #02050d down to royal #0a3474, buttons warm into royal on hover, and accent phrases run royal → sky → teal. One accent phrase reads as one gradient, never one per word.",
  },
  {
    title: "One accent: aqua",
    body: "Aqua #4cdcec is the only bright colour, kept for the Free Audit button on dark grounds and for text selection. Everything else is ink, white, blue gradient or a pastel band.",
  },
  {
    title: "One typeface",
    body: "Inter Tight, weights 400 and 500 only. Size and weight carry the hierarchy. Headlines are tracked tight (-0.035em to -0.055em) and balanced; body is 18/26.",
  },
  {
    title: "One pastel band per section",
    body: "Sections sit on soft grounds (sky, lilac, peach, mint, pink, sand, grey), one each, never mixed inside a component. No yellow anywhere. Home stories are sky; the chai CTA and the Services stories are grey.",
  },
  {
    title: "Muted text is a colour, never opacity",
    body: "Secondary text is ink 2 (#454f66), tertiary is ink 3 (#7a8399). Testimonials are grey with the bold line kept in ink.",
  },
  {
    title: "The logo stays Crafeed's",
    body: "The chevron and wordmark keep their own navy-to-blue colours. On the dark footer bar the reversed lockup keeps the blue chevron and turns the wordmark white. Never recoloured, stretched or outlined.",
  },
  {
    title: "Headers",
    body: "The nav is an opaque 64px white bar: logo, four links, then Contact and one small Free Audit button. Page heroes are short. The home fold is centred: partner badges, the headline, the line and button right under it, then a bento of results.",
  },
  {
    title: "Motion: rise, never fade",
    body: "Headline words rise from behind a line mask, blocks slide up, stats count up once, About paragraphs write in with the scroll, and each new page slides up into place with no overlay. Reduced motion shows the final state.",
  },
  {
    title: "Pictures fit their slot",
    body: "Art is generated at the exact ratio of the slot it fills (work tiles 1:1, work banner 21:9, bento 3:4 and 3:2, services header 16:9), never cropped from another shape. Real client work stays real.",
  },
  {
    title: "The footer",
    body: "A blue-gradient sitemap that waits under the page and is uncovered at the end of the scroll. Below it, a bar in the footer's blue with the reversed logo, the copyright and the legal links. Nothing else.",
  },
  {
    title: "Tokens only",
    body: "Colours, spacing, radii and easing are --cr-* tokens on .cr in src/app/crafeed/crafeed.css. Never a raw hex in a component.",
  },
];

export const never = [
  "Yellow, anywhere.",
  "Flat navy blocks: blue is a gradient.",
  "A gradient that restarts on every word.",
  "Text that fades in.",
  "An overlay or panel in the page transition.",
  "Borders or tiles around partner logos.",
  "Superside's copy, images or logos.",
  "Invented facts, stats or clients.",
  "An image cropped from another ratio.",
  "Opacity on text.",
];

export const voice = {
  positioning:
    "We’re a Paid Ads, Creative, and Shopify agency built to drive clicks, conversions, and conversations — all under one roof.",
  notes: [
    "Crafeed, one word, capital C. Legal name: Crafeed (Ikigai Chase).",
    "The copy is Crafeed's own, carried over from crafeed.com. Edit it, don't rewrite it.",
    "Warm and direct: the closer is an invitation to talk over a chai.",
    "Results are stated as the client's numbers, never rounded up or made up.",
  ],
  lines: ["Performance Marketing Studio", "What Our Clients Have to Say", "Let’s Talk Over a Chai!", "Let us create brands that will outlast us."],
};

export function rulesMarkdown() {
  return [
    `# Crafeed design rules`,
    ``,
    `Settled ${settled}. White pages, navy ink, blue gradients, one aqua accent. Inter Tight only.`,
    ``,
    ...rules.flatMap((r, i) => [`## ${String(i + 1).padStart(2, "0")}. ${r.title}`, ``, r.body, ``]),
    `## Never`,
    ``,
    ...never.map((n) => `- ${n}`),
    ``,
    `## Voice`,
    ``,
    voice.positioning,
    ``,
    ...voice.notes.map((n) => `- ${n}`),
    ``,
  ].join("\n");
}
