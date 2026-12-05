/* The Content Factory design rules: one source for the page and for "Copy as Markdown". */

export const settled = "2 Dec 2026";

export const rules: { title: string; body: string }[] = [
  {
    title: "Night pages, one accent",
    body: "Every page is night (#0b0b0d) with cream type (#f3eee6). Lime #e7ff07 is the one accent: buttons, the payoff word, numbers, the footer. Pink #f30c6a only for strike-throughs. Blue #0213ff belongs to the logo artwork, not the UI.",
  },
  {
    title: "Two typefaces",
    body: "Unbounded (600) for headlines, numbers and the payoff line, tracked tight (-0.03em to -0.045em). Outfit for everything you read and every button. No monospace, no handwriting, no third face.",
  },
  {
    title: "One heading, one line",
    body: "A section is one headline and, at most, one line under it. Never three levels of text (eyebrow + headline + paragraph + label). Sentence case, full stop at the end, about eight words.",
  },
  {
    title: "Muted text is a colour, never opacity",
    body: "Dim text with the cream steps (#bdb8b0, #908c85, #6b6864, #55534f). Opacity on text shows the seams where glyphs overlap. Animated dimming mixes solid colours too.",
  },
  {
    title: "The character, and faceless work",
    body: "Our clay character (curly hair, rosy cheeks, cable-knit sweater) is the face of the brand: hero, factories, closer. The work grid is half character, half faceless (product, hands-only, space, history, satisfying), so we never look like one person on a hundred faces.",
  },
  {
    title: "Low-key pictures",
    body: "Mostly black, one warm pool of light, depth of field, simple sets. The closing image is the one exception: the open field at golden hour, him chilling, never working.",
  },
  {
    title: "Text on pictures sits on a progressive blur",
    body: "Cards put their title and line on the picture over a blur that is strongest at the bottom and fades to nothing, plus a night gradient. No separate text block under a picture.",
  },
  {
    title: "Motion follows the scroll",
    body: "The hero is drawn live: the moment you scroll, he stops scrolling his phone and looks up at you (eyes pop), and the picture shrinks into a box. The to-do list builds and gets crossed off, the quote lights up word by word: all tied 1:1 to scroll, no hijacking. Things rise 24-28px once. Numbers count up once when mostly in view (2.4s). Every scene has a still for reduced motion.",
  },
  {
    title: "No hover on text",
    body: "Headings never move on hover. Only buttons and links react: the label rolls up (Roll), images lean in to 1.03.",
  },
  {
    title: "The nav",
    body: "Hidden on the first fold so the hero is all you see; slides in, solid night, as soon as you scroll. Logo left (h-12 / h-14), three links in the middle, the lime Book a call pill right. No border, no glass.",
  },
  {
    title: "Buttons",
    body: "One button: a lime pill with black Outfit 600 text, the label rolls on hover. Filters are outline pills that fill cream when picked. Tags on tiles are small solid pills (lime for Content, cream for CRO).",
  },
  {
    title: "The footer",
    body: "Lime, edge to edge. It waits under the page and is uncovered at the end; once scrolling stops in that stretch it settles open or closed (not on touch screens). Brand line, email, socials and legal on the left, the big nav on the right, the giant wordmark along the foot, A shopOS studio with the coloured wordmark bottom right.",
  },
  {
    title: "Tokens only",
    body: "Colours come from the cf-* tokens in src/app/globals.css (Tailwind: bg-cf-night, text-cf-lime, …). Never a raw hex in a component.",
  },
];

export const never = [
  "Opacity on text.",
  "A hover effect on a heading.",
  "Monospace, handwriting or a third typeface.",
  "Three levels of text in one section.",
  "A text block under a picture (put it on the picture, over the blur).",
  "Glass or a border on the nav.",
  "The character working at a desk in the closer: he is chilling.",
  "A wall of the same character: mix in faceless work.",
  "Scroll hijacking, or motion the scroll didn't ask for.",
  "Calling us an agency.",
];

export const voice = {
  positioning:
    "Content Factory is an autonomous production studio and creative team that runs 24/7: a Content Factory for your channels and a CRO Factory for your catalog. Not an agency.",
  say: [
    ["Content so good it stops the scroll.", "We create engaging content solutions."],
    ["Two factories. One studio.", "Full-service creative agency."],
    ["Running 24/7. It keeps shipping while you sleep.", "Fast turnaround times."],
    ["That's why we do it.", "Our mission is to empower brands."],
    ["Your first weekend away from the edit.", "Schedule a consultation today."],
  ] as [string, string][],
};

export function rulesMarkdown() {
  return [
    `# Content Factory design rules`,
    ``,
    `Settled ${settled}. Night pages, cream type, one lime accent. Unbounded + Outfit.`,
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
    ...voice.say.map(([s, n]) => `- Say: "${s}" Not: "${n}"`),
    ``,
  ].join("\n");
}
