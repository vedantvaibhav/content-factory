import type { Metadata } from "next";

import { Contact } from "@/modules/shopos-squares/contact";
import { contact } from "@/modules/shopos-squares/content";

export const metadata: Metadata = {
  title: { absolute: `${contact.title} · ShopOS` },
  description: "Write to ShopOS about a brief, a question or your company. hi@shopos.ai",
};

export default function Page() {
  return <Contact />;
}
