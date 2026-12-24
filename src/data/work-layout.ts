import type { SiteContent } from "@/data/site";

export type Work = SiteContent["portfolio"][number];

export const CATEGORY: Record<Work["category"], { label: string; tag: string }> = {
  film: { label: "فيلم", tag: "plaque-brick" },
  ads: { label: "إعلان", tag: "plaque-orange" },
  documentary: { label: "وثائقي", tag: "plaque-petrol" },
};

/** Which part of the still must stay in frame when a tile crops it. */
const FOCUS: Record<string, string> = {
  بكير: "50% 12%",
  "مليون شيء صغير": "50% 25%",
  "سنوية بن معروف": "50% 40%",
  "Em Sherif Cafe Amman": "50% 70%",
  "saru fashion elite": "52% 50%",
  "دار السلوى": "36% 50%",
  شلن: "42% 50%",
  "نماء - اكاديمية الملكة رانيا": "60% 28%",
  Kanana: "50% 62%",
  "هن لهن": "54% 50%",
  دويرة: "50% 30%",
};
export const focusOf = (w: Work) => FOCUS[w.title.trim()] ?? "50% 35%";

/** Order of the home wall. Missing titles are filled with the next works. */
const HOME_ORDER = [
  "بكير",
  "مليون شيء صغير",
  "سنوية بن معروف",
  "Em Sherif Cafe Amman",
  "saru fashion elite",
  "دار السلوى",
  "شلن",
  "نماء - اكاديمية الملكة رانيا",
  "Kanana",
  "هن لهن",
  "Masri",
  "دويرة",
];

export function homeWorks(portfolio: Work[]): Work[] {
  const picked = HOME_ORDER.map((t) => portfolio.find((w) => w.title.trim() === t));
  const rest = portfolio.filter((w) => !picked.includes(w));
  return picked.map((w) => w ?? rest.shift()).filter((w): w is Work => !!w);
}

/** column start, column span, row start, row span on a 12-column grid */
export type Slot = [c: number, cs: number, r: number, rs: number];

/** Every block is a full rectangle, so any number of works ends in a clean edge. */
const BLOCKS: Record<number, Slot[]> = {
  1: [[1, 12, 1, 4]],
  2: [
    [1, 7, 1, 3],
    [8, 5, 1, 3],
  ],
  3: [
    [1, 3, 1, 3],
    [4, 3, 1, 3],
    [7, 6, 1, 3],
  ],
  4: [
    [1, 5, 1, 6],
    [6, 7, 1, 3],
    [6, 3, 4, 3],
    [9, 4, 4, 3],
  ],
  5: [
    [1, 6, 1, 3],
    [7, 3, 1, 3],
    [10, 3, 1, 6],
    [1, 3, 4, 3],
    [4, 6, 4, 3],
  ],
};
const WALL = [5, 3, 4, 2];
const HOME: Slot[] = [
  [1, 7, 1, 3],
  [8, 3, 1, 5],
  [11, 2, 1, 2],
  [11, 2, 3, 3],
  [1, 4, 4, 4],
  [5, 3, 4, 2],
  [5, 3, 6, 2],
  [8, 5, 6, 2],
  [1, 3, 8, 3],
  [4, 3, 8, 3],
  [7, 6, 8, 3],
];

export function wallSlots(count: number, home = false): Slot[] {
  if (home && count === HOME.length) return HOME;
  const out: Slot[] = [];
  let row = 0;
  for (let i = 0; out.length < count; i++) {
    const left = count - out.length;
    const block = BLOCKS[Math.min(WALL[i % WALL.length], left)];
    out.push(...block.map(([c, cs, r, rs]): Slot => [c, cs, r + row, rs]));
    row += Math.max(...block.map(([, , r, rs]) => r + rs - 1));
  }
  return out;
}

/** Two-column version for phones: wide, then one tall beside two small, wide, a pair. */
const PHONE: Slot[][] = [
  [[1, 2, 1, 1]],
  [
    [1, 1, 1, 2],
    [2, 1, 1, 1],
    [2, 1, 2, 1],
  ],
  [[1, 2, 1, 1]],
  [
    [1, 1, 1, 1],
    [2, 1, 1, 1],
  ],
];
export function phoneSlots(count: number): Slot[] {
  const out: Slot[] = [];
  let row = 0;
  for (let i = 0; out.length < count; i++) {
    const left = count - out.length;
    let block = PHONE[i % PHONE.length];
    if (block.length > left) block = left === 1 ? PHONE[0] : PHONE[3];
    out.push(...block.map(([c, cs, r, rs]): Slot => [c, cs, r + row, rs]));
    row += Math.max(...block.map(([, , r, rs]) => r + rs - 1));
  }
  return out;
}

/** Behance serves the same still in smaller sizes; tiles never need the 3840px one. */
export function tileImage(src: string): string {
  if (!src.includes("behance.net/project_modules/")) return src;
  return src
    .replace("/project_modules/max_3840_webp/", "/project_modules/1400_webp/")
    .replace("/project_modules/2800/", "/project_modules/1400/");
}
