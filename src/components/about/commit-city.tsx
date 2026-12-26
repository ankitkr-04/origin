"use client";

import dynamic from "next/dynamic";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { CommitCitySceneProps } from "@/components/scenes/commit-city-scene";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import {
  REDUCED_MOTION,
  SMALL_SCREEN,
  useMediaQuery,
} from "@/hooks/use-media-query";
import { describeDay, type HeatmapDay } from "@/lib/heatmap";
import { cn } from "@/lib/utils";

const CommitCityScene = dynamic<CommitCitySceneProps>(
  () => import("@/components/scenes/commit-city-scene"),
  { ssr: false },
);

/** Days that each key moves: up and down a week, left and right the year. */
const KEYS: Record<string, number> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
};

/** Brings the grid back when the scene cannot run or breaks. */
function OnMount({ run }: { run: () => void }) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: once
  useEffect(run, []);
  return null;
}

/**
 * The year as a city, one building a day. It takes the place of the flat grid
 * (the children) only where it can: with WebGL, on a larger screen, without
 * reduced motion, and not before the visitor scrolls to it.
 */
export function CommitCity({
  days,
  children,
}: {
  days: HeatmapDay[];
  children: React.ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const smallScreen = useMediaQuery(SMALL_SCREEN);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  useIntersectionObserver(
    boxRef,
    (entry, observer) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    },
    { rootMargin: "200px 0px" },
  );

  const possible = !reducedMotion && !smallScreen;
  const showCity = possible && near && !flat;
  const today = days.length - 1;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setSelected(null);
    const move =
      e.key === "Home" ? -today : e.key === "End" ? today : KEYS[e.key];
    if (!move) return;
    e.preventDefault();
    setSelected((now) => Math.min(today, Math.max(0, (now ?? today) + move)));
  };

  return (
    <div
      ref={boxRef}
      className="relative flex flex-col justify-center motion-safe:md:min-h-60 motion-safe:lg:min-h-80"
    >
      <div className={cn(showCity && ready && "hidden")}>{children}</div>

      {showCity ? (
        <SceneBoundary fallback={<OnMount run={() => setReady(false)} />}>
          <div
            role="slider"
            tabIndex={0}
            aria-label="GitHub contributions, day by day"
            aria-valuemin={0}
            aria-valuemax={today}
            aria-valuenow={selected ?? today}
            aria-valuetext={describeDay(days[selected ?? today])}
            onKeyDown={onKeyDown}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) {
                setSelected((now) => now ?? today);
              }
            }}
            onBlur={() => setSelected(null)}
            className={cn(
              "h-60 w-full lg:h-80 transition-opacity duration-500",
              ready ? "opacity-100" : "absolute inset-0 opacity-0",
            )}
          >
            <CommitCityScene
              days={days}
              selected={selected}
              onSelect={setSelected}
              onReady={() => setReady(true)}
            />
          </div>
        </SceneBoundary>
      ) : null}

      {possible && ready ? (
        <button
          type="button"
          onClick={() => setFlat((now) => !now)}
          className="absolute top-0 right-0 z-30 min-h-8 cursor-pointer rounded border border-line bg-abyss/80 px-2.5 font-mono text-xs text-mist transition-colors hover:border-ember/50 hover:text-polar"
        >
          {flat ? "Show the city" : "Show the grid"}
        </button>
      ) : null}
    </div>
  );
}
