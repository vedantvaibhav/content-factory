import { companies, film, home, IMG, logos, still, type Note, type Onwards, type Picture, type Piece, type Place, type Studio } from "./content";
import type { Tone } from "./marked";
import { COLOURS, type Figure } from "./pages";

type Where = Pick<Piece, "at" | "phone">;
/** Something it does: its pictures, and the words that lie under or beside them. */
export interface Service {
  title: string;
  text: string;
  words: Where;
  pieces: readonly Piece[];
  notes?: readonly Note[];
}
/** A stretch of the page, `high` squares of it, and on a phone `tall`. */
interface Stretch {
  high: number;
  tall: number;
}
interface Words {
  title: string;
  text?: string;
  tone?: Tone;
}
/** The page about one of the companies (company-page.tsx). All five go in the same order; what lies where is each one's own. */
export interface CompanyPage extends Words {
  text: string;
  opening: Stretch & { logo: Where; title: Where; text: Where; pieces: readonly Piece[]; notes?: readonly Note[]; middle?: boolean };
  does: Words & Stretch & { services: readonly Service[] };
  /** Only where there is work we can say is its own. */
  work?: Words &
    Stretch & {
      pieces: readonly (Piece & { href?: string })[];
      figures?: readonly (Figure & Where)[];
      words?: readonly (Where & { text: string; tone?: Tone })[];
      notes?: readonly Note[];
    };
  /** What the lab gives it (and a picture of that), and what it does with two of the others. */
  effect: { lab: string; print: string; tone: Tone; others: readonly { slug: string; text: string }[] };
}

const print = (name: string, alt: string, ground: string): Picture => ({ src: `${IMG}/tiles/${name}.webp`, alt, ground });
/** 4Lunches' own drawings. */
const food = (name: string, alt: string, ground: string): Picture => ({ src: `/4lunches/${name}.webp`, alt, ground });
const own = (name: string) => `companies/${name}`;
const lie = (picture: Picture, at: Place, phone?: Place, more?: Partial<Piece> & { href?: string }) => ({ ...picture, at, phone, ...more });
const named = Object.fromEntries(companies.map((studio) => [studio.slug, studio]));

const { ORANGE, PINK, BLUE, GREEN, YELLOW } = COLOURS;
const LIGHT_PINK = "#ffb3d1";

/** Headlines and what stands under them are the content master's (sections 02 and 04), the services each company's own from its pages in this repo, and the results from the case studies (cases.ts). */
const ALL: Record<string, CompanyPage> = {
  "creative-studio": {
    title: "Ideas worth making.",
    text: "It finds the idea, then makes *the campaign, the films and the design*.",
    tone: "pink",
    opening: {
      high: 11,
      tall: 17,
      logo: { at: [0, 0, 6, 2], phone: [0, 0, 8, 2] },
      title: { at: [0, 2, 6, 2], phone: [0, 2, 8, 1] },
      text: { at: [0, 4, 6, 2], phone: [0, 3, 8, 2] },
      pieces: [
        lie(named["creative-studio"].film, [6, 0, 10, 6], [0, 6, 8, 5]),
        lie(named["creative-studio"].picture, [1, 7, 4, 4], [0, 11, 4, 4]),
        lie(print("bulb-head", "A figure with a light bulb for a head", ORANGE), [11, 6, 4, 4], [4, 12, 4, 4]),
      ],
      notes: [{ name: "ninth", at: [6.7, 7.2, 2.6, 2.6], stuck: true }],
    },
    does: {
      title: "Give people *something to remember.*",
      tone: "yellow",
      high: 16,
      tall: 35,
      services: [
        {
          title: "The idea",
          text: "We look at what your whole category posts, then make the one thing nobody else is making.",
          pieces: [lie(print("eye", "An eye, wide open", PINK), [1, 0, 6, 4], [0, 0, 6, 5])],
          words: { at: [1, 4, 6, 3], phone: [0, 5, 7, 3] },
        },
        {
          title: "The campaign",
          text: "The same thought on every screen, wall and feed.",
          pieces: [lie(print("billboard-legs", "A billboard walking on two legs", ORANGE), [9, 1, 5, 5], [2, 9, 6, 5])],
          words: { at: [9, 6, 6, 2], phone: [2, 14, 6, 3] },
        },
        {
          title: "The films",
          text: "One idea, written properly, with cuts made for the feed.",
          pieces: [lie(print("camera", "An old film camera", BLUE), [2, 8, 5, 5], [0, 18, 6, 5])],
          words: { at: [2, 13, 6, 2], phone: [0, 23, 7, 3] },
        },
        {
          title: "The design",
          text: "A look with enough character to travel beyond one format.",
          pieces: [lie(print("flower-head", "A man in a suit with a bunch of flowers for a head", GREEN), [9, 9, 6, 5], [2, 27, 6, 5])],
          words: { at: [9, 14, 6, 2], phone: [2, 32, 6, 3] },
        },
      ],
    },
    effect: {
      lab: "More ways to try a strange idea.",
      print: "snap",
      tone: "green",
      others: [
        { slug: "4lunches", text: "Can say what people care about, before the idea." },
        { slug: "sloosh", text: "Has every model it needs to make the films." },
      ],
    },
  },
  crafeed: {
    title: "Growth with a creative streak.",
    text: "It makes your ads, runs them, and *moves money to the ones that sell*.",
    tone: "blue",
    opening: {
      high: 11,
      tall: 16,
      logo: { at: [10, 0, 6, 2], phone: [0, 0, 8, 2] },
      title: { at: [10, 2, 6, 2], phone: [0, 2, 8, 1] },
      text: { at: [10, 4, 6, 2], phone: [0, 3, 8, 2] },
      pieces: [
        lie(named.crafeed.film, [0, 0, 10, 6], [0, 6, 8, 5]),
        lie(print("magnet", "A horseshoe magnet", "#4da3ff"), [1, 6, 4, 4], [0, 11, 3, 3]),
        lie(still(own("sofa"), "Someone on a sofa at home, looking at their phone", "80% 50%"), [8, 7, 7, 4], [3, 11, 5, 4]),
      ],
      notes: [{ name: "past", at: [5.1, 6.8, 2.7, 1.8] }],
    },
    does: {
      title: "The ads, what’s in them *and where they lead.*",
      tone: "pink",
      high: 9,
      tall: 35,
      services: [
        {
          title: "Paid ads",
          text: "Planned and run on Meta, Google, Amazon, LinkedIn and TikTok.",
          pieces: [lie(print("target", "A dart in the middle of a board", YELLOW), [0, 1, 4, 4], [0, 0, 6, 5])],
          words: { at: [0, 5, 4, 3], phone: [0, 5, 7, 3] },
        },
        {
          title: "The creative",
          text: "Words and pictures that move people, tested against each other.",
          pieces: [lie(print("photographer", "Someone taking a photograph", PINK), [4, 0, 4, 4], [2, 9, 6, 5])],
          words: { at: [4, 4, 4, 3], phone: [2, 14, 6, 3] },
        },
        {
          title: "Marketplaces",
          text: "Your listings on Amazon, Blinkit, Zepto and Instamart, easy to find.",
          pieces: [lie(print("parcel-legs", "A parcel walking on two legs", GREEN), [8, 1, 4, 4], [0, 18, 6, 5])],
          words: { at: [8, 5, 4, 3], phone: [0, 23, 7, 3] },
        },
        {
          title: "Coming back",
          text: "Email, SMS and loyalty, so the first order isn’t the last.",
          pieces: [lie(print("phone", "A phone with a heart on it", "#4da3ff"), [12, 2, 4, 4], [2, 27, 6, 5])],
          words: { at: [12, 6, 4, 3], phone: [2, 32, 6, 3] },
        },
      ],
    },
    work: {
      title: "Make the numbers *tell a better story.*",
      text: "Crafeed has worked with over 120 brands. Here are four.",
      tone: "green",
      high: 16,
      tall: 36,
      pieces: [
        lie(still("cases/cosmix", "A green Cosmix pouch of plant protein between a wooden scoop and a glass of chocolate shake", "50% 86%"), [0, 0, 8, 7], [0, 0, 8, 7], { logo: logos.cosmix, read: true, href: `${home}/work/cosmix` }),
        lie(still("cases/perfora", "An ad for the Perfora flosser: You’re right. Flossing is not necessary.", "50% 100%"), [1, 8, 4, 7], [0, 13, 4, 7]),
        lie(still("cases/sleepy-owl", "A purple box with a Sleepy Owl instant coffee kit"), [6, 9, 4, 4], [3, 22, 5, 5]),
        lie(still("cases/dekor", "Metal flowers on the wall over a grey sofa", "50% 60%"), [11, 8, 5, 5], [0, 29, 6, 6]),
      ],
      figures: [
        { big: "7×", text: "the Shopify sales it had before", colour: GREEN, at: [8, 0, 4, 3], phone: [0, 7, 4, 4] },
        { big: "−43%", text: "cost of each new customer", colour: ORANGE, at: [12, 3, 4, 3], phone: [4, 8, 4, 4] },
      ],
      words: [
        { text: "Each rupee Perfora spent on ads brought back *37% more*.", tone: "pink", at: [1, 15, 4, 1], phone: [0, 20, 6, 1] },
        { text: "Sleepy Owl’s average order got *41% bigger*.", tone: "yellow", at: [6, 13, 4, 1], phone: [3, 27, 5, 1] },
        { text: "Dekor got *26% more orders*.", tone: "blue", at: [11, 13, 5, 1], phone: [0, 35, 6, 1] },
      ],
      notes: [{ name: "more", at: [8.6, 3.3, 3, 1.5], phone: [0.4, 11.2, 3, 1.5] }],
    },
    effect: {
      lab: "More ads to test, made faster.",
      print: "running",
      tone: "orange",
      others: [
        { slug: "creative-studio", text: "Can bring the ideas that Crafeed tests." },
        { slug: "4lunches", text: "Can ask customers why they bought, or didn’t." },
      ],
    },
  },
  katalog: {
    title: "Make the journey count.",
    text: "It builds your store and product pages, and *makes them easier to buy from*.",
    tone: "green",
    opening: {
      middle: true,
      high: 11,
      tall: 16,
      logo: { at: [4, 0, 8, 2], phone: [0, 0, 8, 2] },
      title: { at: [3, 2, 10, 1], phone: [0, 2, 8, 1] },
      text: { at: [3, 3, 10, 1], phone: [0, 3, 8, 2] },
      pieces: [
        lie(film(own("spiral"), "Product pictures on glass, turning in a spiral: a bag, shoes, sunglasses, a red jumper"), [3, 5, 10, 6], [0, 6, 8, 5]),
        lie(print("trolley", "A supermarket trolley", GREEN), [0, 4, 3, 3], [0, 11, 4, 4]),
        lie(print("lipstick", "A lipstick", PINK), [13, 6, 3, 4], [4, 12, 4, 4]),
      ],
    },
    does: {
      title: "Don’t lose them at *the interesting part.*",
      tone: "orange",
      high: 14,
      tall: 27,
      services: [
        {
          title: "Catalogues",
          text: "Every product from every side, in pictures that make it easier to choose.",
          pieces: [lie(named.katalog.film, [0, 0, 9, 5], [0, 0, 8, 4])],
          words: { at: [0, 5, 7, 2], phone: [0, 4, 8, 3] },
        },
        {
          title: "Online stores",
          text: "A store, and product pages that are easy to buy from.",
          pieces: [lie(print("shopping", "Someone walking home with two bags", YELLOW), [11, 1, 5, 5], [2, 8, 6, 5])],
          words: { at: [11, 6, 5, 2], phone: [2, 13, 6, 3] },
        },
        {
          title: "Conversion",
          text: "What you have now is the one to beat. New versions are tested against it, and *only the winner goes live*.",
          pieces: [
            lie(still(own("outfit-1"), "A mannequin in a blue jacket and black trousers"), [7, 9, 3, 5], [0, 18, 4, 6]),
            lie(still(own("outfit-2"), "The mannequin in a black bomber jacket and jeans"), [10, 9, 3, 5], [4, 18, 4, 6]),
            lie(still(own("outfit-3"), "The mannequin in a dark blue suit"), [13, 9, 3, 5]),
          ],
          words: { at: [0, 9, 6, 3], phone: [0, 24, 8, 3] },
          notes: [
            { name: "doesnt", at: [7.2, 8, 2.6, 0.98], phone: [0.6, 17, 2.6, 0.98] },
            { name: "works", at: [13.2, 8, 2.6, 0.98], phone: [4.6, 17, 2.6, 0.98] },
          ],
        },
      ],
    },
    effect: {
      lab: "More versions to test, in less time.",
      print: "finger",
      tone: "pink",
      others: [
        { slug: "sloosh", text: "Has the models that make every version of a picture." },
        { slug: "crafeed", text: "Can bring people to the store in the first place." },
      ],
    },
  },
  "4lunches": {
    title: "More ways to hear people.",
    text: "AI voices that call your customers, listen, and *tell you what they said*.",
    tone: "pink",
    opening: {
      high: 11,
      tall: 16,
      logo: { at: [0, 0, 8, 2], phone: [0, 0, 8, 2] },
      title: { at: [0, 2, 9, 1], phone: [0, 2, 8, 1] },
      text: { at: [0, 3, 7, 2], phone: [0, 3, 8, 2] },
      pieces: [
        lie(food("mic", "An ice cream that is also a microphone", YELLOW), [10, 0, 5, 6], [3, 11, 5, 5]),
        lie(named["4lunches"].film, [1, 5, 9, 6], [0, 6, 8, 5]),
        lie(food("phone", "A phone whose cord is a noodle on a fork", BLUE), [10, 6, 6, 4], [0, 11, 3, 3]),
      ],
    },
    does: {
      title: "Find *the interesting bit.*",
      tone: "green",
      high: 16,
      tall: 35,
      services: [
        {
          title: "It listens",
          text: "People answer in their own voice, in the language they think in.",
          pieces: [lie(food("noodles", "A bowl of noodles with speech bubbles for steam", GREEN), [9, 0, 6, 5], [0, 0, 6, 5])],
          words: { at: [9, 5, 6, 2], phone: [0, 5, 7, 3] },
        },
        {
          title: "It asks why",
          text: "The voice asks a second question, the way a good interviewer would.",
          pieces: [lie(food("record", "A record player with a cinnamon roll for a record", "#2a4bff"), [2, 2, 5, 4], [2, 9, 6, 5])],
          words: { at: [2, 6, 6, 2], phone: [2, 14, 6, 3] },
        },
        {
          title: "It finds the pattern",
          text: "Every answer links back to who said it, and how.",
          pieces: [lie(food("lens", "A magnifying glass over a slice of toast with a chart on it", LIGHT_PINK), [10, 8, 5, 5], [0, 18, 6, 5])],
          words: { at: [10, 13, 6, 2], phone: [0, 23, 7, 3] },
        },
        {
          title: "A person signs it off",
          text: "A researcher checks the work before you see it.",
          pieces: [lie(food("clipboard", "A finished checklist, a stamp and a cup of tea", BLUE), [1, 9, 6, 5], [2, 27, 6, 5])],
          words: { at: [1, 14, 6, 2], phone: [2, 32, 6, 3] },
        },
      ],
    },
    effect: {
      lab: "Voices that listen well.",
      print: "headphones",
      tone: "blue",
      others: [
        { slug: "creative-studio", text: "Can start its next idea from what people really said." },
        { slug: "crafeed", text: "Can use a customer’s own words in the next ad." },
      ],
    },
  },
  sloosh: {
    title: "One place for everything you make with AI.",
    text: "The best image and video models in one place, so *each job gets the right one*.",
    tone: "orange",
    opening: {
      high: 11,
      tall: 17,
      logo: { at: [0, 7, 5, 2], phone: [0, 0, 8, 2] },
      title: { at: [5, 8, 9, 2], phone: [0, 2, 8, 2] },
      text: { at: [5, 10, 11, 1], phone: [0, 4, 8, 2] },
      pieces: [
        lie(film(own("armchair"), "Someone in a red armchair flying through one world after another"), [0, 0, 11, 7], [0, 7, 8, 5]),
        lie(still(own("dog"), "A dog asleep against a tiled wall while a tangerine rolls past"), [11, 1, 5, 4], [0, 12, 5, 4]),
        lie(print("camera-eye", "A camera with an eye for a lens", YELLOW), [13, 5, 3, 3], [5, 13, 3, 3]),
      ],
    },
    does: {
      title: "Make *the good idea* happen.",
      tone: "pink",
      high: 15,
      tall: 35,
      services: [
        {
          title: "Films",
          text: "From the first sketch to the final cut.",
          pieces: [lie(film(own("whale"), "A paper whale singing on a tiny stage"), [0, 0, 8, 5], [0, 0, 8, 5])],
          words: { at: [0, 5, 7, 2], phone: [0, 5, 8, 2] },
        },
        {
          title: "Product shots",
          text: "One shoe, in any material and any light.",
          pieces: [lie(film(own("shoe"), "A trainer that turns from chrome to wool to red gloss"), [9, 1, 7, 5], [2, 9, 6, 4])],
          words: { at: [9, 6, 7, 2], phone: [2, 13, 6, 3] },
        },
        {
          title: "Ads",
          text: "Moving or still, tall or wide, all from one idea.",
          pieces: [lie(film(own("car"), "A small red car driving through a field of sunflowers"), [1, 8, 6, 5], [0, 17, 6, 5])],
          words: { at: [1, 13, 6, 2], phone: [0, 22, 7, 3] },
        },
        {
          title: "Catalogues",
          text: "A whole shelf of products, all in the same light.",
          pieces: [lie(still(own("still-life"), "Six small sets of products on blocks in six colours"), [8, 9, 8, 4], [0, 26, 8, 4])],
          words: { at: [8, 13, 7, 2], phone: [0, 30, 8, 3] },
        },
      ],
    },
    work: {
      title: "You’ve already *seen it at work.*",
      text: "The brain, the tiger, the escalator and even the handwriting on this site were made in it.",
      tone: "blue",
      high: 8,
      tall: 15,
      pieces: [
        lie(still("cluster/brain", "A brain printed in dots"), [0, 1, 6, 5], [0, 0, 8, 5], { ground: "#7cbcff" }),
        lie({ src: `${IMG}/end/wide-empty.webp`, alt: "An escalator in a green meadow, climbing into a cloud" }, [7, 0, 9, 5], [0, 9, 8, 5]),
        lie(print("tiger", "A roaring tiger", ORANGE), [6, 5, 3, 3], [0, 5, 4, 4]),
      ],
      notes: [
        { name: "tape", at: [12.2, 4.4, 3.2, 1.1], phone: [4.6, 13.4, 3.2, 1.1], stuck: true },
      ],
    },
    effect: {
      lab: "Keeps adding new models.",
      print: "thinking",
      tone: "green",
      others: [
        { slug: "crafeed", text: "Uses it to make more ads to test." },
        { slug: "katalog", text: "Uses it to make every version of a product picture." },
      ],
    },
  },
};

export const companySlugs = companies.map(({ slug }) => slug);
export const everyCompany: Onwards = { label: "See all the companies", href: `${home}#companies` };
/** Its logo as large as the page has it: the one in the folder is too small for that. */
const LARGE: Record<string, string> = { crafeed: `${IMG}/companies/crafeed.webp` };

export type Company = Studio & { large?: string };
const company = (slug: string): Company => ({ ...named[slug], large: LARGE[slug] });

/** One of them: its page, and the two it works with there. */
export function companyPage(slug: string) {
  if (!companySlugs.includes(slug)) return;
  const page = ALL[slug];
  return { ...page, company: company(slug), others: page.effect.others.map((other) => ({ ...other, company: company(other.slug) })) };
}
export type Found = NonNullable<ReturnType<typeof companyPage>>;
