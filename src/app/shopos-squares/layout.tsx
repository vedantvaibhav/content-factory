import type { Metadata } from "next";
import { Mona_Sans, Newsreader, Outfit } from "next/font/google";

import { meta, opening } from "@/modules/shopos-squares/content";

const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-squares" });
const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-squares-serif" });
const text = Outfit({ subsets: ["latin"], variable: "--font-squares-text" });

export const metadata: Metadata = {
  title: { absolute: meta.title },
  description: opening.text.replaceAll("*", ""),
  // Shared links need the address the site is on, or their picture is not found
  metadataBase: new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000"}`),
  // Each page is its own address, whatever comes after it (?about=brand)
  alternates: { canonical: "./" },
  // A design trial, not the live ShopOS site.
  robots: { index: false, follow: false },
};

export default function ShopOSSquaresLayout({ children }: LayoutProps<"/shopos-squares">) {
  return (
    <div id="top" className={`${sans.variable} ${serif.variable} ${text.variable}`}>
      {children}
    </div>
  );
}
