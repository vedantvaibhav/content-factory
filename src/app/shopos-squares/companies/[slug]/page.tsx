import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CompanyPage } from "@/modules/shopos-squares/company-page";
import { companyPage, companySlugs } from "@/modules/shopos-squares/company-pages";

// Every slug is prerendered, so a blocking navigation serves a static page.
export const instant = false;

/** What a shared link says: there is no page around it to explain. */
const SHARED: Record<string, { title: string; description: string }> = {
  "creative-studio": { title: "Creative studio: campaigns, films and design", description: "Our creative studio finds the idea, then makes the campaign, the films and the design." },
  crafeed: { title: "Crafeed: ads that get made, run and tested", description: "Crafeed makes your ads, runs them, and moves money to the ones that sell." },
  katalog: { title: "Katalog: online stores that are easier to buy from", description: "Katalog builds your store and product pages, and makes them easier to buy from." },
  "4lunches": { title: "4Lunches: AI voices that call your customers", description: "4Lunches uses AI voices to call your customers, listen, and tell you what they said." },
  sloosh: { title: "Sloosh: image and video models in one place", description: "Sloosh has the best image and video models in one place, so each job gets the right one." },
};

export function generateStaticParams() {
  return companySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shopos-squares/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = SHARED[slug];
  if (!found) notFound();
  const title = `${found.title} · ShopOS`;
  const images = [{ url: `/images/shopos-squares/share/${slug}.jpg`, width: 1200, height: 630, alt: found.title }];
  return { title: { absolute: title }, description: found.description, openGraph: { title, description: found.description, images }, twitter: { card: "summary_large_image", title, description: found.description, images } };
}

export default async function Page({ params }: PageProps<"/shopos-squares/companies/[slug]">) {
  const { slug } = await params;
  const found = companyPage(slug);
  if (!found) notFound();
  return <CompanyPage key={slug} page={found} />;
}
