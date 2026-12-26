"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import type { ThermalSceneProps } from "@/components/scenes/thermal-stage";
import {
  REDUCED_MOTION,
  SMALL_SCREEN,
  useMediaQuery,
} from "@/hooks/use-media-query";

const glow = <div className="absolute inset-0 hero-glow" aria-hidden />;

const CommitLogScene = dynamic<ThermalSceneProps>(
  () => import("@/components/scenes/commit-log-scene"),
  { ssr: false, loading: () => glow },
);

const SignalGlobeScene = dynamic<ThermalSceneProps>(
  () => import("@/components/scenes/signal-globe-scene"),
  { ssr: false, loading: () => glow },
);

function ThermalCanvas({
  scene: Scene,
}: {
  scene: ComponentType<ThermalSceneProps>;
}) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const smallScreen = useMediaQuery(SMALL_SCREEN);

  return (
    <SceneBoundary fallback={glow}>
      <Scene
        key={smallScreen ? "small" : "large"}
        animate={!reducedMotion}
        lowDetail={smallScreen}
      />
    </SceneBoundary>
  );
}

/** Behind the first section of the home page. */
export const CommitLogCanvas = () => <ThermalCanvas scene={CommitLogScene} />;

/** Behind the contact page. */
export const SignalGlobeCanvas = () => (
  <ThermalCanvas scene={SignalGlobeScene} />
);
