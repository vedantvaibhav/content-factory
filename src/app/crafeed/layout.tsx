import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import { CrHeader } from "@/components/crafeed/header";
import { CrFooter } from "@/components/crafeed/footer";
import { brand } from "@/content/crafeed/site";
import "./crafeed.css";

/** One family for everything; weight and size carry the hierarchy. */
const sans = Inter_Tight({ subsets: ["latin"], variable: "--cr-font-sans" });

export const metadata: Metadata = {
  title: { absolute: brand.seo.title, template: `%s | ${brand.name}` },
  description: "We’re a Paid Ads, Creative, and Shopify agency built to drive clicks, conversions, and conversations — all under one roof.",
  icons: { icon: brand.favicon.x32, apple: brand.favicon.apple },
};

export default function CrafeedLayout({ children }: LayoutProps<"/crafeed">) {
  return (
    <div className={`cr ${sans.variable}`}>
      <CrHeader />
      <main>{children}</main>
      <CrFooter />
    </div>
  );
}
