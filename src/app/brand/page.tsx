import type { Metadata } from "next";
import Image from "next/image";
import { Bowlby_One, Dela_Gothic_One, Rubik_Mono_One, Titan_One } from "next/font/google";
import { Wordmark } from "@/components/brand/wordmark";
import { BlockWordmark } from "@/components/brand/block-wordmark";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Brand lab" };

const dela = Dela_Gothic_One({ weight: "400", subsets: ["latin"] });
const rubik = Rubik_Mono_One({ weight: "400", subsets: ["latin"] });
const bowlby = Bowlby_One({ weight: "400", subsets: ["latin"] });
const titan = Titan_One({ weight: "400", subsets: ["latin"] });

const options = [
  { name: "A · Dela Gothic One", cls: dela.className },
  { name: "B · Rubik Mono One", cls: rubik.className },
  { name: "C · Bowlby One", cls: bowlby.className },
  { name: "D · Titan One", cls: titan.className },
];

const palette = [
  { name: "Electric Blue", hex: "#0213FF", text: "text-[#E7FF07]" },
  { name: "Acid Lime", hex: "#E7FF07", text: "text-[#0213FF]" },
  { name: "Hot Pink", hex: "#F30C6A", text: "text-white" },
  { name: "Deep Blue", hex: "#000AA8", text: "text-[#E7FF07]" },
];

export default function BrandLab() {
  return (
    <main className="min-h-svh bg-[#E7FF07] px-6 py-12 text-[#0213FF]">
      <h1 className="text-sm font-semibold uppercase tracking-widest">Brand lab · wordmark options</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-[#E7FF07] text-[#0213FF] ring-2 ring-[#0213FF]">
              <Logo className="w-[62%]" />
            </div>
            <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-[#0213FF] text-[#E7FF07] sm:aspect-auto">
              <Logo className="w-[62%]" />
            </div>
          </div>
          <p className="mt-2 text-sm">
            Final · SVG traced from v5 B ·{" "}
            <a className="underline" href="/brand/content-factory-logo.svg">content-factory-logo.svg</a>
          </p>
        </div>
        <div className="md:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <figure>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0213FF]">
                <Image src="/brand/logo-colab-style-v5b.png" alt="Content Factory logo, variation 5 take B" fill sizes="25vw" className="object-contain" />
              </div>
              <figcaption className="mt-2 text-sm">v5 B · one even gap width throughout (latest, recommended)</figcaption>
            </figure>
            <figure>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0213FF]">
                <Image src="/brand/logo-colab-style-v5a.png" alt="Content Factory logo, variation 5 take A" fill sizes="25vw" className="object-contain" />
              </div>
              <figcaption className="mt-2 text-sm">v5 A · even gaps, alternate take</figcaption>
            </figure>
            <figure>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0213FF]">
                <Image src="/brand/logo-colab-style-v4a.png" alt="Content Factory logo, variation 4" fill sizes="25vw" className="object-contain" />
              </div>
              <figcaption className="mt-2 text-sm">v4 · wacky cut-paper letters, straight edges, uneven gaps</figcaption>
            </figure>
            <figure>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0213FF]">
                <Image src="/brand/logo-colab-style-v2.png" alt="Content Factory logo, variation 2" fill sizes="25vw" className="object-contain" />
              </div>
              <figcaption className="mt-2 text-sm">v2 · extended C, “Factory” set small below</figcaption>
            </figure>
          </div>
          <p className="mt-1 text-xs text-[#0213FF]/70">Generated with GPT Image 2.6 Sunburst · awaiting SVG</p>
        </div>
        <div className="md:col-span-2">
          <div className="flex aspect-[21/9] items-center justify-center rounded-2xl bg-[#0213FF] p-10 text-[#E7FF07]">
            <BlockWordmark className="w-[78%]" />
          </div>
          <p className="mt-2 text-sm">E · Custom hand-cut blocks (recommended)</p>
        </div>
        <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-white p-10 text-[#0213FF] ring-1 ring-black/10">
          <BlockWordmark stacked className="w-[52%]" />
        </div>
        <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-[#000AA8] p-10 text-white">
          <BlockWordmark stacked className="w-[52%]" />
        </div>
        {options.map((o) => (
          <div key={o.name}>
            <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-[#0213FF] p-8 text-white">
              <Wordmark fontClass={o.cls} className="text-[clamp(2rem,5.4vw,4.2rem)]" />
            </div>
            <p className="mt-2 text-sm">{o.name}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-14 text-sm font-semibold uppercase tracking-widest">Palette</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {palette.map((c) => (
          <div
            key={c.hex}
            className={`flex aspect-square flex-col justify-end rounded-2xl border border-black/5 p-3 text-sm ${c.text}`}
            style={{ background: c.hex }}
          >
            <span className="font-semibold">{c.name}</span>
            <span className="font-mono text-xs opacity-80">{c.hex}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
