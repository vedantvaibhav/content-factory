/**
 * Everything /shopos-squares says and shows. The hero and the companies and what we offer agencies are worded as in the
 * team's content master (V4). The rest starts from the brand book (V3) and /shopos-ai-labs;
 * every result comes from a published case study (this repo's Crafeed pages, or shopos.ai/casestudy). The pictures and
 * films are ones we already had (tools/things), and the brain is made in tools/brain. *Between asterisks* is highlighted.
 */
import type { Tone } from "./marked";

export const IMG = "/images/shopos-squares";

export interface Picture {
  src: string;
  film?: string;
  /** How much faster than it was made the film plays. */
  pace?: number;
  alt: string;
  /** Which part to keep when the picture is cropped (object-position). */
  focus?: string;
  /** The colour behind what is cut out: it stands there whole. */
  ground?: string;
}

/** A whole film, with its sound, that opens over the page. */
export interface Play {
  src: string;
  title: string;
  /** As it is written, and as it is read out. */
  length: string;
  spoken: string;
  tall?: boolean;
}

/** Where something lies on the sheet, in squares: from the left, from the top, how wide, how high. */
export type Place = readonly [number, number, number, number];

/** A client's logo in white, on its picture: how wide in squares, and in which corner. Without `corner` in the first. */
export interface Logo {
  name: string;
  src: string;
  width: number;
  height: number;
  wide: number;
  corner?: "right" | "foot";
  /** Black, on a pale picture. */
  ink?: boolean;
}

/** A picture, or a silent film, on whole squares of the page; `phone` where it lies on a narrow one. */
export interface Piece extends Picture {
  at: Place;
  /** Without it, it is left out on a narrow page. */
  phone?: Place;
  /** The film that opens on a click. */
  play?: Play;
  /** With the button to the case study on it. */
  read?: boolean;
  logo?: Logo;
  /** Held up by strips of masking tape. */
  taped?: boolean;
}

/** Words on whole squares of the page, as many of them high as three or four lines take (.about). */
export interface Words {
  at: Place;
  phone: Place;
  tags?: readonly string[];
  /** Over the text, in one or two lines; it says how many squares high the words are (`at`). */
  title?: string;
  text: string;
  /** What the picked-out part of it is in. */
  tone?: Tone;
  /** Lined up on the right, towards its picture. */
  right?: boolean;
}

export interface Project {
  id: string;
  title: string;
  pieces: readonly Piece[];
  words: readonly Words[];
  /** Its case study, which its pictures lead to as well. */
  href?: string;
}

/** A pencil note, or one on masking tape, on the wall (tools/wall); without `phone` there is no room for it on a narrow page. */
export interface Note {
  name: string;
  at: Place;
  /** Where it is in a window about as wide as the sheet. */
  mid?: Place;
  phone?: Place;
  /** On tape: also over what is there. */
  stuck?: boolean;
  /** In pencil, on a picture. */
  over?: boolean;
}

/** In empty squares. */
export const notes: Record<"hero" | "work" | "films" | "experiments", readonly Note[]> = {
  // On the folders' own squares, in what those leave free
  hero: [
    { name: "ninth", at: [13.4, 7.2, 2.6, 2.6], stuck: true },
    { name: "for", at: [8.9, 10.1, 3, 1.98], stuck: true },
    { name: "finals", at: [0, 17.6, 2.8, 2.1] },
    { name: "loop", at: [12.2, 16.2, 3.6, 1.9] },
  ],
  work: [
    { name: "five", at: [0.1, 14.3, 4, 3.2] },
    { name: "seven", at: [9.6, 21.4, 4.3, 4.3] },
  ],
  films: [
    { name: "real", at: [9.8, 2.9, 6, 2] },
    { name: "shorter", at: [7.4, 9.2, 3, 2.9], phone: [5.2, 12.3, 2.7, 2.61], stuck: true },
    { name: "cold", at: [12.2, 9.3, 3.2, 4], phone: [4.9, 7.8, 2.8, 3.5] },
  ],
  // On black, in white
  experiments: [
    { name: "hi", at: [2.45, 0.3, 1.5, 1.5], phone: [2.45, 0.3, 1.5, 1.5], over: true },
    { name: "laugh", at: [0.4, 6, 2.9, 2.8], stuck: true },
    { name: "smiled-white", at: [12.9, 2.75, 3, 1.5] },
    { name: "loud-white", at: [9.9, 5.3, 2, 2] },
    { name: "tape", at: [12.4, 7.35, 3.2, 1.1], phone: [0.4, 6.4, 3.2, 1.1], stuck: true },
  ],
};

export const still = (name: string, alt: string, focus?: string): Picture => ({ src: `${IMG}/${name}.webp`, alt, focus });
export const film = (name: string, alt: string, focus?: string, pace?: number): Picture => ({ ...still(name, alt), film: `${IMG}/${name}.mp4`, focus, pace });

const logo = (file: string, name: string, width: number, height: number, wide: number, corner?: Logo["corner"]): Logo => ({ name, src: `${IMG}/brands/${file}`, width, height, wide, corner });
/** All of them the clients' own (tools/wall/logos.py). */
export const logos = {
  vanHeusen: logo("van-heusen.webp", "Van Heusen Innerwear", 515, 96, 3.1),
  shein: logo("shein.webp", "SHEIN", 424, 89, 2.1),
  /** Dark, but for its red star: its pictures are pale at the top. */
  celio: logo("celio-dark.webp", "Celio", 444, 96, 2.1),
  derby: logo("derby.webp", "Derby", 312, 116, 1.9),
  cosmix: logo("cosmix.webp", "Cosmix", 480, 105, 1.45, "right"),
  fizzyGoblet: logo("fizzy-goblet.webp", "Fizzy Goblet", 720, 126, 2.8),
  cocaCola: logo("coca-cola.svg", "Coca-Cola", 615, 193, 2.3),
  peterEngland: logo("peter-england.webp", "ARQ by Peter England", 720, 459, 1.8, "foot"),
} as const;

/** Where a button leads. */
export interface Onwards {
  label: string;
  href: string;
}
/** A picture with a few words under it (deal.tsx): a photograph, or a print on a colour. */
export interface Card {
  title: string;
  text: string;
  picture: Picture;
}

export const meta = { title: "ShopOS · Marketing companies with one AI lab behind them" };

/** The burst the page opens with, its colours before the black, and the name on the paper that opens out of it. */
export const opening = {
  logo: { src: `${IMG}/logos/shopos.svg`, width: 1093, height: 261, alt: "ShopOS" },
  /** What it is, in two lines, each word on a paper of its own: the paper's colour, and how it lies. */
  lab: [
    [
      { word: "An", paper: "#ece8df", turn: -2 },
      { word: "AI", paper: "#ff5a00", turn: 1.5 },
      { word: "lab", paper: "#2a4bff", turn: -1.5, light: true },
    ],
    [
      { word: "dedicated", paper: "#ff86bb", turn: 1 },
      { word: "to", paper: "#ece8df", turn: -2.5 },
      { word: "marketing", paper: "#0fae62", turn: 1 },
    ],
  ] as readonly (readonly { word: string; paper: string; turn: number; light?: boolean }[])[],
  /** It walks, but only its board shows until the page is scrolled (tools/name/billboard.py). */
  billboard: { src: `${IMG}/wall/billboard.webp`, width: 1000, height: 1202, alt: "A billboard that says: We roll up creativity." },
  text: "We make campaigns, content, ads and online stores for brands. *Specialist companies, with one AI lab behind them.*",
  links: [
    { label: "See our work", href: "/shopos-squares/work" },
    { label: "I’m a brand", href: "/shopos-squares/work-with-us/brands" },
  ],
  arrive: ["#ff5a00", "#ff86bb", "#2a4bff", "#ffffff", "#0fae62"],
} as const;

const [ORANGE, PINK, BLUE, WHITE, GREEN] = opening.arrive;
const print = (name: string) => `${IMG}/tiles/${name}.webp`;
const deck = (names: string) => names.split(" ").map(print);

/**
 * The pictures that come and go on the page's squares (tiles.tsx), made in tools/tiles: people, hands, people crossed
 * with things, things, and a few with no reason at all, shuffled. They are black and white, and lie on the opening's colours.
 */
export const prints = {
  opening: {
    prints: deck(
      "shouting tv snap leaping bag tiger mouth megaphone laughing parcel-legs disco running camera-eye palm trolley crow surprised mic tag-hug banana finger headphones magnet flower-head skate clapping target horse whispering phone bulb-head goldfish photographer lipstick dice eye thinking record",
    ),
    grounds: [ORANGE, BLUE, PINK, GREEN, WHITE],
  },
};

/** The landing page, and the letter to us: a page of its own (contact.tsx, with its words in contact-content.ts). */
export const home = "/shopos-squares";
/** A page made on its own, outside of this app (tools/os): a plain link goes there. */
export const os = `${home}/os`;
export const contact = {
  title: "Get in touch",
  /** With ?about= and one of the stamps' names that one is picked. */
  href: `${home}/contact`,
  mail: "hi@shopos.ai",
  stamps: [
    { id: "brand", label: "I’m a brand", print: print("shopping"), ground: ORANGE },
    { id: "agency", label: "I run an agency", print: print("megaphone"), ground: PINK },
    { id: "founder", label: "I might join ShopOS", print: print("goldfish"), ground: BLUE },
    { id: "other", label: "Something else", print: print("dice"), ground: GREEN },
  ],
} as const;
export type Topic = (typeof contact.stamps)[number]["id"];

/** What the letters of the headline turn into (letters.tsx), in this order. */
export const things = "voice bag films store swatches posts box interviews sales pin feedback catalogs stamp ads positioning rules decisions type"
  .split(" ")
  .map((name) => `${IMG}/things/${name}.webp`);

export const hero = {
  /** One line; on a phone each part has one of its own. */
  lines: [["The business", "of marketing.", "Accelerated."]],
  text: "Bring us one job, or all of it. *Our companies cover creative, content, performance and commerce*, and they share one AI lab.",
} as const;

/** Beside the last folder: what the lab and the studios do for each other. */
export const effect = {
  title: "The acceleration effect.",
  text: "The lab makes the companies better. *The companies make the lab smarter.*",
};
/** Between the first two folders: what all of it adds up to. */
export const fresh = {
  title: "A new generation of marketing companies.",
};

/** The roll-up in one line, by hand (tools/wall), down the middle between the folders: how wide each piece of it is, in squares. */
export const rollUp = {
  says: "We acquire great companies, accelerate and scale.",
  lines: [
    { name: "roll1", wide: 3.4 },
    { name: "roll2", wide: 4.4 },
    { name: "roll3", wide: 3.4 },
    { name: "roll4", wide: 3.4 },
  ],
};

/** A studio's folder, and the three things that come together beside it (folders.tsx): a film, a note and a picture. */
export interface Studio {
  id: string;
  /** Its page (company-pages.ts). */
  slug: string;
  title: string;
  /** Its logo, or only its mark, with the name written beside it. None: the name alone. */
  logo?: string;
  mark?: string;
  /** The small line over what it does. */
  kind: string;
  /** Exactly what it does, in one sentence. */
  does: string;
  /** On the paper in the folder's notch. */
  tab: string;
  /** The bright sheet that looks out of the folder, and the note. */
  colour: string;
  film: Picture;
  /** What you get from it. */
  note: string;
  services: string;
  picture: Picture;
}

/** One for each kind of work. Voice agents are something we can do, not a company of ours, and are named as that. */
export const companies: readonly Studio[] = [
  {
    id: "creative-studio",
    slug: "creative-studio",
    // Its own name and logo are still to come.
    title: "Creative studio",
    kind: "Creative",
    does: "Finds the idea, then makes the campaign, the films and the design.",
    tab: "Campaigns",
    colour: "#ff5a00",
    film: film("studios/creative-studio", "A red paper flamingo walking through a crowd of camera-headed men in grey coats", "57% 50%"),
    note: "One idea people remember, wherever they see it.",
    services: "Brand strategy, films, social content",
    picture: still("folders/idea", "A light bulb hatching out of an egg"),
  },
  {
    id: "crafeed",
    slug: "crafeed",
    title: "Crafeed",
    logo: `${IMG}/logos/crafeed.webp`,
    kind: "Performance marketing",
    does: "Makes your ads, runs them, and moves money to the ones that sell.",
    tab: "Paid media",
    colour: "#4da3ff",
    film: film("studios/crafeed", "A tablet on a desk plays a short film about which ads pay for themselves"),
    note: "You see what every ad costs, and what it brings back.",
    services: "Media buying, creative testing, reporting",
    picture: still("folders/grow", "Three pots in a row: the one being watered has a huge sunflower in it"),
  },
  {
    id: "katalog",
    slug: "katalog",
    title: "Katalog",
    mark: `${IMG}/logos/katalog.webp`,
    kind: "Commerce & conversion",
    does: "Builds your store and product pages, and makes them easier to buy from.",
    tab: "Online stores",
    colour: "#0fae62",
    film: film("studios/katalog", "Six products turning on a pale ground: a bag, a watch, headphones, perfume, a lipstick and a serum"),
    note: "Better pictures, better pages, an easier checkout.",
    services: "Websites, catalogues, conversion",
    picture: still("folders/store", "A paper shopping bag that is also a tiny shop, with an awning and an open door", "42% 60%"),
  },
  {
    id: "voice-agents",
    slug: "4lunches",
    title: "4Lunches",
    logo: `${IMG}/logos/4lunches.webp`,
    kind: "Consumer intelligence",
    does: "AI voices that call your customers, listen, and tell you what they said.",
    tab: "Customer calls",
    colour: "#ff86bb",
    film: film("studios/4lunches", "Hands arranging strips of paper into a sound wave on blue", undefined, 1.7),
    note: "Real conversations, turned into answers you can use.",
    services: "Customer calls, consumer research",
    picture: still("folders/talk", "A lunchbox with a telephone in the sandwich", "50% 70%"),
  },
  {
    id: "sloosh",
    slug: "sloosh",
    title: "Sloosh",
    logo: `${IMG}/logos/sloosh.webp`,
    kind: "Creative generation",
    does: "The best image and video models in one place, so each job gets the right one.",
    tab: "AI models",
    colour: "#ffcf24",
    film: film("studios/sloosh-reel", "Four films in a row: a paper whale, a tangerine rolling through Lisbon, a brass band in a rice field and a small car among sunflowers"),
    note: "One place for everything you make with AI.",
    services: "Films, ads, product shots, catalogues",
    picture: still("folders/tap", "A kitchen tap pouring paint in every colour into one glass", "55% 60%"),
  },
];

/** Real campaigns: a few silent seconds of each film, and the whole of it on a click. */
const campaign = (name: string, alt: string, at: Place, phone: Place, play: Omit<Play, "src">): Piece => ({
  src: `${IMG}/plays/${name}.webp`,
  film: `${IMG}/plays/${name}-loop.mp4`,
  alt,
  at,
  phone,
  play: { src: `${IMG}/plays/${name}.mp4`, ...play },
});

const story = (name: string) => `${home}/work/${name}`;

/** What each case study says first, wherever it is shown. What is picked out in a title stays on one line. */
export const told = {
  "van-heusen": {
    title: "Every shop got ads *in\u00a0its\u00a0own\u00a0name.*",
    text: "We filmed for three days, one for each festival. AI then made a personal set for each of 10,000 shops.",
  },
  shein: {
    title: "New pictures for SHEIN, *without\u00a0a\u00a0new\u00a0shoot.*",
    text: "It starts with one plain photo of each product. We turn that into five new pictures, for more than 5,000 products a month.",
  },
  derby: {
    title: "Ads that cost less to make *and\u00a0sell\u00a0more.*",
    text: "Making Derby’s pictures and films now costs 40% less. Each rupee spent on ads brings in more than twice the sales it did before.",
  },
  cosmix: {
    title: "Cosmix’s Shopify sales *grew\u00a07×.*",
    text: "Crafeed, one of our companies, changed who saw the ads first, and what those ads said.",
  },
  celio: {
    title: "One team makes *Celio\u00a0look\u00a0like\u00a0Celio.*",
    text: "The shop, Amazon, Instagram, the films and the Diwali greetings now look like one brand.",
  },
} as const;

/** A few of the case studies that are live on shopos.ai/casestudy, with the numbers from there; each has a page of its own here (cases.ts), and the rest are on the page with all of the work. */
export const work = {
  intro: "Interesting is good. *Effective is better.*",
  text: "Some of the brands we’ve helped.",
  read: "Read the case study",
  all: { label: "See all our work", href: `${home}/work` } as Onwards,
  projects: [
    {
      id: "van-heusen",
      title: "Van Heusen",
      href: story("van-heusen"),
      pieces: [
        campaign("pujo", "A family at Durga Puja, among lights and flowers", [1, 1, 4, 7], [0, 10, 5, 9], {
          title: "Van Heusen, Durga Puja",
          length: "1:14",
          spoken: "1 minute 14 seconds",
          tall: true,
        }),
        {
          ...still("cases/van-heusen", "Underwear made of film, pegged on a line against a blue sky over flowers"),
          at: [6, 2, 9, 5],
          phone: [0, 1, 8, 5],
          read: true,
          logo: logos.vanHeusen,
        },
      ],
      words: [{ at: [6, 7, 7, 3], phone: [0, 6, 8, 4], ...told["van-heusen"], tone: "pink" }],
    },
    {
      id: "shein",
      title: "SHEIN",
      href: story("shein"),
      pieces: [{ ...still("cases/shein", "A SHEIN campaign: a woman in a black blazer, hands offering her yellow phones and a keyboard"), at: [9, 11, 6, 6], phone: [1, 22, 7, 7], read: true }],
      words: [{ at: [3, 11, 6, 3], phone: [1, 29, 7, 4], ...told.shein, tone: "green", right: true }],
    },
    {
      id: "cosmix",
      title: "Cosmix",
      href: story("cosmix"),
      pieces: [{ ...still("cases/cosmix", "A green Cosmix pouch of plant protein between a wooden scoop and a glass of chocolate shake", "50% 86%"), at: [1, 19, 6, 6], phone: [1, 33, 7, 7], read: true, logo: logos.cosmix }],
      words: [{ at: [7, 19, 7, 3], phone: [1, 40, 7, 4], ...told.cosmix, tone: "yellow" }],
    },
  ] satisfies readonly Project[] as readonly Project[],
};

/** Films that have no case study: with the experiments under them, the part of the wall that the paper is torn off. */
export const films: { title: string; projects: readonly Project[] } = {
  title: "And a few films we love.",
  projects: [
    {
      id: "fizzy-goblet",
      title: "Fizzy Goblet",
      pieces: [
        {
          ...campaign("fizzy", "Kareena Kapoor Khan on a chaise longue in a palace, with attendants around", [0, 0, 10, 5], [0, 0, 8, 4], {
            title: "Fizzy Goblet",
            length: "1:32",
            spoken: "1 minute 32 seconds",
          }),
          logo: logos.fizzyGoblet,
        },
      ],
      words: [{ at: [10, 0, 5, 1], phone: [0, 4, 8, 2], tags: ["Film", "VFX"], text: "Kareena Kapoor Khan, filmed for real in a palace made with AI." }],
    },
    {
      id: "coke-zero-zero",
      title: "Coke Zero Zero",
      pieces: [
        {
          ...campaign("coke", "A black and gold can of Coca-Cola in a splash of cola", [1, 6, 5, 9], [0, 7, 5, 9], {
            title: "Coke Zero Zero",
            length: "0:25",
            spoken: "25 seconds",
            tall: true,
          }),
          logo: logos.cocaCola,
        },
      ],
      words: [
        {
          at: [6, 6, 7, 1],
          phone: [0, 16, 8, 2],
          tags: ["3D films", "AI video", "Stills"],
          text: "We made *films and pictures* for the launch of Coke Zero Zero on social.",
          tone: "yellow",
        },
      ],
    },
  ],
};

/**
 * The OS, flown through by the scroll (memory.tsx): the brain, the five things it does, and all of it at once. The
 * brand it learns about is made up, and so is everything on its papers.
 */
export const memory = {
  id: "your-brand",
  /** The five in between have a name, and stand in a row that shows how far along it is. On a wide page a title takes one line, or two. */
  steps: [
    { title: "Intelligence that *never starts from zero.*", text: "What if everything your brand knew made its next idea a little smarter? That’s what the OS in ShopOS is for. The brand you’ll see here is made up." },
    { name: "Brand", title: "It understands who you are.", lines: 2, text: "Your fonts, your colours, and *what you’d never say*." },
    { name: "Brief", title: "It reads your brief.", text: "Against everything it already knows about you." },
    { name: "Creatives", title: "It sees what’s growing.", lines: 2, text: "What works, what doesn’t, and *which version people prefer*." },
    { name: "Checks", title: "It checks the work.", text: "Every piece is held against your own rules." },
    { name: "Memory", title: "It keeps every decision.", lines: 2, text: "What you said yes to, what you turned down, and why." },
    { title: "The next idea knows more.", text: "Your whole brand in one place, and what every campaign taught you." },
  ] as readonly { name?: string; title: string; lines?: number; text: string }[],
  /** Under the first of them, and the last. */
  more: { label: "See the OS", href: os },
  brain: { print: `${IMG}/cluster/brain.webp`, ground: BLUE },
  /** The file it keeps on a brand, and two pictures in that brand's style. */
  brand: {
    file: "Your brand",
    type: "Outfit",
    colours: [ORANGE, PINK, GREEN, BLUE, "#000000"],
    rows: [
      ["Style", "One thing, very big"],
      ["Tone", "Warm, short, a bit cheeky"],
      ["Never", "Countdowns and shouting"],
    ],
    thing: { print: print("bag"), ground: ORANGE },
    voice: { print: print("mouth"), ground: PINK },
  },
  brief: {
    title: "Launch the winter bag",
    rows: [
      ["Who", "People with full days"],
      ["Say", "Room for all of it"],
      ["Not", "Another sale"],
    ],
    notes: [
      { print: print("camera"), ground: PINK, text: "Last winter’s film did this well" },
      { print: print("shopping"), ground: ORANGE, text: "They buy on Sundays" },
    ],
  },
  /** Each with the line it draws, on a field of 100 by 40. */
  running: [
    { print: print("leaping"), ground: GREEN, state: "Growing", line: "M2 36C22 34 34 30 48 21S76 6 98 3" },
    { print: print("phone-flowers"), ground: WHITE, state: "Steady", line: "M2 21C16 14 28 26 44 20S72 24 98 18" },
    { print: print("tag-hug"), ground: ORANGE, state: "Slowing", line: "M2 5C20 7 34 10 50 19S78 34 98 36" },
  ],
  /** The same thing said in two ways, and how far each of them got. */
  versions: [
    { letter: "A", line: "Fits everything.", print: print("bag"), ground: PINK, far: 0.36 },
    { letter: "B", line: "Room for all of it.", print: print("bag"), ground: BLUE, far: 0.88, best: true },
  ],
  evals: {
    picture: { print: print("shouting"), ground: BLUE },
    line: "Buy it now!!!",
    checks: [
      { text: "Right colours", ok: true },
      { text: "Three exclamation marks", ok: false },
      { text: "Real product", ok: true },
      { text: "“Last chance”, again", ok: false },
      { text: "Easy to read", ok: true },
      { text: "Fake countdown", ok: false },
      { text: "Shouting at people", ok: false },
      { text: "One clear idea", ok: true },
      { text: "Sounds like every other ad", ok: false },
    ],
    verdict: "Sent back, with the reason",
  },
  decisions: [
    { yes: true, text: "Real people only", why: "They trust it more", print: print("laughing"), ground: PINK },
    { yes: false, text: "No countdowns", why: "It feels desperate", print: print("falling"), ground: ORANGE },
    { yes: true, text: "Short lines win", why: "Tested in three films", print: print("snap"), ground: BLUE },
  ],
} as const;

const YELLOW = "#ffcf24";
/** One of the two blocks that every page ends on (closing.tsx). */
export interface Choice extends Onwards {
  text: string;
  colour: string;
}

const forSide = (id: "brands" | "agencies") => `${home}/work-with-us/${id}`;
/** A page for brands, and one for agencies whether they join us or not, with a switch between the two on top (for-brands.tsx, for-agencies.tsx). Their parts are in brands-sections.ts and agencies-sections.ts. */
export const sides: readonly { id: "brands" | "agencies"; label: string; href: string; title: string; text: string; tone: Tone; choice: readonly Choice[] }[] = [
  {
    id: "brands",
    label: "For brands",
    href: forSide("brands"),
    title: "Your marketing could be doing more.",
    text: "Your brand doesn’t have to live five different lives across five different partners. We bring the specialists together, and *they all work from what your brand already knows*.",
    tone: "green",
    choice: [
      { label: "Send us your brief", text: "Tell us what you’re working on.", href: `${contact.href}?about=brand`, colour: "#7cbcff" },
      { label: "I’m an agency", text: "Work with us, or join us.", href: forSide("agencies"), colour: YELLOW },
    ],
  },
  {
    id: "agencies",
    label: "For agencies",
    href: forSide("agencies"),
    title: "What if your agency had an AI lab behind it?",
    text: "You’ve got the client relationships, the ideas and the people who make them happen. What if you had *more ways to make those ideas real*?",
    tone: "orange",
    choice: [
      { label: "Work with us", text: "Tell us about your client’s brief.", href: `${contact.href}?about=agency`, colour: YELLOW },
      { label: "Join us", text: "Start a founder conversation.", href: `${contact.href}?about=founder`, colour: "#7cbcff" },
    ],
  },
];

/** What we believe, in the content master's words; the photographs are the team's own, from shopos.ai/about-us. The rest of it is on a page of its own (pages.ts). */
export const about: { title: string; text: string; pieces: readonly Piece[]; link: Onwards & { at: Place; phone: Place } } = {
  title: "Marketing is still marketing. *Thank goodness.*",
  text: "People still need reasons to care. Brands still need to be remembered. Businesses still need to grow. AI doesn’t change any of that. *It changes how much we can do about it.*",
  pieces: [
    { ...still("about/team", "The whole ShopOS team in the office"), at: [1, 0, 8, 6], phone: [0, 0, 8, 6], taped: true },
    { ...still("about/lunch", "The team at lunch around the counter"), at: [10, 0, 5, 7], phone: [3, 8, 5, 6], taped: true },
  ],
  link: { label: "More about us", href: `${home}/about`, at: [1, 6, 8, 1], phone: [0, 6, 8, 1] },
};

/** The invitation, on black after the photograph, and the foot of every page. */
export const closing = {
  title: "What could we make possible together?",
  choice: [
    { label: "I’m a brand", text: "Bring your marketing together.", href: sides[0].href, colour: "#7cbcff" },
    { label: "I’m an agency", text: "Work with us, or join us.", href: sides[1].href, colour: YELLOW },
  ] as readonly Choice[],
  says: ["An AI lab dedicated to marketing.", "Built to accelerate the business of marketing."],
};

/** What we tried: Katalog's mannequins, and pieces from Content Factory's own page (/v2). The brands in those are made up, and the text says so. */
export const experiments: { title: string; text: string; pieces: readonly Piece[]; link: { label: string; href: string; at: Place; phone: Place } } = {
  title: "Interesting things are *happening to marketing.*",
  text: "We’re building some of them in Content Factory. Not everything starts with a brief. Some things start with “What if?” The brands here are made up.",
  pieces: [
    { ...still("plays/mannequin", "A mannequin in a blue jacket, then a bomber, then a suit"), film: `${IMG}/plays/mannequin.mp4`, at: [0, 0, 4, 7], phone: [0, 0, 4, 7] },
    { src: "/v2/blipo-powder.jpg", alt: "A purple speaker in a tray of pink powder", at: [5, 0, 7, 4], phone: [0, 7, 8, 4] },
    { src: "/v2/zubbo-toast.jpg", alt: "A fried egg on toast, smiling in chilli sauce", at: [13, 0, 3, 3], phone: [4, 4, 4, 3] },
    { src: "/v2/blipo-loud.jpg", alt: "A small purple speaker on a clay court: How is it this loud?", at: [5, 5, 5, 3] },
    { ...still("plays/jacket", "A cream puffer jacket with an orange lining, turning with nobody in it"), film: `${IMG}/plays/jacket.mp4`, at: [12, 4, 4, 4], phone: [4, 0, 4, 4] },
  ],
  /** To the page with more of them. */
  link: { label: "See all the experiments", href: `${home}/experiments`, at: [5, 4, 7, 1], phone: [0, 11, 8, 1] },
};

export const ending = {
  /** The one from /shopos-ai-labs, with more sky, and the words standing in it (tools/ending). */
  photo: {
    wide: `${IMG}/end/wide.webp`,
    tall: `${IMG}/end/tall.webp`,
    alt: "Ideas, art & technology: the words stand in a meadow and its sky, behind an escalator that climbs into a cloud",
  },
  empty: { wide: `${IMG}/end/wide-empty.webp`, tall: `${IMG}/end/tall-empty.webp` },
  /** The same, moving: made in Sloosh from those two pictures, and ending on what it starts with. */
  film: { wide: `${IMG}/end/wide.mp4`, tall: `${IMG}/end/tall.mp4` },
  copyright: "© 2026 ShopOS",
};

/** In the order of the content master, for as much of it as the page has; the postcard comes last. */
export const menu = {
  links: [
    { label: "Home", href: home },
    { label: "Companies", href: `${home}#companies` },
    { label: "The OS", href: os },
    { label: "Work", href: work.all.href },
    { label: "Experiments", href: experiments.link.href },
    { label: "About", href: `${home}/about` },
    ...sides.map(({ label, href }) => ({ label, href })),
    { label: "Join ShopOS", href: `${sides[1].href}#build-with-us` },
    { label: contact.title, href: contact.href },
  ],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/shop.os.ai/" },
    { label: "X", href: "https://x.com/shoposai" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/shopos-ai/" },
  ],
} as const;
