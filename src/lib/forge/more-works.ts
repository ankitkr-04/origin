import {
  GOLDEN,
  type Place,
  picture,
  range,
  STEP,
  TAU,
  type Work,
} from "@/lib/forge/blocks";

const ball = (n: number) =>
  range(n).map((i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const ring = Math.sqrt(1 - y * y);
    return [ring * Math.cos(i * GOLDEN), y, ring * Math.sin(i * GOLDEN)];
  });

/** Hyperlinkr: a chain of a long and a short link. */
const link = (x: number, w: number, flat: boolean, heat: number): Place[] => {
  const steps = Math.round(w * 52);
  return range(steps).flatMap((i) => {
    const a = (i / steps) * TAU;
    const along =
      Math.sign(Math.cos(a)) * Math.min(Math.abs(Math.cos(a)) * 1.25, 1) * w;
    return range(4).map((k): Place => {
      const o = ((k % 2) - 0.5) * STEP;
      const p = (Math.floor(k / 2) - 0.5) * STEP;
      const side = Math.sin(a) * 0.55 + o;
      return flat
        ? [x + along, 1.6 + p, side, heat]
        : [x + along, 1.6 + side, p, heat];
    });
  });
};
const chain = (): Place[] => [
  ...link(-0.75, 1.35, false, 0),
  ...link(1.15, 0.8, true, 1),
];

/** ankitkr.dev: a window of the browser. */
const browser = (): Place[] =>
  picture(
    [
      "################",
      "#oo#############",
      "#              #",
      "# -----   ooo  #",
      "# ---    ooooo #",
      "# -----  ooooo #",
      "# --      ooo  #",
      "#              #",
      "################",
    ],
    2,
    0.23,
  );

/** Arogya AI: the cross of medicine. */
const cross = (): Place[] =>
  picture(
    [
      "  ###  ",
      "  ###  ",
      "##ooo##",
      "##ooo##",
      "##ooo##",
      "  ###  ",
      "  ###  ",
    ],
    5,
    0.3,
  );

/** MuseoBot: a museum with an open door. */
const museum = (): Place[] =>
  picture(
    [
      "      #      ",
      "    #####    ",
      "  #########  ",
      "#############",
      " # # ooo # # ",
      " # # ooo # # ",
      " # # ooo # # ",
      " # # ooo # # ",
      "#############",
    ],
    3,
    0.25,
  );

/** MISP Dashboard: a shield. */
const shield = (): Place[] =>
  picture(
    [
      "####  ####",
      "##########",
      "###-oo-###",
      "##oooooo##",
      "##oooooo##",
      "###-oo-###",
      " ##-oo-## ",
      "  ######  ",
      "   ####   ",
      "    ##    ",
    ],
    3,
    0.25,
  );

/** Quiz App: a question mark. */
const question = (): Place[] =>
  picture(
    [
      " ##### ",
      "#######",
      "##   ##",
      "    ###",
      "   ### ",
      "  ###  ",
      "  ##   ",
      "       ",
      "  oo   ",
      "  oo   ",
    ],
    5,
    0.26,
  );

/** Disease Outbreak Prediction: a virus. */
const virus = (): Place[] => [
  ...ball(620).map(
    ([x, y, z]): Place => [x * 0.85, 1.75 + y * 0.85, z * 0.85, 0],
  ),
  ...ball(24).flatMap(([x, y, z]) =>
    range(6).map((k): Place => {
      const r = 0.95 + k * 0.1;
      return [x * r, 1.75 + y * r, z * r, k > 3 ? 1 : 0.2];
    }),
  ),
];

/** The works that only the projects page shows. */
export const MORE_WORKS: Work[] = [
  {
    slug: "hyperlinkr",
    note: "the short link",
    at: [1.5, 1.75, 0.2],
    build: chain,
  },
  {
    slug: "ankitkr-dev",
    note: "you are here",
    at: [1.0, 1.95, 0.1],
    build: browser,
  },
  {
    slug: "arogya-ai",
    note: "knows when not to answer",
    at: [0.3, 1.75, 0.3],
    build: cross,
  },
  {
    slug: "museobot",
    note: "from chat to barcode",
    at: [0.2, 1.3, 0.2],
    build: museum,
  },
  {
    slug: "misp-dashboard",
    note: "a ground-up rewrite",
    at: [0.4, 1.9, 0.2],
    build: shield,
  },
  {
    slug: "quiz-app",
    note: "live in production",
    at: [0, 0.8, 0.3],
    build: question,
  },
  {
    slug: "disease-outbreak-prediction",
    note: "forecast from public health data",
    at: [0.9, 2.6, 0.5],
    build: virus,
  },
];
