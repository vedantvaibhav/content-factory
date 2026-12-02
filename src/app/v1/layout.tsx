import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "v1 (orange)" };

export default function V1Layout({ children }: LayoutProps<"/v1">) {
  return (
    <div className="v1 flex min-h-full flex-col bg-ink text-cream">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
