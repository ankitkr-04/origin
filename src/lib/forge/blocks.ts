/**
 * What the works of the forge are made of. Lengths are in scene units; the
 * wheel lies at y = 0.
 */

export const FORGE_BLOCKS = 1080;

/**
 * The last number is the heat that stays: 0 cools down, 1 keeps glowing. From 2
 * on it is a point of a way (2 to 3) along which something hot travels.
 */
export type Place = [x: number, y: number, z: number, heat: number];

export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const TAU = Math.PI * 2;
export const STEP = 0.125;
export const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A solid box of blocks, standing on `y`. */
export const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  heat = 0,
): Place[] =>
  range(w * h * d).map((i) => [
    x + ((i % w) - (w - 1) / 2) * STEP,
    y + Math.floor(i / (w * d)) * STEP,
    z + ((Math.floor(i / w) % d) - (d - 1) / 2) * STEP,
    heat,
  ]);

export const line = (
  from: number[],
  to: number[],
  n: number,
  heat = 0,
): Place[] =>
  range(n).map((i) => {
    const t = i / (n - 1);
    return [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t,
      heat,
    ];
  });

export const disc = (
  x: number,
  y: number,
  z: number,
  radius: number,
  n: number,
  heat = 0,
): Place[] =>
  range(n).map((i) => {
    const r = radius * Math.sqrt((i + 0.5) / n);
    return [
      x + Math.cos(i * GOLDEN) * r,
      y,
      z + Math.sin(i * GOLDEN) * r,
      heat,
    ];
  });

/**
 * A picture from rows of text, standing on the wheel: `#` is a block, `o` one
 * that glows, `-` a warm one. Each sign becomes two by two blocks.
 */
export const picture = (rows: string[], depth: number, size: number): Place[] =>
  rows.flatMap((row, r) =>
    [...row].flatMap((sign, c): Place[] => {
      if (sign === " ") return [];
      const heat = sign === "o" ? 1 : sign === "-" ? 0.3 : 0;
      return range(4 * depth).map((i) => [
        (c - (row.length - 1) / 2 + (i % 2) / 2 - 0.25) * size,
        0.4 + (rows.length - 1 - r + (Math.floor(i / 2) % 2) / 2) * size,
        (Math.floor(i / 4) - (depth - 1) / 2) * STEP,
        heat,
      ]);
    }),
  );

export interface Work {
  /** Of the project it stands for. */
  slug: string;
  /** Says what the glowing part is, and stands beside it. */
  note: string;
  at: [x: number, y: number, z: number];
  build: () => Place[];
}

/** Spreads the places of a work over all blocks; some blocks then share one. */
function spread(places: Place[]): Float32Array {
  const all = new Float32Array(FORGE_BLOCKS * 4);
  for (let i = 0; i < FORGE_BLOCKS; i++) {
    all.set(places[Math.floor((i / FORGE_BLOCKS) * places.length)], i * 4);
  }
  return all;
}

/** Raw material: a rough lump. */
const ore = (): Place[] =>
  range(FORGE_BLOCKS).map((i) => {
    const y = 1 - (2 * (i + 0.5)) / FORGE_BLOCKS;
    const ring = Math.sqrt(1 - y * y);
    const size =
      1.15 *
      Math.cbrt(0.35 + 0.65 * noise(i)) *
      (0.85 + 0.3 * noise(Math.floor(i / 40)));
    return [
      ring * Math.cos(i * GOLDEN) * size,
      1.4 + y * size,
      ring * Math.sin(i * GOLDEN) * size,
      0,
    ];
  });

export const rawMaterial = () => spread(ore());
export const placesOf = (work: Work) => spread(work.build());
