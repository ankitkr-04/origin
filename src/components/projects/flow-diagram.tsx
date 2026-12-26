import { cn } from "@/lib/utils";

export type FlowNode = {
  id: string;
  title: string;
  /** At most two lines of about 20 characters. */
  lines?: string[];
  /** Column and row. The phone version swaps them. */
  at: [column: number, row: number];
  /** How many columns the box covers. */
  span?: number;
  tone?: "cold" | "hot";
  planned?: boolean;
};

export type FlowEdge = { from: string; to: string; dashed?: boolean };

export type Flow = {
  /** The whole picture in words, for screen readers. */
  description: string;
  caption: string;
  nodes: FlowNode[];
  /** Only between neighbours in the same column or row. */
  edges: FlowEdge[];
};

const CELL = { w: 158, h: 112 };
const BOX = { w: 130, h: 70 };
const ARROW = 5;

function place(node: FlowNode, upright: boolean) {
  const [column, row] = upright ? [node.at[1], node.at[0]] : node.at;
  const extra = (node.span ?? 1) - 1;
  return {
    x: column * CELL.w + (CELL.w - BOX.w) / 2,
    y: row * CELL.h + (CELL.h - BOX.h) / 2,
    w: BOX.w + (upright ? 0 : extra * CELL.w),
    h: BOX.h + (upright ? extra * CELL.h : 0),
  };
}

type Box = ReturnType<typeof place>;

/** A straight line between the borders of two boxes that face each other. */
function edgePath(from: Box, to: Box) {
  const overlap = (a: number, aw: number, b: number, bw: number) =>
    (Math.max(a, b) + Math.min(a + aw, b + bw)) / 2;

  if (from.x + from.w < to.x || to.x + to.w < from.x) {
    const y = overlap(from.y, from.h, to.y, to.h);
    return from.x < to.x
      ? `M${from.x + from.w},${y} H${to.x - ARROW}`
      : `M${from.x},${y} H${to.x + to.w + ARROW}`;
  }
  const x = overlap(from.x, from.w, to.x, to.w);
  return from.y < to.y
    ? `M${x},${from.y + from.h} V${to.y - ARROW}`
    : `M${x},${from.y} V${to.y + to.h + ARROW}`;
}

function Drawing({
  id,
  flow,
  upright = false,
  className,
}: {
  id: string;
  flow: Flow;
  upright?: boolean;
  className?: string;
}) {
  const boxes = new Map(
    flow.nodes.map((node) => [node.id, place(node, upright)]),
  );
  const width = Math.max(...[...boxes.values()].map((b) => b.x + b.w)) + 14;
  const height = Math.max(...[...boxes.values()].map((b) => b.y + b.h)) + 21;
  const arrow = `${id}-arrow${upright ? "-upright" : ""}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ maxWidth: width }}
      className={cn("mx-auto h-auto w-full", className)}
      role="img"
      aria-label={flow.description}
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 6 6"
          refX="1"
          refY="3"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0,0 L6,3 L0,6 Z" className="fill-ice/70" />
        </marker>
      </defs>
      {flow.edges.map((edge) => {
        const from = boxes.get(edge.from);
        const to = boxes.get(edge.to);
        if (!from || !to) return null;
        return (
          <path
            key={`${edge.from}-${edge.to}`}
            d={edgePath(from, to)}
            fill="none"
            strokeWidth="1.25"
            strokeDasharray={edge.dashed ? "4 4" : undefined}
            markerEnd={`url(#${arrow})`}
            className="stroke-ice/60"
          />
        );
      })}
      {flow.nodes.map((node) => {
        const box = place(node, upright);
        const lines = node.lines ?? [];
        const x = box.x + box.w / 2;
        const top = box.y + box.h / 2 - lines.length * 8;
        return (
          <g key={node.id}>
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="8"
              strokeDasharray={node.planned ? "4 4" : undefined}
              className={
                node.tone === "hot"
                  ? "fill-ember/10 stroke-ember/70"
                  : "fill-floe stroke-line"
              }
            />
            <text
              x={x}
              y={top + 4}
              textAnchor="middle"
              className={cn(
                "text-[13px] font-semibold",
                node.tone === "hot" ? "fill-flame" : "fill-polar",
              )}
            >
              {node.title}
            </text>
            {lines.map((line, i) => (
              <text
                key={line}
                x={x}
                y={top + 21 + i * 15}
                textAnchor="middle"
                className="fill-mist text-[12px]"
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Boxes and arrows: side by side on wide screens, top to bottom on phones. */
export function FlowDiagram({ id, flow }: { id: string; flow: Flow }) {
  return (
    <figure className="rounded-xl border border-line/70 bg-abyss/60 px-2 py-3 sm:p-4">
      <Drawing id={id} flow={flow} className="max-md:hidden" />
      <Drawing id={id} flow={flow} upright className="md:hidden" />
      <figcaption className="mt-3 px-2 text-sm leading-relaxed text-mist">
        {flow.caption}
      </figcaption>
    </figure>
  );
}
