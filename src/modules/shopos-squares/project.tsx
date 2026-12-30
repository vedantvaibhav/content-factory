import { work, type Play, type Project as ProjectContent, type Words } from "./content";
import { Marked } from "./marked";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

/** What came of it, beside or under its picture. */
export const Said = ({ words: { at, phone, tags, title, text, tone, right }, as: Title = "h4" }: { words: Words; as?: "h3" | "h4" }) => (
  <div className={`${css.spot} ${css.about} ${css.room}`} style={placed({ at, phone })} data-right={right ? "" : undefined} data-titled={title ? "" : undefined}>
    {tags && (
      <ul>
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    )}
    {title && (
      <Title>
        <Marked text={title} tone={tone} />
      </Title>
    )}
    <p>
      <Marked text={text} tone={tone} />
    </p>
  </div>
);

/** One client: pictures and films on whole squares, its logo on one of them, and what came of it. Where all of it lies is in the content. */
export function Project({ project, moving, onPlay }: { project: ProjectContent; moving: boolean; onPlay: (play: Play) => void }) {
  const { id, title, pieces, words, href } = project;
  return (
    <article data-project={id}>
      <h3 className={css.spoken}>{title}</h3>
      {pieces.map((piece) => (
        <Piece key={piece.src} piece={piece} href={href} read={piece.read ? work.read : undefined} moving={moving} onPlay={onPlay} />
      ))}
      {words.map((said) => (
        <Said key={said.text} words={said} />
      ))}
    </article>
  );
}
