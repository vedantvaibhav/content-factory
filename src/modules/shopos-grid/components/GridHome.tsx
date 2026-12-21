import { fonts } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Cases } from "./Cases";
import { Hero } from "./Hero";
import { Manifesto } from "./Manifesto";
import { MemoryFlow } from "./MemoryFlow";
import { Closing } from "./Closing";
import { Dock } from "./Dock";
import { Header } from "./Header";
import { Rest } from "./Rest";

/**
 * The ShopOS home: the hero, which opens itself and turns over to its second statement, with every
 * brand scattered round it, one scroll in; the black with the case studies; the manifesto; the
 * brand's world model, drawn step by step as the page scrolls; where to say hi; and the foot,
 * over a last screen of film.
 */
export function GridHome() {
  return (
    <div className={`sg ${fonts}`}>
      {/* Runs before the first paint, so a reload never opens at the old scroll position. */}
      <script
        dangerouslySetInnerHTML={{
          __html: 'try{history.scrollRestoration="manual";scrollTo({top:0,left:0,behavior:"instant"})}catch(e){}',
        }}
      />
      <Header />
      <Dock />
      <main>
        <Hero />
        <Cases />
        <Manifesto />
        <MemoryFlow />
      </main>
      <Contact />
      <Closing />
      <Rest />
    </div>
  );
}
