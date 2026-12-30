import Link from "next/link";
import type { CSSProperties } from "react";

import { Bar } from "./bar";
import type { Piece as PieceContent, Place, Play } from "./content";
import { Film } from "./film";
import { PlayButton } from "./player";
import css from "./squares.module.css";
import { Tapes } from "./torn";

/** Where a case study’s address ends, and whose it is: for those who hear the button. */
const CLIENTS: Record<string, string> = { "van-heusen": "Van Heusen", shein: "SHEIN", celio: "Celio", derby: "Derby", cosmix: "Cosmix" };

/** Puts something with the style `spot` on its squares of the page, wide and narrow. */
export const placed = ({ at, mid = at, phone = [0, 0, 0, 0] }: { at: Place; mid?: Place; phone?: Place }) =>
  Object.fromEntries(["x", "y", "c", "r"].flatMap((name, i) => [[`--w${name}`, at[i]], [`--m${name}`, mid[i]], [`--p${name}`, phone[i]]])) as CSSProperties;

/** A picture or a silent film on whole squares; if there is a film to it, that opens on a click, and if not it can lead somewhere. `read`: the button on it that leads there too. */
export function Piece({ piece, href, read, moving, onPlay }: { piece: PieceContent; href?: string; read?: string; moving: boolean; onPlay?: (play: Play) => void }) {
  const { play, logo } = piece;
  const picture = piece.film ? (
    <Film picture={piece} playing={moving} className={css.media} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img className={css.media} style={{ objectPosition: piece.focus, objectFit: piece.ground ? "contain" : undefined, background: piece.ground }} src={piece.src} alt={piece.alt} loading="lazy" decoding="async" />
  );
  return (
    <div className={`${css.spot} ${css.shown}`} style={placed(piece)} data-wide={piece.phone ? undefined : ""}>
      {play && onPlay ? (
        <PlayButton play={play} className={css.picture} onPlay={onPlay}>
          {picture}
        </PlayButton>
      ) : href ? (
        // The button on one of these pictures has the same link
        <Link className={css.picture} data-squish="" data-arrow="" href={href} tabIndex={-1} aria-hidden>
          {picture}
        </Link>
      ) : (
        <div className={css.picture} data-squish="">
          {picture}
        </div>
      )}
      {logo && (
        // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
        <img className={css.brand} style={{ "--wide": logo.wide } as CSSProperties} data-corner={logo.corner} data-ink={logo.ink ? "" : undefined} src={logo.src} width={logo.width} height={logo.height} alt={`${logo.name} logo`} loading="lazy" decoding="async" />
      )}
      {piece.taped && <Tapes />}
      {read && href && <Bar link={{ label: read, href }} spoken={`${read}: ${CLIENTS[href.split("/").pop()!] ?? "this client"}`} />}
    </div>
  );
}
