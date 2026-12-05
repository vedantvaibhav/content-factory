import Image from "next/image";
import { frameKind, thumbOf, type Project } from "../_content/projects";

/**
 * A project's thumbnail, dressed for the format it was made for:
 * film gets a timecode and letterbox marks, reels get a phone-style story UI, carousels get slide dots.
 */
export function ProjectFrame({
  project: p,
  sizes,
  priority = false,
  className = "",
}: {
  project: Project;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const kind = frameKind(p);
  const handle = p.client.toLowerCase().replace(/[^a-z]/g, "");
  const tc = `00:00:${String(10 + (p.slug.length % 40)).padStart(2, "0")}:${String(p.slug.length % 24).padStart(2, "0")}`;

  return (
    <div className={`pframe is-${kind} ${className}`} data-reveal="mask">
      <Image src={thumbOf(p)} alt={`${p.client}: ${p.title}, spec still`} fill sizes={sizes} priority={priority} />
      {kind === "film" ? (
        <div className="ui" aria-hidden="true">
          <span className="rec">● REC</span>
          <span className="tc">{tc}</span>
          <span className="corner tl" />
          <span className="corner tr" />
          <span className="corner bl" />
          <span className="corner br" />
        </div>
      ) : kind === "reel" ? (
        <div className="ui" aria-hidden="true">
          <span className="bars">
            <i className="done" />
            <i className="now" />
            <i />
          </span>
          <span className="side">
            <i>♥</i>
            <i>✎</i>
            <i>↗</i>
          </span>
          <span className="cap">
            <b>@{handle}</b> {p.title}
          </span>
        </div>
      ) : (
        <div className="ui" aria-hidden="true">
          <span className="count">1/5</span>
          <span className="dots">
            <i className="on" />
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      )}
    </div>
  );
}
