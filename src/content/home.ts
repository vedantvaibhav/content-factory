/**
 * Homepage content.
 *
 * PLACEHOLDER: every brand, metric, quote and person below is sample copy
 * written to show the layout. Replace with real work, real numbers and
 * approved testimonials before launch.
 */

export type ReelStyle =
  | "moon"
  | "paper"
  | "pixel"
  | "hud"
  | "clay"
  | "type"
  | "spotlight"
  | "data";

export type Reel = {
  style: ReelStyle;
  styleName: string;
  blurb: string;
  hook: string;
  /** Word in the hook to highlight */
  highlight: string;
  views: string;
  likes: string;
};

export const reels: Reel[] = [
  {
    style: "moon",
    styleName: "Cinematic 3D",
    blurb: "Big what-if questions, rendered like a film trailer.",
    hook: "What if the moon was 10× closer?",
    highlight: "10×",
    views: "8.2M",
    likes: "412K",
  },
  {
    style: "paper",
    styleName: "Paper cutout",
    blurb: "Hand-cut layers for history, origin and craft stories.",
    hook: "Your coffee is 4,000 years old.",
    highlight: "4,000",
    views: "3.1M",
    likes: "164K",
  },
  {
    style: "pixel",
    styleName: "8-bit",
    blurb: "Retro game worlds for money, tech and pop-science.",
    hook: "The $1 billion button nobody pressed.",
    highlight: "$1 billion",
    views: "5.6M",
    likes: "298K",
  },
  {
    style: "hud",
    styleName: "Sci-fi HUD",
    blurb: "Scanners, readouts and data overlays for how-it-works.",
    hook: "Inside a sneaker factory at 3am.",
    highlight: "3am",
    views: "2.4M",
    likes: "121K",
  },
  {
    style: "clay",
    styleName: "Soft clay",
    blurb: "Squishy, friendly explainers for beauty and wellness.",
    hook: "Why ice floats (and almost nothing else does).",
    highlight: "floats",
    views: "1.9M",
    likes: "96K",
  },
  {
    style: "type",
    styleName: "Kinetic type",
    blurb: "Loud, text-first edits built for the first 1.5 seconds.",
    hook: "Every ad you skipped, ranked.",
    highlight: "ranked",
    views: "4.7M",
    likes: "233K",
  },
  {
    style: "spotlight",
    styleName: "Product noir",
    blurb: "Moody product stories that end in a sell-out.",
    hook: "This bottle sold out in 9 minutes.",
    highlight: "9 minutes",
    views: "6.3M",
    likes: "301K",
  },
  {
    style: "data",
    styleName: "Data story",
    blurb: "Charts that move — stats your audience will repeat.",
    hook: "How big is 1% of the internet?",
    highlight: "1%",
    views: "2.8M",
    likes: "140K",
  },
];

export const reelByStyle = Object.fromEntries(
  reels.map((r) => [r.style, r]),
) as Record<ReelStyle, Reel>;

export const stats = [
  { value: "1,200+", label: "videos shipped" },
  { value: "480M", label: "organic views" },
  { value: "72 hrs", label: "brief to first cut" },
  { value: "8", label: "house styles" },
];

export const tickerWords = [
  "Scripted",
  "Animated",
  "Voiced",
  "Captioned",
  "Shipped",
  "On repeat",
];

export const stations = [
  {
    id: "ST-01",
    title: "Brief",
    body: "One 20-minute call. Your product, your audience, the feeling you want people to leave with.",
    output: "Creative brief",
  },
  {
    id: "ST-02",
    title: "Script",
    body: "Writers turn it into hooks built to win the first 1.5 seconds, then a story worth finishing.",
    output: "10 hooks · 4 scripts",
  },
  {
    id: "ST-03",
    title: "Produce",
    body: "3D, motion, illustration, voice and captions — in any style off the line, or a new one for you.",
    output: "Finished cuts",
  },
  {
    id: "ST-04",
    title: "Ship",
    body: "Ready-to-post cuts for TikTok, Reels and Shorts, delivered every week. We learn from each drop.",
    output: "Weekly drop",
  },
];

export const caseStudies = [
  {
    brand: "Halden Coffee",
    sector: "DTC coffee",
    headline: "A history series that made coffee the main character.",
    summary:
      "Halden had great beans and a quiet feed. We built a weekly faceless series about where coffee comes from, in hand-cut paper style, posting five a week.",
    reels: ["paper", "data"] as ReelStyle[],
    metrics: [
      { value: "21M", label: "views in 60 days" },
      { value: "+212%", label: "site traffic" },
      { value: "38", label: "videos shipped" },
    ],
  },
  {
    brand: "Orbit Audio",
    sector: "Consumer electronics",
    headline: "Twelve explainers. One sold-out launch.",
    summary:
      "For a new headphone drop we made a run of sci-fi explainers about how sound works. No talking heads, no unboxings — just hooks.",
    reels: ["hud", "spotlight"] as ReelStyle[],
    metrics: [
      { value: "9.4M", label: "views" },
      { value: "6 days", label: "to sell out" },
      { value: "12", label: "videos shipped" },
    ],
  },
  {
    brand: "Mira Skin",
    sector: "Skincare",
    headline: "Ingredient science, turned into a binge-able feed.",
    summary:
      "Soft clay animations explaining what each ingredient actually does. The series now doubles as their product pages.",
    reels: ["clay", "type"] as ReelStyle[],
    metrics: [
      { value: "4.8×", label: "engagement vs. UGC" },
      { value: "1.2M", label: "new followers" },
      { value: "60+", label: "videos shipped" },
    ],
  },
];

export const testimonials = [
  {
    quote:
      "We stopped thinking about content. Videos just show up every Monday, and they're better than what we used to make in a month.",
    name: "Priya Natarajan",
    role: "Head of Growth, Halden Coffee",
    featured: true,
  },
  {
    quote:
      "They treat a 30-second video like a product launch. The hooks are ruthless.",
    name: "Marcus Lee",
    role: "Founder, Orbit Audio",
  },
  {
    quote:
      "Our ingredient series is now the first thing new customers mention.",
    name: "Sofia Alvarez",
    role: "Brand Director, Mira Skin",
  },
  {
    quote:
      "Brief on Tuesday, first cuts on Friday. I've never seen a studio move like that.",
    name: "Daniel Okafor",
    role: "CMO, Fieldwork Supply",
  },
];

export const crew = [
  "Writers",
  "Motion designers",
  "3D artists",
  "Illustrators",
  "Voice & sound",
  "Editors",
];

export const hero = {
  eyebrow: "02:47 AM · Still editing",
  kicker: "Content stuff?",
  headline: "Let us take it off your plate.",
  body: "We run faceless and creator-led channels for your brand — ideas, scripts, shoots, edits and posting. You get the growth. You get your evenings back.",
  /**
   * Drop the final hero film here (e.g. "/video/hero.mp4") to replace the
   * code-drawn scene. Use a poster image for the first frame.
   */
  videoSrc: null as string | null,
  posterSrc: null as string | null,
};

export const manifesto = {
  opener: "You started a brand to make something great.",
  chores: [
    "Not to learn which audio is trending this Tuesday.",
    "Not to film the same hook fourteen times.",
    "Not to caption videos at 2am while your coffee goes cold.",
    "Not to keep up with the algorithm's mood swings.",
    "Not to feed four platforms that are never, ever full.",
  ],
  turn: "So hand it over.",
  body: "Content Factory runs your channels like a production line — faceless, with faces, or both. Ideas, scripts, shoots, edits and posting, every week, in your voice.",
  closer: ["You make the product.", "We make the noise."],
  beliefs: [
    {
      title: "Consistency beats genius.",
      body: "A good video every day beats a perfect one every quarter. We build for the streak.",
    },
    {
      title: "Hooks are a craft.",
      body: "The first 1.5 seconds get more of our attention than anything else on the line.",
    },
    {
      title: "Faces optional.",
      body: "Faceless channels, creator-led channels, founder channels. Whatever fits the brand.",
    },
    {
      title: "Your voice, not ours.",
      body: "The best compliment we get is people thinking your team made it.",
    },
  ],
};

export const channels = [
  {
    tag: "No one on camera",
    title: "Faceless channels",
    body: "Explainers, stories and what-ifs in any of our house styles. Built to grow on their own and point back to you.",
  },
  {
    tag: "Hosts we cast",
    title: "Creator-led channels",
    body: "We cast, script and shoot on-camera talent who fit your brand — or produce around the people already on your team.",
  },
  {
    tag: "Your face, our everything else",
    title: "Founder channels",
    body: "One recording session a month becomes a month of posts. We write it, direct it, cut it and ship it.",
  },
];
