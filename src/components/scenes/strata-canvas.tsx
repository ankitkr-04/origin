"use client";

import dynamic from "next/dynamic";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import type { StrataSceneProps } from "@/components/scenes/strata-scene";
import {
  REDUCED_MOTION,
  SMALL_SCREEN,
  useMediaQuery,
} from "@/hooks/use-media-query";

const StrataScene = dynamic<StrataSceneProps>(
  () => import("@/components/scenes/strata-scene"),
  { ssr: false },
);

export function StrataCanvas() {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const smallScreen = useMediaQuery(SMALL_SCREEN);

  return (
    <SceneBoundary>
      <StrataScene animate={!reducedMotion} lowDetail={smallScreen} />
    </SceneBoundary>
  );
}
