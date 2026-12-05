import { Articles, ClosingCta, Hero, LogoWall, Partnership, PlatformPartners, Services, Stats, Stories, StorySplit, Testimonials } from "@/components/crafeed/sections";

/** Home: a centred fold over a bento of results, then the sections, all filled with Crafeed's content. */
export default function CrafeedHome() {
  return (
    <>
      <Hero />
      <LogoWall />
      <StorySplit />
      <Stats />
      <Stories />
      <Services />
      <Partnership />
      <PlatformPartners />
      <Testimonials />
      <Articles />
      <ClosingCta />
    </>
  );
}
