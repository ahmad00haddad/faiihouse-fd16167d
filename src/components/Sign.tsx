import type { ElementType } from "react";

/** Decorative tatweel, the way sign painters stretched a word to fill the board. */
const STRETCH: Record<string, string> = {
  قصة: "قصــة",
  وتشبه: "وتشبــه",
  مجتمعنا: "مجتمعنـــا",
  أعمالنا: "أعمـــالنا",
  خدماتنا: "خدمـــاتنا",
  "فكرة؟": "فكـــرة؟",
  لفيلم: "لفيلــــم",
  بكير: "بكيـــر",
};

const stretch = (text: string) =>
  text
    .split(/(\s+)/)
    .map((w) => STRETCH[w] ?? w)
    .join("");

export type SignPart = { text: string; accent?: boolean; br?: boolean };

/**
 * Shop-sign lettering, plain cream.
 * Screen readers and crawlers get the plain words, the stretched ones are visual only.
 */
export default function Sign({
  parts,
  as: Tag = "h2",
  className = "",
}: {
  parts: SignPart[];
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`sign ${className}`}>
      <span className="sr-only">{parts.map((p) => p.text.trim()).join(" ")}</span>
      <span aria-hidden="true">
        {parts.map((p, i) => (
          <span key={i} className={p.accent ? "text-primary" : undefined}>
            {p.br && <br />}
            {stretch(p.text)}{" "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
