/**
 * Copy for the herdunherd pages that aren't projects: services, roles, news and the homepage lists.
 * Like the projects, every client and number here is a placeholder for the prototype.
 */
import type { Motif } from "../_components/pixel-art";
import { BASE } from "../_components/paths";

export type Service = {
  n: string;
  title: string;
  tags: string[];
  body: string;
  /** Project slugs: the first fills the media panel, the rest are listed under WORK. */
  media: string;
  work: string[];
};

export const services: Service[] = [
  {
    n: "01",
    title: "Herd Reading",
    tags: ["Feed Audits", "Category Reports", "Trend Mapping", "Competitor Teardowns", "Positioning", "Tone of Voice", "Content Pillars"],
    body: "Before we make anything, we read what your category posts. Every brand in your feed, every format, every cliché. You get a map of where the herd is standing, and the empty ground nobody is using yet.",
    media: "bramble-skin-ingredient-file",
    work: ["bramble-skin-ingredient-file", "nimbus-bank-receipts"],
  },
  {
    n: "02",
    title: "Social",
    tags: ["Static Posts", "Carousels", "Reels", "Stories", "Ad Creatives", "Community Replies", "Always-On Plans"],
    body: "Creative for brands that live in the feed. A weekly drop, written and made for each platform, never resized from one master. Built so people stop scrolling, not so it fills a calendar.",
    media: "koto-ramen-nine-second-menu",
    work: ["koto-ramen-nine-second-menu", "mallow-dog-food-good-boy-reviews"],
  },
  {
    n: "03",
    title: "Film",
    tags: ["Brand Films", "Product Films", "Launch Films", "Hero Spots", "Scripts", "Casting", "Cutdowns"],
    body: "One idea, written and shot properly, with versions for the feed so it doesn't live only on your homepage. We write the joke first and the shot list second.",
    media: "halden-oat-milk-explained-badly",
    work: ["halden-oat-milk-explained-badly", "pell-running-last-place"],
  },
  {
    n: "04",
    title: "Production",
    tags: ["Shoots", "Motion", "Pixel Art", "3D", "Illustration", "Sound", "Edit", "Subtitles"],
    body: "Everything that turns an idea into files. A small crew that shoots, animates, builds in 3D and edits in-house, so the thing you approved is the thing that goes out.",
    media: "hush-audio-silent-commute",
    work: ["hush-audio-silent-commute", "voltine-kettle-the-job"],
  },
];

export type Sticker = { label?: string; motif?: Motif; shape: "pill" | "circle" | "rect"; w: number; h: number; size?: number };

/** Badges we'd give ourselves. Not awards, and not pretending to be. */
export const stickers: Sticker[] = [
  { label: "1 of 1", shape: "circle", w: 124, h: 124, size: 30 },
  { label: "Unherded", shape: "pill", w: 168, h: 56, size: 24 },
  { label: "Not a Trend", shape: "pill", w: 186, h: 56, size: 22 },
  { label: "Scroll Stopper", shape: "rect", w: 182, h: 92, size: 24 },
  { motif: "bot", shape: "circle", w: 112, h: 112 },
  { label: "48h", shape: "circle", w: 104, h: 104, size: 34 },
  { label: "No Templates", shape: "pill", w: 196, h: 54, size: 21 },
  { label: "Made Here", shape: "pill", w: 160, h: 54, size: 22 },
  { label: "Feed Fluent", shape: "rect", w: 172, h: 84, size: 24 },
  { motif: "camera", shape: "rect", w: 120, h: 96 },
  { label: "Herd Free", shape: "pill", w: 150, h: 52, size: 22 },
  { label: "Off Script", shape: "pill", w: 164, h: 54, size: 22 },
  { label: "Weird on Purpose", shape: "rect", w: 176, h: 96, size: 22 },
  { label: "1 of 1", shape: "circle", w: 112, h: 112, size: 28 },
  { label: "Unherded", shape: "pill", w: 156, h: 52, size: 22 },
  { label: "Thumb Proof", shape: "pill", w: 172, h: 54, size: 22 },
  { motif: "bot", shape: "circle", w: 98, h: 98 },
  { label: "Scroll Stopper", shape: "rect", w: 168, h: 88, size: 22 },
  { label: "No Templates", shape: "pill", w: 180, h: 52, size: 20 },
  { label: "48h", shape: "circle", w: 96, h: 96, size: 30 },
  { label: "Herd Free", shape: "pill", w: 140, h: 50, size: 20 },
  { label: "Made Here", shape: "pill", w: 150, h: 52, size: 20 },
];

export type Role = {
  slug: string;
  title: string;
  headline: string[];
  type: string[];
  intro: string;
  role: string[];
  doing: string[];
  bring: string[];
  location: string;
  salary: string;
  perks: string[];
};

export const roles: Role[] = [
  {
    slug: "motion-designer",
    title: "Motion Designer",
    headline: ["A", "Job", "Where", "Nine", "Seconds", "Is", "a", "Long", "Time"],
    type: ["Full Time", "Hybrid"],
    intro:
      "We make social and film for brands that don't want to look like their category. Most of it moves, and most of it has to land before a thumb does.",
    role: [
      "We're looking for a motion designer who can take a rough idea and make it move in a way nobody in the feed has seen this week. You'll animate type, pixel art, product and the occasional deadpan scientist.",
      "You'll work across always-on social and bigger film moments, with a producer and a writer next to you, and you'll have opinions about the first frame.",
    ],
    doing: [
      "Animate reels, stories, carousels and ad creatives, cut for each platform.",
      "Build motion systems for clients so the weekly drop stays fresh without starting from zero.",
      "Rough out ideas fast: a scrappy animatic beats a perfect deck.",
      "Work with our 3D and edit team on film cutdowns.",
      "Keep a running list of what the herd is doing in motion, so we can do something else.",
    ],
    bring: [
      "Around 3+ years of motion work, in a studio or in-house.",
      "A reel that makes us stop scrolling.",
      "After Effects you can do in your sleep; Cinema 4D or Blender is a bonus.",
      "Good taste in type and timing.",
      "A sense of humour that survives feedback rounds.",
    ],
    location: "Remote-first, with studio days every other week. Placeholder city for the prototype.",
    salary: "Competitive, and shared in the first call. No guessing games.",
    perks: ["Four-day weeks in August", "A learning budget you're expected to spend", "Your birthday off", "Kit of your choice"],
  },
  {
    slug: "social-producer",
    title: "Social Producer",
    headline: ["A", "Job", "Where", "Saying", "No", "to", "Trends", "Is", "the", "Brief"],
    type: ["Freelance", "Remote"],
    intro:
      "We read what every brand in a category posts, then make the one thing none of them are making. Someone has to keep that machine running on time.",
    role: [
      "We're looking for a social producer who loves a schedule almost as much as a good idea. You'll run the weekly drop for a handful of always-on clients, from brief to posted.",
      "You'll be the person who knows where every file is, which platform wants which ratio, and why we're not doing the trend everyone's doing.",
    ],
    doing: [
      "Run weekly content plans for always-on clients.",
      "Brief designers, writers and motion, and keep feedback rounds short.",
      "Put together the monthly herd report for each client.",
      "Organise small shoots and the odd location scout.",
      "Get the right file, at the right size, to the right place.",
    ],
    bring: [
      "Around 2+ years producing social for brands or a studio.",
      "Calm under a Friday-afternoon change request.",
      "A good eye: you can tell a fresh idea from a familiar one.",
      "Comfort with scheduling tools, shared drives and a lot of tabs.",
    ],
    location: "Remote. Some time-zone overlap with the studio needed.",
    salary: "Day rate shared in the first call.",
    perks: ["Flexible hours around the drop", "First dibs on studio sample sales", "A team that answers messages"],
  },
];

export type Article = {
  slug: string;
  title: { t: string; tone?: "yellow" | "lav" | "pink" | "peach" }[];
  short: string;
  type: string;
  date: string;
  panel: { ghost: string; caption: string; motifs: Motif[] };
  sections: { h: string; p: string[] }[];
};

export const articles: Article[] = [
  {
    slug: "every-oat-milk-ad",
    title: [{ t: "Why", tone: "yellow" }, { t: "Every" }, { t: "Oat" }, { t: "Milk", tone: "lav" }, { t: "Ad" }, { t: "Looks" }, { t: "the", tone: "pink" }, { t: "Same" }],
    short: "Why every oat milk ad looks the same",
    type: "Notes",
    date: "November, 2026",
    panel: { ghost: "Same Same", caption: "A herd report, abridged", motifs: ["milk", "magnifier", "milk", "magnifier", "milk", "magnifier"] },
    sections: [
      {
        h: "We watched 212 of them",
        p: [
          "Before starting work for Halden, we pulled every oat milk ad we could find from the last two years: feed posts, pre-rolls, TV spots and the odd billboard. Two hundred and twelve of them.",
          "Then we tagged every shot. It took a week and a lot of coffee, ironically with dairy.",
        ],
      },
      {
        h: "What the herd does",
        p: [
          "Seventy-one percent open on a slow-motion pour. Sixty-four percent show a field of oats, usually at sunrise. Almost half feature a barista looking pleased. The voiceover is calm, the music is acoustic, and the word \"creamy\" turns up a lot.",
          "None of this is wrong. It's just that when every brand stands in the same field, the field is all anyone remembers.",
        ],
      },
      {
        h: "So we did something else",
        p: [
          "For Halden, we cast a scientist who explains oat milk confidently and incorrectly for a full minute. No pours, no fields, no barista. The product is the only thing in the film that works.",
          "You can read the whole case on the work page. The short version: people watched it to the end, which almost nobody does with a milk ad.",
        ],
      },
    ],
  },
  {
    slug: "we-built-a-computer",
    title: [{ t: "We" }, { t: "Built", tone: "yellow" }, { t: "a" }, { t: "Computer", tone: "lav" }],
    short: "We built a computer (sort of)",
    type: "Studio",
    date: "October, 2026",
    panel: { ghost: "C:\\HERDUNHERD>", caption: "Click it. It gets to work.", motifs: ["camera", "magnifier", "camera", "magnifier", "camera", "magnifier"] },
    sections: [
      {
        h: "Why a computer",
        p: [
          "Every studio site has a hero image. We wanted ours to do something. So we modelled a small, slightly grumpy computer, gave it a face, and put it on the homepage.",
          "It follows your cursor, it blinks, and if you click it, it types out a short routine about breaking away from the herd.",
        ],
      },
      {
        h: "How it's made",
        p: [
          "The model was built in Blender from simple shapes, then exported for the web. The screen isn't a picture: it's drawn live at 128 by 96 pixels, then blown up with scanlines and a little glow, like an old terminal.",
          "It's the same pixel grid our logo is drawn on, which made us unreasonably happy.",
        ],
      },
    ],
  },
];

export const latest = [
  { tag: "Open Position", tone: "yellow", text: "Motion Designer", href: `${BASE}/careers/motion-designer` },
  { tag: "Open Position", tone: "yellow", text: "Social Producer", href: `${BASE}/careers/social-producer` },
  { tag: "Notes", tone: "peach", text: articles[0].short, href: `${BASE}/news/${articles[0].slug}` },
  { tag: "Studio", tone: "peach", text: articles[1].short, href: `${BASE}/news/${articles[1].slug}` },
  { tag: "New Work", tone: "lav", text: "Fernway: The Decaf Detective", href: `${BASE}/work/fernway-coffee-decaf-detective` },
] as const;

export const privacy = [
  { id: "general", h: "General Use", p: ["By using this site, you agree to this privacy policy. This is a prototype; the policy below describes how the finished site is meant to work and will be reviewed before launch."] },
  {
    id: "messages",
    h: "Messages",
    p: [
      "The Connect page lets you write us a message. It opens your own email app with the message filled in, so nothing is stored by this site. We only receive it if you press send there.",
      "If you'd like an email you sent us to be deleted, write to us and tell us roughly when you sent it.",
    ],
  },
  { id: "analytics", h: "Analytics", p: ["We may use privacy-friendly analytics to count page views. They don't use cookies and don't track you across other sites."] },
  { id: "cookies", h: "Cookies", p: ["This site doesn't set advertising or tracking cookies. If that changes, we'll ask first."] },
  { id: "links", h: "Third-Party Links", p: ["Some links go to other sites, like social networks. Their privacy policies apply once you're there, not ours."] },
];

/** Kind words from clients. Placeholders, like every client on this prototype. */
export type Testimonial = { quote: string; name: string; role: string; client: string };
export const testimonials: Testimonial[] = [
  {
    quote: "They showed us what our whole category was posting, then made the one thing that looked like none of it. Saves tripled in a month.",
    name: "Mara Lind",
    role: "Head of Brand",
    client: "Halden Oat",
  },
  {
    quote: "Every brief comes back with a read on the herd first. It is the most useful slide we get all week.",
    name: "Kenji Arai",
    role: "Founder",
    client: "Koto Ramen",
  },
  {
    quote: "Fast, opinionated, and right more often than we would like to admit.",
    name: "Priya Nair",
    role: "Marketing Lead",
    client: "Hush Audio",
  },
];
