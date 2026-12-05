/* The herdunherd design rules: one source for the page and for "Copy as Markdown". */

export const settled = "5 Dec 2026";

export const rules: { title: string; body: string }[] = [
  {
    title: "Cream paper, ink, one pink",
    body: "Pages are cream (#faf6ef) with ink type (#0d0d0e). Pink is the only accent: strong pink #e83e9c for words that matter, links on hover and the footer; soft pink #ffd8f5 for pink text on dark. The intro band is ink with cream type. No other colours in the interface; the 3D slot machine and photos bring the rest.",
  },
  {
    title: "Three typefaces, three jobs",
    body: "Funnel Display 600 for headlines, tracked -0.04em, leading 0.94 to 0.98. Inter for everything you read. Geist Pixel for subtext: labels, tags, captions, names under quotes. Licensed fonts can replace them through --hu-font-head, --hu-font-body and --hu-font-mono.",
  },
  {
    title: "Headlines fit in two lines",
    body: "Every headline is two lines at most on desktop, except the home hero. Fix it with the size or the words, never by letting it wrap to three. Title Case, short, and a pink word or two at the payoff.",
  },
  {
    title: "No blocks behind text",
    body: "No fills, pills or boxes behind words, nav links, tags or buttons. Tags are plain Geist Pixel caps; buttons are underlined text with an arrow that slides 4px. The picked filter turns pink with a leading arrow.",
  },
  {
    title: "Text rises from the bottom",
    body: "Every piece of text rises into view from a mask at its own bottom edge as you scroll to it: headlines word by word, paragraphs line by line, everything else as a block. 0.9s, cubic-bezier(0.2, 0.8, 0.2, 1), once. No fades, wipes or stepped stripes.",
  },
  {
    title: "Columns between pages",
    body: "The loader and page changes are one piece: ten ink columns (four on phones) scale up from the bottom, 0.8s each, 50ms apart, expo out; the next page loads behind them; they drop away with expo in. Reveals wait until the columns start to go.",
  },
  {
    title: "The header is the symbol and the word",
    body: "The herdunherd symbol and wordmark on the left, symbol first, 14px tall and still on hover. Services, Work and Connect on the far right, underline on hover. White with difference blending, so it reads over cream, ink and pink without a background.",
  },
  {
    title: "The footer waits underneath",
    body: "Hot pink, sticky under the page: scrolling past the end slides the page up off it, and its text rises in each time it is uncovered. No link columns: one line about the studio and the page links. The ShopOS Labs credit sits under the links: the ShopOS logo over a pixel loading bar. The giant wordmark is a deeper pink with only its top showing, fading off the bottom with a linear gradient (no blur).",
  },
  {
    title: "The slot machine",
    body: "The hero is a live 3D slot machine in charcoal brushed gunmetal with chrome trim and pink reels. It turns to face the pointer, and plays on click and every 12s or so: the lever pulls, the reels spin and land on a match, a ticket prints out of the base. It never moves with the scroll.",
  },
  {
    title: "Photos in colour",
    body: "Work pictures are colour, editorial and a little absurd: one person, one odd situation, natural light. Upright, never letterboxed, cropped to fill their frame.",
  },
  {
    title: "Kind words, plainly",
    body: "Testimonials are the quote in Funnel Display 500 and the name and role in Geist Pixel caps under it. No photos, no stars, no cards. Three in a row on the home page; one, centred, on Services.",
  },
  {
    title: "Forms are lines",
    body: "Fields are an underline that darkens on focus, with a Geist Pixel label above. Choices are plain words; the picked one turns pink with an arrow. Sending opens an email with everything filled in.",
  },
];

export const never = [
  "A symbol on the right of the wordmark in the header",
  "A pill, chip fill or box behind any word",
  "A second accent colour in the interface",
  "A headline over two lines (outside the home hero)",
  "Fades, wipes or bounces on text",
  "Black and white 3D or photos",
  "Moving the 3D slot machine with the scroll",
  "Opacity on body text instead of the muted colour",
];

export const voice = {
  positioning: "herdunherd is the feed-fluent, herd-breaking creative studio: we read what everyone in your category posts, then make the one thing nobody in your feed is making.",
  say: [
    ["We read the herd first.", "We leverage data-driven social listening."],
    ["Make something else.", "Disrupt the content landscape."],
    ["A creative studio for social and film.", "A full-service digital agency."],
    ["One of one.", "Best-in-class, scalable creative."],
  ] as [string, string][],
};

export function rulesMarkdown() {
  return [
    `# herdunherd design system (settled ${settled})`,
    "",
    ...rules.flatMap((r, i) => [`## ${i + 1}. ${r.title}`, r.body, ""]),
    "## Never",
    ...never.map((n) => `- ${n}`),
    "",
    "## Voice",
    voice.positioning,
    "",
    ...voice.say.map(([s, n]) => `- Say "${s}", not "${n}"`),
  ].join("\n");
}
