import {
  Archivo,
  DM_Sans,
  Geist,
  Instrument_Sans,
  Inter,
  Manrope,
  Fraunces,
  Funnel_Display,
  Geist_Mono,
  Geist_Pixel,
  Host_Grotesk,
  Instrument_Serif,
  Inter_Tight,
  Space_Grotesk,
  Syne,
} from "next/font/google";

/**
 * Every face the site can use. Funnel Display sets the headlines, Inter the interface and body copy,
 * Geist Mono the labels. Headline and body faces are switchable on /herdunherd/type: each option
 * loads only when picked (preload: false), except the defaults.
 */
export const ui = Inter_Tight({ subsets: ["latin"], variable: "--hu-ui", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--hu-b-inter" });
const geist = Geist({ subsets: ["latin"], variable: "--hu-b-geist", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--hu-b-dm", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--hu-b-manrope", preload: false });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--hu-b-instrument", preload: false });
export const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--hu-serif", preload: false });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--hu-mono" });

const host = Host_Grotesk({ subsets: ["latin"], variable: "--hu-f-host", preload: false });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--hu-f-space", preload: false });
const funnel = Funnel_Display({ subsets: ["latin"], variable: "--hu-f-funnel" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--hu-f-archivo", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--hu-f-fraunces", preload: false });
const syne = Syne({ subsets: ["latin"], variable: "--hu-f-syne", preload: false });
const pixel = Geist_Pixel({ subsets: ["latin"], variable: "--hu-f-pixel" });

export const fontVariables = [ui, inter, geist, dmSans, manrope, instrumentSans, serif, mono, host, space, funnel, archivo, fraunces, syne, pixel].map((f) => f.variable).join(" ");

/** The headline options. Keys match html[data-hu-font] in herdunherd.css. */
export const HEADLINE_FONTS = [
  { key: "funnel", name: "Funnel Display", note: "Soft display grotesk, a bit fashion. The default." },
  { key: "host", name: "Host Grotesk", note: "Clean, friendly grotesk." },
  { key: "tight", name: "Inter Tight", note: "Neutral and tight, very Swiss." },
  { key: "space", name: "Space Grotesk", note: "Techy grotesk with quirky letters." },
  { key: "archivo", name: "Archivo Expanded", note: "Wide and loud, poster energy." },
  { key: "syne", name: "Syne", note: "Odd, arty, gallery-flyer feel." },
  { key: "fraunces", name: "Fraunces Soft", note: "Chunky soft serif with character." },
  { key: "serif", name: "Instrument Serif", note: "Narrow editorial serif, like the body copy." },
  { key: "pixel", name: "Geist Pixel", note: "Square pixels, matches the logo grid." },
] as const;

export type HeadlineFont = (typeof HEADLINE_FONTS)[number]["key"];

/** The body options. Keys match html[data-hu-body] in herdunherd.css. */
export const BODY_FONTS = [
  { key: "inter", name: "Inter", note: "Plain and very readable. The default." },
  { key: "geist", name: "Geist", note: "Crisp and modern, a little more technical." },
  { key: "dm", name: "DM Sans", note: "Rounder and friendlier." },
  { key: "manrope", name: "Manrope", note: "Open and wide, slightly geometric." },
  { key: "instrument", name: "Instrument Sans", note: "Narrower, with a bit of character." },
] as const;

export type BodyFont = (typeof BODY_FONTS)[number]["key"];
