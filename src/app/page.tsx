import type { Metadata } from "next";
import { AttentionPage } from "@/components/attention/attention";
import { fontVariables } from "@/components/attention/fonts";

export const metadata: Metadata = {
  title: { absolute: "Content Factory — Attention is all you need." },
  description:
    "The internet is heading toward infinite content. Your brand still makes one reel a week. Build a factory for attention.",
};

export default function Home() {
  return (
    <div className={fontVariables}>
      <AttentionPage />
    </div>
  );
}
