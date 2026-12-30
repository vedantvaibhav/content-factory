/** What the page for brands says and shows (for-brands.tsx), in the content master's words. Every result is from a case study (cases.ts). */
import { companies, contact, film, home, IMG, logos, os, still, type Note, type Onwards, type Piece, type Place } from "./content";
import type { Tone } from "./marked";
import { COLOURS } from "./pages";

const { ORANGE, PINK, BLUE, GREEN, YELLOW } = COLOURS;
const print = (name: string) => `${IMG}/tiles/${name}.webp`;
const face = (name: string) => `${IMG}/brands-page/face-${name}.webp`;

export const start: Onwards = { label: "Tell us what you’re working on", href: `${contact.href}?about=brand` };

/** One face, cut in five: each piece has someone else on it until they come together. Of the eight squares each has on a phone, `down` is how far down and how many. */
export const faces = {
  alt: "One laughing face, put together from five strips of paper in five colours",
  one: face("laughing"),
  strips: [
    { own: face("surprised"), colour: ORANGE, off: 1, down: [0, 2] },
    { own: face("headphones"), colour: PINK, off: 0, down: [2, 1] },
    { own: face("thinking"), colour: YELLOW, off: 1, down: [3, 2] },
    { own: face("shouting"), colour: BLUE, off: 0, down: [5, 1] },
    { own: face("surprised"), colour: GREEN, off: 1, down: [6, 2] },
  ],
  notes: [
    { name: "join", at: [-0.2, 2.4, 3, 1.8] },
    { name: "smiled", at: [13.1, 3.6, 3, 1.5] },
  ] as readonly Note[],
} as const;

/** What a brand may come with: each leads to who does that, further down. */
export const needs = {
  title: "Bring us the whole problem. *Or just the interesting part.*",
  text: "Start wherever you need us. We’ll find the right mix of people for it.",
  list: [
    { label: "A campaign", href: "#imagine", print: print("megaphone"), colour: ORANGE },
    { label: "More content, more often", href: "#make", print: print("camera"), colour: PINK },
    { label: "Ads that sell more", href: "#grow", print: print("leaping"), colour: GREEN },
    { label: "A better online store", href: "#convert", print: print("tag-hug"), colour: YELLOW },
    { label: "All of it, together", href: "#difference", print: print("magnet"), colour: BLUE },
  ],
};

export interface Discipline {
  id: string;
  name: string;
  title: string;
  text: string;
  tone?: Tone;
  piece: Piece;
  at: Place;
  phone: Place;
  /** Lined up on the right, towards its picture. */
  right?: boolean;
}
export const disciplines: { title: string; text: string; list: readonly Discipline[]; notes: readonly Note[] } = {
  title: "Disciplines that *understand each other.*",
  text: "From the first consumer question to the next sale.",
  list: [
    {
      id: "understand",
      name: "Understand",
      title: "Find the interesting bit.",
      text: "Customer calls and research, *turned into answers you can use*. By 4Lunches.",
      tone: "green",
      piece: { src: print("whispering"), alt: "A woman whispering behind her hand", ground: PINK, at: [1, 0, 5, 5], phone: [0, 0, 6, 6] },
      at: [6, 0, 7, 4],
      phone: [0, 6, 8, 4],
    },
    {
      id: "imagine",
      name: "Imagine",
      title: "Give people something to remember.",
      text: "Brand strategy, identity and the campaign idea. By our creative studio.",
      piece: { ...still("cases/van-heusen", "Underwear made of film, pegged on a line against a blue sky over flowers"), logo: logos.vanHeusen, at: [8, 5, 7, 5], phone: [0, 11, 8, 5] },
      at: [1, 6, 7, 4],
      phone: [0, 16, 8, 4],
      right: true,
    },
    {
      id: "make",
      name: "Make",
      title: "Make the good idea happen.",
      text: "Films, product pictures, social posts and catalogues. By our creative studio and Sloosh.",
      piece: {
        ...film("plays/fizzy-loop", "Kareena Kapoor Khan on a chaise longue in a palace, with attendants around"),
        src: `${IMG}/plays/fizzy.webp`,
        logo: logos.fizzyGoblet,
        at: [0, 11, 10, 5],
        phone: [0, 21, 8, 4],
        play: { src: `${IMG}/plays/fizzy.mp4`, title: "Fizzy Goblet", length: "1:32", spoken: "1 minute 32 seconds" },
      },
      at: [10, 11, 6, 4],
      phone: [0, 25, 8, 4],
    },
    {
      id: "grow",
      name: "Grow",
      title: "Make the numbers tell a better story.",
      text: "Ads made, run and tested, *with a report of what each one brought back*. By Crafeed.",
      tone: "orange",
      piece: { ...film("studios/crafeed", "A tablet on a desk plays a short film about which ads pay for themselves"), at: [8, 17, 8, 5], phone: [0, 30, 8, 5] },
      at: [1, 18, 7, 4],
      phone: [0, 35, 8, 4],
      right: true,
    },
    {
      id: "convert",
      name: "Convert",
      title: "Make it easy to buy.",
      text: "Online stores, product pages and checkouts that take people from curious to buying. By Katalog.",
      piece: { src: print("button"), alt: "A finger pressing a button", ground: GREEN, at: [2, 23, 5, 5], phone: [2, 40, 6, 6] },
      at: [7, 24, 7, 4],
      phone: [0, 46, 8, 4],
    },
  ],
  notes: [
    { name: "hmm", at: [13, 1.6, 2, 1.3], phone: [6.1, 1.2, 1.8, 1.2] },
  ],
};

interface Result {
  big: string;
  text: string;
  colour: string;
  at: Place;
  phone: Place;
  pieces: readonly Piece[];
  href: string;
  client: string;
}
const story = (slug: string) => `${home}/work/${slug}`;
/** What came of it for three clients. The button to a case study is on the picture with `read`. */
export const proof: { title: string; text: string; results: readonly Result[] } = {
  title: "Where our thinking *meets the world.*",
  text: "Real brands, and what happened.",
  results: [
    {
      client: "Derby",
      href: story("derby"),
      big: "+114%",
      text: "more sales from every rupee spent on ads",
      colour: BLUE,
      at: [6, 0, 4, 3],
      phone: [0, 8, 8, 3],
      pieces: [{ ...film("plays/derby-loop", "Two friends driving an open cream car past fields"), logo: logos.derby, read: true, at: [1, 0, 5, 7], phone: [0, 0, 6, 8] }],
    },
    {
      client: "SHEIN",
      href: story("shein"),
      big: "5,000+",
      text: "products get new pictures every month",
      colour: YELLOW,
      at: [8, 9, 4, 3],
      phone: [0, 17, 8, 3],
      pieces: [
        { ...still("cases/shein-red-mannequin", "A dark red hooded top on a mannequin"), at: [8, 4, 4, 5], phone: [0, 12, 3, 5] },
        { ...still("cases/shein-red", "A woman in the red top in a dim, old bar"), logo: { ...logos.shein, wide: 1.5 }, read: true, at: [12, 4, 4, 5], phone: [3, 12, 5, 5] },
      ],
    },
    {
      client: "Cosmix",
      href: story("cosmix"),
      big: "7×",
      text: "the Shopify sales it had before, within months",
      colour: GREEN,
      at: [7, 13, 4, 3],
      phone: [0, 27, 8, 3],
      pieces: [{ ...still("cases/cosmix-woman", "A smiling woman holding up a green pouch of Cosmix protein"), read: true, at: [2, 11, 5, 5], phone: [1, 21, 6, 6] }],
    },
  ],
};

export const difference = {
  title: "What makes the difference?",
  blocks: [
    { name: "Specialists", text: "They know their craft.", print: print("photographer"), colour: PINK, at: [1, 0, 8, 3], phone: [0, 0, 8, 4] },
    { name: "Technology", text: "It expands what they can do.", print: print("skate"), colour: YELLOW, at: [1, 3, 4, 5], phone: [0, 4, 4, 6] },
    { name: "The OS", text: "Designed to keep what’s useful for the next brief.", print: `${IMG}/cluster/brain.webp`, colour: "#2a4bff", href: os, at: [9, 0, 6, 8], phone: [0, 10, 8, 8] },
    { name: "An AI lab", text: "It never stops exploring.", print: print("horse"), colour: GREEN, at: [5, 3, 4, 5], phone: [4, 4, 4, 6] },
  ] as readonly { name: string; text: string; print: string; colour: string; href?: string; at: Place; phone: Place }[],
};

/** How it goes: an empty letter, the companies, and a next brief that isn't empty any more. */
export const beginning = {
  title: "Let’s find *the right combination.*",
  letter: { hello: "Dear ShopOS,", stamp: print("shopping"), colour: ORANGE, at: [1, 0, 6, 4], phone: [0, 0, 7, 5] },
  team: { list: companies, at: [6, 5, 6, 4], phone: [1, 10, 6, 4] },
  next: { title: "Your next brief", known: ["What people told us", "What worked", "What didn’t, and why"], at: [11, 8, 5, 5], phone: [2, 19, 6, 6] },
  steps: [
    { title: "Tell us what you need.", text: "A few lines are enough.", at: [1, 4, 5, 2], phone: [0, 5, 8, 3] },
    { title: "We bring the right people.", text: "We talk it through, then suggest who should do it.", at: [6, 9, 5, 2], phone: [0, 14, 8, 3] },
    { title: "Next time starts here.", text: "What we learn goes into the next brief.", at: [11, 13, 5, 2], phone: [0, 25, 8, 3] },
  ],
  link: { at: [1, 13, 8, 1], phone: [0, 29, 8, 1] },
  notes: [{ name: "for", at: [12, 0.6, 3.2, 2.1], stuck: true }],
} as const;
