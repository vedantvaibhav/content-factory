"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { featured, frameKind, projects, thumbOf } from "../_content/projects";
import { BASE } from "./paths";
import { Chips } from "./reveal";

/**
 * Every project as a full-width accordion of tiles. Hovering a tile opens it up and shows its name.
 * Filters shrink and dim what doesn't match.
 */
const FILTERS = ["Featured", "All", "Social", "Film", "Reels", "Carousels"] as const;
type Filter = (typeof FILTERS)[number];

type Project = (typeof projects)[number];

const matches = (f: Filter, p: Project) => {
  if (f === "All") return true;
  if (f === "Featured") return featured.some((x) => x.slug === p.slug);
  if (f === "Social" || f === "Film") return p.pillar === f;
  if (f === "Reels") return frameKind(p) === "reel";
  return frameKind(p) === "carousel";
};

export function WorkIndex() {
  const [filter, setFilter] = useState<Filter>("Featured");
  const list = filter === "Featured" ? featured : projects;

  return (
    <div className="work-view">
      <div className="work-head">
        <div className="title">
          <Chips as="h1" size="lg" start="box" words={[filter, "Projects"]} />
        </div>
        <div className="filters" role="group" aria-label="Filter projects">
          <span className="label">Filter</span>
          {FILTERS.map((f) => (
            <button key={f} type="button" className="tag" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="strip">
        <div className="strip-row">
          {list.map((p, i) => {
            const on = matches(filter, p);
            return (
              <Link
                key={p.slug}
                href={`${BASE}/work/${p.slug}`}
                className={`tile is-${frameKind(p)}${on ? "" : " is-dim"}`}
                aria-label={`${p.client}: ${p.title}`}
                tabIndex={on ? undefined : -1}
              >
                <span className="pic">
                  <Image src={thumbOf(p)} alt="" fill sizes="(max-width: 760px) 64vw, 40vw" />
                </span>
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <span className="name tag">
                  {p.client}: {p.title}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
