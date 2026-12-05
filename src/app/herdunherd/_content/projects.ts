/**
 * Dummy portfolio for the herdunherd prototype.
 * Every brand below is invented and every number is illustrative. Replace before launch.
 */
import type { Motif } from "../_components/pixel-art";

export type Pillar = "Social" | "Film";

export type Project = {
  slug: string;
  client: string;
  title: string;
  pillar: Pillar;
  format: string;
  ratio: string;
  length: string;
  /** Pixel sprite used as placeholder artwork. */
  art: Motif;
  /** Wide tiles span half the grid on the homepage and work index. */
  wide?: boolean;
  /** One line each, shown on the tile hover. */
  herd: string;
  move: string;
  /** Case study copy: context → the herd → our move → the work → results. */
  context: string;
  herdList: string[];
  moveLong: string;
  work: string;
  deliverables: string[];
  results: { v: string; k: string }[];
  year: string;
};

export const projects: Project[] = [
  {
    slug: "halden-oat-milk-explained-badly",
    client: "Halden Oat",
    title: "Milk, Explained Badly",
    pillar: "Film",
    format: "Brand film",
    ratio: "16:9",
    length: "1:00",
    art: "milk",
    wide: true,
    herd: "Slow-mo pours and sunny oat fields.",
    move: "A deadpan scientist who explains oat milk, badly, for a full minute.",
    context:
      "Halden had a better oat milk and an ad budget that looked like everyone else's. Their category spends most of its money on farms at sunrise.",
    herdList: ["Slow-motion pours into a latte", "Golden oat fields at sunrise", "A barista nodding at the camera"],
    moveLong:
      "We cast a scientist who is very sure of himself and wrong about everything. He explains oat milk with diagrams, models and one small fire. The product is the only thing in the film that works.",
    work: "One 60-second hero film, three 15-second cutdowns and a set of diagram stills for the feed.",
    deliverables: ["Hero film 1:00", "3 × 0:15 cutdowns", "12 feed stills", "Subtitled masters"],
    results: [
      { v: "2.4M", k: "views in the first two weeks" },
      { v: "71%", k: "watched to the end" },
      { v: "3×", k: "saves compared with their last campaign" },
    ],
    year: "2026",
  },
  {
    slug: "sora-cycling-commute-diaries",
    client: "Sora Cycling",
    title: "Commute Diaries",
    pillar: "Social",
    format: "Reel series",
    ratio: "9:16",
    length: "0:15",
    art: "bike",
    herd: "Golden-hour climbs in lycra.",
    move: "Rain, traffic and a very wet sandwich.",
    context:
      "Sora makes rain gear for people who ride to work. Every cycling brand they compete with posts mountain passes at golden hour.",
    herdList: ["Drone shots of mountain climbs", "Lycra and sunglasses", "Inspirational voiceover"],
    moveLong:
      "We followed six real commuters for a month and kept only the worst weather. Each reel is one honest commute, timestamped, with the jacket doing its job in the background.",
    work: "A weekly series of 15-second reels, shot on phones by the riders and finished by us.",
    deliverables: ["24 reels", "Rider kit and shot list", "Weekly edit and captioning"],
    results: [
      { v: "+38%", k: "follower growth in the first month" },
      { v: "6.1%", k: "average engagement rate" },
      { v: "24", k: "reels shipped in eight weeks" },
    ],
    year: "2026",
  },
  {
    slug: "bramble-skin-ingredient-file",
    client: "Bramble Skin",
    title: "The Ingredient File",
    pillar: "Social",
    format: "Carousel series",
    ratio: "4:5",
    length: "6 slides",
    art: "flask",
    herd: "Flat-lays on beige linen.",
    move: "Each ingredient shot like evidence.",
    context:
      "Bramble's products have short ingredient lists, and they wanted people to read them. Skincare feeds are mostly flat-lays on linen.",
    herdList: ["Bottles on beige linen", "Dried flowers in the corner", "Serif quote over a soft gradient"],
    moveLong:
      "We treated every ingredient as an exhibit in a case file: tagged, numbered, photographed under hard light, with a short note on what it does and why it's there.",
    work: "A carousel per ingredient, plus a pinned index post that links the whole file together.",
    deliverables: ["14 carousels", "Evidence-tag design system", "Studio photography"],
    results: [
      { v: "4.8×", k: "more saves than their average post" },
      { v: "41%", k: "of viewers swiped to the last slide" },
      { v: "14", k: "carousels in the file" },
    ],
    year: "2026",
  },
  {
    slug: "koto-ramen-nine-second-menu",
    client: "Koto Ramen",
    title: "The 9-Second Menu",
    pillar: "Social",
    format: "Reel",
    ratio: "9:16",
    length: "0:09",
    art: "ramen",
    herd: "Noodle-pull close-ups.",
    move: "The whole menu, one bowl, nine seconds.",
    context: "A three-location ramen shop that wanted more people through the door on weeknights.",
    herdList: ["Slow noodle pulls", "Steam in backlight", "Chopsticks lifting an egg"],
    moveLong:
      "One locked-off shot of one bowl. Every second, a hand swaps one topping, so the entire menu plays in nine seconds. It loops cleanly, so people watch it three times.",
    work: "One hero reel, plus versions for each location with its own address card.",
    deliverables: ["Hero reel 0:09", "3 location versions", "Menu stills"],
    results: [
      { v: "1.1M", k: "plays on a 4k-follower account" },
      { v: "+22%", k: "weeknight covers over the next month" },
      { v: "2.7", k: "average loops per viewer" },
    ],
    year: "2026",
  },
  {
    slug: "nimbus-bank-receipts",
    client: "Nimbus Bank",
    title: "Receipts",
    pillar: "Social",
    format: "Ad creative kit",
    ratio: "9:16 · 1:1",
    length: "×24",
    art: "receipt",
    herd: "Smiling phones and floating coins.",
    move: "Receipts, written like poems.",
    context: "A new current account with a spending tracker, launching into a market full of fintech ads that look the same.",
    herdList: ["A phone held up to the camera", "3D coins floating around it", "\"Banking, but better\""],
    moveLong:
      "We wrote short poems as till receipts. Each one is a real month of spending that tells a small story, and the tracker is the thing that noticed.",
    work: "A paid social kit of 24 receipt ads in two ratios, with static and motion versions.",
    deliverables: ["24 ad creatives", "Static + motion", "Copy bank of 60 receipts"],
    results: [
      { v: "−31%", k: "cost per sign-up against their old creative" },
      { v: "2.3%", k: "click-through rate" },
      { v: "60", k: "receipts written" },
    ],
    year: "2026",
  },
  {
    slug: "ostra-eyewear-try-on",
    client: "Ostra Eyewear",
    title: "Try-On",
    pillar: "Social",
    format: "Reel",
    ratio: "9:16",
    length: "0:20",
    art: "glasses",
    herd: "Mirror selfies in every frame.",
    move: "The glasses try on people.",
    context: "An online-first glasses brand that needed a launch reel for a new collection.",
    herdList: ["Mirror selfies", "Swipe-to-switch frames", "\"Which one should I get?\""],
    moveLong:
      "We flipped the try-on. The camera sits behind the glasses, and they go looking for the right face, rejecting a few people along the way.",
    work: "A 20-second launch reel, a frame-by-frame carousel and six short loops for stories.",
    deliverables: ["Launch reel 0:20", "1 carousel", "6 story loops"],
    results: [
      { v: "880k", k: "views in launch week" },
      { v: "+19%", k: "home try-on requests" },
      { v: "9", k: "assets from one shoot day" },
    ],
    year: "2026",
  },
  {
    slug: "tallow-candles-burn-time",
    client: "Tallow Candles",
    title: "Burn Time",
    pillar: "Social",
    format: "Reel",
    ratio: "9:16",
    length: "0:15",
    art: "candle",
    herd: "Cosy candle B-roll and a jazz loop.",
    move: "One unbroken four-hour burn, cut to fifteen seconds.",
    context: "Tallow's candles burn longer than most, and they had no good way to show it.",
    herdList: ["Cosy blanket and a mug", "Slow pan across the label", "Lo-fi jazz"],
    moveLong:
      "We lit one candle and filmed it for four hours without a cut, then sped it up to fifteen seconds with a running clock. The claim proves itself.",
    work: "One reel per scent, each with its real burn time on screen.",
    deliverables: ["8 scent reels", "Time-lapse rig", "Product stills"],
    results: [
      { v: "5.2%", k: "add-to-cart rate from the reels" },
      { v: "32h", k: "of footage filmed" },
      { v: "8", k: "scents covered" },
    ],
    year: "2026",
  },
  {
    slug: "pell-running-last-place",
    client: "Pell Running",
    title: "Last Place",
    pillar: "Film",
    format: "Launch film",
    ratio: "16:9",
    length: "1:30",
    art: "shoe",
    wide: true,
    herd: "Slow-motion finish lines and a winner's roar.",
    move: "We follow the runner who finishes last, and make her the hero.",
    context: "Pell makes shoes for beginners. Running ads almost always star the person who wins.",
    herdList: ["Slow-motion finish line", "A winner's roar", "\"Push your limits\""],
    moveLong:
      "We followed one runner through her first race, from the start to the moment she finished in eighth place. The crowd is still there when she crosses.",
    work: "A 90-second launch film, a 30-second cutdown and a six-part story series.",
    deliverables: ["Launch film 1:30", "Cutdown 0:30", "6-part story series"],
    results: [
      { v: "3.9M", k: "views across platforms" },
      { v: "48k", k: "shares" },
      { v: "+27%", k: "beginner-range sales in launch month" },
    ],
    year: "2026",
  },
  {
    slug: "voltine-kettle-the-job",
    client: "Voltine",
    title: "The Job",
    pillar: "Film",
    format: "Product film",
    ratio: "16:9",
    length: "0:45",
    art: "kettle",
    wide: true,
    herd: "Steam, a sunrise and a cup of tea.",
    move: "A kettle, filmed like a heist.",
    context: "A smart kettle that boils in 90 seconds, launching against brands that sell mornings, not speed.",
    herdList: ["Steam against a window", "Sunrise kitchen", "A hand wrapping round a mug"],
    moveLong:
      "We shot the 90-second boil as a heist: a crew, a countdown and a plan that has to work before the toast pops.",
    work: "A 45-second product film, a 15-second cutdown and a set of crew portraits.",
    deliverables: ["Product film 0:45", "Cutdown 0:15", "Stills"],
    results: [
      { v: "1.6M", k: "views on launch day" },
      { v: "64%", k: "watched to the end" },
      { v: "+40%", k: "pre-orders against forecast" },
    ],
    year: "2026",
  },
  {
    slug: "pairless-one-sock",
    client: "Pairless",
    title: "One Sock",
    pillar: "Social",
    format: "Campaign kit",
    ratio: "4:5 · 9:16",
    length: "×18",
    art: "sock",
    herd: "Matching outfits and a discount code.",
    move: "A missing-person campaign for lost socks.",
    context: "A sock subscription that sends odd pairs on purpose.",
    herdList: ["Outfit-of-the-day posts", "\"Use code SOCKS20\"", "Flat-lay of folded pairs"],
    moveLong:
      "We ran a missing-sock campaign: posters, a hotline voicemail and reunions filmed like the news. Every lost sock was a reason to subscribe.",
    work: "A campaign kit of 18 assets across reels, posters and stories.",
    deliverables: ["6 reels", "8 posters", "4 story sets"],
    results: [
      { v: "+52%", k: "subscriptions in campaign month" },
      { v: "11k", k: "user posts with the hashtag" },
      { v: "18", k: "assets in the kit" },
    ],
    year: "2026",
  },
  {
    slug: "fernway-coffee-decaf-detective",
    client: "Fernway Coffee",
    title: "The Decaf Detective",
    pillar: "Social",
    format: "Reel series",
    ratio: "9:16",
    length: "8 × 0:30",
    art: "magnifier",
    herd: "Latte art in slow motion, again.",
    move: "A trench-coated investigator who can't tell their decaf from the real thing.",
    context: "Fernway launched a decaf that tastes like coffee. Nobody believes decaf ads, so we stopped making one.",
    herdList: ["Latte art pours", "Beans tumbling in slow motion", "Cosy mugs by a rainy window"],
    moveLong:
      "A noir detective runs blind taste tests on strangers, convinced someone is lying. Every episode ends with the suspect asking where to buy it.",
    work: "Eight 30-second episodes, a case-file carousel and a pinned trailer.",
    deliverables: ["8 × 0:30 reels", "Case-file carousel", "Trailer 0:15", "Story stickers"],
    results: [
      { v: "5.1M", k: "views across the series" },
      { v: "18%", k: "of viewers watched three or more episodes" },
      { v: "+42%", k: "decaf sales in launch month" },
    ],
    year: "2026",
  },
  {
    slug: "mallow-dog-food-good-boy-reviews",
    client: "Mallow",
    title: "Good Boy Reviews",
    pillar: "Social",
    format: "Static + reels",
    ratio: "4:5",
    length: "Always-on",
    art: "bone",
    herd: "Dogs running through fields in golden light.",
    move: "Dogs review the food like restaurant critics, scorecards and all.",
    context: "Pet food ads are a wall of happy dogs. Mallow wanted to sound like the one brand that isn't trying so hard.",
    herdList: ["Golden-hour fields", "Vet in a white coat", "Ingredients falling in slow motion"],
    moveLong:
      "Each week a different dog gets a critic's byline and a five-star scale. We cut their reactions like a food show and let the owners write the reviews.",
    work: "A weekly review format with a recurring scorecard template and community submissions.",
    deliverables: ["Weekly review reel", "Scorecard template", "UGC brief", "12 statics a month"],
    results: [
      { v: "62k", k: "owners submitted their dogs" },
      { v: "9.4%", k: "average engagement rate" },
      { v: "4×", k: "follower growth in six months" },
    ],
    year: "2025",
  },
  {
    slug: "quill-notebooks-blank-page",
    client: "Quill",
    title: "Blank Page Week",
    pillar: "Film",
    format: "Launch film",
    ratio: "16:9",
    length: "1:30",
    art: "notebook",
    wide: true,
    herd: "Flat lays of notebooks next to a croissant.",
    move: "A 90-second film where nothing is written at all, and you can't look away.",
    context: "Quill makes notebooks for people who are scared of the first page. The category sells stationery as decoration.",
    herdList: ["Desk flat lays", "Hand-lettered quotes", "A latte beside the notebook, always"],
    moveLong:
      "We filmed seven people trying to start writing in a new notebook. Ninety seconds of hesitation, false starts and one brave line. The tagline lands on the first mark.",
    work: "One launch film, a set of 'first line' cutdowns and an open call for readers' first pages.",
    deliverables: ["Launch film 1:30", "7 × 0:10 cutdowns", "OOH stills", "Community call-out"],
    results: [
      { v: "1.2M", k: "views on the launch film" },
      { v: "14k", k: "first pages shared by readers" },
      { v: "Sold out", k: "launch edition in nine days" },
    ],
    year: "2026",
  },
  {
    slug: "hush-audio-silent-commute",
    client: "Hush Audio",
    title: "The Silent Commute",
    pillar: "Film",
    format: "Product film",
    ratio: "16:9",
    length: "0:45",
    art: "headphones",
    herd: "Someone closing their eyes and smiling on a train.",
    move: "The loudest city in the world, with the sound fully off for 45 seconds.",
    context: "Every headphone ad shows the same blissed-out commuter. Hush had real noise cancelling and wanted to prove it.",
    herdList: ["Eyes closed on a train", "Colourful sound waves", "Dancing alone in a kitchen"],
    moveLong:
      "We shot rush hour in the busiest junction we could find, then muted everything. Captions describe what you would be hearing. The product only appears at the end.",
    work: "One product film, a silent vertical cut and a set of caption-only statics.",
    deliverables: ["Product film 0:45", "Silent vertical 0:20", "Caption statics", "Sound-on director's cut"],
    results: [
      { v: "3.8M", k: "silent views" },
      { v: "64%", k: "watched with sound off, as planned" },
      { v: "+27%", k: "search for the product name" },
    ],
    year: "2025",
  },
  {
    slug: "tansy-tea-steep-talk",
    client: "Tansy Tea",
    title: "Steep Talk",
    pillar: "Social",
    format: "Carousel series",
    ratio: "4:5",
    length: "Weekly",
    art: "teacup",
    herd: "Steam rising off a cup in the morning light.",
    move: "Three-minute advice columns, timed exactly to how long the tea steeps.",
    context: "Tansy wanted its teas to feel like a ritual, not a wellness trend.",
    herdList: ["Steam in morning light", "Wellness affirmations", "Flat lays with dried flowers"],
    moveLong:
      "Every carousel is a three-minute read, the steep time of the tea it features. Readers send in problems and an agony aunt answers while the kettle cools.",
    work: "A weekly advice-column carousel and a reader question box.",
    deliverables: ["Weekly carousel", "Question box stories", "Seasonal print zine"],
    results: [
      { v: "31%", k: "save rate on carousels" },
      { v: "8.6k", k: "questions sent in" },
      { v: "2.3×", k: "repeat purchase rate" },
    ],
    year: "2026",
  },
  {
    slug: "hollo-plants-support-group",
    client: "Hollo Plants",
    title: "Plant Parent Support Group",
    pillar: "Social",
    format: "Reels",
    ratio: "9:16",
    length: "Weekly",
    art: "plant",
    herd: "Perfect jungles in perfect apartments.",
    move: "A support group for people who keep killing their plants.",
    context: "Most of Hollo's buyers are beginners. The category only shows experts with flawless homes.",
    herdList: ["Jungle apartments", "Watering in slow motion", "Shelfies with perfect light"],
    moveLong:
      "Folding chairs, bad coffee and a circle of plant killers sharing their stories. A host from Hollo talks each one through what went wrong.",
    work: "A weekly support-group reel and a 'confession' sticker for stories.",
    deliverables: ["Weekly reel", "Confession stickers", "Care-card statics"],
    results: [
      { v: "740k", k: "average views per episode" },
      { v: "−38%", k: "returns for dead plants" },
      { v: "11k", k: "confessions submitted" },
    ],
    year: "2025",
  },
];

export const featured = [
  "halden-oat-milk-explained-badly",
  "fernway-coffee-decaf-detective",
  "bramble-skin-ingredient-file",
  "pell-running-last-place",
  "koto-ramen-nine-second-menu",
  "quill-notebooks-blank-page",
  "sora-cycling-commute-diaries",
  "nimbus-bank-receipts",
  "ostra-eyewear-try-on",
  "tallow-candles-burn-time",
].map((s) => projects.find((p) => p.slug === s)!);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** How a project's thumbnail is framed: a film still, a phone-sized reel, or a carousel slide. */
export type FrameKind = "film" | "reel" | "carousel";

export function frameKind(p: Project): FrameKind {
  if (p.ratio.startsWith("16:9")) return "film";
  if (p.ratio.startsWith("4:5")) return "carousel";
  return "reel";
}

/** Spec thumbnails, generated as black-and-white film stills (public/herdunherd/work). */
export function thumbOf(p: Project) {
  return `/herdunherd/work/${p.slug}.jpg`;
}
