import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: { absolute: "Page not found · ShopOS" } };

// Whatever has no page of its own here gets this part of the site's own "not found", not the bare one (not-found.tsx).
export default function Page() {
  notFound();
}
