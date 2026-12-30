import { Bar } from "./bar";
import { about } from "./content";
import { Marked } from "./marked";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

/** What we believe, and the people who do. The rest is a page of its own. */
export const About = () => (
  <section id="about" data-threads="#0fae62" tabIndex={-1} className={css.experiments} aria-label="About ShopOS">
    <h2 className={`${css.workIntro} ${css.room}`} data-two="">
      <Marked text={about.title} tone="pink" />
    </h2>
    <p className={`${css.workText} ${css.room}`} data-tall="">
      <Marked text={about.text} tone="yellow" />
    </p>
    <div className={`${css.sheet} ${css.people}`}>
      {about.pieces.map((piece) => (
        <Piece key={piece.src} piece={piece} moving={false} />
      ))}
      <div className={css.spot} style={placed(about.link)}>
        <Bar link={about.link} wide={8} phone={8} />
      </div>
    </div>
  </section>
);
