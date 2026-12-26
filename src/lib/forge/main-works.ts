import {
  box,
  disc,
  FORGE_BLOCKS,
  GOLDEN,
  line,
  noise,
  type Place,
  range,
  STEP,
  TAU,
  type Work,
} from "@/lib/forge/blocks";

/** TicketLedger: a cinema seen from the last row. One seat is sold. */
const SOLD = { row: 4, seat: 4 };
const seatAt = (row: number, seat: number) => {
  const angle = seat * 0.105;
  const radius = 1.75 + row * 0.33;
  return {
    angle,
    x: Math.sin(angle) * radius,
    y: 0.3 + row * 0.075,
    z: Math.cos(angle) * radius - 1.75,
  };
};
const cinema = (): Place[] => [
  ...range(31 * 13).map((i): Place => {
    const x = (i % 31) - 15;
    return [
      x * 0.115,
      0.75 + Math.floor(i / 31) * 0.115,
      -1.5 + (x / 15) ** 2 * 0.22,
      0.3,
    ];
  }),
  ...range(7).flatMap((row) =>
    range(17).flatMap((n): Place[] => {
      const seat = n - 8;
      if (Math.abs(seat) === 3) return []; // the aisles
      const { x, y, z } = seatAt(row, seat);
      const heat = row === SOLD.row && seat === SOLD.seat ? 1 : 0;
      return [
        [x, y, z, heat],
        [x, y + 0.09, z + 0.07, heat],
        [x, y + 0.18, z + 0.08, heat],
      ];
    }),
  ),
];

/** Axiom: many clients around one loop. */
const loop = (): Place[] => [
  ...range(75 * 11).map((i): Place => {
    const share = Math.floor(i / 11) / 75;
    const around = ((i % 11) / 11) * TAU + share * TAU * 2;
    const radius = 1.08 + Math.cos(around) * 0.2;
    return [
      Math.sin(share * TAU) * radius,
      1.72 + Math.cos(share * TAU) * radius,
      Math.sin(around) * 0.2,
      2 + share,
    ];
  }),
  ...range(9).flatMap((i) => {
    const angle = -0.32 + (i / 8) * (Math.PI + 0.64);
    const at = (r: number) => [
      Math.cos(angle) * r,
      1.72 + Math.sin(angle) * r,
      0,
    ];
    const [x, y] = at(2.02);
    return [
      ...box(x, y - STEP, 0, 2, 3, 2, 0.24),
      ...line(at(1.42), at(1.8), 4, 0.24),
    ];
  }),
];

/** StrataDB: layers, small and new on top, large and old below. */
const strata = (): Place[] =>
  [6, 9, 12, 15, 18].flatMap((side, layer) =>
    range(side * side).map(
      (i): Place => [
        ((i % side) - (side - 1) / 2) * 0.158,
        2.75 - layer * 0.56,
        (Math.floor(i / side) - (side - 1) / 2) * 0.158,
        layer === 0 ? 1 : layer === 1 ? 0.35 : 0,
      ],
    ),
  );

/** candidate-ranker: everyone in order, on a stair to the first place. */
const ranking = (): Place[] =>
  range(12).flatMap((bar) =>
    box(
      (bar - 5.5) * 0.29,
      0.3,
      0,
      2,
      Math.round(4 + 17 * Math.exp(-bar * 0.24)),
      3,
      bar === 0 ? 1 : bar === 1 ? 0.3 : 0,
    ),
  );

/** Tomato Live: a town, and the way of the one rider. */
const WAY = [
  [-1.6, 1.35],
  [-1.6, 0.45],
  [-0.55, 0.45],
  [-0.55, -0.45],
  [0.5, -0.45],
  [0.5, -1.35],
  [1.55, -1.35],
];
const town = (): Place[] => {
  const legs = WAY.slice(1).map((to, i) => ({ from: WAY[i], to }));
  const street = legs.flatMap(({ from, to }, i) =>
    line([from[0], 0.3, from[1]], [to[0], 0.3, to[1]], 14).map(
      ([x, y, z], k): Place => [x, y, z, 2 + (i + k / 14) / legs.length],
    ),
  );
  const houses = range(49).flatMap((i) => {
    const x = ((i % 7) - 3) * 0.525 - 0.02;
    const z = (Math.floor(i / 7) - 3) * 0.45;
    const near = street.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.2);
    return near
      ? []
      : box(
          x,
          0.3,
          z,
          3,
          1 + Math.floor(noise(i + 2) * (i > 27 ? 2 : 5)),
          2,
          0,
        );
  });
  return [
    ...street,
    ...street.map((p): Place => [p[0], p[1] + 0.06, p[2], p[3]]),
    ...houses,
    ...box(1.75, 0.3, -1.35, 3, 5, 3, 1),
  ];
};

/** Verdict: scales. Many cheap answers on one side, the expensive one on the other. */
const scales = (): Place[] => {
  const left = { x: -1.35, y: 1.0 };
  const right = { x: 1.35, y: 1.5 };
  const hang = (pan: { x: number; y: number }, top: number) =>
    [
      [-0.52, 0],
      [0.52, 0],
      [0, -0.45],
    ].flatMap(([dx, dz]) => line([pan.x + dx, pan.y, dz], [pan.x, top, 0], 13));
  return [
    ...disc(0, 0.32, 0, 0.8, 110),
    ...disc(0, 0.44, 0, 0.45, 40),
    ...box(0, 0.5, 0, 2, 19, 2),
    ...box(0, 2.85, 0, 3, 2, 3, 0.3),
    ...line([left.x, 2.5, 0], [right.x, 3.0, 0], 34),
    ...line([left.x, 2.6, 0], [right.x, 3.1, 0], 34),
    ...hang(left, 2.5),
    ...hang(right, 3.0),
    ...disc(left.x, left.y, 0, 0.62, 80),
    ...disc(right.x, right.y, 0, 0.62, 80),
    ...disc(left.x, left.y + 0.13, 0, 0.52, 60, 0.1),
    ...disc(left.x, left.y + 0.26, 0, 0.4, 36, 0.1),
    ...disc(left.x, left.y + 0.39, 0, 0.26, 16, 0.1),
    ...box(right.x, right.y + 0.12, 0, 3, 3, 3, 1),
  ];
};

const sold = seatAt(SOLD.row, SOLD.seat);
/** In the order they are made. */
export const MAIN_WORKS: Work[] = [
  {
    slug: "ticketledger",
    note: "the one seat that is sold",
    at: [sold.x, sold.y + 0.25, sold.z],
    build: cinema,
  },
  {
    slug: "axiom",
    note: "one loop runs every command",
    at: [0.78, 2.5, 0.1],
    build: loop,
  },
  {
    slug: "stratadb",
    note: "built from the memory up",
    at: [0.42, 2.85, 0.3],
    build: strata,
  },
  {
    slug: "candidate-ranker",
    note: "first of 100,000",
    at: [-1.45, 2.95, 0.1],
    build: ranking,
  },
  {
    slug: "tomato-live",
    note: "one order, one rider",
    at: [1.75, 0.95, -1.35],
    build: town,
  },
  {
    slug: "verdict",
    note: "expensive, so asked last",
    at: [1.35, 2.0, 0.1],
    build: scales,
  },
];
