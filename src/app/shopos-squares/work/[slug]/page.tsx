import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { caseStudy, slugs } from "@/modules/shopos-squares/cases";
import { InnerPage } from "@/modules/shopos-squares/inner-page";

// Every slug is prerendered, so a blocking navigation serves a static page.
export const instant = false;

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shopos-squares/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = caseStudy(slug);
  if (!found) notFound();
  const says = found.title.replaceAll("*", "").replaceAll("\u00a0", " ").replace(/\.$/, "");
  const title = `${says.includes(found.called) ? says : `${found.called}: ${says}`} · ShopOS`;
  const images = [{ url: `/images/shopos-squares/share/${slug}.jpg`, width: 1200, height: 630, alt: `From our work for ${found.called}` }];
  return { title: { absolute: title }, description: found.text, openGraph: { title, description: found.text, images }, twitter: { card: "summary_large_image", title, description: found.text, images } };
}

export default async function Page({ params }: PageProps<"/shopos-squares/work/[slug]">) {
  const { slug } = await params;
  const found = caseStudy(slug);
  if (!found) notFound();
  return <InnerPage key={slug} sheet={found} />;
}
