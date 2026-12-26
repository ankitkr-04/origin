"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import type { ForgeSceneProps } from "@/components/scenes/forge-scene";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import {
  REDUCED_MOTION,
  SMALL_SCREEN,
  useMediaQuery,
} from "@/hooks/use-media-query";

const glow = <div className="hero-glow absolute inset-0" aria-hidden />;

const ForgeScene = dynamic<ForgeSceneProps>(
  () => import("@/components/scenes/forge-scene"),
  { ssr: false, loading: () => glow },
);

/** The forge with a line that says what the glowing part of a work is. */
export function ForgeCanvas({
  work,
  ...forge
}: Pick<ForgeSceneProps, "works" | "wanted" | "onNext" | "paused"> & {
  /** The one that is shown now. */
  work: number;
}) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const smallScreen = useMediaQuery(SMALL_SCREEN);
  const note = useRef<HTMLDivElement>(null);

  return (
    <SceneBoundary fallback={glow}>
      <div className="absolute inset-0 mask-t-from-85%">
        <ForgeScene
          key={smallScreen ? "small" : "large"}
          animate={!reducedMotion}
          lowDetail={smallScreen}
          note={note}
          {...forge}
        />
      </div>
      <div ref={note} className="forge-note">
        <span>{forge.works[work]?.note}</span>
      </div>
    </SceneBoundary>
  );
}
