import { Hero } from "@/components/sections/hero";
import { Ticker } from "@/components/sections/ticker";
import { Manifesto } from "@/components/sections/manifesto";
import { Channels } from "@/components/sections/channels";
import { Process } from "@/components/sections/process";
import { Work } from "@/components/sections/work";
import { CaseStudies } from "@/components/sections/case-studies";
import { Testimonials } from "@/components/sections/testimonials";
import { About } from "@/components/sections/about";
import { Cta } from "@/components/sections/cta";

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Manifesto />
      <Channels />
      <Process />
      <Work />
      <CaseStudies />
      <Testimonials />
      <About />
      <Cta />
    </>
  );
}
