import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

/**
 * Headlines are Cobbler, always bold or heavier and never with a shadow. Everything else is Geist,
 * a quiet grotesk that stays out of the art's way, and the small labels are Geist Mono, like the
 * captions on a specimen slide. Cobbler is a trial licence (befonts.com): it needs the full licence
 * before the site goes live.
 */
const head = localFont({
  src: [
    { path: "./fonts/cobbler-semibold.woff2", weight: "600" },
    { path: "./fonts/cobbler-bold.woff2", weight: "700" },
    { path: "./fonts/cobbler-black.woff2", weight: "900" },
  ],
  variable: "--sg-head",
  display: "swap",
});
const sans = Geist({ subsets: ["latin"], variable: "--sg-font" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--sg-mono" });

/** The classes that make the faces known to a page. */
export const fonts = `${head.variable} ${sans.variable} ${mono.variable}`;
