import type { CSSProperties } from "react";
import LazyImage from "@/components/LazyImage";
import { CATEGORY, focusOf, phoneSlots, tileImage, wallSlots, type Work } from "@/data/work-layout";

const BEHANCE = "https://www.behance.net/faiihouse";

export function WorkTile({ work, banner = false }: { work: Work; banner?: boolean }) {
  const cat = CATEGORY[work.category];
  return (
    <a
      href={work.behance || BEHANCE}
      target="_blank"
      rel="noopener noreferrer"
      className={`work-tile group ${banner ? "work-banner" : ""}`}
    >
      <LazyImage
        src={banner ? work.image : tileImage(work.image)}
        alt={work.title}
        wrapperClassName="absolute inset-0"
        className="work-still"
        style={{ objectPosition: focusOf(work) }}
      />
      <div className="work-caption">
        <span className={`plaque-tag ${cat.tag}`}>{cat.label}</span>
        <h3 className="sign sign-small">{work.title}</h3>
      </div>
    </a>
  );
}

/** Straight wall of stills in uneven sizes. */
export default function WorkWall({ works, home = false }: { works: Work[]; home?: boolean }) {
  const wide = wallSlots(works.length, home);
  const phone = phoneSlots(works.length);
  return (
    <div className="work-wall">
      {works.map((w, i) => {
        const [c, cs, r, rs] = wide[i];
        const [pc, pcs, pr, prs] = phone[i];
        return (
          <div
            key={w.title + i}
            className="work-cell"
            style={
              {
                "--c": `${c} / span ${cs}`,
                "--r": `${r} / span ${rs}`,
                "--pc": `${pc} / span ${pcs}`,
                "--pr": `${pr} / span ${prs}`,
              } as CSSProperties
            }
          >
            <WorkTile work={w} />
          </div>
        );
      })}
    </div>
  );
}
