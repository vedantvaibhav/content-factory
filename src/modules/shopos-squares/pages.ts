import { experiments, home, sides, still, work, type Card, type Note, type Onwards, type Piece, type Play, type Words } from "./content";
import type { Tone } from "./marked";

/** A number as large as its block, and what it counts. */
export interface Figure {
  big: string;
  text: string;
  colour: string;
}
/** One stretch of a page: its words, and under them whatever goes with them. All of it on whole squares (part.tsx). */
export interface Part {
  /** For links to it. */
  id?: string;
  title: string;
  text?: string;
  tone?: Tone;
  /** The title over its text in the middle; if not, the two stand side by side. */
  middle?: boolean;
  /** Pictures on squares of their own, `high` of them, and on a phone `tall`. */
  board?: { high: number; tall: number; pieces: readonly Piece[]; notes?: readonly Note[] };
  figures?: readonly Figure[];
  cards?: readonly Card[];
  /** One under the other: what it is, and what it means. */
  steps?: readonly { name: string; text: string }[];
  notes?: readonly Note[];
  links?: readonly Onwards[];
  /** The paper is torn right across over it. */
  torn?: boolean;
}
/** A page of its own. That of a `client` begins with its pictures, the others with their words. */
export interface Sheet {
  title: string;
  text: string;
  tone?: Tone;
  client?: string;
  board?: Part["board"];
  notes?: readonly Note[];
  links?: readonly Onwards[];
  parts: readonly Part[];
  next?: Onwards;
}
export type { Play, Words };

const ORANGE = "#ff5a00";
const PINK = "#ff86bb";
const BLUE = "#7cbcff";
const GREEN = "#3fc584";
const YELLOW = "#ffcf24";
export const COLOURS = { ORANGE, PINK, BLUE, GREEN, YELLOW };

/** About ShopOS: the content master's words; the photographs are the team's own. */
export const aboutPage: Sheet = {
  title: "We love marketing. *We can’t stop inventing things.*",
  text: "ShopOS is an AI lab dedicated to marketing. We bring together people who know brands and people who know how to make technology do useful things.",
  tone: "pink",
  board: {
    high: 7,
    tall: 10,
    pieces: [
      { ...still("about/team", "The whole ShopOS team in the office"), at: [1, 0, 9, 6], phone: [0, 0, 8, 5] },
      { ...still("about/lunch", "The team at lunch around the counter"), at: [11, 1, 4, 5], phone: [4, 5, 4, 5] },
    ],
  },
  notes: [{ name: "who", at: [5.2, 2.2, 3.2, 1.2] }],
  parts: [
    {
      title: "Why we exist.",
      text: "The basics haven’t moved: understand people, build brands, create demand and grow businesses. *What you can do with them is growing fast,* and we want to put that to work.",
      tone: "yellow",
      notes: [{ name: "circles", at: [5.7, 0.2, 2, 2] }],
    },
    {
      torn: true,
      title: "A slightly different kind of company.",
      text: "We acquire and accelerate independent marketing companies, and *they keep their name and their leaders.* We build the AI, and the OS that helps what we learn add up.",
      tone: "green",
      steps: [
        { name: "Acquire", text: "Good companies, run by people who already see what AI could do for them." },
        { name: "Accelerate", text: "They keep their name, their people and their ambition. We bring the lab." },
        { name: "Scale", text: "A better way of working gets shared. What a brand tells us is used only where the brand has agreed." },
      ],
      links: [{ label: "See all the companies", href: `${home}#companies` }],
    },
    {
      title: "Curiosity, with a job to do.",
      text: "We work with the best models there are, and build our own parts where that helps. *The point is to make marketing more capable.*",
      tone: "blue",
      steps: [
        { name: "Try", text: "Test models, tools and methods on real marketing problems." },
        { name: "Build", text: "Make it ourselves when something useful is missing." },
        { name: "Learn", text: "Put it to work, see what happened, and make the next version better." },
      ],
      links: [experiments.link],
    },
    {
      torn: true,
      middle: true,
      title: "Serious about the work. Curious about everything else.",
      text: "We like experiments that teach us something, and people who ask better questions. *We’re not interested in making marketing sound more complicated than it is.*",
      tone: "orange",
      notes: [{ name: "laugh", at: [13.2, 1.3, 2.7, 2.61], stuck: true }],
    },
    {
      title: "Meet the people.",
      text: "Some understand brands, some make extraordinary things and some make technology do useful things. Sometimes they’re the same people.",
      board: {
        high: 6,
        tall: 7,
        pieces: [
          { ...still("about/selfie", "Some of the team squeezed into one photograph"), at: [8, 0, 4, 5], phone: [0, 0, 5, 6] },
        ],
      },
      links: [
        { label: "Join ShopOS", href: `${sides[1].href}#build-with-us` },
      ],
    },
  ],
};

/** Where an address leads nowhere. */
export const missingPage: Sheet = {
  title: "We lost *this page.*",
  text: "It may have moved, or it was never here. Everything else is where it should be.",
  tone: "pink",
  board: {
    high: 6,
    tall: 8,
    pieces: [{ src: "/images/shopos-squares/tiles/surprised.webp", alt: "A very surprised face", ground: "#ffcf24", at: [5, 0, 6, 6], phone: [0, 0, 8, 8] }],
  },
  links: [{ label: "Go to the first page", href: home }, work.all],
  parts: [],
};
