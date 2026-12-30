/**
 * The page for agencies, and under it the one for founders who might build their company with us: the content master's
 * words (sections 10 and 11, and 08 of its home page), shortened. The first headline and its text are in content.ts.
 */
import { companies, contact, IMG, still, film, type Note, type Onwards, type Picture, type Place } from "./content";
import type { Tone } from "./marked";
import { COLOURS } from "./pages";

/** Where it lies on its board: on a wide page, and on a phone. */
interface Spot {
  at: Place;
  phone?: Place;
}
/** Drawn for this page in tools/agencies. */
export interface Drawing extends Partial<Spot> {
  name: string;
}

const print = (name: string, alt: string, ground: string): Picture => ({ src: `${IMG}/tiles/${name}.webp`, alt, ground });
const write: Onwards = { label: "Work with us on a brief", href: `${contact.href}?about=agency` };
const founders = "build-with-us";

/** The agency, with the lab behind it, and the specialists that can be tied to it. */
export const behind = {
  links: [write, { label: "Join ShopOS", href: `#${founders}` }] as readonly Onwards[],
  agency: { title: "Your agency", text: "Your clients, your ideas and your people.", picture: print("frame", "Two hands framing a shot", COLOURS.YELLOW) },
  lab: "The AI lab behind it.",
  specialists: (
    [
      ["creative-studio", "Campaigns, films and design", [0, 0, 3, 2], [0, 9, 4, 3]],
      ["crafeed", "Ads, made and run for you", [13, 1, 3, 2], [4, 10, 4, 3]],
      ["katalog", "Stores and product pages", [13, 8, 3, 2], [0, 13, 4, 3]],
      ["voice-agents", "Calls that listen to customers", [6, 11, 4, 2], [4, 14, 4, 3]],
      ["sloosh", "The best image and video models", [0, 7, 3, 2], [0, 17, 4, 3]],
    ] as const
  ).map(([id, text, at, phone]) => ({ company: companies.find((one) => one.id === id)!, text, at, phone })),
  ties: [
    { name: "tie-1", at: [1, 2, 3, 2] },
    { name: "tie-2", at: [12, 3, 3, 2] },
    { name: "tie-3", at: [12, 6, 3, 2] },
    { name: "tie-4", at: [7, 9, 2, 2], phone: [5, 8, 2, 2] },
    { name: "tie-5", at: [1, 5, 3, 2] },
    { name: "tie-up", phone: [1, 8, 2, 1] },
    { name: "tie-up", phone: [1, 12, 2, 1] },
    { name: "tie-up", phone: [5, 13, 2, 1] },
    { name: "tie-up", phone: [1, 16, 2, 1] },
  ] as readonly Drawing[],
};

/** Four things to do together, each shown its own way. */
export const together = {
  title: "Let’s make something interesting.",
  text: "We shape the collaboration around the problem, *not a ready-made package.*",
  tone: "pink" as Tone,
  formats: {
    title: "Pitch something bigger.",
    text: "Films, 3D, calls to customers, a store: things you may not make in-house.",
    film: film("companies/armchair", "Someone in a red armchair flying through one world after another"),
  },
  brief: {
    title: "Share a client’s brief.",
    text: "Bring in a specialist for the part you need.",
    /** An example. A company's id: that part is theirs. */
    sheet: { title: "The brief", you: "You", rows: [["The client"], ["The idea"], ["The film", "creative-studio"], ["The ads", "crafeed"], ["The store", "katalog"]] as readonly (readonly [string, string?])[] },
  },
  workflow: { title: "Make one job faster.", text: "Pick one slow job. We’ll look at it together." },
  connect: { title: "Keep what you learn.", text: "So the next brief starts with what the last one taught you." },
  /** In pencil: one picture that becomes five, and thinking and doing. */
  notes: [
    { name: "five", at: [1, 7, 5, 4], phone: [0, 17, 5, 4] },
    { name: "loop", at: [9, 10, 5, 2.64], phone: [0, 24, 6, 3.17] },
  ] as readonly Note[],
};

/** What stays theirs and what comes from us: a sheet torn in two. */
export const identity = {
  title: "Your agency. Your identity.",
  text: "This isn’t an acquisition. *You still own your agency*, and we add what’s missing.",
  tone: "green" as Tone,
  yours: { title: "Stays yours", list: ["Your name", "Your clients", "Your people"] },
  ours: { title: "Comes from us", list: ["Our technology", "Our specialists", "New ways to work"] },
};

export const enquiry = {
  title: "What would you like to explore?",
  text: "Tell us a little about your agency. *We’ll write back.*",
  tone: "blue" as Tone,
  photo: still("about/selfie", "Some of the team squeezed into one photograph"),
  link: write,
};

const talk: Onwards = { label: "Start a founder conversation", href: `${contact.href}?about=founder` };
/** For founders. */
export const build = {
  id: founders,
  title: "Built a good business? *Let’s make it bigger.*",
  tone: "orange" as Tone,
  text: "We acquire marketing companies. Yours keeps its name, its leaders and the responsibility for its own results. The lab comes with it.",
  link: talk,
  /** The same fish, in a larger tank each time. */
  fish: { src: `${IMG}/tiles/goldfish.webp`, alt: "The same goldfish on coloured squares, each square bigger than the last" },
  tanks: [
    { ground: COLOURS.ORANGE, at: [1, 4, 1, 1], phone: [0, 4, 1, 1] },
    { ground: COLOURS.BLUE, at: [3, 3, 2, 2], phone: [1, 3, 2, 2] },
    { ground: COLOURS.PINK, at: [6, 2, 3, 3] },
    { ground: COLOURS.GREEN, at: [10, 0, 5, 5], phone: [3, 0, 5, 5] },
  ] as readonly (Spot & { ground: string })[],
  keep: {
    title: "We share the lab. *You run your company.*",
    text: "Our companies keep their leaders, their identity and the responsibility for their own results. The lab expands what they can do.",
    tone: "pink" as Tone,
  },
  lab: { ...print("brain", "", COLOURS.BLUE), src: `${IMG}/cluster/brain.webp`, alt: "The lab they share: a brain printed in dots", at: [6, 0, 4, 3] as Place, phone: [2, 6, 4, 3] as Place },
  wires: [
    { name: "wires", at: [0, 1, 16, 6] },
    { name: "wires-up", phone: [0, 5, 8, 2] },
    { name: "wires-down", phone: [0, 9, 8, 3] },
  ] as readonly Drawing[],
  /** Each has a building of its own, and `sign` where on it the sign is; the last is not there yet. */
  street: (
    [
      { id: "creative-studio", at: [0, 4, 3, 5], phone: [0, 0, 3, 5], sign: [0.45, 2.3, 2.1, 0.75] },
      { id: "katalog", at: [3, 4, 2, 5], phone: [3, 0, 2, 5], sign: [0.3, 1.5, 1.4, 0.75] },
      { id: "crafeed", at: [5, 4, 3, 5], phone: [5, 0, 3, 5], sign: [0.4, 1.98, 2.2, 0.75] },
      { id: "sloosh", at: [8, 4, 2, 5], phone: [3, 10, 2, 5], sign: [0.32, 2.55, 1.36, 0.75] },
      { id: "voice-agents", at: [10, 4, 3, 5], phone: [0, 10, 3, 5], sign: [0.4, 2.35, 2.2, 0.8] },
      { id: undefined, at: [13, 4, 3, 5], phone: [5, 10, 3, 5], sign: [0.4, 2.35, 2.2, 0.8] },
    ] as const
  ).map((one, i) => ({ ...one, drawn: `shop-${i + 1}`, company: companies.find(({ id }) => id === one.id) })),
  next: "Yours?",
  /** What it adds up to. */
  sum: {
    title: "Let’s explore what that could become.",
    you: "You bring",
    we: "We bring",
    parts: [
      { name: "The business", picture: print("bag", "A shopping bag", COLOURS.ORANGE) },
      { name: "The people", picture: print("clapping", "Clapping hands", COLOURS.BLUE) },
      { name: "The relationships", picture: print("phone-flowers", "A hand reaching out of a phone with flowers", COLOURS.PINK) },
      { name: "The ambition", picture: print("leaping", "A figure leaping", COLOURS.GREEN) },
    ],
    lab: "An AI lab dedicated to marketing",
  },
};
