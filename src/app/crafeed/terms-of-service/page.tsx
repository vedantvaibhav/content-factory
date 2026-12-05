import type { Metadata } from "next";
import { LegalDoc } from "@/components/crafeed/legal-doc";
import { legal } from "@/content/crafeed/site";

export const metadata: Metadata = { title: legal.terms.title };

export default function LegalPage() {
  return <LegalDoc doc={legal.terms} />;
}
