"use client";

import dynamic from "next/dynamic";
import type { CommitLogSceneProps } from "@/components/scenes/commit-log-scene";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import {
  REDUCED_MOTION,
  SMALL_SCREEN,
  useMediaQuery,
} from "@/hooks/use-media-query";

const glow = <div className="absolute inset-0 hero-glow" aria-hidden />;

const CommitLogScene = dynamic<CommitLogSceneProps>(
  () => import("@/components/scenes/commit-log-scene"),
  { ssr: false, loading: () => glow },
);

/** The scene behind the home page. */
export function CommitLogCanvas() {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const smallScreen = useMediaQuery(SMALL_SCREEN);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <SceneBoundary fallback={glow}>
        <CommitLogScene
          key={smallScreen ? "small" : "large"}
          animate={!reducedMotion}
          lowDetail={smallScreen}
        />
      </SceneBoundary>
    </div>
  );
}
