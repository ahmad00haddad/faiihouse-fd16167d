import { useState, type CSSProperties } from "react";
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

/** Works added per tap on phones. Whole blocks of the phone layout, so no gaps. */
const PHONE_STEP = 7;

/** Straight wall of stills in uneven sizes. Phones start with `phoneLimit` works. */
export default function WorkWall({
  works,
  home = false,
  phoneLimit,
}: {
  works: Work[];
  home?: boolean;
  phoneLimit: number;
}) {
  const [shown, setShown] = useState(phoneLimit);
  const wide = wallSlots(works.length, home);
  const phone = phoneSlots(works.length);
  const left = works.length - shown;
  return (
    <>
      <div className="work-wall">
        {works.map((w, i) => {
          const [c, cs, r, rs] = wide[i];
          const [pc, pcs, pr, prs] = phone[i];
          return (
            <div
              key={w.title + i}
              className={`work-cell ${i < shown ? "" : "max-lg:hidden"}`}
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
      {left > 0 && (
        <div className="lg:hidden mt-5 text-center">
          <button
            type="button"
            className="plaque plaque-line"
            onClick={() => setShown((n) => n + PHONE_STEP)}
          >
            اعرض أعمال أكثر
          </button>
        </div>
      )}
    </>
  );
}
