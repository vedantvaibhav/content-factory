import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Hero storyboard" };

const scenes = [
  { key: "neonshop", name: "Gadget shop", outfit: "Green track jacket", light: "Acid-green spill from the stall; one small red neon", swatch: "#7be04a", fav: true },
  { key: "graffiti-cf", name: "Back alley", outfit: "Rust corduroy", light: "One fluorescent tube on him and the cat; CONTENT FACTORY graffiti", swatch: "#e9823a", fav: true },
  { key: "dustyroom", name: "Dusty room", outfit: "Oatmeal knit", light: "One dusty sunbeam and a brass lamp; everything else black", swatch: "#c99a4b", fav: true },
  { key: "plantshop", name: "Plant shop", outfit: "Rust corduroy", light: "Warm glow under the awning; one pink neon high in the dark", swatch: "#e8548c", fav: true },
  { key: "cafe", name: "Corner café", outfit: "Mustard vest", light: "Warm café window; navy street with two lamp glows", swatch: "#f0a24a" },
  { key: "rowhouses", name: "Row houses", outfit: "Oatmeal knit", light: "One street-lamp cone straight down; midnight-blue houses", swatch: "#3a5bd0" },
  { key: "office", name: "Office at night", outfit: "Mustard vest", light: "Desk lamp pool, blue monitors in the dark, backlit CONTENT FACTORY sign", swatch: "#4a7bff", isNew: true },
  { key: "tree", name: "Under the tree", outfit: "Oatmeal knit", light: "Paper lantern and fireflies; CONTENT FACTORY carved in the bark", swatch: "#e8c25a", isNew: true },
  { key: "laundromat", name: "Laundromat, 2am", outfit: "Green track jacket", light: "Aqua washer glow and an aqua CONTENT FACTORY neon", swatch: "#2fd0b5", isNew: true },
  { key: "rooftop", name: "Rooftop, full moon", outfit: "Rust corduroy", light: "Silver moon rim, warm bulb string, CONTENT FACTORY water tower", swatch: "#c9d4ff", isNew: true },
  { key: "busstop", name: "Bus stop in the rain", outfit: "Oatmeal knit", light: "Backlit CONTENT FACTORY ad panel; rain streaks and puddles", swatch: "#e6eef5", isNew: true },
  { key: "records", name: "Record store", outfit: "Mustard vest", light: "Deep-red CONTENT FACTORY neon and a glowing turntable", swatch: "#ff3b2f", isNew: true },
  { key: "tvroom", name: "TV glow + the dog", outfit: "Green track jacket", light: "Flickering TV blue; golden retriever asleep on his shoe", swatch: "#3d6cff", isNew: true },
  { key: "greenhouse", name: "Greenhouse + the cat", outfit: "Rust corduroy", light: "Magenta grow light; ginger cat in the leaves; painted sign", swatch: "#d94bff", isNew: true },
];

export default function Storyboard() {
  return (
    <main className="min-h-svh bg-[#0b0b0d] px-4 py-10 text-white sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-white/60">Hero storyboard · v5 · 14 scenes · for approval</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
        He stays put. The world slides by.
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-white/75">
        The worlds now match his Pixar softness: simple shapes, mostly black, one pool of light on him, and real
        depth with a dark foreground silhouette, him in the light, and the background fading into haze.
      </p>

      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-widest">Animated draft · 15 scenes · 42s loop</h2>
        <p className="mt-1 max-w-2xl text-sm text-white/70">
          Layered build: 15 empty sets slide past as one strip while the character layer stays pinned to the same
          pixels. His outfit and the light on him change as each seam passes behind him. Seedance 480p draft for the
          scroll loops, so he&apos;s softer than the sets.
        </p>
        <video
          className="mt-4 aspect-video w-full max-w-5xl rounded-xl bg-black"
          src="/hero-loop/hero-loop-draft.mp4"
          poster="/hero-loop/hero-loop-poster.jpg"
          controls
          autoPlay
          muted
          loop
          playsInline
        />
      </section>

      <div className="mt-10 grid gap-x-6 gap-y-10 lg:grid-cols-2">
        {scenes.map((s, i) => (
          <section key={s.key}>
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest">
              <span className="inline-block size-3 rounded-full" style={{ background: s.swatch }} aria-hidden="true" />
              {String(i + 1).padStart(2, "0")} · {s.name}
              {s.fav ? <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] tracking-wider">YOUR PICK</span> : null}
              {s.isNew ? <span className="rounded-full bg-[#E7FF07] px-2 py-0.5 text-[10px] tracking-wider text-black">NEW</span> : null}
            </h2>
            <div className="relative mt-3 aspect-video overflow-hidden rounded-xl bg-white/5">
              <Image src={`/storyboard/v5/${s.key}.png`} alt={`${s.name} frame`} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <p className="mt-2 text-sm text-white/70">{s.light}</p>
            <p className="mt-0.5 text-xs text-white/50">Wearing: {s.outfit}</p>
          </section>
        ))}
      </div>

      <section className="mt-14 max-w-3xl rounded-2xl border border-white/20 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-widest">What happens next</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-white/80">
          <li>Approve the look (and swap any scene).</li>
          <li>Seedance draft: a cheap 480p test of the slide and outfit swap between two frames.</li>
          <li>Approve the motion.</li>
          <li>
            Blender: one rigged character with a looping scroll, four outfits, six simple sets on a sliding track,
            each with one key light, rendered as a seamless loop.
          </li>
        </ol>
      </section>

      <details className="mt-10 max-w-5xl">
        <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest text-white/70">
          Earlier rounds (v4 maximal sets, v3 surreal, v2 natural light)
        </summary>
        {["v4/storyboard-v4-picks.jpg", "v3/storyboard-v3-picks.jpg", "v2/storyboard-v2-picks.jpg"].map((src) => (
          <div key={src} className="relative mt-3 aspect-[1800/1518] w-full overflow-hidden rounded-xl">
            <Image src={`/storyboard/${src}`} alt="Earlier storyboard round" fill sizes="100vw" className="object-contain" />
          </div>
        ))}
      </details>
    </main>
  );
}
