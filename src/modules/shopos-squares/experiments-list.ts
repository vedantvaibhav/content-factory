/**
 * Everything the page with the experiments says and shows. The opening, the lives of an idea and the open questions are
 * worded after the content master (06). The brands are Content Factory's own and made up (/v2), and the page says so;
 * the mannequin is Katalog's. The cut-outs come from those same pictures.
 */
import { contact, IMG, type Note, type Piece, type Place } from "./content";
import type { Tone } from "./marked";
import { COLOURS } from "./pages";

/** What an experiment asks. `high`: how many squares its text takes, wide and narrow. */
export interface Ask {
  title: string;
  text?: string;
  tone?: Tone;
  at: Place;
  phone: Place;
  high: readonly [number, number];
  middle?: boolean;
}

export const opening = {
  title: "Things we’re *playing with.*",
  text: "Welcome to Content Factory, a place for questions that are too interesting to leave alone. The brands in our experiments are made up. Katalog is real, and it’s one of our companies.",
};

export const dots = {
  /** With the name of what is printed. */
  ask: (name: string): Ask => ({
    title: `When is a ${name} not a ${name}?`,
    text: "Take the dots away, one row at a time. Could you do this to your logo?",
    at: [10, 0, 6, 0],
    phone: [0, 9, 8, 0],
    high: [2, 2],
  }),
  prints: [
    { name: "tiger", ground: COLOURS.ORANGE },
    { name: "banana", ground: "#2a4bff" },
    { name: "goldfish", ground: COLOURS.PINK },
    { name: "camera", ground: COLOURS.GREEN },
  ],
  ends: ["Plenty", "Hardly any"],
  label: "How few dots",
  /** What it says beside the count, the fewer there are. */
  says: (name: string, across: number) => (across > 24 ? `Still a ${name}.` : across > 13 ? `Still a ${name}?` : "Could be anything."),
  notes: [{ name: "hmm", at: [13.4, 7.9, 2.4, 1.6] }] satisfies readonly Note[],
} as const;

export const films: { ask: Ask; pieces: readonly Piece[]; names: readonly { name: string; what: string; at: Place; phone: Place }[] } = {
  ask: {
    title: "Can a brand that doesn’t exist *make you hungry?*",
    text: "There is nothing to buy here. There are only the pictures.",
    tone: "yellow",
    at: [3, 0, 10, 0],
    phone: [0, 0, 8, 0],
    high: [1, 2],
    middle: true,
  },
  pieces: [
    { src: "/v2/zubbo-pour.jpg", film: "/v2/zubbo-pour.mp4", alt: "Hot sauce poured over fried dumplings", at: [0, 1, 4, 7], phone: [0, 0, 4, 7] },
    { src: "/v2/ovvie-fall.jpg", film: "/v2/ovvie-fall.mp4", alt: "A bottle of serum sinking through pink water", at: [5, 0, 7, 4], phone: [0, 9, 8, 5] },
    { src: "/v2/norrow-walk.jpg", film: "/v2/norrow-walk.mp4", alt: "Someone in a yellow raincoat walking through a wet street at dusk", at: [13, 2, 3, 5], phone: [5, 1, 3, 5] },
    { src: "/v2/blipo-ugc.jpg", alt: "A purple speaker hanging from a pink bicycle by the sea", at: [5, 6, 3, 5], phone: [0, 16, 3, 5] },
    { src: "/v2/zubbo-fries.jpg", alt: "A cone of fries under hot sauce", at: [9, 6, 3, 5], phone: [4, 15, 4, 6] },
  ],
  names: [
    { name: "Zubbo", what: "a hot sauce", at: [0, 8, 4, 1], phone: [0, 7, 4, 1] },
    { name: "Ovvie", what: "a serum", at: [5, 4, 7, 1], phone: [0, 14, 8, 1] },
    { name: "Norrow", what: "a raincoat", at: [13, 7, 3, 1], phone: [5, 6, 3, 1] },
    { name: "Blipo", what: "a speaker", at: [5, 11, 3, 1], phone: [0, 21, 4, 1] },
    { name: "Zubbo", what: "again. Sorry.", at: [9, 11, 4, 1], phone: [4, 21, 4, 1] },
  ],
};

export const lives = {
  ask: {
    title: "One idea.\n*How many lives?*",
    text: "The idea: turn the big light off. Every place says it its own way.",
    tone: "orange",
    at: [0, 1, 6, 0],
    phone: [0, 0, 8, 0],
    high: [2, 2],
  } satisfies Ask,
  /** Where each stands on the squares of its stage, wide and narrow. */
  places: [
    { id: "poster", name: "Poster", at: [8, 1, 6, 8], phone: [1, 0, 6, 8] },
    { id: "phone", name: "Phone", at: [9, 1, 4, 8], phone: [2, 0, 4, 8] },
    { id: "shelf", name: "Shelf", at: [7, 2, 9, 6], phone: [0, 1, 8, 6] },
    { id: "stop", name: "Bus stop", at: [8, 0, 6, 8], phone: [1, 0, 6, 7] },
    { id: "switch", name: "Switch", at: [8, 2, 6, 6], phone: [1, 1, 6, 6] },
  ],
  poster: { src: "/v2/hushel-ad.jpg", alt: "A poster: an orange lamp on a chair in the dark, and “Turn the big light off.”" },
  phone: { src: "/v2/hushel-cat.jpg", film: "/v2/hushel-cat.mp4", alt: "A cat asleep by the light of an orange lamp", says: "The cat already did." },
  shelf: { src: "/v2/hushel-post.jpg", alt: "Five small lamps in a row", says: "Looks best when the ceiling doesn’t." },
  stop: { src: `${IMG}/experiments/lamp.webp`, alt: "An orange lamp", says: ["Sorry about this big light.", "Yours has a switch."] },
  switch: { off: "Not this one.", on: "We did ask.", label: "The big light" },
} as const;

export const volume = {
  ask: {
    title: "How loud should an ad be?",
    text: "The same small speaker, five times. Stop where you would still buy it.",
    at: [2, 0, 12, 0],
    phone: [0, 0, 8, 0],
    high: [1, 2],
    middle: true,
  } satisfies Ask,
  ends: ["Whisper", "Shout"],
  label: "How loud the ad is",
  levels: [
    { says: "psst. nice speaker.", face: "whispering", ground: COLOURS.BLUE },
    { says: "A small speaker. It’s rather good.", face: "thinking", ground: COLOURS.GREEN },
    { says: "Small speaker.\nBig Saturday.", face: "laughing", ground: COLOURS.YELLOW },
    { says: "How is it this loud?", face: "surprised", ground: COLOURS.PINK },
    { says: "Loudest speaker EVER!!!", face: "shouting", ground: COLOURS.ORANGE },
  ],
  bursts: ["Wow!", "New!", "Now!"],
} as const;

export const words = {
  ask: {
    title: "How few words does it *need?*",
    text: "Tap a word to cut it, and watch what’s left get bigger.",
    tone: "pink",
    at: [0, 0, 9, 0],
    phone: [0, 0, 8, 0],
    high: [1, 2],
  } satisfies Ask,
  line: "When the sky opens up, let our really very waterproof jacket take it, because it can rain all day.",
  /** Which of them we would keep. */
  ours: [5, 14, 16],
  /** Up to how many words it says that. */
  says: [
    [0, "Brave."],
    [3, "Stop. That’s an ad."],
    [7, "Now somebody might read it."],
    [13, "Keep going."],
    [99, "Nobody has time for this."],
  ],
  back: "Put them back",
  show: "Show me yours",
  picture: { src: `${IMG}/experiments/raincoat.webp`, alt: "A yellow raincoat standing in the rain" },
  notes: [{ name: "shorter", at: [6.8, 6.1, 2.6, 2.5], stuck: true }] satisfies readonly Note[],
} as const;

export const dresser = {
  ask: {
    title: "Can one mannequin *wear it all?*",
    text: "Katalog’s stands still while its clothes change. Mix them yourself.",
    tone: "green",
    at: [0, 1, 7, 0],
    phone: [0, 0, 8, 0],
    high: [2, 2],
  } satisfies Ask,
  outfits: [
    { id: "blue", top: "a blue work jacket", legs: "black trousers" },
    { id: "bomber", top: "a black bomber", legs: "jeans" },
    { id: "suit", top: "a navy blazer", legs: "navy trousers" },
  ],
  jacket: "Another jacket",
  trousers: "Other trousers",
  /** The one that needs nobody. */
  empty: { src: `${IMG}/plays/jacket.webp`, film: `${IMG}/plays/jacket.mp4`, alt: "A cream puffer jacket with an orange lining, turning with nobody in it", at: [1, 6, 4, 4], phone: [0, 15, 8, 6] } satisfies Piece,
  emptyText: { text: "This one gave up on the mannequin.", at: [1, 10, 5, 1], phone: [0, 21, 8, 1] },
  notes: [{ name: "best", at: [10.1, 0.3, 1.9, 1.05], phone: [5, 0.3, 1.9, 1.05], over: true }] satisfies readonly Note[],
} as const;

export const open = {
  title: "Still just a question.",
  text: "We haven’t tried this one yet. Would you watch it?",
  asks: [
    { text: "Can a brand’s year become something people actually want to watch?", print: "tv", alt: "An old television", ground: COLOURS.BLUE },
  ],
} as const;

export const tell = {
  title: "Have a strange idea? *Tell us.*",
  link: { label: "Tell us your idea", href: `${contact.href}?about=other` },
  print: { src: `${IMG}/tiles/button.webp`, alt: "A finger on a button", ground: COLOURS.YELLOW },
} as const;
