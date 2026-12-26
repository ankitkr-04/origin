import type { RaceState } from "@/lib/race-lab/types";
import { cn } from "@/lib/utils";

const NAMES = { asha: "Asha", ravi: "Ravi" };

const LOOK = {
  AVAILABLE: "fill-ice/5 stroke-ice/60",
  HELD: "fill-flame/20 stroke-flame",
  SOLD: "fill-ember/40 stroke-ember",
};

const LABEL = {
  AVAILABLE: "text-ice",
  HELD: "text-flame",
  SOLD: "text-ember",
};

function Chair({ className }: { className: string }) {
  return (
    <g className={cn("transition-colors duration-500", className)}>
      <rect x="26" y="8" width="68" height="62" rx="14" />
      <rect x="20" y="62" width="80" height="24" rx="8" />
      <rect x="10" y="46" width="14" height="44" rx="6" />
      <rect x="96" y="46" width="14" height="44" rx="6" />
    </g>
  );
}

/** The one row everybody wants. Sold more than once, it is seen double. */
export function RaceSeat({
  state,
  times,
}: {
  state: RaceState;
  times: number;
}) {
  const { seat, lockedBy } = state;
  const broken = times > 1;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 120 98"
        className="h-24 w-auto overflow-visible md:h-28"
        strokeWidth="1.5"
        aria-hidden
      >
        {broken ? (
          <g className="fill-none stroke-red-400/70">
            <g transform="translate(-9 -5)">
              <Chair className="" />
            </g>
            {times > 2 ? (
              <g transform="translate(9 5)">
                <Chair className="" />
              </g>
            ) : null}
          </g>
        ) : null}
        <Chair className={LOOK[seat]} />
        <text
          x="60"
          y="46"
          textAnchor="middle"
          className="fill-polar font-display text-[22px] font-bold"
        >
          F7
        </text>
      </svg>
      <p
        className={cn(
          "mt-3 font-mono text-sm tracking-wider transition-colors duration-500",
          LABEL[seat],
        )}
      >
        {seat}
      </p>
      <p className="mt-0.5 h-4 font-mono text-xs text-mist">
        {broken ? (
          <span className="text-red-400">held by {times} bookings</span>
        ) : lockedBy ? (
          `locked by ${NAMES[lockedBy]}`
        ) : null}
      </p>
    </div>
  );
}
