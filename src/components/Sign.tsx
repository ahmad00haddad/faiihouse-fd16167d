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
 * Hand-painted shop-sign lettering: cream face, brick drop shade.
 * Screen readers and crawlers get the plain words, the stretched ones are visual only.
 */
export default function Sign({
  parts,
  as: Tag = "h2",
  className = "",
  animate = false,
}: {
  parts: SignPart[];
  as?: ElementType;
  className?: string;
  animate?: boolean;
}) {
  return (
    <Tag className={`sign ${animate ? "sign-in" : ""} ${className}`}>
      <span className="sr-only">{parts.map((p) => p.text.trim()).join(" ")}</span>
      <span aria-hidden="true" className="sign-paint">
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
