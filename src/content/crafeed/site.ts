/**
 * Crafeed: every piece of content from crafeed.com, in one place.
 *
 * Captured 5 Dec 2026. Copy is verbatim from the live site (typos included, see
 * docs/crafeed/inventory.md for the list of suggested fixes). Images live in
 * public/crafeed/legacy/, mirroring the original /assets/images/ paths.
 *
 * Pages read from here only, so a new visual direction never has to touch copy.
 */

import { fbVsGoogleBody, personalBrandBody, podcastBody, seoBody, privacyBody, termsBody, type Block } from "./longform";

const img = (p: string) => `/crafeed/legacy/${p}`;

/* ------------------------------------------------------------------ brand */

export const brand = {
  name: "Crafeed",
  legalName: "Crafeed (Ikigai Chase)",
  /** Full-colour lockup: chevron + wordmark, navy-to-blue gradient. 1267×221. */
  logo: img("Logo/1x/Asset1.png"),
  /** Small lockup used in the footer. 150×26. */
  logoSmall: img("Logo/1x/logo-1.png"),
  favicon: {
    apple: img("favicon_io/apple-touch-icon.png"),
    x32: img("favicon_io/favicon-32x32.png"),
    x16: img("favicon_io/favicon-16x16.png"),
  },
  /** Colours sampled from the logo and the live stylesheet. Kept intact. */
  colors: [
    { name: "Navy", hex: "#052b62", use: "Deep brand navy (wordmark start, dark sections)" },
    { name: "Royal", hex: "#0458ac", use: "Primary blue (buttons, links)" },
    { name: "Steel", hex: "#2c6094", use: "Secondary blue (headings, accents)" },
    { name: "Chevron", hex: "#1a8cff", use: "Bright chevron blue in the mark" },
    { name: "Teal", hex: "#00a8ba", use: "Accent (gradient buttons, highlights)" },
    { name: "Aqua", hex: "#4cdcec", use: "Light accent (gradient end)" },
    { name: "Ice", hex: "#cee5fb", use: "Pale blue (menu, soft panels)" },
    { name: "Ink", hex: "#323232", use: "Body text" },
    { name: "Paper", hex: "#fffef9", use: "Warm white background" },
  ],
  fonts: [{ name: "Poppins", weights: [200, 400, 500, 600, 700], source: "Google Fonts" }],
  seo: {
    title: "Crafeed |Performance Marketing Experts India | D2C ROI Consultants",
    oldTitle: "Omni-channel marketing, B2B marketing, data-driven marketing, AI-based media performance | Crafeed",
    description: "",
  },
} as const;

/* -------------------------------------------------------------- navigation */

export const nav = [
  { label: "Work", href: "/crafeed/work" },
  { label: "Services", href: "/crafeed/services" },
  { label: "About", href: "/crafeed/about" },
  { label: "Blog", href: "/crafeed/blog" },
] as const;

export const cta = { label: "Free Audit", href: "/crafeed/contact" } as const;

/* ------------------------------------------------------------------- hero */

export const hero = {
  title: ["Performance", "Marketing", "Studio"],
  body: "We’re a Paid Ads, Creative, and Shopify agency built to drive clicks, conversions, and conversations — all under one roof.",
  button: { label: "See our work", href: "/crafeed/work" },
};

/** The two scrolling columns of result cards beside the hero. `bg` is each card's own colour. */
export const resultCards = [
  { brand: "Cosmix", result: "↑140% Increase in CVR", image: img("scroller/cosmix.webp"), tile: "/crafeed/art/hero-cosmix.jpg", bg: "#ae7e63" },
  { brand: "CountryBean", result: "↑50% AOV lift in 3 months", image: img("scroller/country.webp"), tile: "/crafeed/art/tile-countrybean.jpg", bg: "#f2ebdd" },
  { brand: "SleepyOwl", result: "↓45% drop in CAC", image: img("scroller/sleepy.webp"), tile: "/crafeed/art/tile-sleepyowl.jpg", bg: "#f3feef" },
  { brand: "Dekor Company", result: "↑127% increase in revenue 1 year period", image: img("scroller/Dekor.webp"), tile: "/crafeed/art/hero-dekor.jpg", bg: "#a43949" },
  { brand: "Perfora", result: "↓30% drop in CAC", image: img("scroller/perfora.webp"), tile: "/crafeed/art/tile-perfora.jpg", bg: "#8cbfd2" },
  { brand: "Starstruck", result: "↑50% AOV lift in 4 months", image: img("scroller/starstruck.jpg"), tile: "/crafeed/art/tile-starstruck.jpg", bg: "#cceafc" },
] as const;

/* ----------------------------------------------------------------- clients */

/** "Brands We’ve Partnered With": 42 logos, in the order the live site shows them. */
export const clients = {
  title: "Brands We’ve Partnered With",
  logos: [
    ["McLeod Russel", "mcleod.png"], ["Polka", "polka.png"], ["VS Mani", "vsmani.png"], ["Juicy Chemistry", "juicy.png"],
    ["Perfora", "perfora.png"], ["Beco", "beco.png"], ["Starstruck", "003-starstuck.jpg"], ["Ketofy", "ketofy.png"],
    ["Phool", "phool.png"], ["Wellversed", "wellversed.png"], ["Tuna", "Tuna.avif"], ["Animall", "animall.png"],
    ["Raisin", "Raisin.png"], ["Knya", "knya.png"], ["Dekor", "dekor.png"], ["Heelium", "heelium.png"],
    ["Petsy", "petsy.png"], ["Sleepy Owl", "sleepy_owl.png"], ["Gudhgrams", "gudhgrams.png"], ["Awear Beauty", "awear_beauty.png"],
    ["Art of Living", "art_of_living.png"], ["Dressfolk", "dressfolk.png"], ["Newton School", "NewtonSchool_11.png"], ["S Health", "s_healt.png"],
    ["Gush", "gush.png"], ["Elefant", "elefant.png"], ["Aliste", "aliste.png"], ["Calcutta", "calcutta.png"],
    ["Chaika", "chaika.png"], ["Clearica", "clearica.png"], ["Country Bean", "countryBean.png"], ["Curious", "curious.png"],
    ["Infiniti", "infiniti.png"], ["Maintain", "maintain.png"], ["NeceSera", "necesera.png"], ["The Plated Project", "plated.png"],
    ["Samah", "samah.png"], ["Sanfe", "sanfe.png"], ["Talisman", "Talisman.png"], ["Tipsy", "tipsy.png"],
    ["Odd Giraffe", "giraffe.png"], ["Hesthetic", "hesthetic.png"],
  ].map(([name, file]) => ({ name, src: img(`client/${file}`) })),
};

/* ------------------------------------------------------------------- story */

export const story = {
  title: "Our Story",
  body: "We're a group of creative misfits who love thinking outside the box, tinkering, experimenting, dreaming, and – most importantly – working with cool people chasing ROI.",
  image: img("ourstory-collage.png"),
  stats: [
    { value: "120+", label: "Clients", note: "Ambitious brands that keep us going and motivated." },
    { value: "5.2", label: "Average ROAs", note: "Harvey says, \"It's not bragging if it's true\"." },
    { value: "30M+", label: "Ad Spends Handled", note: "Déjà vu! We are in the process of building some Unicorns." },
    { value: "7K+", label: "Cups of Chai", note: "How else can we kickstart the creative process of making your brand go viral?" },
  ],
};

/* ---------------------------------------------------------------- partners */

export const platformPartners = {
  title: "Our Trusted Partners",
  logos: [
    { name: "Google Partner", src: img("partners/google-premier.png") },
    { name: "Shopify Partner", src: img("partners/shopify.svg") },
    { name: "Meta Business Partner", src: img("partners/meta.svg") },
    { name: "HubSpot Partners", src: img("partners/hubspot.svg") },
    { name: "Amazon Ads", src: img("partners/amazonads.png") },
    { name: "TikTok Partner", src: img("partners/Tiktok.png") },
  ],
};

/** The two partner badges shown above the home headline. */
export const partnerBadges = platformPartners.logos.filter((l) => /Meta|Shopify/.test(l.name));

/* ---------------------------------------------------------------- services */

export const services = {
  title: "Our Services",
  items: [
    {
      slug: "paid-ads",
      photo: "/crafeed/art/pill-paid-ads.jpg",
      title: "Paid Ads",
      icon: img("Logo/paid.png"),
      body: "We plan, execute, and optimize paid advertising campaigns across platforms like Meta, Google, LinkedIn, Amazon, and TikTok. From building high-converting funnels to scaling budgets profitably, we focus on driving real ROI — not just clicks.",
    },
    {
      slug: "creative-strategy",
      photo: "/crafeed/art/pill-creative-strategy.jpg",
      title: "Creative Strategy",
      icon: img("Logo/creative.png"),
      body: "We don’t just make pretty ads — we craft messaging and visuals that move people to action. Our creative strategy blends storytelling, performance insights, and audience psychology to create campaigns that truly resonate (and convert).",
    },
    {
      slug: "amazon-marketplace",
      photo: "/crafeed/art/pill-amazon-marketplace.jpg",
      title: "Amazon Marketplace",
      icon: img("Logo/amazon.png"),
      body: "From product listings and A+ content to sponsored ads and SEO optimization, we help brands grow their Amazon storefronts, boost visibility, and maximize sales in the world’s biggest marketplace.",
    },
    {
      slug: "quick-commerce",
      photo: "/crafeed/art/pill-quick-commerce.jpg",
      title: "Quick Commerce",
      icon: img("Logo/commerce.png"),
      body: "We help brands tap into the fast-growing quick commerce platforms like Blinkit, Zepto, and Instamart. From listing optimization to performance marketing, we ensure your products are seen — and delivered — faster than ever.",
    },
    {
      slug: "retention-marketing",
      photo: "/crafeed/art/pill-retention-marketing.jpg",
      title: "Retention Marketing (Email & SMS)",
      icon: img("Logo/reten.png"),
      body: "From email and SMS flows to loyalty programs and winback campaigns — we build data-driven retention strategies that boost LTV, reduce churn, and keep your customers coming back.",
    },
    {
      slug: "shopify-development",
      photo: "/crafeed/art/pill-shopify-development.jpg",
      title: "Shopify Development",
      icon: img("Logo/shop.png"),
      body: "We design and develop Shopify stores that are not just beautiful but built for scale. From custom themes and UX improvements to CRO best practices, we ensure your online store converts visitors into loyal customers.",
    },
  ],
};

/* ------------------------------------------------------------- case studies */

export type CaseStudy = {
  slug: string;
  legacyPath: string;
  client: string;
  emoji: string;
  headline: string;
  /** Headline metric pulled out of the title, for cards and stats. */
  metric: string;
  summary: string;
  /** Original card photo from crafeed.com. */
  card: string;
  /** Card art made in Sloosh (3D still life, no client marks). */
  art: string;
  /** Square Sloosh tile for the Work grid (1:1, made to fit). */
  square: string;
  cover: string;
  challenge: string[];
  result: string;
};

export const work = {
  eyebrow: "Proven Performance",
  title: "Real Results That Drive Revenue",
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "cosmix",
    legacyPath: "/case-study-cosmix/",
    client: "Cosmix",
    emoji: "🌿",
    headline: "7x Growth in Shopify Revenue",
    metric: "7×",
    summary:
      "Crafeed partnered with Cosmix to supercharge their D2C performance. We ran a full-funnel audit, revamped their paid ads strategy, and optimized creative flows to match customer intent — driving significant growth in both retention and acquisition.",
    card: img("work/cosmix.jpg"),
    art: "/crafeed/art/cs-cosmix.jpg",
    square: "/crafeed/art/wt-cosmix.jpg",
    cover: img("case-study/cosmix-cover.png"),
    challenge: [
      "When Cosmix partnered with Crafeed, they were at a crucial inflection point—strong product-market fit, but stagnant performance across paid channels. Our mandate was clear: unlock scale across acquisition and retention, without compromising on efficiency.",
      "We started with a deep full-funnel audit—uncovering gaps in ad structure, creative relevance, and landing page alignment. From there, we rebuilt their paid media strategy from the ground up across Meta and Google, using tighter audience segmentation, intent-driven creatives, and a clearer hero messaging architecture.",
      "On the creative side, we introduced a new system that combined thumb-stopping UGC with educational hooks, helping bridge the gap between awareness and trust. For returning customers, we optimized post-purchase journeys and remarketing flows, increasing returning customer rate and LTV.",
    ],
    result: "7× increase in Shopify revenue within months, a sharp drop in CAC, and a paid engine that was finally ready to scale.",
  },
  {
    slug: "necesera",
    legacyPath: "/case-study-necesera/",
    client: "NeceSera",
    emoji: "💤",
    headline: "Doubled Revenue, Lowered CPA",
    metric: "2×",
    summary:
      "Crafeed teamed up with NeceSera to scale their premium loungewear. Through strategic creative refreshes, sharper audience segmentation, and full-funnel retargeting, we built a performance engine that combined brand storytelling with data-driven results.",
    card: img("work/necesera.jpg"),
    art: "/crafeed/art/cs-necesera.jpg",
    square: "/crafeed/art/wt-necesera.jpg",
    cover: img("case-study/necesera-cover.png"),
    challenge: [
      "NeceSera approached Crafeed with a clear goal: scale their premium loungewear without losing the aspirational edge of their brand. Their challenge? Rising CPAs and stagnant performance on Meta despite strong product appeal.",
      "We started by reworking the fundamentals—revamping ad account structure, refining audience segmentation, and identifying underutilized creative angles. Our focus was to blend premium brand storytelling with data-backed performance thinking.",
      "We introduced a high-frequency creative testing system with crisp, editorial-style content, founder-led videos, and UGC tailored to different funnel stages. Paired with smarter retargeting flows and a more personalized landing page experience, we ensured that prospects were being nurtured with the right messaging at the right time.",
    ],
    result: "We doubled revenue within a few months and brought down CPAs significantly, all while strengthening NeceSera’s brand equity in a crowded category.",
  },
  {
    slug: "dressfolk",
    legacyPath: "/case-study-dressfolk/",
    client: "Dressfolk",
    emoji: "👗",
    headline: "3x ROAS in Festive Campaigns",
    metric: "3×",
    summary:
      "Dressfolk partnered with Crafeed to craft a targeted paid ads strategy. We restructured their DTC funnel, introduced festival specific saree collections with high-converting creatives, and boosted brand visibility while maintaining strong profitability.",
    card: img("work/Dressfolk.jpg"),
    art: "/crafeed/art/cs-dressfolk.jpg",
    square: "/crafeed/art/wt-dressfolk.jpg",
    cover: img("case-study/Dressfolk.png"),
    challenge: [
      "Dressfolk teamed up with Crafeed to make their festive season campaigns work harder—and smarter. Their goal was clear: drive sales during peak festive months without burning ad budgets or diluting brand positioning in the premium saree space.",
      "We started by restructuring their paid funnel across Meta and Google, tailoring each stage to match high-intent festive shopping behavior. From there, we launched limited-edition saree collections tied to cultural moments like Diwali and Karwa Chauth, and paired them with creatives that highlighted craftsmanship, tradition, and occasion-wear styling.",
      "Our creative approach focused on high-converting formats—carousel lookbooks, reel-style walkthroughs, and lifestyle UGCs shot in festive settings. Combined with a smart retargeting engine and urgency-led copy, this created the perfect blend of aspiration and action",
    ],
    result: "A 3x return on ad spend (ROAS) during the festive period—while also boosting first-time customer acquisition and brand recall in a highly competitive category.",
  },
  {
    slug: "odd-giraffe",
    legacyPath: "/case-study-odd/",
    client: "Odd Giraffe",
    emoji: "🦒",
    headline: "120% Revenue Growth",
    metric: "+120%",
    summary:
      "With Odd Giraffe, Crafeed focused on building scroll-stopping stationary creatives and playful storytelling that matched the brand's unique vibe. By blending visual content innovation with smart paid media scaling, we significantly expanded their digital footprint.",
    card: img("work/oddgiraffe.jpg"),
    art: "/crafeed/art/cs-oddgiraffe.jpg",
    square: "/crafeed/art/wt-oddgiraffe.jpg",
    cover: img("case-study/odd-cover.png"),
    challenge: [
      "Odd Giraffe—a brand known for its bold, quirky stationery—partnered with Crafeed to unlock the next phase of digital growth. The challenge? Turning great design into great performance without losing the brand’s playful spirit.",
      "We dove straight into creative innovation. Our team built a fresh bank of scroll-stopping ad creatives that captured the brand’s joyful personality—think ASMR-style unboxing videos, color-pop flatlays, and humorous, relatable copy tied to everyday chaos and planning woes.",
      "Paired with this was a tightly optimized paid media strategy across Meta and Google. We scaled winning assets with precision, expanded into new high-intent audiences, and layered in smart retargeting flows to drive conversions.",
    ],
    result: "A 120% increase in revenue, a significant boost in returning customer rate, and a stronger brand voice that stood out in a crowded category—all while keeping CACs in check.",
  },
  {
    slug: "my-avni",
    legacyPath: "/case-study-myavni/",
    client: "My Avni",
    emoji: "🌸",
    headline: "40% Boost in Retention",
    metric: "+40%",
    summary:
      "Crafeed collaborated with My Avni to sharpen their ad strategy and introduce lifecycle-based nurturing campaigns. By focusing on education-led creative and smart remarketing flows, we strengthened customer loyalty while driving steady acquisition in women.",
    card: img("work/myavni.webp"),
    art: "/crafeed/art/cs-myavni.jpg",
    square: "/crafeed/art/wt-myavni.jpg",
    cover: img("case-study/myavni-cover.png"),
    challenge: [
      "My Avni, a brand rooted in women’s health and wellness, partnered with Crafeed to strengthen both their acquisition and retention engine. While awareness was growing, repeat engagement and long-term loyalty needed a strategic push.",
      "We began by refining their paid media approach—focusing not just on clicks, but on building trust with education-led creatives. We introduced content that spoke to real pain points, demystified product use, and built authority around menstrual wellness. This created a deeper connection with the audience beyond the first purchase.",
      "Simultaneously, we implemented lifecycle-based nurturing campaigns, including personalized email flows and intelligent remarketing sequences tailored to different user cohorts—first-time buyers, high-LTV users, and dormant customers.",
    ],
    result: "A 40% uplift in retention, improved customer LTV, and a stronger, more consistent acquisition funnel—built on empathy, education, and smart segmentation.",
  },
  {
    slug: "petsy",
    legacyPath: "/case-study-petsy-new/",
    client: "Petsy",
    emoji: "🐾",
    headline: "Reduced CAC, Grew Customer Base",
    metric: "↓CAC",
    summary:
      "Petsy partnered with Crafeed to expand its online presence among pet parents. We refreshed their paid ads strategy, launched targeted product campaigns, and leveraged high-intent audiences to achieve lower acquisition costs and higher repeat purchase rates.",
    card: img("work/petsy.png"),
    art: "/crafeed/art/cs-petsy.jpg",
    square: "/crafeed/art/wt-petsy.jpg",
    cover: img("case-study/petsy-cover.png"),
    challenge: [
      "Petsy came to Crafeed with a clear goal: grow their customer base while keeping acquisition costs lean in an increasingly competitive pet care market.",
      "We started by overhauling their paid ads strategy—shifting from broad targeting to niche, high-intent audience segments like first-time pet parents, breed-specific communities, and repeat buyers of essentials. From there, we launched targeted campaigns for best-selling SKUs like supplements, grooming products, and treats, each backed by tailored creatives and sharp, benefit-led copy.",
      "Our creative direction leaned into real pet-parent moments—relatable, fun, and emotionally resonant. We also built retargeting flows based on browsing behavior and replenishment cycles to drive repeat purchases.",
    ],
    result: "Lower CACs, a significant bump in ROAS, and a rapidly growing community of loyal, repeat pet parents—all while strengthening Petsy's position as a go-to brand in the category.",
  },
];

/* ------------------------------------------------------------ partnerships */

export const partnership = {
  title: ["We Value", "Partnerships"],
  body: [
    "Incepted with the mission of bringing about the best partnership with every client we work with and show empathy towards their business which other agencies lack!",
    "We spend an ample amount of time understanding brands and ensuring that our goals are aligned.",
    "We have perfected the art of storytelling which captures audience's attention, giving them something to connect with!",
  ],
  button: { label: "Learn More", href: "/crafeed/about" },
  /** White logo tiles shown on the navy band, each linking to the brand's site. */
  brands: [
    { name: "Animall", href: "https://animall.in/", src: img("partnership/001.png") },
    { name: "Raisin", href: "https://raisinglobal.com/", src: img("partnership/002.png") },
    { name: "The Plated Project", href: "https://www.theplatedproject.com/", src: img("partnership/003.png") },
    { name: "Yumlane", href: "https://www.yumlane.in/", src: img("partnership/004.png") },
    { name: "Knya", href: "https://knya.in/", src: img("partnership/005.png") },
    { name: "Petsy", href: "https://www.petsy.online/", src: img("partnership/006.png") },
  ],
};

/* ------------------------------------------------------------ testimonials */

export const testimonials = {
  title: ["What Our Clients", "Have to Say"],
  items: [
    {
      name: "Drishti Singhal",
      company: "Perfora",
      photo: img("testimonial/Drishti.png"),
      quote:
        "Thank you Raghav, Imran and the entire team of Crafeed that works on helping us build Perfora. I have not met a team that hustles as hard as you guys and it’s been an amazing journey building & scaling this brand with you guys. You are in the truest sense a part of this journey as much as any of us. Thank you for being with us in helping us build the most loved oral care brand. To many more beautiful milestones ahead.",
    },
    {
      name: "Apurv Misal",
      company: "Phool",
      photo: img("testimonial/misal.jpeg"),
      quote:
        "PHOOL has been working with Crafeed for over a year now in driving the digital growth of the brand. What stands out is the team's focus on reinventing and applying strategies with utmost sincerity to deliver results. The team has proactively suggested changes and stepped up in times of need. Furthermore, they are always accessible and take ownership of the whatever they sign up for. The engagement has been one characterized by incremental growth filled with insights from the Crafeed team.",
    },
    {
      name: "Apurv Agarwal",
      company: "My Avni",
      photo: img("testimonial/apurv.png"),
      quote:
        "We've been working with Crafeed for almost a year now, and the results have been fantastic. Our growth has more than tripled, and their team handles everything so smoothly that we can fully focus on scaling our core operations. Highly recommend them!",
    },
    {
      name: "Manas Seth",
      company: "Gudhgrams",
      photo: img("testimonial/manas.png"),
      quote:
        "Working with Crafeed has been a solid call for us. Most agencies tend to overlook early-stage brands or do the bare minimum — but Crafeed was different. Right from the start, they showed up with intent, clarity, and a genuine drive to help us grow. It never felt like a typical client-agency setup — they really got into the weeds with us, treated Gudhgrams like their own, and have stayed hands-on through every challenge. We’re growing steadily with them, and it’s been great to have a team that’s as invested in the journey as we are.",
    },
    {
      name: "Shruti",
      company: "RangSutra",
      photo: img("testimonial/shruti.jpeg"),
      quote:
        "Partnering with Crafeed allowed us to double down on what we do best — production and product innovation — while they handled our ads like pros. Their support and results have been consistently impressive.",
    },
    {
      name: "Sinal Shah",
      company: "Petsy",
      photo: img("testimonial/shah.jpeg"),
      quote:
        "Crafeed gave us a strong first impression with their genuine, positive energy. We quickly moved all our accounts to them—a decision we’ve never regretted. Their professionalism, proactive support, and expert team have guided us through uncertainty, especially during the first COVID lockdown. Crafeed’s transparency and regular reporting are invaluable for us as a startup. Their support has been a constant source of strength, and we’re grateful to have them as a trusted partner.",
    },
  ],
};

/* ------------------------------------------------------------------- about */

export const about = {
  eyebrow: "Our Services",
  title: "The Storytellers",
  lead: "We at Crafeed focus on Creative first data driven paid ads.",
  image: img("about-side-001.png"),
  body: [
    "Disruption, Innovation, creation, and perfect execution are what we strive towards. Not only that , we take care of your business as our own.",
    "We are a team of insight-driven creators and marketers, passionate about helping brands grow, lead, and sell more. With a deep understanding of the best tools and channels in the market, we uncover hidden opportunities and craft strategies that drive real, measurable success.",
    "At Crafeed, we work with a strong sense of ownership and an obsession with excellence. Our approach is unconventional, inventive, research-led, and data-driven — making sure that when you partner with us, failure isn't an option.",
    "We believe marketing today isn’t just about the products you sell — it’s about the stories you tell. And storytelling is at the heart of everything we do.",
  ],
  manifesto: ["We are disruptors.", "We are innovators.", "We are creators.", "We are executors.", "We are Crafeed."],
  more: [
    "Our team is a conglomeration of thoughtful, empathetic and customer-centric individuals who help us meet the client expectations. We have hands-on experience in working across a string of verticals, ranging from E-commerce to the most difficult to crack BFSI sectors!",
    "Be it starting your brand marketing campaigns or solving the campaign stagnancy issue by scaling up or leveraging moment marketing, we got you covered.",
    "At Ikigai, we marry creative campaign ideas with data backed strategies. Branding and marketing worries are a thing of the past for our clients.",
  ],
  closer: "Let us create brands that will outlast us.",
};

/* ----------------------------------------------------------------- contact */

export const contact = {
  eyebrow: "Contact Us",
  title: ["Let’s Talk Over", "a Chai!"],
  body: "Let’s craft brilliance together. We usually respond within 2 business days or you can,",
  direct: "Contact Us Directly",
  icon: img("chai-icon.png"),
  fields: [
    { name: "name", label: "Name", type: "text" },
    { name: "phone", label: "Phone Number", type: "tel" },
    { name: "email", label: "Email Id", type: "email" },
    { name: "message", label: "Please share a brief description of your requirements..", type: "textarea" },
  ],
  submit: "Send",
  /** The live form POSTs name, phone, email, message to contact-form-handler.php and shows data.message. */
  legacyHandler: "https://crafeed.com/contact-form-handler.php",
  phone: { label: "+91-935 460 9592", href: "tel:+919354609592" },
  email: { label: "hello@crafeed.com", href: "mailto:hello@crafeed.com" },
  offices: [
    { city: "Pune", address: "302, 3rd Fl, Rohan Seher Ln, Baner, Pune 411045" },
    { city: "Bangalore", address: "1/1 Peridot Plaza, next to Novel Business Park, Gajendra Nagar, Adugodi, Bengaluru, Karnataka 560030" },
    { city: "UAE", address: "Office M10, Makateb Bldg, Airport Rd, Port Saeed, Dubai" },
  ],
};

/* -------------------------------------------------------------------- blog */

export type Post = {
  slug: string;
  legacyPath: string;
  /** Short title used in the page banner and breadcrumb. */
  short: string;
  title: string;
  subtitle?: string;
  /** Square card image on the blog index. */
  thumb: string;
  body: Block[];
};

export const blog = { eyebrow: "Blogs", title: "What’s New?" };

/** Order matches the live blog index. Thumbs are matched to their own post (the live site swaps two). */
export const posts: Post[] = [
  {
    slug: "potential-of-podcast-advertising",
    legacyPath: "/blog-potential-of-podcast-advertising/",
    short: "Podcast Advertising",
    title: "Potential of Podcast Advertisement",
    thumb: "/crafeed/blog-new/podcast.jpg", // made in Sloosh; original: img("blog/b3.jpg")
    body: podcastBody,
  },
  {
    slug: "fb-ads-vs-google-ads",
    legacyPath: "/blog-fb-ads-vs-google-ads/",
    short: "FB vs Google Ads",
    title: "Facebook Ads Vs Google Ads:",
    subtitle: "Which One is Right for Your Business?",
    thumb: "/crafeed/blog-new/fb-vs-google.jpg", // made in Sloosh; original: img("blog/b2.jpg")
    body: fbVsGoogleBody,
  },
  {
    slug: "how-to-create-personal-brand",
    legacyPath: "/blog-how-to-create-personal-brand/",
    short: "Personal Brand",
    title: "Significance of Personal Brand",
    thumb: "/crafeed/blog-new/personal-brand.jpg", // made in Sloosh; original: img("blog/b1.jpg")
    body: personalBrandBody,
  },
  {
    slug: "six-benefits-of-seo",
    legacyPath: "/blog-six-benefits-of-seo/",
    short: "6 SEO Benefits",
    title: "6 Benefits and Importance of SEO",
    thumb: "/crafeed/blog-new/seo.jpg", // made in Sloosh; original: img("blog/b4.jpg")
    body: seoBody,
  },
];

/* ------------------------------------------------------------------- legal */

export const legal = {
  privacy: { slug: "privacy-policy", legacyPath: "/privacy-policy-fb-app/", title: "Privacy Policy", body: privacyBody },
  terms: { slug: "terms-of-service", legacyPath: "/terms-of-service-fb-app/", title: "Terms of Service", body: termsBody },
};

/* ------------------------------------------------------------------ footer */

export const footer = {
  quickLinks: [
    { label: "About", href: "/crafeed/about" },
    { label: "Contact", href: "/crafeed/contact" },
    { label: "Privacy Policy", href: "/crafeed/privacy-policy" },
    { label: "Terms & Conditions", href: "/crafeed/terms-of-service" },
  ],
  copyright: "© 2026 Crafeed (Ikigai Chase) | All rights reserved.",
};

/** Old URL → new URL, for redirects when this replaces the live site. */
export const redirects = [
  ...caseStudies.map((c) => [c.legacyPath, `/work/${c.slug}`]),
  ...posts.map((p) => [p.legacyPath, `/blog/${p.slug}`]),
  [legal.privacy.legacyPath, `/${legal.privacy.slug}`],
  [legal.terms.legacyPath, `/${legal.terms.slug}`],
] as const;
